import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type ReactElement,
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import {
  CARD_NAME_HEIGHT,
  CARD_NAME_WIDTH,
  RARITY_BACKGROUND_URLS
} from "../constants";
import { ensureShanyCardFontsLoaded } from "../fonts";
import { normalizeRarity } from "../rarity";
import { createIdolNameParts, getOriginalTextBoxTransform } from "../text";
import type { ShanyCardTextInput } from "../types";
import { NameSvgDefs } from "./NameSvgDefs";
import { useShanyCardRuntime } from "./useShanyCardRuntime";

/**
 * Props for the fixed-size 444x198 generated name layer.
 */
export interface ShanyCardNameLayerProps
  extends ShanyCardTextInput,
    Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Hides the SVG text until browser measurement has produced final transforms.
   */
  hideUntilMeasured?: boolean;
}

const useSafeLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function useOriginalTextTransforms(cardName: string, idolName: string): {
  outlineRef: (node: SVGGElement | null) => void;
  textRef: (node: SVGGElement | null) => void;
  outlineTransform: string | null;
  textTransform: string | null;
} {
  const outlineNodeRef = useRef<SVGGElement | null>(null);
  const textNodeRef = useRef<SVGGElement | null>(null);
  const [outlineTransform, setOutlineTransform] = useState<string | null>(null);
  const [textTransform, setTextTransform] = useState<string | null>(null);

  useSafeLayoutEffect(() => {
    let cancelled = false;

    async function measure(): Promise<void> {
      await ensureShanyCardFontsLoaded();
      // The original transform depends on SVG getBBox(), which settles after paint.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      if (cancelled) {
        return;
      }

      if (outlineNodeRef.current !== null) {
        const outlineBox = outlineNodeRef.current.getBBox();
        setOutlineTransform(
          getOriginalTextBoxTransform(outlineBox.width, outlineBox.height)
        );
      }

      if (textNodeRef.current !== null) {
        const textBox = textNodeRef.current.getBBox();
        setTextTransform(getOriginalTextBoxTransform(textBox.width, textBox.height));
      }
    }

    void measure();

    return () => {
      cancelled = true;
    };
  }, [cardName, idolName]);

  return {
    outlineRef: (node) => {
      outlineNodeRef.current = node;
    },
    textRef: (node) => {
      textNodeRef.current = node;
    },
    outlineTransform,
    textTransform
  };
}

function renderIdolName(idolName: string): ReactNode[] {
  return createIdolNameParts(idolName).map((part, index) => (
    <Fragment key={`${index}-${part.first}-${part.rest}`}>
      <tspan
        className={part.emphasis === "first" ? "rscg-first" : "rscg-after"}
      >
        {part.first}
      </tspan>
      {part.rest}
    </Fragment>
  ));
}

/**
 * React preview of the Shany Colors-style name layer.
 */
export function ShanyCardNameLayer({
  rarity,
  idolName,
  cardName,
  className,
  style,
  hideUntilMeasured = false,
  ...divProps
}: ShanyCardNameLayerProps): ReactElement {
  useShanyCardRuntime(true);
  const normalizedRarity = normalizeRarity(rarity);
  const { outlineRef, textRef, outlineTransform, textTransform } =
    useOriginalTextTransforms(cardName, idolName);
  const fallbackTransform = getOriginalTextBoxTransform(
    CARD_NAME_WIDTH,
    CARD_NAME_HEIGHT
  );
  const outlineStyle: CSSProperties = {
    transform: outlineTransform ?? fallbackTransform
  };
  const textStyle: CSSProperties = {
    transform: textTransform ?? fallbackTransform
  };
  const measuredStyle: CSSProperties =
    hideUntilMeasured && (outlineTransform === null || textTransform === null)
      ? { visibility: "hidden" }
      : {};
  const rootClassName = ["rscg-name-layer", className].filter(Boolean).join(" ");

  return (
    <div
      {...divProps}
      className={rootClassName}
      style={{
        ...style,
        backgroundImage: `url("${RARITY_BACKGROUND_URLS[normalizedRarity]}")`
      }}
    >
      <svg
        width={CARD_NAME_WIDTH}
        height={CARD_NAME_HEIGHT}
        viewBox={`0 0 ${CARD_NAME_WIDTH} ${CARD_NAME_HEIGHT}`}
        xmlns="http://www.w3.org/2000/svg"
        version="1.1"
      >
        <NameSvgDefs />
        <g
          fill="#FFFFFF"
          paintOrder="stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
          id="outline-text-box"
          className="rscg-text-box rscg-outline"
          filter="url(#drop-shadow)"
          stroke={`url(#outline-${normalizedRarity})`}
          style={{ ...outlineStyle, ...measuredStyle }}
          ref={outlineRef}
        >
          <text
            textAnchor="end"
            strokeWidth={10}
            x={CARD_NAME_WIDTH}
            y="35"
            className="rscg-card"
          >
            {cardName}
          </text>
          <text
            textAnchor="end"
            strokeWidth={10}
            x={CARD_NAME_WIDTH}
            y="90"
            className="rscg-idol"
          >
            {renderIdolName(idolName)}
          </text>
        </g>
        <g
          fill="#FFFFFF"
          paintOrder="stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
          id="text-box"
          className="rscg-text-box"
          stroke={`url(#${normalizedRarity})`}
          style={{ ...textStyle, ...measuredStyle }}
          ref={textRef}
        >
          <text
            textAnchor="end"
            strokeWidth={6}
            x={CARD_NAME_WIDTH}
            y="35"
            className="rscg-card"
          >
            {cardName}
          </text>
          <text
            textAnchor="end"
            strokeWidth={6}
            x={CARD_NAME_WIDTH}
            y="90"
            className="rscg-idol"
          >
            {renderIdolName(idolName)}
          </text>
        </g>
      </svg>
    </div>
  );
}
