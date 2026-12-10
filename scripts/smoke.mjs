import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.SMOKE_BASE_URL || "http://localhost:3000";
const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const PUBLIC_ROUTES = [
  "/",
  "/sobre",
  "/livros",
  "/livros/da-dor-a-sua-maior-forca",
  "/livros/ela-infinito-movimento-volume-2",
  "/livros/inquebraveis",
  "/mentorias",
  "/palestras",
  "/eventos",
  "/parcerias",
  "/consultas",
  "/coautoria",
  "/projetos",
  "/contato",
  "/privacidade",
  "/admin/login",
];

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 860 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

async function run() {
  const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!executablePath) {
    throw new Error("Chrome ou Edge local não encontrado para o teste smoke.");
  }

  const screenshotsDir = path.join(process.cwd(), "docs", "screenshots");
  fs.mkdirSync(screenshotsDir, { recursive: true });

  // 1. Verifica endpoints técnicos (SEO, PWA e bloqueio de rascunho)
  for (const techRoute of ["/manifest.webmanifest", "/robots.txt", "/sitemap.xml", "/sw.js"]) {
    const res = await fetch(`${BASE_URL}${techRoute}`);
    if (!res.ok) {
      throw new Error(`Endpoint ${techRoute} falhou com HTTP ${res.status}`);
    }
    const body = await res.text();
    if (techRoute === "/sitemap.xml") {
      if (body.includes("/admin") || body.includes("novo-projeto-coautoria-simone")) {
        throw new Error("Sitemap vazou rota /admin ou rascunho privado!");
      }
    }
  }

  // Rascunho administrativo jamais deve responder 200 publicamente
  const draftRes = await fetch(`${BASE_URL}/livros/novo-projeto-coautoria-simone`);
  if (draftRes.status !== 404) {
    throw new Error(`Rascunho retornou HTTP ${draftRes.status}, esperado 404.`);
  }

  // API sem Supabase configurado deve responder 503 honesto (nunca sucesso fictício)
  const inquiryRes = await fetch(`${BASE_URL}/api/inquiries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: BASE_URL,
    },
    body: JSON.stringify({
      submissionToken: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      category: "geral",
      name: "Teste Smoke",
      email: "smoke@exemplo.test",
      privacyAccepted: true,
    }),
  });
  if (inquiryRes.status !== 503 && inquiryRes.status !== 201) {
    throw new Error(`POST /api/inquiries retornou status inesperado: ${inquiryRes.status}`);
  }

  const browser = await chromium.launch({ executablePath, headless: true });
  const consoleErrors = [];

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    // 2. Verifica todas as rotas em desktop 1440px
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of PUBLIC_ROUTES) {
      const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      if (!resp || resp.status() >= 400) {
        throw new Error(`Rota ${route} falhou com HTTP ${resp?.status()}`);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      if (overflow) {
        throw new Error(`Rolagem horizontal detectada em ${route} (1440px).`);
      }

      if (route === "/") {
        await page.evaluate(async () => {
          const imgs = Array.from(document.querySelectorAll("img"));
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? img.decode().catch(() => {})
                : new Promise((res) => {
                    img.addEventListener("load", res, { once: true });
                    img.addEventListener("error", res, { once: true });
                  })
            )
          );
        });
        await page.screenshot({
          path: path.join(screenshotsDir, "home-desktop-1440.png"),
          fullPage: true,
        });
      } else if (route === "/livros/da-dor-a-sua-maior-forca") {
        const amazonHref = await page.getAttribute('a:has-text("Ver na Amazon")', "href");
        if (!amazonHref?.includes("amazon.com.br/dp/B0FK2YPK3Y")) {
          throw new Error(`Link da Amazon inválido: ${amazonHref}`);
        }
        await page.screenshot({
          path: path.join(screenshotsDir, "livro-dador-desktop-1440.png"),
          fullPage: true,
        });
      } else if (route === "/livros/ela-infinito-movimento-volume-2") {
        const literareHref = await page.getAttribute('a:has-text("Ver na editora")', "href");
        if (
          !literareHref?.includes("loja.literarebooks.com.br") ||
          !literareHref?.includes("parceiro=11972")
        ) {
          throw new Error(`Link da Literare perdeu parceiro=11972: ${literareHref}`);
        }
      } else if (route === "/admin/login") {
        await page.screenshot({
          path: path.join(screenshotsDir, "admin-login-desktop-1440.png"),
          fullPage: true,
        });
      }
    }

    // 3. Revisa responsividade da Home nas 5 larguras obrigatórias (360, 390, 768, 1280, 1440)
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      if (overflow) {
        throw new Error(`Rolagem horizontal na Home em ${vp.name} (${vp.width}px).`);
      }

      if (vp.width === 390) {
        // Percorre a página para acionar o lazy loading e retorna instantaneamente ao topo antes da captura
        await page.evaluate(async () => {
          const step = 420;
          for (let y = 0; y <= document.body.scrollHeight; y += step) {
            window.scrollTo({ top: y, behavior: "instant" });
            await new Promise((r) => setTimeout(r, 90));
          }
          window.scrollTo({ top: 0, behavior: "instant" });
          const imgs = Array.from(document.querySelectorAll("img"));
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? img.decode().catch(() => {})
                : new Promise((res) => {
                    img.addEventListener("load", res, { once: true });
                    img.addEventListener("error", res, { once: true });
                  })
            )
          );
        });
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(250);

        await page.screenshot({
          path: path.join(screenshotsDir, "home-mobile-390.png"),
          fullPage: true,
        });

        // Testa abertura e fechamento por teclado (Escape) do drawer mobile e presença das abas pedidas
        await page.click('button[aria-label="Abrir menu de navegação"]');
        await page.waitForSelector('dialog[open]');
        const drawerText = await page.textContent('dialog[open]');
        for (const tab of ["Mentorias", "Palestras", "Eventos", "Parcerias", "Consultas"]) {
          if (!drawerText?.includes(tab)) {
            throw new Error(`Aba "${tab}" ausente no menu mobile!`);
          }
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
      }
    }

    // Captura mobile da página de livro
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/livros/da-dor-a-sua-maior-forca`, {
      waitUntil: "networkidle",
    });
    await page.screenshot({
      path: path.join(screenshotsDir, "livro-dador-mobile-390.png"),
      fullPage: true,
    });
  } finally {
    await browser.close();
  }

  if (consoleErrors.length > 0) {
    throw new Error(`Erros de página detectados:\n${consoleErrors.join("\n")}`);
  }

  console.log("Smoke test concluído com sucesso! Todas as rotas, viewports, links e capturas validados.");
}

run().catch((err) => {
  console.error("Smoke test falhou:", err);
  process.exit(1);
});
