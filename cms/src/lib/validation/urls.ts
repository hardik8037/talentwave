const DANGEROUS_PROTOCOL_PATTERN = /^\s*(?:javascript|data|vbscript):/i;

const ALLOWED_SAFE_EMBED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "vimeo.com",
  "www.loom.com",
  "loom.com",
]);

/**
 * Validates editorial links (relative paths, anchors, http(s), mailto, tel) and rejects active script schemes.
 */
export function validateSafeHref(value: unknown): true | string {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return "URL must be a string.";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }

  if (DANGEROUS_PROTOCOL_PATTERN.test(trimmed)) {
    return "Unsafe URL scheme is not permitted.";
  }

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return true;
    }
    return "URL protocol must be https, http, mailto, tel, or a relative path.";
  } catch {
    return "Enter a valid absolute URL (https://...) or relative path (/contact).";
  }
}

/**
 * Validates allowlisted HTTPS video/presentation embed URLs (YouTube, Vimeo, Loom).
 */
export function validateSafeEmbedUrl(value: unknown): true | string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return "Embed URL is required.";
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") {
      return "Embed URL must use HTTPS.";
    }
    if (!ALLOWED_SAFE_EMBED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return "Embed URL must be hosted on an allowlisted provider (YouTube, Vimeo, or Loom).";
    }
    return true;
  } catch {
    return "Please enter a valid HTTPS embed URL.";
  }
}
