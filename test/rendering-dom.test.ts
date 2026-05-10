// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { CARD_NAME_HEIGHT, CARD_NAME_WIDTH } from "../src/constants";
import { createCardNameLayerElement } from "../src/rendering/canvas";

describe("export DOM", () => {
  it("inlines preview text styles on SVG children before html-to-image captures them", () => {
    const layer = createCardNameLayerElement({
      rarity: "ssr",
      idolName: "카드이름 생성기",
      cardName: "샤이니 컬러즈"
    });

    const cardText = layer.querySelector<SVGTextElement>(".rscg-card");
    const idolText = layer.querySelector<SVGTextElement>(".rscg-idol");
    const firstTspan = layer.querySelector<SVGTSpanElement>(".rscg-first");
    const afterTspan = layer.querySelector<SVGTSpanElement>(".rscg-after");

    expect(layer.style.width).toBe(`${CARD_NAME_WIDTH}px`);
    expect(layer.style.height).toBe(`${CARD_NAME_HEIGHT}px`);
    expect(layer.style.backgroundSize).toBe(`${CARD_NAME_WIDTH}px ${CARD_NAME_HEIGHT}px`);
    expect(cardText?.style.fontFamily).toContain("Nanum Gothic");
    expect(cardText?.style.fontWeight).toBe("bold");
    expect(cardText?.style.fontSize).toBe("20pt");
    expect(cardText?.style.transform).toBe("scale(0.9, 1) translateX(10%)");
    expect(idolText?.style.fontFamily).toContain("Gosan");
    expect(idolText?.style.fontSize).toBe("32pt");
    expect(idolText?.style.letterSpacing).toBe("-2px");
    expect(idolText?.style.transform).toBe("scale(1, 1.1)");
    expect(firstTspan?.style.fontSize).toBe("44pt");
    expect(afterTspan?.style.fontSize).toBe("38pt");
  });
});
