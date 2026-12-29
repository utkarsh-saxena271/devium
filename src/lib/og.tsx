import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

export interface OgImageOptions {
  title: string;
  description: string;
  section: string;
  date?: string;
}

function clampText(value: string, maxLength: number): string {
  const trimmed = value.trim();

  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}

function titleFontSize(title: string): number {
  if (title.length <= 42) return 64;
  if (title.length <= 72) return 54;
  return 46;
}

export function renderOgImage({
  title,
  description,
  section,
  date,
}: OgImageOptions): ImageResponse {
  const safeTitle = clampText(title || "Devium", 96);
  const safeDescription = clampText(
    description || "Learn by building, documenting, and sharing.",
    180,
  );

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 48,
        background: "#000000",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 64,
          border: "1px solid #27272a",
          borderRadius: 24,
          background: "linear-gradient(160deg, #09090b 0%, #000000 65%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 14, height: 14, borderRadius: 4, background: "#fafafa" }} />
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "0.22em",
                color: "#fafafa",
              }}
            >
              DEVIUM
            </span>
          </div>
          <span
            style={{
              fontSize: 20,
              color: "#a1a1aa",
              border: "1px solid #27272a",
              borderRadius: 999,
              padding: "10px 22px",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
            }}
          >
            {section}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: titleFontSize(safeTitle),
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#fafafa",
            }}
          >
            {safeTitle}
          </div>
          <div
            style={{
              fontSize: safeDescription.length > 120 ? 24 : 28,
              lineHeight: 1.4,
              color: "#a1a1aa",
            }}
          >
            {safeDescription}
          </div>
          {date ? <div style={{ fontSize: 22, color: "#71717a" }}>{date}</div> : null}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #18181b",
            paddingTop: 24,
          }}
        >
          <span style={{ fontSize: 20, color: "#71717a" }}>devium.utkrsh.online</span>
          <span style={{ fontSize: 20, color: "#71717a" }}>
            Learn by building, documenting, and sharing
          </span>
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
