import {
  type HTMLAttributes,
  type ReactElement,
  useEffect,
  useRef,
  useState
} from "react";
import type {
  ShanyCardMode,
  ShanyCardNamePosition,
  ShanyCardTextInput
} from "../types";
import { ShanyCardNameLayer } from "./ShanyCardNameLayer";
import { useShanyCardRuntime } from "./useShanyCardRuntime";
import { useObjectUrl } from "./useObjectUrl";

/**
 * Props for the live preview component.
 */
export interface ShanyCardPreviewProps
  extends ShanyCardTextInput,
    Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Preview mode. Defaults to `name-only`.
   */
  mode?: ShanyCardMode;
  /**
   * Optional base card image used in composite mode.
   */
  cardImage?: Blob | string | null;
  /**
   * Source-image pixel placement for the generated name layer in composite mode.
   */
  namePosition?: ShanyCardNamePosition;
}

const DEFAULT_NAME_POSITION: ShanyCardNamePosition = {
  x: 0,
  y: 0,
  scale: 1
};

/**
 * Live React preview for either a name-only layer or a composite card image.
 */
export function ShanyCardPreview({
  mode = "name-only",
  cardImage,
  namePosition = DEFAULT_NAME_POSITION,
  className,
  rarity,
  idolName,
  cardName,
  ...divProps
}: ShanyCardPreviewProps): ReactElement {
  useShanyCardRuntime(true);
  const imageUrl = useObjectUrl(cardImage);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [displayScale, setDisplayScale] = useState(1);
  const rootClassName = ["rscg-preview", className].filter(Boolean).join(" ");
  const effectiveScale = namePosition.scale ?? 1;

  useEffect(() => {
    const image = imageRef.current;

    if (image === null) {
      return undefined;
    }

    const updateScale = (): void => {
      if (image.naturalWidth > 0) {
        // Convert source-image coordinates to the currently displayed image size.
        setDisplayScale(image.clientWidth / image.naturalWidth);
      }
    };

    updateScale();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateScale);
      observer.observe(image);

      return () => {
        observer.disconnect();
      };
    }

    window.addEventListener("resize", updateScale);

    return () => {
      window.removeEventListener("resize", updateScale);
    };
  }, [imageUrl]);

  if (mode === "name-only" || imageUrl === null) {
    return (
      <div {...divProps} className={rootClassName}>
        <ShanyCardNameLayer
          rarity={rarity}
          idolName={idolName}
          cardName={cardName}
        />
      </div>
    );
  }

  return (
    <div {...divProps} className={rootClassName}>
      <div className="rscg-composite-preview">
        <img
          alt=""
          decoding="async"
          onLoad={() => {
            const image = imageRef.current;

            if (image !== null && image.naturalWidth > 0) {
              setDisplayScale(image.clientWidth / image.naturalWidth);
            }
          }}
          ref={imageRef}
          src={imageUrl}
        />
        <div
          className="rscg-preview-overlay"
          style={{
            left: `${namePosition.x * displayScale}px`,
            top: `${namePosition.y * displayScale}px`,
            transform: `scale(${effectiveScale * displayScale})`
          }}
        >
          <ShanyCardNameLayer
            rarity={rarity}
            idolName={idolName}
            cardName={cardName}
          />
        </div>
      </div>
    </div>
  );
}
