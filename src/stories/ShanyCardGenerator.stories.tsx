import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import {
  CARD_NAME_HEIGHT,
  CARD_NAME_WIDTH,
  ShanyCardGenerator,
  ShanyCardNameLayer,
  ShanyCardPreview,
  getCompositeNameRenderScale,
  getEffectiveNameCaptureScale,
  renderCardNameBlob,
  renderShanyCardBlob
} from "../index";
import type {
  ShanyCardBlobResult,
  ShanyCardMode,
  ShanyCardOutputFormat,
  ShanyCardRarity,
  ShanyCardTextInput
} from "../types";

const SAMPLE_CARD_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
  <defs>
    <linearGradient id="sky" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#b9f2ff"/>
      <stop offset="0.45" stop-color="#fdf7ad"/>
      <stop offset="1" stop-color="#f4a6c6"/>
    </linearGradient>
    <radialGradient id="light" cx="50%" cy="34%" r="44%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="900" height="1200" fill="url(#sky)"/>
  <rect y="780" width="900" height="420" fill="#78c89c"/>
  <circle cx="450" cy="360" r="270" fill="url(#light)"/>
  <path d="M210 790 C290 580 590 580 690 790 L735 1200 H165 Z" fill="#fefefe" opacity="0.76"/>
  <path d="M330 575 C350 460 550 460 570 575 C590 705 310 705 330 575Z" fill="#503f7d"/>
  <circle cx="450" cy="455" r="116" fill="#ffe3cf"/>
  <path d="M310 438 C360 280 540 280 596 440 C530 382 394 382 310 438Z" fill="#46346f"/>
  <path d="M300 660 C390 715 520 715 610 660 L670 1200 H235 Z" fill="#7b68cc"/>
  <path d="M270 895 C385 825 520 825 635 895" fill="none" stroke="#ffffff" stroke-width="26" opacity="0.82"/>
</svg>`);

const DEFAULT_TEXT_INPUT: ShanyCardTextInput = {
  rarity: "ssr",
  idolName: "Generator Tool",
  cardName: "Shinycolors Card Name"
};

const meta = {
  title: "react-shany-card-generator/Module",
  parameters: {
    layout: "centered"
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

interface OptionsPlaygroundArgs {
  mode: ShanyCardMode;
  rarity: ShanyCardRarity;
  idolName: string;
  cardName: string;
  nameX: number;
  nameY: number;
  nameScale: number;
  outputScale: number;
  captureScale: number;
  format: ShanyCardOutputFormat;
  quality: number;
  backgroundColor: string;
}

type OptionsPlaygroundStory = StoryObj<OptionsPlaygroundArgs>;

export const NameLayer: Story = {
  render: () => (
    <ShanyCardNameLayer
      rarity="ssr"
      idolName="Generator Tool"
      cardName="Shinycolors Card Name"
    />
  )
};

export const NameOnlyPreview: Story = {
  render: () => (
    <ShanyCardPreview
      mode="name-only"
      rarity="sr"
      idolName="카드이름 생성기"
      cardName="샤이니 컬러즈"
    />
  )
};

export const CompositePreview: Story = {
  render: () => (
    <ShanyCardPreview
      mode="composite"
      cardImage={SAMPLE_CARD_IMAGE}
      rarity="ssr"
      idolName="Generator Tool"
      cardName="Shinycolors Card Name"
      namePosition={{ x: 410, y: 895, scale: 1 }}
    />
  )
};

export const FullGenerator: Story = {
  render: () => <ShanyCardGenerator />
};

function OptionsPlaygroundHarness({
  mode,
  rarity,
  idolName,
  cardName,
  nameX,
  nameY,
  nameScale,
  outputScale,
  captureScale,
  format,
  quality,
  backgroundColor
}: OptionsPlaygroundArgs): ReactElement {
  const [result, setResult] = useState<ShanyCardBlobResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("rendering");
  const textInput = useMemo<ShanyCardTextInput>(
    () => ({
      rarity,
      idolName,
      cardName
    }),
    [rarity, idolName, cardName]
  );
  const namePosition = useMemo(
    () => ({
      x: nameX,
      y: nameY,
      scale: nameScale
    }),
    [nameX, nameY, nameScale]
  );
  const nameRenderScale = getCompositeNameRenderScale(nameScale, outputScale);
  const effectiveCaptureScale = getEffectiveNameCaptureScale(
    captureScale,
    mode === "composite" ? nameRenderScale : outputScale
  );

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function render(): Promise<void> {
      setStatus("rendering");

      try {
        const rendered =
          mode === "composite"
            ? await renderShanyCardBlob(
                {
                  ...textInput,
                  cardImage: SAMPLE_CARD_IMAGE
                },
                {
                  format,
                  quality,
                  scale: outputScale,
                  captureScale,
                  backgroundColor,
                  namePosition
                }
              )
            : await renderCardNameBlob(textInput, {
                format,
                quality,
                scale: outputScale,
                captureScale,
                backgroundColor
              });

        if (cancelled) {
          return;
        }

        objectUrl = URL.createObjectURL(rendered.blob);
        setResult(rendered);
        setPreviewUrl((currentUrl) => {
          if (currentUrl !== null) {
            URL.revokeObjectURL(currentUrl);
          }

          return objectUrl;
        });
        setStatus("rendered");
      } catch (caughtError) {
        if (cancelled) {
          return;
        }

        setResult(null);
        setPreviewUrl((currentUrl) => {
          if (currentUrl !== null) {
            URL.revokeObjectURL(currentUrl);
          }

          return null;
        });
        setStatus(
          caughtError instanceof Error ? caughtError.message : "render failed"
        );
      }
    }

    void render();

    return () => {
      cancelled = true;

      if (objectUrl !== null) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    backgroundColor,
    captureScale,
    format,
    mode,
    namePosition,
    outputScale,
    quality,
    textInput
  ]);

  return (
    <div style={{ display: "grid", gap: 14, width: "min(100vw - 32px, 1120px)" }}>
      <div
        style={{
          display: "grid",
          gap: 8,
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          fontSize: 13
        }}
      >
        <div>mode: {mode}</div>
        <div>rarity: {String(rarity).toUpperCase()}</div>
        <div>
          position: {nameX}, {nameY}
        </div>
        <div>name scale: {nameScale}</div>
        <div>output scale: {outputScale}</div>
        <div>capture scale: {captureScale}</div>
        <div>effective capture: {effectiveCaptureScale}</div>
        <div>
          name render: {Math.round(CARD_NAME_WIDTH * nameRenderScale)}x
          {Math.round(CARD_NAME_HEIGHT * nameRenderScale)}
        </div>
        <div>format: {format}</div>
        <div>quality: {quality}</div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: 16,
          alignItems: "start"
        }}
      >
        <section style={{ display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 14, margin: 0 }}>Live Preview</h3>
          <ShanyCardPreview
            mode={mode}
            cardImage={mode === "composite" ? SAMPLE_CARD_IMAGE : null}
            rarity={rarity}
            idolName={idolName}
            cardName={cardName}
            namePosition={namePosition}
          />
        </section>
        <section style={{ display: "grid", gap: 8 }}>
          <h3 style={{ fontSize: 14, margin: 0 }}>Rendered Output</h3>
          <div data-options-playground-status={status} style={{ fontSize: 13 }}>
            {result === null
              ? status
              : `${status} ${result.mimeType} ${result.width}x${result.height} ${result.blob.size.toLocaleString()} bytes`}
          </div>
          {previewUrl !== null ? (
            <img
              alt=""
              src={previewUrl}
              style={{
                display: "block",
                maxWidth: "100%",
                height: "auto",
                border: "1px solid #cbd5e1"
              }}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}

export const OptionsPlayground: OptionsPlaygroundStory = {
  args: {
    mode: "composite",
    rarity: "ssr",
    idolName: "카드이름 생성기",
    cardName: "샤이니 컬러즈",
    nameX: 410,
    nameY: 895,
    nameScale: 1,
    outputScale: 1,
    captureScale: 4,
    format: "png",
    quality: 0.92,
    backgroundColor: "#ffffff"
  },
  argTypes: {
    mode: {
      control: "radio",
      options: ["name-only", "composite"]
    },
    rarity: {
      control: "select",
      options: ["n", "r", "sr", "ssr", "ur"]
    },
    nameX: {
      control: { type: "range", min: -120, max: 900, step: 1 }
    },
    nameY: {
      control: { type: "range", min: -120, max: 1200, step: 1 }
    },
    nameScale: {
      control: { type: "range", min: 0.25, max: 3, step: 0.05 }
    },
    outputScale: {
      control: { type: "range", min: 0.25, max: 3, step: 0.05 }
    },
    captureScale: {
      control: { type: "range", min: 1, max: 4, step: 0.5 }
    },
    format: {
      control: "radio",
      options: ["png", "jpg", "webp"]
    },
    quality: {
      control: { type: "range", min: 0.1, max: 1, step: 0.01 }
    },
    backgroundColor: {
      control: "color"
    }
  },
  parameters: {
    layout: "fullscreen"
  },
  render: (args) => <OptionsPlaygroundHarness {...args} />
};

function RenderingApiHarness(): ReactElement {
  const [result, setResult] = useState<ShanyCardBlobResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const textInput = useMemo(() => DEFAULT_TEXT_INPUT, []);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function renderName(format: ShanyCardOutputFormat): Promise<void> {
    setIsRendering(true);
    setError(null);

    try {
      const rendered = await renderCardNameBlob(textInput, {
        format,
        quality: 0.9
      });
      updatePreview(rendered);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Render failed."
      );
    } finally {
      setIsRendering(false);
    }
  }

  async function renderComposite(): Promise<void> {
    setIsRendering(true);
    setError(null);

    try {
      const rendered = await renderShanyCardBlob(
        {
          ...textInput,
          cardImage: SAMPLE_CARD_IMAGE
        },
        {
          format: "webp",
          quality: 0.9,
          namePosition: { x: 410, y: 895, scale: 1 }
        }
      );
      updatePreview(rendered);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Render failed."
      );
    } finally {
      setIsRendering(false);
    }
  }

  function updatePreview(rendered: ShanyCardBlobResult): void {
    setResult(rendered);
    setPreviewUrl((currentUrl) => {
      if (currentUrl !== null) {
        URL.revokeObjectURL(currentUrl);
      }

      return URL.createObjectURL(rendered.blob);
    });
  }

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 760 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button disabled={isRendering} onClick={() => void renderName("png")}>
          Render Name PNG
        </button>
        <button disabled={isRendering} onClick={() => void renderName("jpg")}>
          Render Name JPG
        </button>
        <button disabled={isRendering} onClick={() => void renderName("webp")}>
          Render Name WebP
        </button>
        <button disabled={isRendering} onClick={() => void renderComposite()}>
          Render Composite WebP
        </button>
      </div>
      {error !== null ? <div style={{ color: "#b91c1c" }}>{error}</div> : null}
      {result !== null ? (
        <div style={{ fontSize: 13 }}>
          {result.mimeType} / {result.width}x{result.height} /{" "}
          {result.blob.size.toLocaleString()} bytes
        </div>
      ) : null}
      {previewUrl !== null ? (
        <img
          alt=""
          src={previewUrl}
          style={{ display: "block", maxWidth: "100%", height: "auto" }}
        />
      ) : null}
    </div>
  );
}

export const RenderingApi: Story = {
  render: () => <RenderingApiHarness />
};

function RenderedComparisonHarness(): ReactElement {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("rendering");
  const textInput: ShanyCardTextInput = {
    rarity: "ssr",
    idolName: "카드이름 생성기",
    cardName: "샤이니 컬러즈"
  };

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function render(): Promise<void> {
      try {
        const rendered = await renderCardNameBlob(textInput, {
          format: "png",
          quality: 0.95
        });

        if (cancelled) {
          return;
        }

        objectUrl = URL.createObjectURL(rendered.blob);
        setPreviewUrl(objectUrl);
        setStatus(`rendered ${rendered.mimeType} ${rendered.width}x${rendered.height}`);
      } catch (caughtError) {
        setStatus(
          caughtError instanceof Error ? caughtError.message : "render failed"
        );
      }
    }

    void render();

    return () => {
      cancelled = true;

      if (objectUrl !== null) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div data-render-status={status} style={{ fontSize: 13 }}>
        {status}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 444px)",
          gap: 16,
          alignItems: "start"
        }}
      >
        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Live preview</div>
          <ShanyCardPreview mode="name-only" {...textInput} />
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Rendered image</div>
          {previewUrl !== null ? (
            <img
              alt=""
              src={previewUrl}
              style={{ display: "block", width: 444, height: 198 }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export const RenderedComparison: Story = {
  render: () => <RenderedComparisonHarness />
};
