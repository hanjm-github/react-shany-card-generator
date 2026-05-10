import type {
  ShanyCardBlobResult,
  ShanyCardCompositeExportOptions,
  ShanyCardCompositeInput,
  ShanyCardExportOptions,
  ShanyCardOutputFormat,
  ShanyCardTextInput
} from "../types";
import { renderCardNameCanvas, renderShanyCardCanvas } from "./canvas";

/**
 * Maps a public output format to the MIME type used by `HTMLCanvasElement.toBlob`.
 */
export function getMimeType(format: ShanyCardOutputFormat = "png"): string {
  switch (format) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "png":
      return "image/png";
    default:
      return "image/png";
  }
}

// JPEG has no alpha channel, so transparent pixels must be flattened first.
function drawWithBackground(
  canvas: HTMLCanvasElement,
  backgroundColor: string
): HTMLCanvasElement {
  const output = document.createElement("canvas");
  output.width = canvas.width;
  output.height = canvas.height;

  const context = output.getContext("2d");

  if (context === null) {
    throw new Error("Could not create a 2D canvas context.");
  }

  context.fillStyle = backgroundColor;
  context.fillRect(0, 0, output.width, output.height);
  context.drawImage(canvas, 0, 0);

  return output;
}

/**
 * Encodes a canvas as a Blob and returns it with MIME type and pixel dimensions.
 */
export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  options: ShanyCardExportOptions = {}
): Promise<ShanyCardBlobResult> {
  const mimeType = getMimeType(options.format);
  const sourceCanvas =
    mimeType === "image/jpeg"
      ? drawWithBackground(canvas, options.backgroundColor ?? "#ffffff")
      : canvas;

  const blob = await new Promise<Blob>((resolve, reject) => {
    sourceCanvas.toBlob(
      (result) => {
        if (result === null) {
          reject(new Error(`Could not encode canvas as ${mimeType}.`));
          return;
        }

        resolve(result);
      },
      mimeType,
      options.quality ?? 0.92
    );
  });

  return {
    blob,
    mimeType,
    width: sourceCanvas.width,
    height: sourceCanvas.height
  };
}

/**
 * Renders a name-only card layer and encodes it as a Blob.
 */
export async function renderCardNameBlob(
  input: ShanyCardTextInput,
  options: ShanyCardExportOptions = {}
): Promise<ShanyCardBlobResult> {
  const canvas = await renderCardNameCanvas(input, options);

  return canvasToBlob(canvas, options);
}

/**
 * Renders a composite card image and encodes it as a Blob.
 */
export async function renderShanyCardBlob(
  input: ShanyCardCompositeInput,
  options: ShanyCardCompositeExportOptions = {}
): Promise<ShanyCardBlobResult> {
  const canvas = await renderShanyCardCanvas(input, options);

  return canvasToBlob(canvas, options);
}
