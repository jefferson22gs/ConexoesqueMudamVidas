import type { MetadataRoute } from "next";

const STANDARD_ICON_SIZES = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512];

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Conexão que Muda Vidas",
    short_name: "Conexão",
    description:
      "Conectando histórias, despertando talentos e transformando vidas — idealização Simone Rodrigues.",
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#F6EBDD",
    theme_color: "#F6EBDD",
    categories: ["education", "lifestyle", "books"],
    launch_handler: {
      client_mode: ["navigate-existing", "auto"],
    },
    prefer_related_applications: false,
    icons: [
      ...STANDARD_ICON_SIZES.map((size) => ({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "any" as const,
      })),
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/home-wide.png",
        sizes: "1280x720",
        type: "image/png",
        form_factor: "wide",
        label: "Página inicial no desktop — Conexão que Muda Vidas",
      },
      {
        src: "/screenshots/home-narrow.png",
        sizes: "390x844",
        type: "image/png",
        form_factor: "narrow",
        label: "Página inicial no celular — Conexão que Muda Vidas",
      },
    ],
    shortcuts: [
      {
        name: "Pilares",
        short_name: "Pilares",
        description: "Conheça os seis pilares do movimento Conexão que Muda Vidas",
        url: "/pilares",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Livros",
        short_name: "Livros",
        description: "Explore os livros referenciados, coautoria e mentorias",
        url: "/livros",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Encontros",
        short_name: "Encontros",
        description: "Palestras, rodas de conversa, networking e agenda oficial",
        url: "/encontros",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Faça parte",
        short_name: "Faça parte",
        description: "Participe do movimento ou proponha uma parceria",
        url: "/contato?assunto=participar",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
    ],
  };
}
