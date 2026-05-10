import { CARD_NAME_HEIGHT, CARD_NAME_WIDTH } from "./constants";

/**
 * One idol-name segment after applying the original first-letter split logic.
 */
export interface IdolNamePart {
  /**
   * First character of the segment.
   */
  first: string;
  /**
   * Remaining characters plus the trailing space kept by the original output.
   */
  rest: string;
  /**
   * Whether this segment receives the larger first-letter style or later-word style.
   */
  emphasis: "first" | "after";
}

/**
 * Splits an idol name into parts used to render emphasized first letters.
 */
export function createIdolNameParts(idolName: string): IdolNamePart[] {
  let isFirst = true;

  return idolName.split(" ").map((text) => {
    const textArray = text.split("");
    const first = textArray.shift() ?? "";
    const emphasis = isFirst ? "first" : "after";
    isFirst = false;

    return {
      first,
      rest: `${textArray.join("")} `,
      emphasis
    };
  });
}

/**
 * Recreates the original SVG group transform from the measured text box size.
 */
export function getOriginalTextBoxTransform(width: number, height: number): string {
  const textWidth = Math.max(width, 260);
  const translateX = (CARD_NAME_WIDTH - 30 - textWidth) / -2;
  const translateY = (CARD_NAME_HEIGHT - height) / 2;

  return `translate(${translateX}px, ${translateY}px) skew(-5deg, -3deg)`;
}
