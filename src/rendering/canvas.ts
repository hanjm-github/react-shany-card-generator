import { getFontEmbedCSS, toCanvas } from "html-to-image";
import {
  CARD_NAME_HEIGHT,
  CARD_NAME_WIDTH,
  GOSAN_FONT_FACE_CSS,
  NAME_SVG_DEFS,
  NANUM_GOTHIC_LINK_HREF,
  RARITY_BACKGROUND_URLS
} from "../constants";
import { ensureShanyCardFontsLoaded } from "../fonts";
import { normalizeRarity } from "../rarity";
import { createIdolNameParts, getOriginalTextBoxTransform } from "../text";
import {
  getCompositeNameRenderScale,
  getEffectiveNameCaptureScale,
  normalizePositiveScale
} from "./resolution";
import type {
  ShanyCardCompositeExportOptions,
  ShanyCardCompositeInput,
  ShanyCardExportOptions,
  ShanyCardImageSource,
  ShanyCardTextInput
} from "../types";

const SVG_NS = "http://www.w3.org/2000/svg";

let cachedFontEmbedCSS: string | null = null;

interface LoadedImageSource {
  image: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

function assertBrowserRuntime(): void {
  if (typeof document === "undefined") {
    throw new Error(
      "react-shany-card-generator rendering functions require a browser DOM."
    );
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Could not read font resource as a data URL."));
    });
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(blob);
  });
}

// html-to-image needs font URLs embedded as data URLs so captures remain stable.
async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Could not load stylesheet: ${url}`);
  }

  return response.text();
}

async function fetchResourceAsDataUrl(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Could not load resource: ${url}`);
  }

  return blobToDataUrl(await response.blob());
}

async function embedCssResourceUrls(
  cssText: string,
  baseUrl: string
): Promise<string> {
  const urlMatches = Array.from(cssText.matchAll(/url\(["']?([^"')]+)["']?\)/g));
  let embeddedCss = cssText;

  for (const match of urlMatches) {
    const fullMatch = match[0];
    const rawUrl = match[1];

    if (rawUrl === undefined || rawUrl.startsWith("data:")) {
      continue;
    }

    const absoluteUrl = new URL(rawUrl, baseUrl).href;
    const dataUrl = await fetchResourceAsDataUrl(absoluteUrl);
    embeddedCss = embeddedCss.replace(fullMatch, `url(${dataUrl})`);
  }

  return embeddedCss;
}

// The DOM renderer and React component intentionally share this split algorithm.
function appendTextNodes(textElement: SVGTextElement, idolName: string): void {
  textElement.textContent = "";

  for (const part of createIdolNameParts(idolName)) {
    const firstElement = document.createElementNS(SVG_NS, "tspan");
    firstElement.textContent = part.first;
    firstElement.classList.add(
      part.emphasis === "first" ? "rscg-first" : "rscg-after"
    );
    firstElement.style.fontSize = part.emphasis === "first" ? "44pt" : "38pt";

    textElement.append(firstElement);
    textElement.append(document.createTextNode(part.rest));
  }
}

function applyCardTextStyle(textElement: SVGTextElement): void {
  textElement.style.fontFamily = '"Nanum Gothic", "나눔고딕", sans-serif';
  textElement.style.fontWeight = "bold";
  textElement.style.fontSize = "20pt";
  textElement.style.transform = "scale(0.9, 1) translateX(10%)";
}

function applyIdolTextStyle(textElement: SVGTextElement): void {
  textElement.style.fontFamily = '"Gosan", "Gosanja", sans-serif';
  textElement.style.fontSize = "32pt";
  textElement.style.letterSpacing = "-2px";
  textElement.style.transform = "scale(1, 1.1)";
}

