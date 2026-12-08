/**
 * Asset URL Resolution Utility
 * 
 * Safely resolves local and external asset URLs for production and development.
 * 
 * Prevents protocol-relative URLs (e.g., `//images/...` which browsers interpret as hostnames `https://images/...`).
 * Preserves absolute external URLs (http://, https://, data:, blob:).
 * Normalizes leading slashes and joins with Vite's root base URL (`import.meta.env.BASE_URL`).
 */

/**
 * Normalizes and resolves a generic asset path against Vite's BASE_URL.
 * 
 * @param path - Relative or absolute path, or external URL
 * @returns Fully normalized URL string safe for browser DOM elements
 */
export function resolveAssetUrl(path?: string | null): string {
  if (!path || typeof path !== 'string') {
    return '';
  }

  const trimmed = path.trim();
  if (!trimmed) {
    return '';
  }

  // Preserve absolute external URLs (HTTP, HTTPS, data, blob)
  if (/^(?:https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  // Strip all leading slashes to prevent protocol-relative URLs (e.g. `//images/...`)
  const cleanPath = trimmed.replace(/^\/+/, '');

  // Retrieve Vite's BASE_URL (defaults to '/')
  const rawBase = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  return `${base}${cleanPath}`;
}

/**
 * Normalizes and resolves an image path located in the public `images/` directory.
 * If the provided path already includes the `images/` prefix, it avoids duplicating it.
 * If the path is an external URL, it is preserved as-is.
 * 
 * @param path - Relative image path (e.g. 'skills/azure.png' or 'images/skills/azure.png') or external URL
 * @returns Resolved URL string pointing to the image (e.g. '/images/skills/azure.png')
 */
export function resolveImageUrl(path?: string | null): string {
  if (!path || typeof path !== 'string') {
    return '';
  }

  const trimmed = path.trim();
  if (!trimmed) {
    return '';
  }

  // If already an absolute external URL, return as-is
  if (/^(?:https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  // Strip all leading slashes
  const cleanPath = trimmed.replace(/^\/+/, '');

  // If already starts with images/, resolve as asset URL directly
  if (/^images\//i.test(cleanPath)) {
    return resolveAssetUrl(cleanPath);
  }

  // Otherwise prefix with images/
  return resolveAssetUrl(`images/${cleanPath}`);
}
