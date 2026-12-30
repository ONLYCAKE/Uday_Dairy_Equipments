import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID, createHash } from "node:crypto";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export interface StoredMedia {
  providerKey: string;
  url: string;
}

/**
 * Validates image magic bytes for JPEG, PNG, and WebP.
 * Rejects SVG, HTML, scripts, or spoofed MIME types.
 */
export function detectImageType(buffer: Buffer): "jpg" | "png" | "webp" | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

function signCloudinaryParams(params: Record<string, string>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(`${sorted}${apiSecret}`).digest("hex");
}

export async function uploadProductImage(
  buffer: Buffer,
  productId: string
): Promise<StoredMedia> {
  if (buffer.length === 0 || buffer.length > MAX_FILE_BYTES) {
    throw new Error("Image must be between 1 byte and 5 MB");
  }

  const ext = detectImageType(buffer);
  if (!ext) {
    throw new Error("Unsupported image format. Only JPEG, PNG, and WebP are allowed.");
  }

  const provider = process.env.MEDIA_STORAGE_PROVIDER || "local";
  if (process.env.NODE_ENV === "production" && provider === "local") {
    throw new Error(
      "Local media storage is disabled in production. Configure MEDIA_STORAGE_PROVIDER=cloudinary."
    );
  }

  const key = `products/${productId}/${randomUUID()}.${ext}`;

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error("Cloudinary credentials are not configured");
    }

    const timestamp = String(Math.floor(Date.now() / 1000));
    const publicId = key.replace(/\.[^.]+$/, "");
    const signature = signCloudinaryParams({ public_id: publicId, timestamp }, apiSecret);

    const form = new FormData();
    const mime = ext === "jpg" ? "image/jpeg" : ext === "png" ? "image/png" : "image/webp";
    form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }), `${randomUUID()}.${ext}`);
    form.append("api_key", apiKey);
    form.append("timestamp", timestamp);
    form.append("public_id", publicId);
    form.append("signature", signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: form,
    });

    if (!res.ok) {
      throw new Error(`Cloudinary upload failed with HTTP ${res.status}`);
    }

    const data = (await res.json()) as { secure_url?: string; public_id?: string };
    if (!data.secure_url || !data.public_id) {
      throw new Error("Cloudinary response missing secure_url");
    }

    return {
      providerKey: data.public_id,
      url: data.secure_url,
    };
  }

  // Local dev/test persistent storage adapter
  const uploadDir = path.join(process.cwd(), "public", "uploads", "products", productId);
  await mkdir(uploadDir, { recursive: true });
  const filename = path.basename(key);
  await writeFile(path.join(uploadDir, filename), buffer);

  return {
    providerKey: key,
    url: `/uploads/${key}`,
  };
}

export async function deleteStoredImage(providerKey: string): Promise<void> {
  const provider = process.env.MEDIA_STORAGE_PROVIDER || "local";

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = signCloudinaryParams({ public_id: providerKey, timestamp }, apiSecret);

    const form = new FormData();
    form.append("public_id", providerKey);
    form.append("api_key", apiKey);
    form.append("timestamp", timestamp);
    form.append("signature", signature);

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body: form,
    }).catch(() => {});
    return;
  }

  const filePath = path.join(process.cwd(), "public", "uploads", providerKey);
  try {
    await unlink(filePath);
  } catch {
    // Ignore if already removed
  }
}