function createTextGroup({
  id,
  className,
  filter,
  stroke,
  cardStrokeWidth,
  idolStrokeWidth,
  cardName,
  idolName
}: {
  id: string;
  className: string;
  filter?: string;
  stroke: string;
  cardStrokeWidth: number;
  idolStrokeWidth: number;
  cardName: string;
  idolName: string;
}): SVGGElement {
  const group = document.createElementNS(SVG_NS, "g");
  group.setAttribute("fill", "#FFFFFF");
  group.setAttribute("paint-order", "stroke");
  group.setAttribute("stroke-linecap", "round");
  group.setAttribute("stroke-linejoin", "round");
  group.setAttribute("id", id);
  group.setAttribute("class", className);
  group.setAttribute("stroke", stroke);

  if (filter !== undefined) {
    group.setAttribute("filter", filter);
  }

  const cardText = document.createElementNS(SVG_NS, "text");
  cardText.setAttribute("text-anchor", "end");
  cardText.setAttribute("stroke-width", String(cardStrokeWidth));
  cardText.setAttribute("x", String(CARD_NAME_WIDTH));
  cardText.setAttribute("y", "35");
  cardText.setAttribute("class", "rscg-card");
  cardText.textContent = cardName;
  applyCardTextStyle(cardText);

  const idolText = document.createElementNS(SVG_NS, "text");
  idolText.setAttribute("text-anchor", "end");
  idolText.setAttribute("stroke-width", String(idolStrokeWidth));
  idolText.setAttribute("x", String(CARD_NAME_WIDTH));
  idolText.setAttribute("y", "90");
  idolText.setAttribute("class", "rscg-idol");
  applyIdolTextStyle(idolText);
  appendTextNodes(idolText, idolName);

  group.append(cardText, idolText);

  return group;
}

/**
 * Creates the off-DOM-compatible 444x198 name layer used by canvas rendering.
 */
export function createCardNameLayerElement(
  input: ShanyCardTextInput
): HTMLDivElement {
  assertBrowserRuntime();

  const rarity = normalizeRarity(input.rarity);
  const wrapper = document.createElement("div");
  wrapper.className = "rscg-name-layer";
  wrapper.style.width = `${CARD_NAME_WIDTH}px`;
  wrapper.style.height = `${CARD_NAME_HEIGHT}px`;
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.justifyContent = "center";
  wrapper.style.flex = "0 0 auto";
  wrapper.style.overflow = "hidden";
  wrapper.style.backgroundRepeat = "no-repeat";
  wrapper.style.backgroundPosition = "0 0";
  wrapper.style.backgroundSize = `${CARD_NAME_WIDTH}px ${CARD_NAME_HEIGHT}px`;
  wrapper.style.backgroundImage = `url("${RARITY_BACKGROUND_URLS[rarity]}")`;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", String(CARD_NAME_WIDTH));
  svg.setAttribute("height", String(CARD_NAME_HEIGHT));
  svg.setAttribute("viewBox", `0 0 ${CARD_NAME_WIDTH} ${CARD_NAME_HEIGHT}`);
  svg.setAttribute("xmlns", SVG_NS);
  svg.setAttribute("version", "1.1");
  svg.style.display = "block";
  svg.innerHTML = NAME_SVG_DEFS;

  svg.append(
    createTextGroup({
      id: "outline-text-box",
      className: "rscg-text-box rscg-outline",
      filter: "url(#drop-shadow)",
      stroke: `url(#outline-${rarity})`,
      cardStrokeWidth: 10,
      idolStrokeWidth: 10,
      cardName: input.cardName,
      idolName: input.idolName
    }),
    createTextGroup({
      id: "text-box",
      className: "rscg-text-box",
      stroke: `url(#${rarity})`,
      cardStrokeWidth: 6,
      idolStrokeWidth: 6,
      cardName: input.cardName,
      idolName: input.idolName
    })
  );

  wrapper.append(svg);

  return wrapper;
}

