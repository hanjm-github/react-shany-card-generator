import type { ReactElement } from "react";

/**
 * Shared SVG gradients and drop shadow used by the React name-layer preview.
 */
export function NameSvgDefs(): ReactElement {
  return (
    <defs>
      <linearGradient id="ur" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="20%" stopColor="#ff9c30" />
        <stop offset="50%" stopColor="#c164f7" />
        <stop offset="80%" stopColor="#1e9ef6" />
      </linearGradient>
      <linearGradient id="ssr" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="20%" stopColor="#ff9c30" />
        <stop offset="50%" stopColor="#c164f7" />
        <stop offset="80%" stopColor="#1e9ef6" />
      </linearGradient>
      <linearGradient id="sr" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#fe8a00" />
        <stop offset="100%" stopColor="#e16600" />
      </linearGradient>
      <linearGradient id="r" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#928ac6" />
        <stop offset="100%" stopColor="#4a528c" />
      </linearGradient>
      <linearGradient id="n" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#aea28e" />
        <stop offset="100%" stopColor="#625a4c" />
      </linearGradient>
      <linearGradient id="outline-ur" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="20%" stopColor="#ffe372" />
        <stop offset="50%" stopColor="#f387e3" />
        <stop offset="80%" stopColor="#6bd6fe" />
      </linearGradient>
      <linearGradient id="outline-ssr" x1="10%" x2="90%" y1="0%" y2="100%">
        <stop offset="20%" stopColor="#ffe372" />
        <stop offset="50%" stopColor="#f387e3" />
        <stop offset="80%" stopColor="#6bd6fe" />
      </linearGradient>
      <linearGradient id="outline-sr" x1="0" x2="0%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#ffc320" />
        <stop offset="100%" stopColor="#ff8d1e" />
      </linearGradient>
      <linearGradient id="outline-r" x1="0" x2="0%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#dbd2fb" />
        <stop offset="100%" stopColor="#6174b4" />
      </linearGradient>
      <linearGradient id="outline-n" x1="0" x2="0%" y1="0%" y2="100%">
        <stop offset="0%" stopColor="#cabeac" />
        <stop offset="100%" stopColor="#98886e" />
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
    </defs>
  );
}
