import "dotenv/config";
import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === "production" || import.meta.url.endsWith(".js");
const projectRoot = path.basename(__dirname) === "dist-server"
    ? path.resolve(__dirname, "..")
    : __dirname;
const distDir = path.join(process.cwd(), "client", "dist");
const apiDir = path.join(__dirname, "api");
async function mountApiEndpoints(app) {
    if (!fs.existsSync(apiDir)) {
        return;
    }
    const entries = fs.readdirSync(apiDir, { withFileTypes: true });
    for (const entry of entries) {
        if (!entry.isDirectory())
            continue;
        const candidateFiles = isProduction
            ? ["index.js"]
            : ["index.ts", "index.js"];
        for (const file of candidateFiles) {
            const fullPath = path.join(apiDir, entry.name, file);
            if (fs.existsSync(fullPath)) {
                const mod = await import(pathToFileURL(fullPath).href);
                const handler = mod.default || mod.router;
                if (handler) {
                    app.use(`/api/${entry.name}`, handler);
                }
                break;
            }
        }
    }
}
async function startServer() {
    const app = express();
    const httpServer = http.createServer(app);
    const port = Number(process.env.PORT) || 3000;
    app.use(express.json({ limit: "1mb" }));
    // Mount all /api/* endpoints from the api/ directory
    await mountApiEndpoints(app);
    // Return JSON 404 for unknown /api/* routes before SPA / Vite middlewares
    app.use("/api", (_req, res) => {
        res.status(404).json({ error: "API endpoint not found." });
    });
    // Ensure all /api/* middleware errors (e.g. malformed JSON) return JSON rather than HTML
    app.use("/api", (err, _req, res, _next) => {
        const status = err?.status || err?.statusCode || 500;
        res.status(status).json({
            error: status === 400 ? "Invalid JSON request payload." : "Internal Server Error",
        });
    });
    if (isProduction) {
        // Serve static files built by Vite in dist/
        app.use(express.static(distDir));
        // Fall back to dist/index.html for React Router / SPA routes
        app.use((req, res, next) => {
            if (req.method === "GET" || req.method === "HEAD") {
                res.sendFile(path.join(distDir, "index.html"));
                return;
            }
            next();
        });
    }
    else {
        // Mount Vite dev middleware attached to the HTTP server so WS uses the same port (no 24678 fallback)
        const clientDir = path.join(projectRoot, "client");
        const { createServer: createViteServer } = await import("vite");
        const vite = await createViteServer({
            root: clientDir,
            configFile: path.join(clientDir, "vite.config.ts"),
            server: {
                middlewareMode: true,
                hmr: { server: httpServer },
            },
            appType: "spa",
        });
        app.use(vite.middlewares);
    }
    httpServer.listen(port, "0.0.0.0", () => {
        console.log(`Server running in ${isProduction ? "production" : "development"} mode on http://0.0.0.0:${port}`);
    });
}
startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
