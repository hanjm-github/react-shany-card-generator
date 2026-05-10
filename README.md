이 프로그램은 [PortalCube](https://github.com/PortalCube)님의 [shany-card-name-generator](https://github.com/PortalCube/shany-card-name-generator)를 포크한 [Gnbrkm41](https://github.com/Gnbrkm41)님의 [shany-card-name-generator](https://github.com/Gnbrkm41/shany-card-name-generator)를 참고하여 제작했습니다.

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

브라우저에서 샤니마스 스타일의 아이돌 카드 이름 이미지를 생성하는 React/TypeScript 모듈입니다.

이 패키지는 `shany-card-name-generator`의 simple build 동작을 브라우저 모듈로 포팅한 것입니다. 원본의 444x198 이름 레이어, rarity 배경, SVG gradient, drop shadow, 아이돌 이름 첫 글자 스타일링, text-box transform 계산 방식을 유지합니다.

## 설치

```bash
npm install react-shany-card-generator
```

`react`와 `react-dom`은 peer dependency입니다. 이 모듈은 패키지 루트에서 ESM, CommonJS, TypeScript declaration을 제공합니다.

## 런타임 요구 사항

미리보기와 내보내기 API에는 브라우저와 유사한 DOM이 필요합니다. 렌더러는 `getBBox()`로 SVG layout을 측정하고, `document.fonts`로 web font를 로드하며, `html-to-image`로 캡처하고, canvas drawing과 `HTMLCanvasElement.toBlob()`을 사용합니다.

이 패키지는 server-side renderer가 아닙니다. React 컴포넌트는 SSR 프로젝트에서도 가져올 수 있지만, 실제 미리보기/내보내기 작업은 브라우저 환경에서 실행되어야 합니다.

## 빠른 시작

### React 미리보기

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

`ShanyCardGenerator`는 app page가 아니라 재사용 가능한 컴포넌트입니다. 파일 upload, rarity/name 입력, preview, quality 조정, composite mode용 position 조정, PNG/JPG/WebP download button을 포함합니다.

### 렌더링 API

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

## 웹 폰트

preview 또는 render function이 실행될 때 모듈이 필요한 웹 폰트를 주입합니다.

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

렌더링 전에 `ensureShanyCardFontElements()`를 직접 호출할 수도 있습니다.

## 모듈 API 참조

### React 컴포넌트

| API | 설명 |
| --- | --- |
| `ShanyCardGenerator(props)` | text 편집, mode/rarity 선택, 결과 preview, PNG/JPG/WebP image download를 한곳에서 다루는 전체 조작 UI입니다. |
| `ShanyCardPreview(props)` | 생성된 name layer 또는 name layer가 overlay된 card image를 실시간으로 preview합니다. |
| `ShanyCardNameLayer(props)` | 생성된 name layer를 원본 444x198 크기로 고정 렌더링하는 React 컴포넌트입니다. |
| `useShanyCardRuntime(loadFonts?)` | 패키지 runtime CSS를 주입하고, 요청 시 필요한 font element도 함께 주입합니다. |

#### `ShanyCardGeneratorProps`

| Prop | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `initialMode` | `ShanyCardMode` | `"name-only"` | generator UI의 초기 mode입니다. |
| `initialRarity` | `ShanyCardRarity` | `"ssr"` | 초기 rarity background와 gradient입니다. |
| `initialIdolName` | `string` | `"Generator Tool"` | 초기 idol-name text입니다. |
| `initialCardName` | `string` | `"Shinycolors Card Name"` | 초기 card-name text입니다. |
| `initialQuality` | `number` | `0.92` | 초기 JPEG/WebP encoder quality입니다. |
| `onChange` | `(state: ShanyCardGeneratorState) => void` | `undefined` | 조작값이 변경될 때마다 전체 generator state를 받습니다. |

컴포넌트는 초기화 이후 내부 state를 직접 소유합니다. `onChange`를 통해 mode, rarity, text, card image, name position, quality를 포함한 최종 state snapshot을 내보냅니다.

#### `ShanyCardPreviewProps`

`ShanyCardPreviewProps`는 `ShanyCardTextInput`을 확장하며, `children`을 제외한 일반 `HTMLDivElement` 속성을 받습니다.

| Prop | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Required | Rarity background와 SVG gradient variant입니다. |
| `idolName` | `string` | Required | 첫 글자가 강조되어 렌더링되는 idol name입니다. |
| `cardName` | `string` | Required | idol name 위에 렌더링되는 card name입니다. |
| `mode` | `"name-only" \| "composite"` | `"name-only"` | preview mode입니다. |
| `cardImage` | `Blob \| string \| null` | `undefined` | composite mode에서 사용하는 base image입니다. string 값은 image URL로 사용됩니다. |
| `namePosition` | `ShanyCardNamePosition` | `{ x: 0, y: 0, scale: 1 }` | composite mode에서 name layer를 배치할 source-image pixel 위치입니다. |

`mode`가 `"composite"`이지만 `cardImage`가 없으면 preview는 name-only layer로 fallback합니다.

#### `ShanyCardNameLayerProps`

`ShanyCardNameLayerProps`는 `ShanyCardTextInput`을 확장하며, `children`을 제외한 일반 `HTMLDivElement` 속성을 받습니다.

| Prop | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Required | Rarity background와 SVG gradient variant입니다. |
| `idolName` | `string` | Required | 첫 글자가 강조되어 렌더링되는 idol name입니다. |
| `cardName` | `string` | Required | idol name 위에 렌더링되는 card name입니다. |
| `hideUntilMeasured` | `boolean` | `false` | browser measurement로 최종 transform이 만들어질 때까지 SVG text를 숨깁니다. |

렌더링되는 layer는 항상 원본 444x198 source size를 기준으로 합니다.

### 렌더링 및 다운로드 API

| API | Signature | 설명 |
| --- | --- | --- |
| `createCardNameLayerElement` | `(input: ShanyCardTextInput) => HTMLDivElement` | canvas rendering에 사용되는 DOM element를 생성합니다. |
| `updateCardNameLayerTransform` | `(layer: HTMLElement) => void` | SVG text group을 측정하고 원본 transform 계산을 적용합니다. |
| `renderCardNameCanvas` | `(input, options?) => Promise<HTMLCanvasElement>` | name-only layer를 canvas로 렌더링합니다. |
| `renderShanyCardCanvas` | `(input, options?) => Promise<HTMLCanvasElement>` | base card image 위에 생성된 name layer를 합성해 렌더링합니다. |
| `canvasToBlob` | `(canvas, options?) => Promise<ShanyCardBlobResult>` | format, quality, JPEG background 처리를 적용해 canvas를 encoding합니다. |
| `renderCardNameBlob` | `(input, options?) => Promise<ShanyCardBlobResult>` | name-only layer를 렌더링하고 encoding합니다. |
| `renderShanyCardBlob` | `(input, options?) => Promise<ShanyCardBlobResult>` | composite image를 렌더링하고 encoding합니다. |
| `downloadBlob` | `(blob, filename) => void` | 기존 Blob에 대한 browser download를 트리거합니다. |
| `downloadCardNameImage` | `(input, options?) => Promise<void>` | name-only layer를 렌더링하고 다운로드합니다. |
| `downloadShanyCardImage` | `(input, options?) => Promise<void>` | composite image를 렌더링하고 다운로드합니다. |
| `getMimeType` | `(format?) => string` | `png`, `jpg`, `jpeg`, `webp`를 canvas MIME type으로 매핑합니다. |

모든 rendering/download API에는 browser DOM이 필요합니다. DOM을 사용할 수 없거나, rarity value가 지원되지 않거나, image source를 로드할 수 없거나, remote font/stylesheet을 가져올 수 없거나, 2D canvas context를 만들 수 없거나, canvas encoding에 실패하면 예외가 발생할 수 있습니다.

### 입력 타입

#### `ShanyCardTextInput`

| Field | Type | 설명 |
| --- | --- | --- |
| `rarity` | `ShanyCardRarity` | Rarity background와 gradient variant입니다. |
| `idolName` | `string` | 첫 글자가 강조되어 렌더링되는 idol name입니다. |
| `cardName` | `string` | idol name 위에 렌더링되는 card name입니다. |

#### `ShanyCardCompositeInput`

`ShanyCardTextInput`을 확장합니다.

| Field | Type | 설명 |
| --- | --- | --- |
| `cardImage` | `ShanyCardImageSource` | base card artwork 또는 image data입니다. |

`ShanyCardImageSource`는 `string`, `Blob`, `HTMLImageElement`, `HTMLCanvasElement`, `ImageBitmap`을 받습니다.

#### `ShanyCardNamePosition`

| Field | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `x` | `number` | Required | source-image pixel 기준 444x198 name layer의 좌측 상단 가로 위치입니다. |
| `y` | `number` | Required | source-image pixel 기준 444x198 name layer의 좌측 상단 세로 위치입니다. |
| `scale` | `number` | `1` | 합성 전에 444x198 name layer에 적용되는 scale입니다. |

composite preview와 export는 모두 `x`, `y`를 원본 source image coordinate space로 해석합니다. preview는 이 값을 화면에 표시되는 image size에 맞게 자동 변환합니다.

### 내보내기 옵션

#### `ShanyCardExportOptions`

| Option | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `format` | `"png" \| "jpg" \| "jpeg" \| "webp"` | `"png"` | 출력 encoder format입니다. |
| `quality` | `number` | `0.92` | browser canvas API로 전달되는 JPEG/WebP encoder quality입니다. |
| `scale` | `number` | `1` | output bitmap multiplier입니다. 원본 simple build output은 scale 1입니다. |
| `captureScale` | `number` | `4` | name layer의 최소 internal capture multiplier입니다. |
| `backgroundColor` | `string` | JPEG의 경우 `"#ffffff"` | alpha가 없는 JPEG export 전에 채우는 색상입니다. |

원본 simple build는 2x로 capture한 뒤 444x198로 resize했습니다. 이 모듈은 `ORIGINAL_CAPTURE_SCALE`을 `2`로 export하지만, 더 깨끗한 browser output을 위해 기본값으로 `DEFAULT_NAME_CAPTURE_SCALE` `4`를 사용합니다. 원본 oversampling level이 필요하면 `captureScale: 2`를 전달하세요.

`captureScale`은 최솟값으로 처리됩니다. composite mode에서는 생성된 name layer가 `namePosition.scale * scale`로 렌더링되므로, `namePosition.scale`을 키우면 444x198 layer를 단순히 늘리는 대신 실제 name bitmap resolution도 함께 증가합니다.

#### `ShanyCardCompositeExportOptions`

`ShanyCardExportOptions`를 확장합니다.

| Option | Type | 기본값 | 설명 |
| --- | --- | --- | --- |
| `namePosition` | `ShanyCardNamePosition` | `{ x: 0, y: 0, scale: 1 }` | source-image pixel 기준 name layer 배치입니다. |
| `crossOrigin` | `"" \| "anonymous" \| "use-credentials"` | `undefined` | string URL card image를 로드할 때 사용하는 cross-origin mode입니다. |

#### 다운로드 옵션

`ShanyCardDownloadOptions`는 `filename?: string`과 함께 `ShanyCardExportOptions`를 확장합니다.

`ShanyCardCompositeDownloadOptions`는 `filename?: string`과 함께 `ShanyCardCompositeExportOptions`를 확장합니다.

기본 파일명은 `cardName`에서 생성됩니다.

| Helper | 기본 파일명 패턴 |
| --- | --- |
| `downloadCardNameImage` | `shany-card-name-{cardName}.{ext}` |
| `downloadShanyCardImage` | `shany-card-{cardName}.{ext}` |

일반적인 파일명에서 사용할 수 없는 문자는 `-`로 대체됩니다. 빈 card name은 `card`로 fallback합니다.

### 출력 타입

#### `ShanyCardBlobResult`

| Field | Type | 설명 |
| --- | --- | --- |
| `blob` | `Blob` | encoding된 image payload입니다. |
| `mimeType` | `string` | encoding에 사용된 MIME type입니다. |
| `width` | `number` | encoded image의 width(px)입니다. |
| `height` | `number` | encoded image의 height(px)입니다. |

#### `ShanyCardGeneratorState`

`ShanyCardTextInput`을 확장합니다.

| Field | Type | 설명 |
| --- | --- | --- |
| `mode` | `ShanyCardMode` | 현재 generator mode입니다. |
| `cardImage` | `File \| Blob \| string \| null` | composite mode에서 현재 upload되었거나 URL로 지정된 image입니다. |
| `namePosition` | `ShanyCardNamePosition` | 현재 composite placement control 값입니다. |
| `quality` | `number` | 현재 JPEG/WebP export quality입니다. |

### Rarity API

지원되는 rarity value는 원본 simple build mapping을 따릅니다.

| Value | Normalized rarity | Label |
| --- | --- | --- |
| `1` or `"n"` | `"n"` | N |
| `2` or `"r"` | `"r"` | R |
| `3` or `"sr"` | `"sr"` | SR |
| `4` or `"ssr"` | `"ssr"` | SSR |
| `5` or `"ur"` | `"ur"` | UR |

string rarity value는 대소문자를 구분하지 않고 받습니다.

| API | 설명 |
| --- | --- |
| `normalizeRarity(rarity)` | 지원되는 rarity input을 소문자 `n`, `r`, `sr`, `ssr`, `ur`로 변환합니다. 지원되지 않는 값은 예외를 던집니다. |
| `getRarityLabel(rarity)` | display label `N`, `R`, `SR`, `SSR`, `UR`를 반환합니다. |

### 텍스트 및 해상도 유틸리티

| API | 설명 |
| --- | --- |
| `createIdolNameParts(idolName)` | 원본 렌더러와 동일하게 idol name을 첫 글자 강조 part로 분리합니다. |
| `getOriginalTextBoxTransform(width, height)` | 측정된 text box에 대한 원본 SVG group transform을 반환합니다. |
| `normalizePositiveScale(scale, fallback)` | 유한한 양수 scale 또는 fallback value를 반환합니다. |
| `getCompositeNameRenderScale(nameScale, outputScale)` | composite output의 최종 name-layer render scale을 계산합니다. |
| `getEffectiveNameCaptureScale(captureScale, nameRenderScale)` | internal capture scale이 visible render scale 이상이 되도록 보장합니다. |

`createIdolNameParts("Generator Tool")`는 다음을 반환합니다.

```ts
[
  { first: "G", rest: "enerator ", emphasis: "first" },
  { first: "T", rest: "ool ", emphasis: "after" }
]
```

### 폰트 및 런타임 유틸리티

| API | 설명 |
| --- | --- |
| `ensureShanyCardRuntimeStyles()` | 패키지 runtime CSS만 주입합니다. browser DOM 밖에서는 no-op입니다. |
| `ensureShanyCardFontElements()` | runtime CSS와 Nanum Gothic, Gosan font element를 함께 주입합니다. browser DOM 밖에서는 no-op입니다. |
| `ensureShanyCardFontsLoaded()` | font element가 존재하도록 보장하고, 가능한 경우 browser font set을 기다립니다. |

### 상수

| Constant | Value | 설명 |
| --- | --- | --- |
| `CARD_NAME_WIDTH` | `444` | 원본 name layer의 고정 source width입니다. |
| `CARD_NAME_HEIGHT` | `198` | 원본 name layer의 고정 source height입니다. |
| `ORIGINAL_CAPTURE_SCALE` | `2` | 원본 simple build에서 사용한 oversampling multiplier입니다. |
| `DEFAULT_NAME_CAPTURE_SCALE` | `4` | 이 패키지가 사용하는 기본 internal capture multiplier입니다. |
| `RARITY_ORDER` | `["n", "r", "sr", "ssr", "ur"]` | numeric rarity mapping order입니다. |
| `RARITY_BACKGROUND_URLS` | `Record<ShanyCardRarityName, string>` | bundler가 resolve한 background image URL입니다. |
| `NANUM_GOTHIC_LINK_HREF` | Google Fonts URL | Nanum Gothic의 stylesheet URL입니다. |
| `GOSAN_FONT_FACE_CSS` | CSS string | Gosan의 font-face rule입니다. |
| `SHANY_CARD_RUNTIME_CSS` | CSS string | component와 helper가 주입하는 runtime style입니다. |

## Storybook

모듈을 독립적으로 테스트하려면 Storybook을 실행하세요.

```bash
npm run storybook
```

정적 Storybook bundle을 build하려면 다음을 실행하세요.

```bash
npm run build-storybook
```

포함된 story는 다음과 같습니다.

- `Name Layer`: 원본 444x198 card-name layer입니다.
- `Name Only Preview`: name-only mode preview입니다.
- `Composite Preview`: code에서 name layer positioning을 조정할 수 있는 sample card-photo composition입니다.
- `Full Generator`: upload, input, preview, quality, position, PNG/JPG/WebP download control입니다.
- `Options Playground`: mode, rarity, names, X/Y position, name-layer scale, output scale, capture scale, format, quality, JPG background color를 위한 Storybook control입니다.
- `Rendering Api`: `renderCardNameBlob()`와 `renderShanyCardBlob()`를 직접 호출하는 button입니다.
- `Rendered Comparison`: live preview와 rendered image를 side-by-side로 비교합니다.

## 배포

publishing 전에 generated file을 정리하고, package를 검증한 뒤 npm tarball을 미리 확인하세요.

```bash
npm run clean
npm run typecheck
npm run test
npm run build
npm pack --dry-run
npm run publish:dry-run
```

publish는 다음 명령으로 수행합니다.

```bash
npm publish --access public
```

## 참고 사항

- 원본 output이 SVG layout, `getBBox()`, web font, canvas encoding에 의존하므로 preview/export에는 browser rendering이 필요합니다.
- 생성되는 name layer는 항상 원본 444x198 source size를 기준으로 합니다.
- `backgroundColor`를 제공하지 않으면 JPG output의 transparent pixel은 white로 채워집니다.
- composite rendering에 사용되는 remote image URL은 canvas export를 위해 호환되는 `crossOrigin` option과 server CORS header가 필요할 수 있습니다.
