export interface ImageDimensions {
  width: number;
  height: number;
}

export type ViewMode = "boxes" | "heatmap" | "mask" | "split";
export type AspectMode = "contain" | "stretch";

export interface DiffBox {
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
}

export interface DiffResult {
  width: number;
  height: number;
  boxes: DiffBox[];
  changedPixels: number;
  totalPixels: number;
  durationMs: number;
  sensitivity: number;
  diffData: Uint8Array;
  maskData: Uint8Array;
  alignedBeforeRgba: Uint8ClampedArray | null;
  alignedAfterRgba: Uint8ClampedArray | null;
}

/**
 * Draws a bounding-box, heatmap, or binary-mask view onto `targetCanvas`.
 */
export function renderDiffView(
  targetCanvas: HTMLCanvasElement,
  afterImage: HTMLImageElement,
  result: DiffResult,
  mode: Exclude<ViewMode, "split">
): void {
  const { width, height } = result;
  targetCanvas.width = width;
  targetCanvas.height = height;

  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return;

  if (mode === "mask") {
    const imgData = ctx.createImageData(width, height);
    const out = imgData.data;
    const mask = result.maskData;

    for (let i = 0; i < mask.length; i++) {
      const p = i * 4;
      const on = mask[i] > 0;
      out[p] = on ? 255 : 9;
      out[p + 1] = on ? 255 : 9;
      out[p + 2] = on ? 255 : 11;
      out[p + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);
    return;
  }

  // Paint base After image (or aligned After RGBA buffer if resized/letterboxed)
  if (result.alignedAfterRgba) {
    const baseData = new ImageData(new Uint8ClampedArray(result.alignedAfterRgba), width, height);
    ctx.putImageData(baseData, 0, 0);
  } else {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(afterImage, 0, 0, width, height);
  }

  if (mode === "heatmap") {
    // Dim base image slightly so hot regions stand out cleanly
    ctx.fillStyle = "rgba(9, 9, 11, 0.42)";
    ctx.fillRect(0, 0, width, height);

    const overlayCanvas = document.createElement("canvas");
    overlayCanvas.width = width;
    overlayCanvas.height = height;
    const overlayCtx = overlayCanvas.getContext("2d");

    if (overlayCtx) {
      const heatData = overlayCtx.createImageData(width, height);
      const out = heatData.data;
      const diff = result.diffData;
      const threshold = result.sensitivity;

      for (let i = 0; i < diff.length; i++) {
        const delta = diff[i];
        if (delta <= threshold) continue;

        const norm = Math.min(1, (delta - threshold) / Math.max(1, 255 - threshold));
        const p = i * 4;
        // Amber -> Vermilion -> Bright Red ramp
        out[p] = 239;
        out[p + 1] = Math.round(180 * (1 - norm));
        out[p + 2] = Math.round(40 * (1 - norm));
        out[p + 3] = Math.round(120 + 125 * norm);
      }

      overlayCtx.putImageData(heatData, 0, 0);
      ctx.drawImage(overlayCanvas, 0, 0);
    }
  }

  // Draw crisp bounding boxes (full weight in "boxes", subtle outline in "heatmap")
  const strokeWidth = Math.max(2, Math.round(Math.min(width, height) / 420));
  ctx.lineWidth = strokeWidth;

  for (const box of result.boxes) {
    if (mode === "boxes") {
      ctx.fillStyle = "rgba(239, 68, 68, 0.08)";
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeStyle = "#ef4444";
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    } else {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    }
  }
}

/**
 * Checks whether two image dimensions have noticeably different aspect ratios.
 */
export function hasAspectRatioMismatch(
  a: ImageDimensions | null,
  b: ImageDimensions | null
): boolean {
  if (!a || !b || a.height === 0 || b.height === 0) return false;
  const ratioA = a.width / a.height;
  const ratioB = b.width / b.height;
  return Math.abs(ratioA - ratioB) > 0.015;
}

/**
 * Formats a pixel dimension pair into a simplified readable aspect ratio label (e.g. 16:9).
 */
export function formatAspectRatio(dim: ImageDimensions): string {
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  const d = gcd(dim.width, dim.height);
  const w = Math.round(dim.width / d);
  const h = Math.round(dim.height / d);
  if (w > 32 || h > 32) {
    return `${(dim.width / dim.height).toFixed(2)}:1`;
  }
  return `${w}:${h}`;
}
