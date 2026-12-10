import { Router } from "express";
import { Resend } from "resend";
const router = Router();
function escapeHtml(input) {
    return input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function contactHandler(req, res) {
    try {
        const body = req.body;
        const rawName = typeof body?.name === "string" ? body.name.trim() : "";
        const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
        const rawSubject = typeof body?.subject === "string" ? body.subject.trim() : "";
        const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
        if (!rawName || !rawEmail || !rawSubject || !rawMessage) {
            res.status(400).json({
                error: "All input fields (name, email, subject, message) are mandatory.",
            });
            return;
        }
        if (rawName.length > 200 ||
            rawEmail.length > 254 ||
            rawSubject.length > 300 ||
            rawMessage.length > 10000) {
            res.status(400).json({
                error: "Input exceeds maximum allowed length.",
            });
            return;
        }
        if (!EMAIL_REGEX.test(rawEmail) || /[\r\n]/.test(rawEmail) || /[\r\n]/.test(rawSubject)) {
            res.status(400).json({
                error: "Please provide a valid email address and subject.",
            });
            return;
        }
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            if (process.env.NODE_ENV === "production") {
                res.status(503).json({
                    error: "Email service is not configured on the server.",
                });
                return;
            }
            console.log(`[Dev Contact] From: ${rawName} <${rawEmail}> | Subject: ${rawSubject}`);
            res.status(200).json({
                success: true,
                id: `dev-${Date.now()}`,
            });
            return;
        }
        const resend = new Resend(apiKey);
        const safeName = escapeHtml(rawName);
        const safeEmail = escapeHtml(rawEmail);
        const safeSubject = escapeHtml(rawSubject);
        const safeMessage = escapeHtml(rawMessage);
        const data = await resend.emails.send({
            from: "Portfolio Contact <onboarding@resend.dev>",
            to: ["vishal.sharaf.123@gmail.com"],
            replyTo: rawEmail,
            subject: `Portfolio [${rawSubject}]: Message from ${rawName}`,
            html: `
        <div style="font-family: sans-serif; padding: 20px; color: #334155; line-height: 1.6;">
          <h2 style="color: #0284c7; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">New Contact Submission</h2>
          <p><strong>Sender Name:</strong> ${safeName}</p>
          <p><strong>Sender Email:</strong> <a href="mailto:${encodeURIComponent(rawEmail)}">${safeEmail}</a></p>
          <p><strong>Stated Subject:</strong> ${safeSubject}</p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-top: 15px;">
            <p style="margin-top: 0; font-weight: bold; color: #1e293b;">Message Details:</p>
            <p style="white-space: pre-wrap;">${safeMessage}</p>
          </div>
        </div>
      `,
        });
        if (data.error) {
            res.status(502).json({
                error: data.error.message || "Failed to send email.",
            });
            return;
        }
        res.status(200).json({ success: true, id: data.data?.id });
    }
    catch (error) {
        console.error("Contact API error:", error?.message || error);
        res.status(500).json({
            error: "Internal Server Error",
        });
    }
}
router.post("/", contactHandler);
export default router;
