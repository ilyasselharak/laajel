import { ImageResponse } from "next/og";

// Fallback social sharing image (used when no image is set in Admin → SEO).
// Served as a plain route instead of the `opengraph-image` file convention, because that
// convention overrides every page's own og:image (product and category photos).
const size = { width: 1200, height: 630 };

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 76, background: "#e30613", color: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="88" height="88" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#ffffff" /><path d="M36 6 L14 36 H30 L26 58 L50 26 H34 Z" fill="#e30613" /></svg>
          <div style={{ fontSize: 58, fontWeight: 700 }}>Electro Laajel</div>
        </div>
        <div style={{ display: "flex", fontSize: 80, fontWeight: 700, lineHeight: 1.08, maxWidth: 1000 }}>Qu'est-ce qui vient de lâcher ?</div>
        <div style={{ fontSize: 32, color: "#ffffff" }}>Seulement les modèles en stock, avec le délai de livraison de votre ville. Paiement à la livraison.</div>
      </div>
    ),
    size,
  );
}
