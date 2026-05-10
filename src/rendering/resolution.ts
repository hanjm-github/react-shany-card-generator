import { DEFAULT_NAME_CAPTURE_SCALE } from "../constants";

/**
 * Returns a positive finite scale, falling back when the input is missing or invalid.
 */
export function normalizePositiveScale(
  scale: number | undefined,
  fallback: number
): number {
  if (scale === undefined || !Number.isFinite(scale) || scale <= 0) {
    return fallback;
  }

  return scale;
}

/**
 * Calculates the name-layer render scale needed for composite output.
 */
export function getCompositeNameRenderScale(
  nameScale: number | undefined,
  outputScale: number | undefined
): number {
  return (
    normalizePositiveScale(nameScale, 1) *
    normalizePositiveScale(outputScale, 1)
  );
}

/**
 * Chooses an internal capture scale that is never below the visible render scale.
 */
export function getEffectiveNameCaptureScale(
  captureScale: number | undefined,
  nameRenderScale: number
): number {
  return Math.max(
    normalizePositiveScale(captureScale, DEFAULT_NAME_CAPTURE_SCALE),
    normalizePositiveScale(nameRenderScale, 1)
  );
}
