/**
 * Shared client-side canvas export helpers (Blob URL download + PNG File for Web Share).
 */
export function canvasToPngBlob(canvas) {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } else {
      resolve(null);
    }
  });
}

export async function triggerCanvasDownload(canvas, filename) {
  const blob = await canvasToPngBlob(canvas);
  if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

export function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function fitCanvasText(ctx, text, maxWidth) {
  const raw = String(text || '');
  if (ctx.measureText(raw).width <= maxWidth) return raw;
  let s = raw;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1);
  }
  return `${s}…`;
}

export function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else if (!current) {
      if (lines.length === maxLines - 1) {
        lines.push(fitCanvasText(ctx, words.slice(i).join(' '), maxWidth));
        return lines;
      }
      lines.push(fitCanvasText(ctx, w, maxWidth));
    } else if (lines.length === maxLines - 1) {
      lines.push(fitCanvasText(ctx, `${current} ${words.slice(i).join(' ')}`, maxWidth));
      return lines;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(fitCanvasText(ctx, current, maxWidth));
  return lines;
}

export function drawDropPath(ctx, cx, cy, scale) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - 38 * scale);
  ctx.bezierCurveTo(
    cx, cy - 38 * scale,
    cx - 26 * scale, cy - 6 * scale,
    cx - 26 * scale, cy + 12 * scale
  );
  ctx.arc(cx, cy + 12 * scale, 26 * scale, Math.PI, 0, true);
  ctx.bezierCurveTo(
    cx + 26 * scale, cy - 6 * scale,
    cx, cy - 38 * scale,
    cx, cy - 38 * scale
  );
  ctx.closePath();
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
