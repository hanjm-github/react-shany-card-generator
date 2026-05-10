import { describe, expect, it } from "vitest";
import { CARD_NAME_HEIGHT, CARD_NAME_WIDTH } from "../src/constants";
import { getMimeType } from "../src/rendering/blob";
import {
  getCompositeNameRenderScale,
  getEffectiveNameCaptureScale
} from "../src/rendering/resolution";
import { normalizeRarity } from "../src/rarity";
import { createIdolNameParts, getOriginalTextBoxTransform } from "../src/text";

describe("rarity normalization", () => {
  it("keeps the simple build numeric rarity mapping", () => {
    expect(normalizeRarity(1)).toBe("n");
    expect(normalizeRarity(2)).toBe("r");
    expect(normalizeRarity(3)).toBe("sr");
    expect(normalizeRarity(4)).toBe("ssr");
    expect(normalizeRarity(5)).toBe("ur");
  });

  it("accepts rarity names case-insensitively", () => {
    expect(normalizeRarity("SSR")).toBe("ssr");
    expect(normalizeRarity("ur")).toBe("ur");
  });
});

describe("idol name split algorithm", () => {
  it("matches the original first-letter tspan behavior", () => {
    expect(createIdolNameParts("Generator Tool")).toEqual([
      { first: "G", rest: "enerator ", emphasis: "first" },
      { first: "T", rest: "ool ", emphasis: "after" }
    ]);
  });
});

describe("original text box transform", () => {
  it("uses the simple build image size, offset, minimum width, and divide values", () => {
    expect(CARD_NAME_WIDTH).toBe(444);
    expect(CARD_NAME_HEIGHT).toBe(198);
    expect(getOriginalTextBoxTransform(200, 80)).toBe(
      "translate(-77px, 59px) skew(-5deg, -3deg)"
    );
    expect(getOriginalTextBoxTransform(320, 80)).toBe(
      "translate(-47px, 59px) skew(-5deg, -3deg)"
    );
  });
});

describe("output formats", () => {
  it("maps download formats to canvas MIME types", () => {
    expect(getMimeType("png")).toBe("image/png");
    expect(getMimeType("jpg")).toBe("image/jpeg");
    expect(getMimeType("jpeg")).toBe("image/jpeg");
    expect(getMimeType("webp")).toBe("image/webp");
  });
});

describe("name render resolution", () => {
  it("raises composite name render resolution with name scale and output scale", () => {
    expect(getCompositeNameRenderScale(1, 1)).toBe(1);
    expect(getCompositeNameRenderScale(2, 1)).toBe(2);
    expect(getCompositeNameRenderScale(2, 1.5)).toBe(3);
  });

  it("keeps capture scale at or above the actual name render scale", () => {
    expect(getEffectiveNameCaptureScale(undefined, 1)).toBe(4);
    expect(getEffectiveNameCaptureScale(2, 3)).toBe(3);
    expect(getEffectiveNameCaptureScale(6, 3)).toBe(6);
  });
});
