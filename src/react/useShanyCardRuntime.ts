import { useEffect, useInsertionEffect } from "react";
import {
  ensureShanyCardFontElements,
  ensureShanyCardRuntimeStyles
} from "../fonts";

const useStyleEffect =
  typeof window === "undefined" ? useEffect : useInsertionEffect;

/**
 * React hook that injects the package runtime CSS, and optionally font elements.
 */
export function useShanyCardRuntime(loadFonts = false): void {
  useStyleEffect(() => {
    if (loadFonts) {
      ensureShanyCardFontElements();
      return;
    }

    ensureShanyCardRuntimeStyles();
  }, [loadFonts]);
}
