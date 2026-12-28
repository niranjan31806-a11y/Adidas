export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export const POINTS_THRESHOLD = 1000;
export const POINTS_REWARD = 50;
export const FREE_SHIPPING_THRESHOLD = 1500;
export const STANDARD_SHIPPING_FEE = 149;
export const EXPRESS_SHIPPING_FEE = 299;

/**
 * Returns a clean CSS filter for the base photo so brightness/contrast shifts
 * noticeably when switching swatches.
 */
export function getColorImageStyle(hex = '', colorIndex = 0) {
  if (colorIndex === 0) return { filter: 'none' };
  const h = (hex || '').toLowerCase();
  if (['#e5e5e5', '#f0f0f0', '#f3f3f3', '#f5f5f5', '#f2f0ec', '#e8e6e1'].includes(h)) {
    return { filter: 'brightness(1.18) contrast(0.92)' };
  }
  if (['#111111', '#141414', '#1a1a1a', '#1f1f1f', '#1c1c1c', '#121212', '#0d0d0d'].includes(h)) {
    return { filter: 'brightness(0.76) contrast(1.22)' };
  }
  return { filter: 'contrast(1.06) brightness(0.96)' };
}

/**
 * Returns an unmistakable flat solid tint overlay style for product color variants
 * using mix-blend-mode (zero gradients).
 */
export function getColorOverlayStyle(hex = '', colorIndex = 0) {
  if (colorIndex === 0 || !hex) {
    return null;
  }
  const h = hex.toLowerCase();
  // Pure light/white variants rely on brightness shift + subtle crisp cool tint
  if (['#f0f0f0', '#f3f3f3', '#f5f5f5', '#f2f0ec', '#e8e6e1'].includes(h)) {
    return {
      backgroundColor: '#d9e0e6',
      mixBlendMode: 'multiply',
      opacity: 0.22,
    };
  }
  return {
    backgroundColor: hex,
    mixBlendMode: 'color',
    opacity: 0.85,
  };
}
