import {
  type ChangeEvent,
  type ReactElement,
  useMemo,
  useState
} from "react";
import { downloadCardNameImage, downloadShanyCardImage } from "../rendering/download";
import type {
  ShanyCardGeneratorState,
  ShanyCardMode,
  ShanyCardOutputFormat,
  ShanyCardRarity,
  ShanyCardTextInput
} from "../types";
import { ShanyCardPreview } from "./ShanyCardPreview";
import { useShanyCardRuntime } from "./useShanyCardRuntime";

/**
 * Props for the reusable full generator control surface.
 */
export interface ShanyCardGeneratorProps {
  /**
   * Initial preview/export mode. Defaults to `name-only`.
   */
  initialMode?: ShanyCardMode;
  /**
   * Initial rarity. Defaults to `ssr`.
   */
  initialRarity?: ShanyCardRarity;
  /**
   * Initial idol name shown in the preview and exports.
   */
  initialIdolName?: string;
  /**
   * Initial card name shown in the preview and exports.
   */
  initialCardName?: string;
  /**
   * Initial JPEG/WebP export quality. Defaults to 0.92.
   */
  initialQuality?: number;
  /**
   * Called with the full generator state after each control change.
   */
  onChange?: (state: ShanyCardGeneratorState) => void;
}

const DEFAULT_STATE: ShanyCardGeneratorState = {
  mode: "name-only",
  rarity: "ssr",
  idolName: "Generator Tool",
  cardName: "Shinycolors Card Name",
  cardImage: null,
  namePosition: {
    x: 0,
    y: 0,
    scale: 1
  },
  quality: 0.92
};

function parseNumber(value: string, fallback: number): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Complete React UI for editing, previewing, and downloading generated card names.
 */
export function ShanyCardGenerator({
  initialMode = DEFAULT_STATE.mode,
  initialRarity = DEFAULT_STATE.rarity,
  initialIdolName = DEFAULT_STATE.idolName,
  initialCardName = DEFAULT_STATE.cardName,
  initialQuality = DEFAULT_STATE.quality,
  onChange
}: ShanyCardGeneratorProps): ReactElement {
  useShanyCardRuntime(true);

  const [state, setState] = useState<ShanyCardGeneratorState>({
    ...DEFAULT_STATE,
    mode: initialMode,
    rarity: initialRarity,
    idolName: initialIdolName,
    cardName: initialCardName,
    quality: initialQuality
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textInput = useMemo<ShanyCardTextInput>(
    () => ({
      rarity: state.rarity,
      idolName: state.idolName,
      cardName: state.cardName
    }),
    [state.rarity, state.idolName, state.cardName]
  );

  function updateState(
    updater:
      | Partial<ShanyCardGeneratorState>
      | ((current: ShanyCardGeneratorState) => ShanyCardGeneratorState)
  ): void {
    setState((current) => {
      const next =
        typeof updater === "function" ? updater(current) : { ...current, ...updater };
      // Emit the resolved state so consumers do not need to mirror partial updates.
      onChange?.(next);

      return next;
    });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    updateState({
      cardImage: event.currentTarget.files?.[0] ?? null
    });
  }

  async function handleDownload(format: ShanyCardOutputFormat): Promise<void> {
    setError(null);
    setIsDownloading(true);

    try {
      if (state.mode === "composite") {
        if (state.cardImage === null) {
          throw new Error("합성 모드에서는 카드 사진이 필요합니다.");
        }

        await downloadShanyCardImage(
          {
            ...textInput,
            cardImage: state.cardImage
          },
          {
            format,
            quality: state.quality,
            namePosition: state.namePosition
          }
        );
      } else {
        await downloadCardNameImage(textInput, {
          format,
          quality: state.quality
        });
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "이미지를 생성하지 못했습니다."
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="rscg-generator">
      <div className="rscg-controls">
        <label className="rscg-field">
          모드
          <select
            value={state.mode}
            onChange={(event) =>
              updateState({ mode: event.currentTarget.value as ShanyCardMode })
            }
          >
            <option value="name-only">이름만 생성</option>
            <option value="composite">이름 생성 + 사진 합성</option>
          </select>
        </label>
        <label className="rscg-field">
          레어리티
          <select
            value={String(state.rarity)}
            onChange={(event) =>
              updateState({ rarity: event.currentTarget.value as ShanyCardRarity })
            }
          >
            <option value="n">N</option>
            <option value="r">R</option>
            <option value="sr">SR</option>
            <option value="ssr">SSR</option>
            <option value="ur">UR</option>
          </select>
        </label>
        <label className="rscg-field">
          아이돌 이름
          <input
            value={state.idolName}
            onChange={(event) => updateState({ idolName: event.currentTarget.value })}
          />
        </label>
        <label className="rscg-field">
          카드 이름
          <input
            value={state.cardName}
            onChange={(event) => updateState({ cardName: event.currentTarget.value })}
          />
        </label>
        {state.mode === "composite" ? (
          <label className="rscg-field">
            카드 사진
            <input accept="image/*" type="file" onChange={handleFileChange} />
          </label>
        ) : null}
        <label className="rscg-field">
          품질
          <input
            max="1"
            min="0.1"
            step="0.01"
            type="number"
            value={state.quality}
            onChange={(event) =>
              updateState({
                quality: parseNumber(event.currentTarget.value, state.quality)
              })
            }
          />
        </label>
        {state.mode === "composite" ? (
          <>
            <label className="rscg-field">
              이름 X
              <input
                step="1"
                type="number"
                value={state.namePosition.x}
                onChange={(event) =>
                  updateState((current) => ({
                    ...current,
                    namePosition: {
                      ...current.namePosition,
                      x: parseNumber(event.currentTarget.value, current.namePosition.x)
                    }
                  }))
                }
              />
            </label>
            <label className="rscg-field">
              이름 Y
              <input
                step="1"
                type="number"
                value={state.namePosition.y}
                onChange={(event) =>
                  updateState((current) => ({
                    ...current,
                    namePosition: {
                      ...current.namePosition,
                      y: parseNumber(event.currentTarget.value, current.namePosition.y)
                    }
                  }))
                }
              />
            </label>
            <label className="rscg-field">
              이름 배율
              <input
                min="0.1"
                step="0.05"
                type="number"
                value={state.namePosition.scale}
                onChange={(event) =>
                  updateState((current) => ({
                    ...current,
                    namePosition: {
                      ...current.namePosition,
                      scale: parseNumber(
                        event.currentTarget.value,
                        current.namePosition.scale ?? 1
                      )
                    }
                  }))
                }
              />
            </label>
          </>
        ) : null}
      </div>
      <ShanyCardPreview
        mode={state.mode}
        cardImage={state.cardImage}
        rarity={state.rarity}
        idolName={state.idolName}
        cardName={state.cardName}
        namePosition={state.namePosition}
      />
      <div className="rscg-actions">
        <button
          type="button"
          disabled={isDownloading}
          onClick={() => void handleDownload("png")}
        >
          PNG
        </button>
        <button
          type="button"
          disabled={isDownloading}
          onClick={() => void handleDownload("jpg")}
        >
          JPG
        </button>
        <button
          type="button"
          disabled={isDownloading}
          onClick={() => void handleDownload("webp")}
        >
          WEBP
        </button>
      </div>
      {error !== null ? <div className="rscg-error">{error}</div> : null}
    </div>
  );
}
