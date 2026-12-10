import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EcoTrack UTP",
    short_name: "EcoTrack",
    description: "Reporta incidencias ambientales del Campus Central.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f3f0",
    theme_color: "#1f6b3f",
    lang: "es",
    icons: [192, 512].map((size) => ({
      src: `/icons/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