async function getShanyCardFontEmbedCSS(): Promise<string> {
  if (cachedFontEmbedCSS !== null) {
    return cachedFontEmbedCSS;
  }

  const probe = document.createElement("div");
  probe.style.position = "fixed";
  probe.style.left = "-100000px";
  probe.style.top = "0";
  probe.style.pointerEvents = "none";
  probe.style.visibility = "hidden";
  probe.innerHTML = `
    <span style="font-family: 'Nanum Gothic'; font-weight: 700;">샤이니 컬러즈 Shinycolors</span>
    <span style="font-family: 'Gosan';">샤이니 컬러즈 Shinycolors</span>
  `;
  document.body.append(probe);

  try {
    const cssParts: string[] = [];

    // Prefer html-to-image's detected font CSS, then fall back to known fonts.
    try {
      cssParts.push(await getFontEmbedCSS(probe, {
        cacheBust: true,
        includeQueryParams: true
      }));
    } catch {
      cssParts.push("");
    }

    if (!cssParts.join("\n").includes("Nanum Gothic")) {
      const nanumCss = await fetchText(NANUM_GOTHIC_LINK_HREF);
      cssParts.push(await embedCssResourceUrls(nanumCss, NANUM_GOTHIC_LINK_HREF));
    }

    if (!cssParts.join("\n").includes("Gosan")) {
      cssParts.push(await embedCssResourceUrls(GOSAN_FONT_FACE_CSS, document.baseURI));
    }

    cachedFontEmbedCSS = await embedCssResourceUrls(
      cssParts.filter(Boolean).join("\n"),
      document.baseURI
    );

    return cachedFontEmbedCSS;
  } finally {
    probe.remove();
  }
}

async function waitForPaint(): Promise<void> {
  // SVG getBBox() and web fonts need a paint cycle before measurement is reliable.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Measures and updates SVG text groups with the original transform calculation.
 */
export function updateCardNameLayerTransform(layer: HTMLElement): void {
  const elements = layer.querySelectorAll<SVGGElement>(".rscg-text-box");

  elements.forEach((item) => {
    const box = item.getBBox();
    item.style.transform = getOriginalTextBoxTransform(box.width, box.height);
  });
}

function createOutputCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));

  return canvas;
}

