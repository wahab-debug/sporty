import { imageProblem } from './helpers';

/** Longest side in pixels. */
export const LOGO_SIZE = 256;
export const PHOTO_SIZE = 1600;

/**
 * Makes a chosen picture ready for upload: smaller and as WebP, which also removes the location a phone
 * stores in its photos. Animated GIFs, and pictures that would only get bigger, stay as they are.
 * Rejects with a message for the user when the picture cannot be used.
 */
export async function preparePicture(file: File, maxMegabytes: number, maxSide: number): Promise<File> {
  const wrongType = imageProblem(file, Infinity);
  if (wrongType) throw new Error(wrongType);
  const picture = file.type === 'image/gif' ? file : await toWebp(file, maxSide).catch(() => file);
  const tooBig = imageProblem(picture, maxMegabytes);
  if (tooBig) throw new Error(tooBig);
  return picture;
}

async function toWebp(file: File, maxSide: number): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.8));
  // Browsers that cannot write WebP return a PNG instead.
  if (!blob || blob.type !== 'image/webp' || (scale === 1 && blob.size >= file.size)) return file;
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: blob.type });
}
