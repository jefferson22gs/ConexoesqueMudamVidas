import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.PWA_BASE_URL || "http://localhost:3000";
const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const STANDARD_ICON_SIZES = [48, 72, 96, 128, 144, 152, 192, 256, 384, 512];
const MASKABLE_ICON_SIZES = [192, 512];
const APPLE_SPLASH_SIZES = [
  { width: 1290, height: 2796 },
  { width: 1179, height: 2556 },
  { width: 1170, height: 2532 },
  { width: 1125, height: 2436 },
  { width: 750, height: 1334 },
  { width: 1640, height: 2360 },
  { width: 1668, height: 2388 },
  { width: 2048, height: 2732 },
];

const EMBLEM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" width="100%" height="100%">
  <circle cx="24.5" cy="33" r="13.5" stroke="#D6A441" stroke-width="3.2"/>
  <circle cx="39.5" cy="31" r="13.5" stroke="#1A1816" stroke-width="2.4"/>
  <path d="M31.8 21.5C34.5 24 36.8 27.6 37.7 31.8" stroke="#D6A441" stroke-width="3.2" stroke-linecap="round"/>
</svg>
`;

function verifyPngSize(filePath, expectedWidth, expectedHeight) {
  const buf = fs.readFileSync(filePath);
  const actualWidth = buf.readUInt32BE(16);
  const actualHeight = buf.readUInt32BE(20);
  if (actualWidth !== expectedWidth || actualHeight !== expectedHeight) {
    throw new Error(
      `Dimensão incorreta em ${filePath}: obtido ${actualWidth}x${actualHeight}, esperado ${expectedWidth}x${expectedHeight}`
    );
  }
}

function readFontDataUrl(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  if (!fs.existsSync(fullPath)) return null;
  return `data:font/woff2;base64,${fs.readFileSync(fullPath).toString("base64")}`;
}

async function run() {
  const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!executablePath) {
    throw new Error("Chrome ou Edge local não encontrado para gerar ativos PWA.");
  }

  const root = process.cwd();
  const iconSvgPath = path.join(root, "src", "app", "icon.svg");
  const iconSvg = fs.readFileSync(iconSvgPath, "utf8");

  const iconsDir = path.join(root, "public", "icons");
  const splashDir = path.join(root, "public", "splash");
  const screenshotsDir = path.join(root, "public", "screenshots");

  fs.mkdirSync(iconsDir, { recursive: true });
  fs.mkdirSync(splashDir, { recursive: true });
  fs.mkdirSync(screenshotsDir, { recursive: true });

  const cormorantUrl = readFontDataUrl("src/fonts/CormorantGaramond-Medium.woff2");
  const manropeUrl = readFontDataUrl("src/fonts/Manrope-Regular.woff2");

  const browser = await chromium.launch({ executablePath, headless: true });

  try {
    const context = await browser.newContext({ deviceScaleFactor: 1 });
    const page = await context.newPage();

    // 1. Ícones padrão (purpose: "any") a partir de src/app/icon.svg
    for (const size of STANDARD_ICON_SIZES) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(`<!doctype html>
        <html>
          <head>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body { width: ${size}px; height: ${size}px; background: transparent; overflow: hidden; }
              svg { display: block; width: 100%; height: 100%; }
            </style>
          </head>
          <body>${iconSvg}</body>
        </html>`);
      const outPath = path.join(iconsDir, `icon-${size}.png`);
      await page.screenshot({ path: outPath, omitBackground: true });
      verifyPngSize(outPath, size, size);
    }

    // 2. Apple Touch Icon 180x180 (fundo sólido #F6EBDD sem cantos transparentes para iOS)
    {
      const size = 180;
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(`<!doctype html>
        <html>
          <head>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body {
                width: ${size}px;
                height: ${size}px;
                background: #F6EBDD;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
              }
              .wrap { width: 82%; height: 82%; }
            </style>
          </head>
          <body><div class="wrap">${EMBLEM_SVG}</div></body>
        </html>`);
      const outPath = path.join(iconsDir, "apple-touch-icon.png");
      await page.screenshot({ path: outPath });
      verifyPngSize(outPath, size, size);
    }

    // 3. Ícones maskable (fundo #F6EBDD full-bleed e emblema centralizado em ~60% — zona segura)
    for (const size of MASKABLE_ICON_SIZES) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(`<!doctype html>
        <html>
          <head>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body {
                width: ${size}px;
                height: ${size}px;
                background: #F6EBDD;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
              }
              .safe-emblem { width: 60%; height: 60%; }
            </style>
          </head>
          <body><div class="safe-emblem">${EMBLEM_SVG}</div></body>
        </html>`);
      const outPath = path.join(iconsDir, `maskable-${size}.png`);
      await page.screenshot({ path: outPath });
      verifyPngSize(outPath, size, size);
    }

    // 4. Splash screens iOS/iPadOS em retrato (#F6EBDD, emblema ~22% da largura, título serifado)
    for (const { width, height } of APPLE_SPLASH_SIZES) {
      const emblemPx = Math.round(Math.min(width * 0.22, height * 0.16));
      const titlePx = Math.round(Math.min(width * 0.056, 86));
      const eyebrowPx = Math.round(Math.min(width * 0.02, 26));
      const ruleW = Math.round(Math.min(width * 0.11, 140));
      const gapPx = Math.round(emblemPx * 0.22);

      await page.setViewportSize({ width, height });
      await page.setContent(`<!doctype html>
        <html lang="pt-BR">
          <head>
            <style>
              ${
                cormorantUrl
                  ? `@font-face { font-family: "CormorantSplash"; src: url("${cormorantUrl}") format("woff2"); font-weight: 500 700; font-style: normal; }`
                  : ""
              }
              ${
                manropeUrl
                  ? `@font-face { font-family: "ManropeSplash"; src: url("${manropeUrl}") format("woff2"); font-weight: 400 700; font-style: normal; }`
                  : ""
              }
              * { box-sizing: border-box; margin: 0; padding: 0; }
              html, body {
                width: ${width}px;
                height: ${height}px;
                background: #F6EBDD;
                color: #1A1816;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                overflow: hidden;
              }
              .emblem {
                width: ${emblemPx}px;
                height: ${emblemPx}px;
              }
              .rule {
                width: ${ruleW}px;
                height: ${Math.max(2, Math.round(width * 0.0022))}px;
                background: #D6A441;
                margin: ${gapPx}px auto ${Math.round(gapPx * 0.85)}px;
              }
              h1 {
                font-family: "CormorantSplash", Georgia, "Times New Roman", serif;
                font-size: ${titlePx}px;
                font-weight: 600;
                line-height: 1.08;
                letter-spacing: -0.01em;
                max-width: 80%;
                color: #1A1816;
              }
              p {
                margin-top: ${Math.round(gapPx * 0.55)}px;
                font-family: "ManropeSplash", system-ui, -apple-system, sans-serif;
                font-size: ${eyebrowPx}px;
                font-weight: 600;
                letter-spacing: 0.2em;
                text-transform: uppercase;
                color: #685B4E;
              }
            </style>
          </head>
          <body>
            <div class="emblem">${EMBLEM_SVG}</div>
            <div class="rule"></div>
            <h1>Conexão que Muda Vidas</h1>
            <p>Idealização Simone Rodrigues</p>
          </body>
        </html>`);
      await page.evaluate(() => document.fonts.ready);
      const outPath = path.join(splashDir, `apple-splash-${width}x${height}.png`);
      await page.screenshot({ path: outPath });
      verifyPngSize(outPath, width, height);
    }

    // 5. Capturas reais da Home para o manifest (wide 1280x720 e narrow 390x844, acima da dobra)
    const captures = [
      { file: "home-wide.png", width: 1280, height: 720 },
      { file: "home-narrow.png", width: 390, height: 844 },
    ];
    for (const cap of captures) {
      await page.setViewportSize({ width: cap.width, height: cap.height });
      const resp = await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
      if (!resp || resp.status() >= 400) {
        throw new Error(
          `Não foi possível carregar ${BASE_URL}/ para captura ${cap.file} (HTTP ${resp?.status()}).`
        );
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
        const imgs = Array.from(document.querySelectorAll("img")).filter((img) => {
          const rect = img.getBoundingClientRect();
          return img.loading !== "lazy" || rect.top < window.innerHeight + 200;
        });
        await Promise.all(
          imgs.map(
            (img) =>
              new Promise((resolve) => {
                const done = () => resolve();
                const timer = setTimeout(done, 5000);
                if (img.complete) {
                  img
                    .decode()
                    .catch(() => {})
                    .finally(() => {
                      clearTimeout(timer);
                      done();
                    });
                } else {
                  img.addEventListener(
                    "load",
                    () => {
                      clearTimeout(timer);
                      done();
                    },
                    { once: true }
                  );
                  img.addEventListener(
                    "error",
                    () => {
                      clearTimeout(timer);
                      done();
                    },
                    { once: true }
                  );
                }
              })
          )
        );
      });
      await page.waitForTimeout(200);
      const outPath = path.join(screenshotsDir, cap.file);
      await page.screenshot({ path: outPath, fullPage: false });
      verifyPngSize(outPath, cap.width, cap.height);
    }
  } finally {
    await browser.close();
  }

  console.log(
    `Ativos PWA gerados e verificados com sucesso: ${STANDARD_ICON_SIZES.length} ícones padrão, 1 apple-touch-icon, ${MASKABLE_ICON_SIZES.length} ícones maskable, ${APPLE_SPLASH_SIZES.length} splash screens iOS e 2 screenshots de manifest.`
  );
}

run().catch((err) => {
  console.error("Falha ao gerar ativos PWA:", err);
  process.exit(1);
});
