import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "E-Modul SMAM 18 Jakarta",
    short_name: "E-Modul SMAM18",
    description:
      "Portal pembelajaran digital resmi SMA Muhammadiyah 18 Jakarta untuk 12 mata pelajaran Kelas X, XI, dan XII.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0B2545",
    lang: "id",
    icons: [
      {
        src: "/media/logo-emodul.webp",
        sizes: "512x512",
        type: "image/webp",
      },
    ],
  };
}
