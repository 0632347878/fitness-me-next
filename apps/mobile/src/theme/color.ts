// Applies an alpha (0..1) to a "#rrggbb" colour. Mirrors the web
// `color-mix(in srgb, <color> N%, transparent)` used for badges
// (apps/web/src/components/fm/fm.module.css:12).
export function withAlpha(hex: string, alpha: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) {
    throw new Error(`withAlpha expects a #rrggbb colour, got "${hex}"`);
  }
  const value = parseInt(match[1], 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
