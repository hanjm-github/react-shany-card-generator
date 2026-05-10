This program was created by referencing [Gnbrkm41](https://github.com/Gnbrkm41)'s [shany-card-name-generator](https://github.com/Gnbrkm41/shany-card-name-generator), which is a fork of [PortalCube](https://github.com/PortalCube)'s [shany-card-name-generator](https://github.com/PortalCube/shany-card-name-generator).


---

<p align="center">
  <a href="./README.md">한국어</a> |
  <a href="./README_EN.md">English</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/react-shany-card-generator"><img alt="npm package" src="https://img.shields.io/badge/npm-react--shany--card--generator-cb3837?logo=npm&logoColor=white"></a>
  <a href="./package.json"><img alt="version 0.0.1" src="https://img.shields.io/badge/version-0.0.1-2f80ed"></a>
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green"></a>
  <a href="https://react.dev/"><img alt="React 18.2+ or 19+" src="https://img.shields.io/badge/React-18.2%2B%20%7C%2019%2B-61dafb?logo=react&logoColor=061a23"></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript 5.8" src="https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white"></a>
</p>

# react-shany-card-generator

React/TypeScript module for generating Shiny Colors-style idol card name images in the browser.

This package ports the `shany-card-name-generator` simple build behavior into a browser module. It keeps the original 444x198 name layer, rarity backgrounds, SVG gradients, drop shadow, first-letter idol-name styling, and text-box transform calculation.

## Install

```bash
npm install react-shany-card-generator
```

`react` and `react-dom` are peer dependencies. The module is distributed as ESM, CommonJS, and TypeScript declarations from the package root.

## Runtime Requirements

Preview and export APIs require a browser-like DOM. The renderer depends on SVG layout measurement through `getBBox()`, web font loading through `document.fonts`, `html-to-image` capture, canvas drawing, and `HTMLCanvasElement.toBlob()`.

The package is not a server-side renderer. React components can be imported in an SSR project, but actual preview/export work must run in a browser environment.

## Quick Start

### React Preview

```tsx
import { ShanyCardGenerator, ShanyCardPreview } from "react-shany-card-generator";

export function Story() {
  return (
    <ShanyCardPreview
      mode="name-only"
      rarity="ssr"
      idolName="Generator Tool"
      cardName="Shinycolors Card Name"
    />
  );
}

export function FullGeneratorStory() {
  return <ShanyCardGenerator />;
}
```

`ShanyCardGenerator` is a reusable component, not an app page. It includes upload, rarity/name inputs, preview, quality control, position controls for composite mode, and PNG/JPG/WebP download buttons.

### Rendering API

```ts
import {
  downloadCardNameImage,
  downloadShanyCardImage,
  renderCardNameBlob,
  renderShanyCardBlob
} from "react-shany-card-generator";

await renderCardNameBlob(
  {
    rarity: 4,
    idolName: "Generator Tool",
    cardName: "Shinycolors Card Name"
  },
  {
    format: "png",
    captureScale: 2
  }
);

await renderShanyCardBlob(
  {
    cardImage: file,
    rarity: "ssr",
    idolName: "Generator Tool",
    cardName: "Shinycolors Card Name"
  },
  {
    format: "webp",
    quality: 0.92,
    namePosition: { x: 0, y: 0, scale: 1 }
  }
);

await downloadCardNameImage(
  {
    rarity: "ur",
    idolName: "Generator Tool",
    cardName: "Shinycolors Card Name"
  },
  {
    format: "png",
    filename: "name-layer.png"
  }
);
```

## Web Fonts

The module injects the requested web fonts when a preview or render function runs:

```html
<link href="https://fonts.googleapis.com/css2?family=Nanum+Gothic&display=swap" rel="stylesheet">
```

```css
@font-face {
  font-family: 'Gosan';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-10@1.0/Gosanja.woff') format('woff');
  font-weight: normal;
  font-display: swap;
}
```

You can also call `ensureShanyCardFontElements()` yourself before rendering.

## Module API Reference

### React Components

| API | Description |
| --- | --- |
| `ShanyCardGenerator(props)` | Full control surface for editing text, choosing mode/rarity, previewing output, and downloading PNG/JPG/WebP images. |
| `ShanyCardPreview(props)` | Live preview for either the generated name layer or a card image with the name layer overlaid. |
| `ShanyCardNameLayer(props)` | Fixed 444x198 React rendering of the generated name layer. |
| `useShanyCardRuntime(loadFonts?)` | Injects package runtime CSS and, when requested, the required font elements. |

#### `ShanyCardGeneratorProps`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialMode` | `ShanyCardMode` | `"name-only"` | Initial mode for the generator UI. |
| `initialRarity` | `ShanyCardRarity` | `"ssr"` | Initial rarity background and gradient. |
| `initialIdolName` | `string` | `"Generator Tool"` | Initial idol-name text. |
| `initialCardName` | `string` | `"Shinycolors Card Name"` | Initial card-name text. |
| `initialQuality` | `number` | `0.92` | Initial JPEG/WebP encoder quality. |
| `onChange` | `(state: ShanyCardGeneratorState) => void` | `undefined` | Receives the full generator state after each control change. |

The component owns its internal state after initialization. It emits resolved state snapshots through `onChange`, including mode, rarity, text, card image, name position, and quality.

#### `ShanyCardPreviewProps`

`ShanyCardPreviewProps` extends `ShanyCardTextInput` and accepts normal `HTMLDivElement` attributes except `children`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Required | Rarity background and SVG gradient variant. |
| `idolName` | `string` | Required | Idol name rendered with first-letter emphasis. |
| `cardName` | `string` | Required | Card name rendered above the idol name. |
| `mode` | `"name-only" \| "composite"` | `"name-only"` | Preview mode. |
| `cardImage` | `Blob \| string \| null` | `undefined` | Base image used in composite mode. String values are used as image URLs. |
| `namePosition` | `ShanyCardNamePosition` | `{ x: 0, y: 0, scale: 1 }` | Source-image pixel placement for the name layer in composite mode. |

If `mode` is `"composite"` but `cardImage` is missing, the preview falls back to the name-only layer.

#### `ShanyCardNameLayerProps`

`ShanyCardNameLayerProps` extends `ShanyCardTextInput` and accepts normal `HTMLDivElement` attributes except `children`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Required | Rarity background and SVG gradient variant. |
| `idolName` | `string` | Required | Idol name rendered with first-letter emphasis. |
| `cardName` | `string` | Required | Card name rendered above the idol name. |
| `hideUntilMeasured` | `boolean` | `false` | Hides SVG text until browser measurement has produced final transforms. |

The rendered layer is always based on the original 444x198 source size.

### Rendering and Download APIs

| API | Signature | Description |
| --- | --- | --- |
| `createCardNameLayerElement` | `(input: ShanyCardTextInput) => HTMLDivElement` | Creates the DOM element used by canvas rendering. |
| `updateCardNameLayerTransform` | `(layer: HTMLElement) => void` | Measures SVG text groups and applies the original transform calculation. |
| `renderCardNameCanvas` | `(input, options?) => Promise<HTMLCanvasElement>` | Renders the name-only layer to a canvas. |
| `renderShanyCardCanvas` | `(input, options?) => Promise<HTMLCanvasElement>` | Renders a base card image with the generated name layer composited on top. |
| `canvasToBlob` | `(canvas, options?) => Promise<ShanyCardBlobResult>` | Encodes a canvas with format, quality, and JPEG background handling. |
| `renderCardNameBlob` | `(input, options?) => Promise<ShanyCardBlobResult>` | Renders and encodes the name-only layer. |
| `renderShanyCardBlob` | `(input, options?) => Promise<ShanyCardBlobResult>` | Renders and encodes a composite image. |
| `downloadBlob` | `(blob, filename) => void` | Triggers a browser download for an existing Blob. |
| `downloadCardNameImage` | `(input, options?) => Promise<void>` | Renders and downloads the name-only layer. |
| `downloadShanyCardImage` | `(input, options?) => Promise<void>` | Renders and downloads a composite image. |
| `getMimeType` | `(format?) => string` | Maps `png`, `jpg`, `jpeg`, or `webp` to a canvas MIME type. |

All rendering and download APIs require a browser DOM. They can throw when the DOM is unavailable, a rarity value is unsupported, an image source cannot be loaded, a remote font or stylesheet cannot be fetched, a 2D canvas context cannot be created, or canvas encoding fails.

### Input Types

#### `ShanyCardTextInput`

| Field | Type | Description |
| --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Rarity background and gradient variant. |
| `idolName` | `string` | Idol name rendered with first-letter emphasis. |
| `cardName` | `string` | Card name rendered above the idol name. |

#### `ShanyCardCompositeInput`

Extends `ShanyCardTextInput`.

| Field | Type | Description |
| --- | --- | --- |
| `cardImage` | `ShanyCardImageSource` | Base card artwork or image data. |

`ShanyCardImageSource` accepts `string`, `Blob`, `HTMLImageElement`, `HTMLCanvasElement`, or `ImageBitmap`.

#### `ShanyCardNamePosition`

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `number` | Required | Horizontal top-left position of the 444x198 name layer in source-image pixels. |
| `y` | `number` | Required | Vertical top-left position of the 444x198 name layer in source-image pixels. |
| `scale` | `number` | `1` | Scale applied to the 444x198 name layer before compositing. |

Composite preview and export both interpret `x` and `y` in the original source image coordinate space. The preview converts those values to displayed image size automatically.

### Export Options

#### `ShanyCardExportOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `format` | `"png" \| "jpg" \| "jpeg" \| "webp"` | `"png"` | Output encoder format. |
| `quality` | `number` | `0.92` | JPEG/WebP encoder quality passed to the browser canvas API. |
| `scale` | `number` | `1` | Output bitmap multiplier. The original simple build output is scale 1. |
| `captureScale` | `number` | `4` | Minimum internal capture multiplier for the name layer. |
| `backgroundColor` | `string` | `"#ffffff"` for JPEG | Fill color used before alpha-less JPEG export. |

The original simple build captured at 2x and resized to 444x198. This module exports `ORIGINAL_CAPTURE_SCALE` as `2`, but defaults to `DEFAULT_NAME_CAPTURE_SCALE` of `4` for cleaner browser output. Pass `captureScale: 2` when you need the original oversampling level.

`captureScale` is treated as a minimum. In composite mode, the generated name layer is rendered at `namePosition.scale * scale`, so increasing `namePosition.scale` also increases the actual name bitmap resolution instead of stretching a 444x198 layer.

#### `ShanyCardCompositeExportOptions`

Extends `ShanyCardExportOptions`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `namePosition` | `ShanyCardNamePosition` | `{ x: 0, y: 0, scale: 1 }` | Source-image pixel placement for the name layer. |
| `crossOrigin` | `"" \| "anonymous" \| "use-credentials"` | `undefined` | Cross-origin mode used when loading a string URL card image. |

#### Download Options

`ShanyCardDownloadOptions` extends `ShanyCardExportOptions` with `filename?: string`.

`ShanyCardCompositeDownloadOptions` extends `ShanyCardCompositeExportOptions` with `filename?: string`.

Default filenames are generated from `cardName`:

| Helper | Default filename pattern |
| --- | --- |
| `downloadCardNameImage` | `shany-card-name-{cardName}.{ext}` |
| `downloadShanyCardImage` | `shany-card-{cardName}.{ext}` |

Characters that are invalid in common filenames are replaced with `-`. Empty card names fall back to `card`.

### Output Types

#### `ShanyCardBlobResult`

| Field | Type | Description |
| --- | --- | --- |
| `blob` | `Blob` | Encoded image payload. |
| `mimeType` | `string` | MIME type used for encoding. |
| `width` | `number` | Encoded image width in pixels. |
| `height` | `number` | Encoded image height in pixels. |

#### `ShanyCardGeneratorState`

Extends `ShanyCardTextInput`.

| Field | Type | Description |
| --- | --- | --- |
| `mode` | `ShanyCardMode` | Current generator mode. |
| `cardImage` | `File \| Blob \| string \| null` | Current uploaded or URL image for composite mode. |
| `namePosition` | `ShanyCardNamePosition` | Current composite placement controls. |
| `quality` | `number` | Current JPEG/WebP export quality. |

### Rarity API

Supported rarity values follow the original simple build mapping:

| Value | Normalized rarity | Label |
| --- | --- | --- |
| `1` or `"n"` | `"n"` | N |
| `2` or `"r"` | `"r"` | R |
| `3` or `"sr"` | `"sr"` | SR |
| `4` or `"ssr"` | `"ssr"` | SSR |
| `5` or `"ur"` | `"ur"` | UR |

String rarity values are accepted case-insensitively.

| API | Description |
| --- | --- |
| `normalizeRarity(rarity)` | Converts supported rarity input to lowercase `n`, `r`, `sr`, `ssr`, or `ur`. Throws for unsupported values. |
| `getRarityLabel(rarity)` | Returns display labels `N`, `R`, `SR`, `SSR`, or `UR`. |

### Text and Resolution Utilities

| API | Description |
| --- | --- |
| `createIdolNameParts(idolName)` | Splits the idol name into first-letter emphasized parts matching the original renderer. |
| `getOriginalTextBoxTransform(width, height)` | Returns the original SVG group transform for a measured text box. |
| `normalizePositiveScale(scale, fallback)` | Returns a finite positive scale or the fallback value. |
| `getCompositeNameRenderScale(nameScale, outputScale)` | Calculates final name-layer render scale for composite output. |
| `getEffectiveNameCaptureScale(captureScale, nameRenderScale)` | Ensures internal capture scale is at least the visible render scale. |

`createIdolNameParts("Generator Tool")` returns:

```ts
[
  { first: "G", rest: "enerator ", emphasis: "first" },
  { first: "T", rest: "ool ", emphasis: "after" }
]
```

### Font and Runtime Utilities

| API | Description |
| --- | --- |
| `ensureShanyCardRuntimeStyles()` | Injects only package runtime CSS. No-op outside a browser DOM. |
| `ensureShanyCardFontElements()` | Injects runtime CSS plus Nanum Gothic and Gosan font elements. No-op outside a browser DOM. |
| `ensureShanyCardFontsLoaded()` | Ensures font elements exist and waits for the browser font set when available. |

### Constants

| Constant | Value | Description |
| --- | --- | --- |
| `CARD_NAME_WIDTH` | `444` | Fixed source width of the original name layer. |
| `CARD_NAME_HEIGHT` | `198` | Fixed source height of the original name layer. |
| `ORIGINAL_CAPTURE_SCALE` | `2` | Oversampling multiplier used by the original simple build. |
| `DEFAULT_NAME_CAPTURE_SCALE` | `4` | Default internal capture multiplier used by this package. |
| `RARITY_ORDER` | `["n", "r", "sr", "ssr", "ur"]` | Numeric rarity mapping order. |
| `RARITY_BACKGROUND_URLS` | `Record<ShanyCardRarityName, string>` | Bundler-resolved background image URLs. |
| `NANUM_GOTHIC_LINK_HREF` | Google Fonts URL | Stylesheet URL for Nanum Gothic. |
| `GOSAN_FONT_FACE_CSS` | CSS string | Font-face rule for Gosan. |
| `SHANY_CARD_RUNTIME_CSS` | CSS string | Runtime styles injected by components and helpers. |

## Storybook

Run Storybook to test the module in isolation:

```bash
npm run storybook
```

Build the static Storybook bundle:

```bash
npm run build-storybook
```

Included stories:

- `Name Layer`: the original 444x198 card-name layer.
- `Name Only Preview`: name-only mode preview.
- `Composite Preview`: sample card-photo composition with adjustable name layer positioning in code.
- `Full Generator`: upload, input, preview, quality, position, and PNG/JPG/WebP download controls.
- `Options Playground`: Storybook controls for mode, rarity, names, X/Y position, name-layer scale, output scale, capture scale, format, quality, and JPG background color.
- `Rendering Api`: buttons that call `renderCardNameBlob()` and `renderShanyCardBlob()` directly.
- `Rendered Comparison`: side-by-side live preview and rendered image comparison.

## Publishing

Clean generated files, validate the package, and preview the npm tarball before publishing:

```bash
npm run clean
npm run typecheck
npm run test
npm run build
npm pack --dry-run
npm run publish:dry-run
```

Publish with:

```bash
npm publish --access public
```

## Notes

- Browser rendering is required for preview/export because the original output depends on SVG layout, `getBBox()`, web fonts, and canvas encoding.
- The generated name layer is always based on the original 444x198 source size.
- JPG output fills transparent pixels with white unless `backgroundColor` is provided.
- Remote image URLs used in composite rendering may require a compatible `crossOrigin` option and server CORS headers for canvas export.
