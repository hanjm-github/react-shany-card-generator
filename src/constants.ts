import nBackgroundUrl from "./assets/n.png";
import rBackgroundUrl from "./assets/r.png";
import srBackgroundUrl from "./assets/sr.png";
import ssrBackgroundUrl from "./assets/ssr.png";
import urBackgroundUrl from "./assets/ur.png";
import type { ShanyCardRarityName } from "./types";

/**
 * Fixed width, in source pixels, of the original card-name layer.
 */
export const CARD_NAME_WIDTH = 444;

/**
 * Fixed height, in source pixels, of the original card-name layer.
 */
export const CARD_NAME_HEIGHT = 198;

/**
 * Capture multiplier used by the original simple build before downscaling.
 */
export const ORIGINAL_CAPTURE_SCALE = 2;

/**
 * Default internal capture multiplier used by this package for cleaner text.
 */
export const DEFAULT_NAME_CAPTURE_SCALE = 4;

/**
 * Rarity order used for the original numeric rarity mapping: 1=N through 5=UR.
 */
export const RARITY_ORDER = ["n", "r", "sr", "ssr", "ur"] as const;

/**
 * Bundler-resolved background images for each supported rarity name.
 */
export const RARITY_BACKGROUND_URLS: Readonly<
  Record<ShanyCardRarityName, string>
> = {
  n: nBackgroundUrl,
  r: rBackgroundUrl,
  sr: srBackgroundUrl,
  ssr: ssrBackgroundUrl,
  ur: urBackgroundUrl
};

/**
 * Google Fonts stylesheet URL for the card-name text face.
 */
export const NANUM_GOTHIC_LINK_HREF =
  "https://fonts.googleapis.com/css2?family=Nanum+Gothic&display=swap";

/**
 * Font-face rule for the idol-name text face.
 */
export const GOSAN_FONT_FACE_CSS = `@font-face {
  font-family: 'Gosan';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-10@1.0/Gosanja.woff') format('woff');
  font-weight: normal;
  font-display: swap;
}`;

/**
 * Runtime CSS injected by React components and font/runtime helper functions.
 */
export const SHANY_CARD_RUNTIME_CSS = `
.rscg-name-layer {
  width: ${CARD_NAME_WIDTH}px;
  height: ${CARD_NAME_HEIGHT}px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  overflow: hidden;
  background-repeat: no-repeat;
  background-position: 0 0;
  background-size: ${CARD_NAME_WIDTH}px ${CARD_NAME_HEIGHT}px;
}

.rscg-name-layer svg {
  display: block;
}

.rscg-card {
  font-family: "Nanum Gothic", "나눔고딕", sans-serif;
  font-weight: bold;
  font-size: 20pt;
  transform: scale(0.9, 1) translateX(10%);
}

.rscg-idol {
  font-family: "Gosan", "Gosanja", sans-serif;
  font-size: 32pt;
  letter-spacing: -2px;
  transform: scale(1, 1.1);
}

.rscg-first {
  font-size: 44pt;
}

.rscg-after {
  font-size: 38pt;
}

.rscg-generator {
  display: grid;
  gap: 12px;
  max-width: 760px;
  color: #111827;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.rscg-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
}

.rscg-field {
  display: grid;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
}

.rscg-field input,
.rscg-field select {
  min-height: 34px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 6px 8px;
  font: inherit;
  font-weight: 400;
  background: #fff;
}

.rscg-preview {
  position: relative;
  width: fit-content;
  max-width: 100%;
  overflow: auto;
}

.rscg-composite-preview {
  position: relative;
  width: fit-content;
  max-width: 100%;
  line-height: 0;
}

.rscg-composite-preview img {
  display: block;
  max-width: min(100%, 720px);
  height: auto;
}

.rscg-preview-overlay {
  position: absolute;
  transform-origin: top left;
}

.rscg-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rscg-actions button {
  min-height: 34px;
  border: 1px solid #94a3b8;
  border-radius: 6px;
  padding: 6px 10px;
  background: #fff;
  color: #0f172a;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.rscg-actions button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.rscg-error {
  color: #b91c1c;
  font-size: 13px;
}
`;

/**
 * Raw SVG definitions shared by DOM-based name-layer construction.
 */
export const NAME_SVG_DEFS = `
<defs>
  <linearGradient id="ur" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="20%" stop-color="#ff9c30" />
    <stop offset="50%" stop-color="#c164f7" />
    <stop offset="80%" stop-color="#1e9ef6" />
  </linearGradient>
  <linearGradient id="ssr" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="20%" stop-color="#ff9c30" />
    <stop offset="50%" stop-color="#c164f7" />
    <stop offset="80%" stop-color="#1e9ef6" />
  </linearGradient>
  <linearGradient id="sr" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#fe8a00" />
    <stop offset="100%" stop-color="#e16600" />
  </linearGradient>
  <linearGradient id="r" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#928ac6" />
    <stop offset="100%" stop-color="#4a528c" />
  </linearGradient>
  <linearGradient id="n" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#aea28e" />
    <stop offset="100%" stop-color="#625a4c" />
  </linearGradient>
  <linearGradient id="outline-ur" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="20%" stop-color="#ffe372" />
    <stop offset="50%" stop-color="#f387e3" />
    <stop offset="80%" stop-color="#6bd6fe" />
  </linearGradient>
  <linearGradient id="outline-ssr" x1="10%" x2="90%" y1="0%" y2="100%">
    <stop offset="20%" stop-color="#ffe372" />
    <stop offset="50%" stop-color="#f387e3" />
    <stop offset="80%" stop-color="#6bd6fe" />
  </linearGradient>
  <linearGradient id="outline-sr" x1="0" x2="0%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#ffc320" />
    <stop offset="100%" stop-color="#ff8d1e" />
  </linearGradient>
  <linearGradient id="outline-r" x1="0" x2="0%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#dbd2fb" />
    <stop offset="100%" stop-color="#6174b4" />
  </linearGradient>
  <linearGradient id="outline-n" x1="0" x2="0%" y1="0%" y2="100%">
    <stop offset="0%" stop-color="#cabeac" />
    <stop offset="100%" stop-color="#98886e" />
  </linearGradient>
  <filter
    id="drop-shadow"
    filterUnits="objectBoundingBox"
    x="-10%"
    y="-10%"
    width="150%"
    height="150%"
  >
    <feGaussianBlur in="SourceAlpha" stdDeviation="0.9" result="blur" />
    <feComponentTransfer in="blur" result="opacityBlurOffset">
      <feFuncA type="table" tableValues="0 .8 .8 .8 .8 .8 .8 .8 .8" />
    </feComponentTransfer>
    <feComponentTransfer in="opacityBlurOffset" result="alphaBlur">
      <feFuncA type="linear" slope="0.7" />
    </feComponentTransfer>
    <feOffset in="alphaBlur" dx="3" dy="4" result="offsetBlur" />
    <feMerge>
      <feMergeNode in="offsetBlur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
</defs>`;
