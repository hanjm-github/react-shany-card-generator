/**
 * Canonical lowercase rarity names supported by the renderer.
 */
export type ShanyCardRarityName = "n" | "r" | "sr" | "ssr" | "ur";

/**
 * Rarity input accepted by the public APIs.
 *
 * Numeric values keep the original simple build mapping: 1=N, 2=R, 3=SR,
 * 4=SSR, and 5=UR. String values are accepted case-insensitively.
 */
export type ShanyCardRarity =
  | ShanyCardRarityName
  | Uppercase<ShanyCardRarityName>
  | 1
  | 2
  | 3
  | 4
  | 5;

/**
 * Preview/export mode for either the standalone name layer or a full card image.
 */
export type ShanyCardMode = "name-only" | "composite";

/**
 * Image formats accepted by canvas/blob/download export helpers.
 */
export type ShanyCardOutputFormat = "png" | "jpg" | "jpeg" | "webp";

/**
 * Browser image inputs accepted by composite rendering.
 */
export type ShanyCardImageSource =
  | string
  | Blob
  | HTMLImageElement
  | HTMLCanvasElement
  | ImageBitmap;

/**
 * Text and rarity values required to render a 444x198 name layer.
 */
export interface ShanyCardTextInput {
  /**
   * Rarity background and gradient variant.
   */
  rarity: ShanyCardRarity;
  /**
   * Idol name rendered with the first-letter emphasis algorithm.
   */
  idolName: string;
  /**
   * Card name rendered above the idol name.
   */
  cardName: string;
}

/**
 * Input required to render the generated name layer onto an existing card image.
 */
export interface ShanyCardCompositeInput extends ShanyCardTextInput {
  /**
   * Card artwork or image data used as the composite base.
   */
  cardImage: ShanyCardImageSource;
}

/**
 * Placement of the generated name layer on the source card image.
 */
export interface ShanyCardNamePosition {
  /**
   * Horizontal top-left position of the generated 444x198 name layer in source-image pixels.
   */
  x: number;
  /**
   * Vertical top-left position of the generated 444x198 name layer in source-image pixels.
   */
  y: number;
  /**
   * Scale applied to the 444x198 name layer before compositing.
   */
  scale?: number;
}

/**
 * Options shared by name-only and composite exports.
 */
export interface ShanyCardExportOptions {
  /**
   * Output encoder format. Defaults to `png`.
   */
  format?: ShanyCardOutputFormat;
  /**
   * JPEG/WebP encoder quality in the browser canvas API range. Defaults to 0.92.
   */
  quality?: number;
  /**
   * Output bitmap multiplier. The original simple build output is scale 1.
   */
  scale?: number;
  /**
   * Minimum internal capture multiplier. The renderer may raise this to the
   * effective output/name scale so scaled names are rendered at real resolution
   * instead of being upscaled from a smaller bitmap.
   */
  captureScale?: number;
  /**
   * Fill color used before exporting alpha-less JPEG output.
   */
  backgroundColor?: string;
}

/**
 * Options used only by composite exports.
 */
export interface ShanyCardCompositeExportOptions
  extends ShanyCardExportOptions {
  /**
   * Source-image pixel placement for the generated name layer. Defaults to the top-left corner.
   */
  namePosition?: ShanyCardNamePosition;
  /**
   * Cross-origin mode used when loading a string URL card image.
   */
  crossOrigin?: "" | "anonymous" | "use-credentials";
}

/**
 * Encoded image blob and dimensions returned by blob rendering helpers.
 */
export interface ShanyCardBlobResult {
  /**
   * Encoded image payload.
   */
  blob: Blob;
  /**
   * MIME type used for the encoded payload.
   */
  mimeType: string;
  /**
   * Encoded image width in pixels.
   */
  width: number;
  /**
   * Encoded image height in pixels.
   */
  height: number;
}

/**
 * State shape emitted by the full generator component.
 */
export interface ShanyCardGeneratorState extends ShanyCardTextInput {
  /**
   * Current preview/export mode.
   */
  mode: ShanyCardMode;
  /**
   * Current uploaded or URL image for composite mode.
   */
  cardImage: File | Blob | string | null;
  /**
   * Current composite placement controls.
   */
  namePosition: ShanyCardNamePosition;
  /**
   * Current JPEG/WebP export quality.
   */
  quality: number;
}
