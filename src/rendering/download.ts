import type {
  ShanyCardCompositeExportOptions,
  ShanyCardCompositeInput,
  ShanyCardExportOptions,
  ShanyCardOutputFormat,
  ShanyCardTextInput
} from "../types";
import { renderCardNameBlob, renderShanyCardBlob } from "./blob";

/**
 * Download options for name-only exports.
 */
export interface ShanyCardDownloadOptions extends ShanyCardExportOptions {
  /**
   * Browser download filename. Defaults to `shany-card-name-{cardName}.{ext}`.
   */
  filename?: string;
}

/**
 * Download options for composite exports.
 */
export interface ShanyCardCompositeDownloadOptions
  extends ShanyCardCompositeExportOptions {
  /**
   * Browser download filename. Defaults to `shany-card-{cardName}.{ext}`.
   */
  filename?: string;
}

function getExtension(format: ShanyCardOutputFormat | undefined): string {
  if (format === "jpeg") {
    return "jpg";
  }

  return format ?? "png";
}

function defaultFilename(
  prefix: string,
  cardName: string,
  format: ShanyCardOutputFormat | undefined
): string {
  const safeName = cardName.trim().replace(/[\\/:*?"<>|]+/g, "-") || "card";

  return `${prefix}-${safeName}.${getExtension(format)}`;
}

/**
 * Triggers a browser download for an existing Blob.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  if (typeof document === "undefined") {
    throw new Error("downloadBlob requires a browser DOM.");
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  // Revoke after the click has reached the browser download machinery.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}

/**
 * Renders and downloads a name-only card layer.
 */
export async function downloadCardNameImage(
  input: ShanyCardTextInput,
  options: ShanyCardDownloadOptions = {}
): Promise<void> {
  const result = await renderCardNameBlob(input, options);

  downloadBlob(
    result.blob,
    options.filename ?? defaultFilename("shany-card-name", input.cardName, options.format)
  );
}

/**
 * Renders and downloads a composite card image.
 */
export async function downloadShanyCardImage(
  input: ShanyCardCompositeInput,
  options: ShanyCardCompositeDownloadOptions = {}
): Promise<void> {
  const result = await renderShanyCardBlob(input, options);

  downloadBlob(
    result.blob,
    options.filename ?? defaultFilename("shany-card", input.cardName, options.format)
  );
}
