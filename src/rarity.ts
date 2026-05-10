import { RARITY_ORDER } from "./constants";
import type { ShanyCardRarity, ShanyCardRarityName } from "./types";

const RARITY_LABELS: Readonly<Record<ShanyCardRarityName, string>> = {
  n: "N",
  r: "R",
  sr: "SR",
  ssr: "SSR",
  ur: "UR"
};

/**
 * Converts supported numeric or string rarity inputs to canonical lowercase names.
 *
 * @throws Error when the rarity is not part of the supported N/R/SR/SSR/UR set.
 */
export function normalizeRarity(rarity: ShanyCardRarity): ShanyCardRarityName {
  if (typeof rarity === "number") {
    const normalized = RARITY_ORDER[rarity - 1];

    if (normalized !== undefined) {
      return normalized;
    }
  } else {
    const normalized = rarity.toLowerCase() as ShanyCardRarityName;

    if ((RARITY_ORDER as readonly string[]).includes(normalized)) {
      return normalized;
    }
  }

  throw new Error(`Unsupported Shany Card rarity: ${String(rarity)}`);
}

/**
 * Returns the display label for a supported rarity input.
 */
export function getRarityLabel(rarity: ShanyCardRarity): string {
  return RARITY_LABELS[normalizeRarity(rarity)];
}
