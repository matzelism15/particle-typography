export interface SampledPoint {
  originX: number;
  originY: number;
}

export function sampleText(
  text: string,
  canvasWidth: number,
  canvasHeight: number,
  maxParticles = 15000
): SampledPoint[] {
  if (!text.trim()) return [];

  const offscreen = document.createElement('canvas');
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;
  const ctx = offscreen.getContext('2d')!;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Auto-scale font size based on text length
  const lines = wrapText(text, canvasWidth);
  const maxLineLen = Math.max(...lines.map(l => l.length), 1);
  const fontSizeByWidth = canvasWidth / (maxLineLen * 0.65);
  const fontSizeByHeight = canvasHeight / (lines.length * 1.4);
  const fontSize = Math.min(fontSizeByWidth, fontSizeByHeight, canvasHeight * 0.8);

  ctx.font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineHeight = fontSize * 1.2;
  const totalHeight = lines.length * lineHeight;
  const startY = (canvasHeight - totalHeight) / 2 + lineHeight / 2;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], canvasWidth / 2, startY + i * lineHeight);
  }

  const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const pixels = imageData.data;

  // First pass: count candidate pixels to determine density step
  let candidateCount = 0;
  for (let y = 0; y < canvasHeight; y += 2) {
    for (let x = 0; x < canvasWidth; x += 2) {
      const i = (y * canvasWidth + x) * 4;
      if (pixels[i] > 128) candidateCount++;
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
      if (pixels[i] > 128) {
        points.push({ originX: x, originY: y });
      }
    }
  }

  return points;
}

function wrapText(text: string, canvasWidth: number): string[] {
  // For short text, keep on one line
  if (text.length <= 6) return [text];

  // Split into words and distribute across lines
  const words = text.split(/\s+/);
  if (words.length <= 1) return [text];

  const lines: string[] = [];
  let current = '';
  const charsPerLine = Math.max(Math.floor(Math.sqrt(text.length * 2)), 4);

  for (const word of words) {
    if (current && (current.length + word.length + 1) > charsPerLine) {
      lines.push(current);
      current = word;
    } else {
      current = current ? current + ' ' + word : word;
    }
  }
  if (current) lines.push(current);

  return lines;
}
