const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 3 * 1024 * 1024;

/**
 * Shrink a photo before upload: longest side 900 px, JPEG. Phone photos are often
 * 5 MB or more, and a dish thumbnail does not need that.
 */
export async function preparePhoto(file, maxSide = 900, quality = 0.82) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file');
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob) return blob;
  } catch {
    /* fall through to sending the original */
  }
  if (ALLOWED.includes(file.type) && file.size <= MAX_BYTES) return file;
  throw new Error('Could not read that photo. Try a JPEG or PNG under 3 MB.');
}
