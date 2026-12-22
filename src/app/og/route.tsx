import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

/**
 * The share card (Stage 16) at a stable URL, so every page can reference the
 * same image from `pageMetadata`. The content depends only on site constants,
 * so it is cached for a year. Typographic, from the design tokens: no
 * photograph exists to use, and nothing needs to be kept in sync with it.
 */
export function GET() {
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f6f5f2",
          color: "#0a0a0b",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontSize: 40,
            letterSpacing: "-0.03em",
          }}
        >
          <span style={{ fontWeight: 700 }}>AGA</span>
          <span style={{ fontWeight: 400, marginLeft: 8, color: "#5f6168" }}>MEDIA</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              height: 1,
              width: "100%",
              backgroundColor: "rgba(10,10,11,0.24)",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 500,
              letterSpacing: "-0.035em",
              marginTop: 40,
              lineHeight: 1.05,
              maxWidth: 900,
            }}
          >
            {site.tagline}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "#5f6168",
              marginTop: 28,
              maxWidth: 860,
            }}
          >
            {site.description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#5f6168",
          }}
        >
          <span>{site.name}</span>
          <span>{site.legalName}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );

  image.headers.set("cache-control", "public, max-age=31536000, immutable");
  return image;
}
