import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Electro Laajel, électroménager au Maroc",
    short_name: "Electro Laajel",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4f7",
    theme_color: "#e30613",
    lang: "fr-MA",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
