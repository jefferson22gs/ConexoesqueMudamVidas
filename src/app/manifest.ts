import type { MetadataRoute } from "next";

const STANDARD_ICON_SIZES = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512];

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Conexões que Mudam Vidas",
    short_name: "Conexões",
    description:
      "Livros, mentorias, palestras, encontros, parcerias, consultas e coautoria — Com Simone Rodrigues.",
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#F6EBDD",
    theme_color: "#F6EBDD",
    categories: ["books", "education", "lifestyle"],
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
        label: "Página inicial no desktop — Conexões que Mudam Vidas",
      },
      {
        src: "/screenshots/home-narrow.png",
        sizes: "390x844",
        type: "image/png",
        form_factor: "narrow",
        label: "Página inicial no celular — Conexões que Mudam Vidas",
      },
    ],
    shortcuts: [
      {
        name: "Livros",
        short_name: "Livros",
        description: "Conheça os livros publicados e suas mentorias",
        url: "/livros",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Mentorias",
        short_name: "Mentorias",
        description: "Propostas de mentoria ligadas a cada obra",
        url: "/mentorias",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Eventos",
        short_name: "Eventos",
        description: "Encontros para mulheres e eventos para casais",
        url: "/eventos",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Contato",
        short_name: "Contato",
        description: "Envie uma mensagem para Simone Rodrigues",
        url: "/contato",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
    ],
  };
}
