"use client";

/**
 * Prepares a photo in the browser before upload: resizes very large phone
 * photos so they fit under the upload limit. The server then checks the file,
 * cleans it and compresses it properly, so this step is about speed, not safety.
 */
const MAX_EDGE = 2400;
const MAX_UPLOAD = 4 * 1024 * 1024;

export async function shrinkForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP).");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    if (file.size <= MAX_UPLOAD) return file; // let the server try
    throw new Error("This photo could not be read. Please use a JPG or PNG.");
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= MAX_UPLOAD) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // WebP keeps transparency (cut-outs); older Safari falls back to PNG.
  for (const quality of [0.92, 0.82, 0.7]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (blob && blob.size <= MAX_UPLOAD) {
      const ext = blob.type === "image/webp" ? "webp" : "png";
      return new File([blob], `photo.${ext}`, { type: blob.type });
    }
  }
  throw new Error("That photo is too large even after resizing. Please try another one.");
}
