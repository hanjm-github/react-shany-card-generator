import {
  GOSAN_FONT_FACE_CSS,
  NANUM_GOTHIC_LINK_HREF,
  SHANY_CARD_RUNTIME_CSS
} from "./constants";

const FONT_LINK_ID = "rscg-nanum-gothic";
const FONT_STYLE_ID = "rscg-gosan-font";
const RUNTIME_STYLE_ID = "rscg-runtime-style";

function hasDocument(): boolean {
  return typeof document !== "undefined";
}

/**
 * Injects the runtime CSS needed by previews and generated name layers.
 *
 * This is a no-op outside a browser DOM.
 */
export function ensureShanyCardRuntimeStyles(): void {
  if (!hasDocument()) {
    return;
  }

  if (!document.getElementById(RUNTIME_STYLE_ID)) {
    const style = document.createElement("style");
    style.id = RUNTIME_STYLE_ID;
    style.textContent = SHANY_CARD_RUNTIME_CSS;
    document.head.append(style);
  }
}

/**
 * Injects runtime CSS plus the font elements used by the generated card text.
 *
 * This is idempotent and safe to call before React preview or canvas rendering.
 */
export function ensureShanyCardFontElements(): void {
  if (!hasDocument()) {
    return;
  }

  ensureShanyCardRuntimeStyles();

  if (!document.getElementById(FONT_LINK_ID)) {
    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.href = NANUM_GOTHIC_LINK_HREF;
    link.rel = "stylesheet";
    document.head.append(link);
  }

  if (!document.getElementById(FONT_STYLE_ID)) {
    const style = document.createElement("style");
    style.id = FONT_STYLE_ID;
    style.textContent = GOSAN_FONT_FACE_CSS;
    document.head.append(style);
  }
}

/**
 * Ensures the package fonts are present and waits for the browser font set.
 */
export async function ensureShanyCardFontsLoaded(): Promise<void> {
  ensureShanyCardFontElements();

  if (!hasDocument() || !("fonts" in document)) {
    return;
  }

  await Promise.all([
    document.fonts.load('bold 20pt "Nanum Gothic"'),
    document.fonts.load('32pt "Gosan"')
  ]);
  await document.fonts.ready;
}
