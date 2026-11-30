import path from "node:path";
import { APIError } from "payload";
import sharp from "sharp";

export const MAX_MEDIA_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "application/pdf",
] as const;

type AllowedMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

const EXTENSION_BY_MIME: Record<AllowedMimeType, readonly string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/avif": [".avif"],
  "image/gif": [".gif"],
  "application/pdf": [".pdf"],
};

function matchesPrefix(buf: Buffer, bytes: number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) {
    return false;
  }
  return bytes.every((byte, idx) => buf[offset + idx] === byte);
}

/**
 * Inspects file magic bytes independently of browser-provided MIME headers.
 */
export function detectMimeFromMagicBytes(buf: Buffer): AllowedMimeType | null {
  if (buf.length < 12) {
    return null;
  }

  // Reject SVG or XML/HTML masquerading as image
  const headText = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  if (
    headText.startsWith("<svg") ||
    headText.startsWith("<?xml") ||
    headText.startsWith("<!doctype") ||
    headText.startsWith("<html")
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (matchesPrefix(buf, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesPrefix(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }

  // GIF87a / GIF89a
  const gifSig = buf.subarray(0, 6).toString("ascii");
  if (gifSig === "GIF87a" || gifSig === "GIF89a") {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ISO BMFF ftypavif / ftypavis
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
  }

  // PDF: %PDF-
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
}

export interface ValidatedUploadResult {
  detectedMimeType: AllowedMimeType;
  sizeBytes: number;
  width?: number;
  height?: number;
}

/**
 * Enforces file size, extension alignment, magic-byte signature, and image decoding integrity.
 */
export async function validateMediaUploadBuffer(args: {
  buffer: Buffer;
  filename: string;
  declaredMimeType?: string;
}): Promise<ValidatedUploadResult> {
  const { buffer, filename, declaredMimeType } = args;

  if (!buffer || buffer.length === 0) {
    throw new APIError("Uploaded file is empty.", 400, null, true);
  }

  if (buffer.length > MAX_MEDIA_UPLOAD_BYTES) {
    throw new APIError(
      "File exceeds maximum allowed upload size of 5 MB.",
      400,
      null,
      true
    );
  }

  const ext = path.extname(filename).toLowerCase();
  if (ext === ".svg" || declaredMimeType === "image/svg+xml") {
    throw new APIError(
      "SVG uploads are disabled for security reasons. Use PNG, WebP, AVIF, or JPEG.",
      400,
      null,
      true
    );
  }

  const detectedMime = detectMimeFromMagicBytes(buffer);
  if (!detectedMime) {
    throw new APIError(
      "Unsupported or invalid file content. Only verified JPEG, PNG, WebP, AVIF, GIF, and PDF files are permitted.",
      400,
      null,
      true
    );
  }

  const allowedExtensions = EXTENSION_BY_MIME[detectedMime];
  if (!allowedExtensions.includes(ext)) {
    throw new APIError(
      `File extension '${ext || "(none)"}' does not match detected content type '${detectedMime}'.`,
      400,
      null,
      true
    );
  }

  if (
    declaredMimeType &&
    declaredMimeType !== detectedMime &&
    !(declaredMimeType === "image/jpg" && detectedMime === "image/jpeg")
  ) {
    throw new APIError(
      `Declared MIME type '${declaredMimeType}' does not match verified file content '${detectedMime}'.`,
      400,
      null,
      true
    );
  }

  if (detectedMime !== "application/pdf") {
    try {
      const metadata = await sharp(buffer).metadata();
      if (!metadata.width || !metadata.height) {
        throw new Error("Missing image dimensions");
      }
      return {
        detectedMimeType: detectedMime,
        sizeBytes: buffer.length,
        width: metadata.width,
        height: metadata.height,
      };
    } catch {
      throw new APIError(
        "Image content could not be decoded safely as a valid raster image.",
        400,
        null,
        true
      );
    }
  }

  return {
    detectedMimeType: detectedMime,
    sizeBytes: buffer.length,
  };
}
