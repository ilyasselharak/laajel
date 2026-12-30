import { ImageResponse } from "next/og";

// Raster logo for Organization JSON-LD (Google prefers PNG/JPG to SVG). Same mark as /icon.svg.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#e30613" }}>
        <svg width="512" height="512" viewBox="0 0 64 64"><path d="M36 6 L14 36 H30 L26 58 L50 26 H34 Z" fill="#ffffff" /></svg>
      </div>
    ),
    { width: 512, height: 512 },
  );
}