function drawDownscaled(
  source: HTMLCanvasElement,
  width: number,
  height: number
): HTMLCanvasElement {
  const output = createOutputCanvas(width, height);
  const context = output.getContext("2d");

  if (context === null) {
    throw new Error("Could not create a 2D canvas context.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, output.width, output.height);

  return output;
}

/**
 * Renders only the 444x198 Shany Colors-style name layer to a canvas.
 *
 * The returned canvas dimensions are multiplied by `options.scale`.
 */
export async function renderCardNameCanvas(
  input: ShanyCardTextInput,
  options: ShanyCardExportOptions = {}
): Promise<HTMLCanvasElement> {
  assertBrowserRuntime();

  await ensureShanyCardFontsLoaded();

  const layer = createCardNameLayerElement(input);
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-100000px";
  host.style.top = "0";
  host.style.width = `${CARD_NAME_WIDTH}px`;
  host.style.height = `${CARD_NAME_HEIGHT}px`;
  host.style.pointerEvents = "none";
  host.style.opacity = "0";
  host.append(layer);
  document.body.append(host);

  try {
    // Keep capture offscreen while still allowing layout, font loading, and getBBox().
    await waitForPaint();
    updateCardNameLayerTransform(layer);
    await waitForPaint();

    const fontEmbedCSS = await getShanyCardFontEmbedCSS();
    const outputScale = normalizePositiveScale(options.scale, 1);
    const captureScale = getEffectiveNameCaptureScale(
      options.captureScale,
      outputScale
    );
    const captured = await toCanvas(layer, {
      width: CARD_NAME_WIDTH,
      height: CARD_NAME_HEIGHT,
      pixelRatio: captureScale,
      cacheBust: true,
      includeQueryParams: true,
      fontEmbedCSS
    });

    // Capture high for text quality, then downscale to the requested output size.
    return drawDownscaled(
      captured,
      CARD_NAME_WIDTH * outputScale,
      CARD_NAME_HEIGHT * outputScale
    );
  } finally {
    host.remove();
  }
}

function isHtmlImageElement(source: ShanyCardImageSource): source is HTMLImageElement {
  return typeof HTMLImageElement !== "undefined" && source instanceof HTMLImageElement;
}

function isHtmlCanvasElement(source: ShanyCardImageSource): source is HTMLCanvasElement {
  return (
    typeof HTMLCanvasElement !== "undefined" && source instanceof HTMLCanvasElement
  );
}

function isImageBitmap(source: ShanyCardImageSource): source is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap;
}

async function waitForImageElement(image: HTMLImageElement): Promise<void> {
  if (image.complete && image.naturalWidth > 0) {
    if ("decode" in image) {
      await image.decode().catch(() => undefined);
    }

    return;
  }

  await new Promise<void>((resolve, reject) => {
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener(
      "error",
      () => reject(new Error("Could not load the card image.")),
      { once: true }
    );
  });
}

async function loadImageElement(
  src: string,
  crossOrigin: "" | "anonymous" | "use-credentials" | undefined
): Promise<HTMLImageElement> {
  const image = new Image();

  if (crossOrigin !== undefined) {
    image.crossOrigin = crossOrigin;
  }

  image.decoding = "async";
  image.src = src;
  await waitForImageElement(image);

  return image;
}

async function loadImageSource(
  source: ShanyCardImageSource,
  crossOrigin: "" | "anonymous" | "use-credentials" | undefined
): Promise<LoadedImageSource> {
  assertBrowserRuntime();

  if (typeof source === "string") {
    const image = await loadImageElement(source, crossOrigin);

    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => undefined
    };
  }

  if (source instanceof Blob) {
    const url = URL.createObjectURL(source);
    const image = await loadImageElement(url, undefined);

    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url)
    };
  }

  if (isHtmlImageElement(source)) {
    await waitForImageElement(source);

    return {
      image: source,
      width: source.naturalWidth,
      height: source.naturalHeight,
      cleanup: () => undefined
    };
  }

  if (isHtmlCanvasElement(source) || isImageBitmap(source)) {
    return {
      image: source,
      width: source.width,
      height: source.height,
      cleanup: () => undefined
    };
  }

  throw new Error("Unsupported card image source.");
}

/**
 * Renders a card image with the generated name layer composited on top.
 *
 * Position values are interpreted in the source image's pixel coordinate space.
 */
export async function renderShanyCardCanvas(
  input: ShanyCardCompositeInput,
  options: ShanyCardCompositeExportOptions = {}
): Promise<HTMLCanvasElement> {
  assertBrowserRuntime();

  const outputScale = normalizePositiveScale(options.scale, 1);
  const layerScale = normalizePositiveScale(options.namePosition?.scale, 1);
  const nameRenderScale = getCompositeNameRenderScale(layerScale, outputScale);
  const position = options.namePosition ?? { x: 0, y: 0, scale: 1 };
  const loadedImage = await loadImageSource(input.cardImage, options.crossOrigin);
  // Render the name bitmap at its final visual scale to avoid stretching text.
  const nameCanvas = await renderCardNameCanvas(input, {
    ...options,
    scale: nameRenderScale
  });

  try {
    const output = createOutputCanvas(
      loadedImage.width * outputScale,
      loadedImage.height * outputScale
    );
    const context = output.getContext("2d");

    if (context === null) {
      throw new Error("Could not create a 2D canvas context.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(loadedImage.image, 0, 0, output.width, output.height);
    context.drawImage(
      nameCanvas,
      position.x * outputScale,
      position.y * outputScale,
      nameCanvas.width,
      nameCanvas.height
    );

    return output;
  } finally {
    loadedImage.cleanup();
  }
}
