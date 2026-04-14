export interface SampledPoint {
  originX: number;
  originY: number;
}

export function sampleImage(
  imageData: string, // base64 data URL
  canvasWidth: number,
  canvasHeight: number,
  maxParticles = 15000
): Promise<SampledPoint[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const offscreen = document.createElement('canvas');
      offscreen.width = canvasWidth;
      offscreen.height = canvasHeight;
      const ctx = offscreen.getContext('2d')!;

      // Clear to black
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Scale image to fit canvas while preserving aspect ratio, with padding
      const padding = 40;
      const availW = canvasWidth - padding * 2;
      const availH = canvasHeight - padding * 2;
      const scale = Math.min(availW / img.width, availH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (canvasWidth - drawW) / 2;
      const offsetY = (canvasHeight - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Convert to grayscale and threshold
      const imageDataObj = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
      const pixels = imageDataObj.data;

      // First pass: count bright pixels at step 2
      let candidateCount = 0;
      for (let y = 0; y < canvasHeight; y += 2) {
        for (let x = 0; x < canvasWidth; x += 2) {
          const i = (y * canvasWidth + x) * 4;
          // Grayscale brightness
          const brightness = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
          if (brightness > 50) candidateCount++;
        }
      }

      // Calculate step to stay under maxParticles
      let step = 2;
      if (candidateCount > maxParticles) {
        step = Math.ceil(Math.sqrt(candidateCount / maxParticles) * 2);
      }

      const points: SampledPoint[] = [];
      for (let y = 0; y < canvasHeight; y += step) {
        for (let x = 0; x < canvasWidth; x += step) {
          const i = (y * canvasWidth + x) * 4;
          const brightness = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
          if (brightness > 50) {
            points.push({ originX: x, originY: y });
          }
        }
      }

      resolve(points);
    };

    img.onerror = () => resolve([]);
    img.src = imageData;
  });
}
