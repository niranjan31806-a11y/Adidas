import { useEffect, useState } from 'react';

const colorCache = new Map();

function hexToRgb(hex) {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length !== 6) return { r: 30, g: 30, b: 30 };
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Recolors ONLY the foreground product pixels on an offscreen canvas,
 * preserving the studio background (#F2F2F2 / white) untouched along with
 * fabric folds, knit texture, shadows, and bright highlights.
 */
function recolorProductPixels(img, targetHex) {
  const maxDim = 640;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  // Sample average studio background color from the 4 corners
  const sampleIdx = (x, y) => (y * w + x) * 4;
  const corners = [
    sampleIdx(2, 2),
    sampleIdx(w - 3, 2),
    sampleIdx(2, h - 3),
    sampleIdx(w - 3, h - 3),
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  corners.forEach((i) => {
    bgR += d[i];
    bgG += d[i + 1];
    bgB += d[i + 2];
  });
  bgR /= corners.length;
  bgG /= corners.length;
  bgB /= corners.length;

  const target = hexToRgb(targetHex);
  const targetLum = (0.299 * target.r + 0.587 * target.g + 0.114 * target.b) / 255;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    // Distance from sampled studio background
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    const bgDist = Math.sqrt(dr * dr + dg * dg + db * db);

    // Keep background AND soft neutral cast shadows completely untouched
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (bgDist < 28 || (lum > 0.87 && bgDist < 48)) {
      continue;
    }

    // Smooth blend factor near product edges to avoid harsh halos
    const edgeFactor = Math.min(1, Math.max(0, (bgDist - 28) / 26));

    // Preserve natural fabric shading/texture by modulating target color with pixel luminance
    // Lift very dark garment pixels slightly so chosen hues remain clearly visible
    const liftedLum = lum < 0.35 ? 0.32 + lum * 0.85 : Math.min(1, lum * 1.05);
    const shade = targetLum > 0.7 ? 0.55 + liftedLum * 0.48 : 0.42 + liftedLum * 0.88;

    const nr = Math.min(255, Math.max(0, Math.round(target.r * shade)));
    const ng = Math.min(255, Math.max(0, Math.round(target.g * shade)));
    const nb = Math.min(255, Math.max(0, Math.round(target.b * shade)));

    const blend = 0.84 * edgeFactor;
    d[i] = Math.round(r * (1 - blend) + nr * blend);
    d[i + 1] = Math.round(g * (1 - blend) + ng * blend);
    d[i + 2] = Math.round(b * (1 - blend) + nb * blend);
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.9);
}

export default function ProductImage({
  src,
  alt,
  colorHex = '',
  colorIndex = 0,
  className = '',
  loading = 'lazy',
}) {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    if (!src || colorIndex === 0 || !colorHex) {
      setResolvedSrc(src);
      return;
    }

    const cacheKey = `${src}__${colorHex.toLowerCase()}`;
    if (colorCache.has(cacheKey)) {
      setResolvedSrc(colorCache.get(cacheKey));
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const recolored = recolorProductPixels(img, colorHex);
        colorCache.set(cacheKey, recolored);
        setResolvedSrc(recolored);
      } catch {
        // Cross-origin fallback: keep original image cleanly without tinting background
        setResolvedSrc(src);
      }
    };
    img.onerror = () => {
      if (!cancelled) setResolvedSrc(src);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, colorHex, colorIndex]);

  return (
    <img
      src={resolvedSrc || src}
      alt={alt}
      loading={loading}
      className={className}
    />
  );
}
