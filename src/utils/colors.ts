export const BLOCK_COLORS: Record<string, string> = {
  I: '#FF6B9D',
  O: '#9B59B6',
  T: '#3498DB',
  L: '#2ECC71',
  J: '#F39C12',
  S: '#E74C3C',
  Z: '#1ABC9C',
};

export const BACKGROUND_COLORS = {
  DAY: { r: 135, g: 206, b: 235 },
  DUSK: { r: 255, g: 140, b: 100 },
  NIGHT: { r: 50, g: 30, b: 80 },
};

export function interpolateColor(
  t: number,
  from: { r: number; g: number; b: number },
  to: { r: number; g: number; b: number }
): { r: number; g: number; b: number } {
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  };
}

export function getBackgroundColor(
  heightRatio: number
): { r: number; g: number; b: number } {
  const clamped = Math.max(0, Math.min(1, heightRatio));
  if (clamped < 0.5) {
    const t = clamped * 2;
    return interpolateColor(t, BACKGROUND_COLORS.DAY, BACKGROUND_COLORS.DUSK);
  } else {
    const t = (clamped - 0.5) * 2;
    return interpolateColor(t, BACKGROUND_COLORS.DUSK, BACKGROUND_COLORS.NIGHT);
  }
}

export function rgbToString(color: { r: number; g: number; b: number }): string {
  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}
