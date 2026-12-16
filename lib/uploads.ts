import "server-only";
import sharp from "sharp";
import { getDb, schema } from "@/db";

/** Vercel rejects request bodies over 4.5 MB, so keep a little under that. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_PIXELS = 40_000_000; // refuses "decompression bomb" images

export type StoredImage = { url: string; width: number; height: number; size: number } | { error: string };

/** Checks the first bytes, so a renamed file can't pass as an image. */
function sniff(bytes: Buffer): "jpeg" | "png" | "webp" | "gif" | null {
  if (bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes[0] === 0x89 && bytes.toString("ascii", 1, 4) === "PNG") return "png";
  if (bytes.toString("ascii", 0, 4) === "GIF8") return "gif";
  return null;
}

/**
 * Validates, cleans and compresses an uploaded image, then stores it.
 *
 * Every upload is fully decoded and drawn again as a fresh WebP file. Only
 * the pixels survive: any hidden data appended to the file, embedded scripts,
 * and camera metadata such as GPS location are thrown away. The result is
 * resized to at most `maxEdge` pixels on its longest side, so pages load fast
 * no matter what was uploaded. Transparent images (cut-outs) keep their
 * transparency.
 */
export async function storeImage(
  file: FormDataEntryValue | null,
  uploadedBy: string | null,
  maxEdge = 1800,
): Promise<StoredImage> {
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo to upload." };
  if (file.size > MAX_UPLOAD_BYTES) return { error: "That photo is too large. Please use one under 4 MB." };

  const input = Buffer.from(await file.arrayBuffer());
  if (!sniff(input)) return { error: "Please upload a JPG, PNG or WebP photo." };

  let output: Buffer;
  let width: number;
  let height: number;
  try {
    const result = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: "error", animated: false })
      .rotate() // apply the phone's orientation before the metadata is dropped
      .resize({ width: maxEdge, height: maxEdge, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78, alphaQuality: 90, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    output = result.data;
    width = result.info.width;
    height = result.info.height;
  } catch (err) {
    console.error("storeImage: could not decode upload", err);
    return { error: "This file could not be read as a photo. Please try another one." };
  }

  try {
    const db = await getDb();
    const [row] = await db
      .insert(schema.uploads)
      .values({ contentType: "image/webp", data: output, size: output.length, width, height, uploadedBy })
      .returning({ id: schema.uploads.id });
    return { url: `/api/uploads/${row.id}`, width, height, size: output.length };
  } catch (err) {
    console.error("storeImage: could not save upload", err);
    return { error: "The photo could not be saved. Please try again." };
  }
}
