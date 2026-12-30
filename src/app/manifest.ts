import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "E-Modul SMAM 18 Jakarta",
    short_name: "E-Modul SMAM18",
    description:
      "Portal e-modul interaktif berbasis Experiential Learning dan Virtual Lab untuk SMA Muhammadiyah 18 Jakarta (School of Champion).",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f2942",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
