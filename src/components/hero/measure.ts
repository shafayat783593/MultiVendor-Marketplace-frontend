/**
 * Finds where the shoe is inside a transparent PNG/WebP, so that the admin
 * does not have to type the crop numbers by hand. Returns values from 0 to 1.
 */
export async function measureImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;

  // a small copy is enough to find the edges, and it is much faster
  const scale = Math.min(1, 600 / width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return { width, height, bbox: [0, 0, 1, 1] as [number, number, number, number] };
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;

  let left = canvas.width;
  let top = canvas.height;
  let right = 0;
  let bottom = 0;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const alpha = pixels[(y * canvas.width + x) * 4 + 3] as number;
      if (alpha < 16) continue; // transparent
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  if (right <= left || bottom <= top)
    return { width, height, bbox: [0, 0, 1, 1] as [number, number, number, number] };

  const bbox: [number, number, number, number] = [
    left / canvas.width,
    top / canvas.height,
    right / canvas.width,
    bottom / canvas.height,
  ];
  return { width, height, bbox };
}
