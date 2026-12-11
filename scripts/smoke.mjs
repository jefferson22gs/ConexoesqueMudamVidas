import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium, request as playwrightRequest } from "playwright-core";

const BASE_URL = process.env.SMOKE_BASE_URL || "http://localhost:3000";
const RUN_PWA_CHECKS = process.env.SMOKE_PWA === "1";
const READONLY = process.env.SMOKE_READONLY === "1";
const PROXY = process.env.SMOKE_PROXY;
const PROXY_OPTION = PROXY
  ? { proxy: { server: PROXY, bypass: "localhost,127.0.0.1" } }
  : {};
const BASE_ORIGIN = new URL(BASE_URL).origin;

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

const PUBLIC_ROUTES = [
  "/",
  "/sobre",
  "/pilares",
  "/pilares/direito-e-cidadania",
  "/pilares/conexoes",
  "/pilares/empreendedorismo",
  "/pilares/empoderamento",
  "/pilares/crescimento-pessoal",
  "/pilares/transformacao-social",
  "/literatura",
  "/livros",
  "/livros/da-dor-a-sua-maior-forca",
  "/livros/ela-infinito-movimento-volume-2",
  "/livros/inquebraveis",
  "/livros/conexao-que-muda-vidas",
  "/mentorias",
  "/encontros",
  "/palestras",
  "/empreendedorismo",
  "/acoes-sociais",
  "/coautoria",
  "/projetos",
  "/parcerias",
  "/contato",
  "/privacidade",
  "/admin/login",
];

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 640 },
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-landscape-844", width: 844, height: 390 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

const HOME_SCREENSHOT_VIEWPORTS = new Map([
  ["mobile-320", "home-mobile-320.png"],
  ["mobile-390", "home-mobile-390.png"],
  ["mobile-landscape-844", "home-mobile-landscape-844.png"],
  ["tablet-1024", "home-tablet-1024.png"],
  ["desktop-1280", "home-desktop-1280.png"],
  ["desktop-1440", "home-desktop-1440.png"],
  ["desktop-1920", "home-desktop-1920.png"],
]);

async function decodeAllImagesWithScroll(page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 70));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            const done = () => resolve();
            const timer = setTimeout(done, 4000);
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
  await page.waitForTimeout(150);
}

async function assertResponsiveFit(page, route, vp) {
  const report = await page.evaluate(() => {
    const vw = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const overflowingControls = [];

    const controls = document.querySelectorAll(
      "a, button, input, select, textarea"
    );
    for (const el of controls) {
      if (el.tagName === "INPUT" && el.getAttribute("type") === "hidden") continue;
      if (el.closest("dialog:not([open]), .visually-hidden, [aria-hidden='true']")) continue;
      const style = window.getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        parseFloat(style.opacity) === 0
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      if (rect.width > vw + 1 || rect.right > vw + 1 || rect.left < -1) {
        overflowingControls.push({
          tag: el.tagName.toLowerCase(),
          text: (el.textContent || el.getAttribute("aria-label") || "")
            .trim()
            .slice(0, 40),
          width: Math.round(rect.width),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          vw,
        });
      }
    }

    return {
      overflow: scrollWidth > vw + 1,
      scrollWidth,
      vw,
      overflowingControls,
    };
  });

  if (report.overflow) {
    throw new Error(
      `Rolagem horizontal detectada em ${route} (${vp.name}: ${vp.width}x${vp.height} — scrollWidth=${report.scrollWidth}, innerWidth=${report.vw}).`
    );
  }
  if (report.overflowingControls.length > 0) {
    throw new Error(
      `Controle interativo ultrapassa a largura da viewport em ${route} (${vp.name}): ${JSON.stringify(
        report.overflowingControls[0]
      )}`
    );
  }
}

async function createHttpClient() {
  const api = await playwrightRequest.newContext({
    ...PROXY_OPTION,
  });
  return {
    async fetch(url, options = {}) {
      const resp = await api.fetch(url, {
        method: options.method || "GET",
        headers: options.headers,
        data: options.body,
        maxRedirects: options.redirect === "manual" ? 0 : undefined,
        timeout: 30000,
      });
      const hdrs = resp.headers();
      return {
        ok: resp.ok(),
        status: resp.status(),
        headers: {
          get(name) {
            return hdrs[name.toLowerCase()] ?? null;
          },
        },
        text: () => resp.text(),
        json: () => resp.json(),
      };
    },
    dispose: () => api.dispose(),
  };
}

async function runPwaProductionChecks(executablePath, http) {
  // 1. Manifest completo + verificação HTTP 200 para todos os ícones e screenshots
  const manifestRes = await http.fetch(`${BASE_URL}/manifest.webmanifest`);
  if (!manifestRes.ok) {
    throw new Error(`Manifest falhou com HTTP ${manifestRes.status}`);
  }
  const manifest = await manifestRes.json();

  if (
    !manifest.id ||
    !manifest.name ||
    !manifest.short_name ||
    !manifest.start_url ||
    manifest.display !== "standalone"
  ) {
    throw new Error(`Campos obrigatórios ausentes no manifest: ${JSON.stringify(manifest)}`);
  }

  const icons = manifest.icons || [];
  if (
    !icons.some((i) => i.sizes === "192x192" && i.purpose === "any") ||
    !icons.some((i) => i.sizes === "512x512" && i.purpose === "any") ||
    !icons.some((i) => i.purpose === "maskable")
  ) {
    throw new Error("Manifest não declara ícones 192/512 any + maskable.");
  }

  const screenshots = manifest.screenshots || [];
  if (
    !screenshots.some((s) => s.form_factor === "wide") ||
    !screenshots.some((s) => s.form_factor === "narrow")
  ) {
    throw new Error("Manifest não declara screenshots wide e narrow.");
  }

  const assetUrls = new Set([
    ...icons.map((i) => i.src),
    ...screenshots.map((s) => s.src),
    ...(manifest.shortcuts || []).flatMap((sc) => (sc.icons || []).map((i) => i.src)),
  ]);
  for (const assetSrc of assetUrls) {
    const res = await http.fetch(`${BASE_URL}${assetSrc}`);
    if (!res.ok) {
      throw new Error(`Ativo do manifest retornou HTTP ${res.status}: ${assetSrc}`);
    }
  }
  const shortcutSummary = (manifest.shortcuts || [])
    .map((sc) => `${sc.name} (${sc.url})`)
    .join(", ");
  console.log(`Manifest shortcuts validados: ${shortcutSummary}`);

  // 2. Contexto persistente temporário (não-incógnito) para validar SW, instalabilidade CDP, offline real e isolamento de /admin
  const userDataDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "conexoes-pwa-smoke-")
  );
  const pwaContext = await chromium.launchPersistentContext(userDataDir, {
    executablePath,
    headless: true,
    viewport: { width: 1280, height: 800 },
    serviceWorkers: "allow",
    ...PROXY_OPTION,
  });

  try {
    const page = pwaContext.pages()[0] || (await pwaContext.newPage());

    await page.goto(`${BASE_URL}/`, { waitUntil: "load" });

    // Aguarda SW ficar pronto e ativo
    const swReady = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Timeout aguardando navigator.serviceWorker.ready")), 10000)
        ),
      ]);
      return Boolean(reg && reg.active);
    });
    if (!swReady) {
      throw new Error("Service Worker não ficou ativo em produção.");
    }

    // Recarrega para garantir controle da página pelo SW
    await page.reload({ waitUntil: "load" });
    const hasController = await page.evaluate(() =>
      Boolean(navigator.serviceWorker.controller)
    );
    if (!hasController) {
      throw new Error("navigator.serviceWorker.controller ausente após recarga.");
    }

    // Verifica instalabilidade via Chrome DevTools Protocol (zero erros em perfil normal)
    const cdp = await pwaContext.newCDPSession(page);
    const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
    if (Array.isArray(installabilityErrors) && installabilityErrors.length > 0) {
      throw new Error(
        `Erros de instalabilidade PWA detectados pelo Chromium: ${JSON.stringify(
          installabilityErrors
        )}`
      );
    }

    // Visita /livros (pública -> deve ir ao cache) e /admin/login (privada -> jamais pode ir ao cache)
    await page.goto(`${BASE_URL}/livros`, { waitUntil: "load" });
    await page.waitForTimeout(300);
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "load" });
    await page.waitForTimeout(300);

    // Retorna para /livros online antes de simular queda real de rede
    await page.goto(`${BASE_URL}/livros`, { waitUntil: "load" });
    await page.waitForTimeout(250);

    // Teste offline real
    await pwaContext.setOffline(true);

    // 2a. Recarregar /livros deve responder a partir do cache do SW
    const cachedResp = await page.reload({ waitUntil: "domcontentloaded" });
    if (!cachedResp || cachedResp.status() !== 200) {
      throw new Error(
        `Recarga offline de /livros falhou (status=${cachedResp?.status()}).`
      );
    }
    const cachedBody = (await page.textContent("body")) || "";
    if (
      !cachedBody.includes("Da Dor a Sua Maior Força") ||
      cachedBody.includes("Você está sem conexão no momento")
    ) {
      throw new Error(
        `Recarga offline de /livros não exibiu o conteúdo esperado do catálogo. Trecho recebido: ${cachedBody
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 200)}`
      );
    }

    // 2b. Navegar para rota não visitada (/coautoria) offline deve entregar o fallback honesto /offline
    await page.goto(`${BASE_URL}/coautoria`, { waitUntil: "domcontentloaded" });
    const offlineBody = await page.textContent("body");
    if (
      !offlineBody?.includes("Você está sem conexão no momento") &&
      !offlineBody?.includes("Modo offline")
    ) {
      throw new Error(
        "Navegação offline para rota não visitada não entregou a página /offline."
      );
    }

    // Restaura conectividade
    await pwaContext.setOffline(false);

    // 3. Garante que /admin, /api e /auth nunca foram armazenados em nenhum cache
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    const forbiddenCached = await page.evaluate(async () => {
      const found = [];
      const names = await caches.keys();
      for (const name of names) {
        const cache = await caches.open(name);
        const requests = await cache.keys();
        for (const req of requests) {
          const u = new URL(req.url);
          const p = u.pathname.toLowerCase();
          if (
            p === "/admin" ||
            p.startsWith("/admin/") ||
            p === "/api" ||
            p.startsWith("/api/") ||
            p === "/auth" ||
            p.startsWith("/auth/")
          ) {
            found.push(`${name}: ${u.pathname}`);
          }
        }
      }
      return found;
    });

    if (forbiddenCached.length > 0) {
      throw new Error(
        `Rotas proibidas encontradas no cache do SW: ${forbiddenCached.join(", ")}`
      );
    }

    console.log(
      "Checagens PWA em produção aprovadas: manifest, 100% ativos HTTP 200, SW ativo/controlador, 0 erros de instalabilidade CDP, cache offline de /livros, fallback /offline em rota não visitada e 0 entradas /admin no cache."
    );
  } finally {
    await pwaContext.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

async function run() {
  const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!executablePath) {
    throw new Error("Chrome ou Edge local não encontrado para o teste smoke.");
  }

  const screenshotsDir = path.join(process.cwd(), "docs", "screenshots");
  if (!READONLY) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const http = await createHttpClient();
  try {
  // 1. Verifica endpoints técnicos (SEO, PWA e bloqueio de rascunho)
  for (const techRoute of [
    "/manifest.webmanifest",
    "/robots.txt",
    "/sitemap.xml",
    "/sw.js",
  ]) {
    const res = await http.fetch(`${BASE_URL}${techRoute}`);
    if (!res.ok) {
      throw new Error(`Endpoint ${techRoute} falhou com HTTP ${res.status}`);
    }
    const body = await res.text();
    if (techRoute === "/sitemap.xml") {
      if (
        body.includes("/admin") ||
        body.includes("/consultas") ||
        body.includes("novo-projeto-coautoria-simone") ||
        /<loc>[^<]*\/eventos<\/loc>/.test(body)
      ) {
        throw new Error("Sitemap vazou rota /admin, /consultas, /eventos ou rascunho privado!");
      }
      for (const expectedPath of [
        "/pilares",
        "/pilares/direito-e-cidadania",
        "/literatura",
        "/encontros",
        "/empreendedorismo",
        "/acoes-sociais",
      ]) {
        if (!body.includes(expectedPath)) {
          throw new Error(`Sitemap omitiu rota pública esperada: ${expectedPath}`);
        }
      }
    }
  }

  // Redirects permanentes 308 de rotas legadas e atalhos
  for (const [legacyPath, expectedSuffix] of [
    ["/eventos", "/encontros"],
    ["/consultas", "/pilares/direito-e-cidadania"],
    ["/seja-parceiro", "/parcerias"],
  ]) {
    const redirRes = await http.fetch(`${BASE_URL}${legacyPath}`, {
      redirect: "manual",
    });
    const location = redirRes.headers.get("location") || "";
    if (redirRes.status !== 308 || !location.endsWith(expectedSuffix)) {
      throw new Error(
        `Redirect de ${legacyPath} falhou: status=${redirRes.status}, location=${location} (esperado 308 -> *${expectedSuffix})`
      );
    }
  }

  // Rascunho administrativo jamais deve responder 200 publicamente
  const draftRes = await http.fetch(
    `${BASE_URL}/livros/novo-projeto-coautoria-simone`
  );
  if (draftRes.status !== 404) {
    throw new Error(
      `Rascunho retornou HTTP ${draftRes.status}, esperado 404.`
    );
  }

  // API sem Supabase configurado deve responder 503 honesto (nunca sucesso fictício)
  if (!READONLY) {
    const inquiryRes = await http.fetch(`${BASE_URL}/api/inquiries`, {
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
      throw new Error(
        `POST /api/inquiries retornou status inesperado: ${inquiryRes.status}`
      );
    }
  }

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    ...PROXY_OPTION,
  });
  const consoleErrors = [];
  const requestErrors = [];
  const responseErrors = [];

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on("pageerror", (err) => consoleErrors.push(`[pageerror] ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(`[console.error] ${msg.text()}`);
      }
    });
    page.on("requestfailed", (req) => {
      const errText = req.failure()?.errorText || "";
      if (errText.includes("ERR_ABORTED")) return;
      requestErrors.push(`[requestfailed] ${req.method()} ${req.url()} (${errText})`);
    });
    page.on("response", (res) => {
      try {
        const u = new URL(res.url());
        if (u.origin === BASE_ORIGIN && res.status() >= 400) {
          responseErrors.push(`[http ${res.status()}] ${res.url()}`);
        }
      } catch {
        // ignora URLs não-HTTP
      }
    });

    // 2. Verifica TODAS as rotas públicas em TODAS as 9 viewports (sem rolagem horizontal nem controles cortados)
    for (const route of PUBLIC_ROUTES) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const resp = await page.goto(`${BASE_URL}${route}`, {
        waitUntil: "load",
      });
      if (!resp || resp.status() >= 400) {
        throw new Error(`Rota ${route} falhou com HTTP ${resp?.status()}`);
      }

      // Garante marca singular em toda a interface renderizada
      const bodyText = (await page.textContent("body")) || "";
      if (/conex(õ|o)es que mudam vidas/i.test(bodyText)) {
        throw new Error(
          `Marca no plural encontrada no conteúdo renderizado de ${route}!`
        );
      }

      if (route === "/livros/conexao-que-muda-vidas") {
        if (
          bodyText.includes("Ver na Amazon") ||
          bodyText.includes("Ver na editora")
        ) {
          throw new Error(
            "Livro coletivo proposto exibiu indevidamente botão comercial de compra!"
          );
        }
        if (!bodyText.includes("Conhecer a proposta de coautoria")) {
          throw new Error(
            "Livro coletivo proposto não exibiu CTA para /coautoria!"
          );
        }
      }

      if (route === "/livros/da-dor-a-sua-maior-forca") {
        const amazonHref = await page.getAttribute(
          'a:has-text("Ver na Amazon")',
          "href"
        );
        if (!amazonHref?.includes("amazon.com.br/dp/B0FK2YPK3Y")) {
          throw new Error(`Link da Amazon inválido: ${amazonHref}`);
        }
        if (!READONLY) {
          await decodeAllImagesWithScroll(page);
          await page.screenshot({
            path: path.join(screenshotsDir, "livro-dador-desktop-1440.png"),
            fullPage: true,
          });
        }
      } else if (route === "/livros/ela-infinito-movimento-volume-2") {
        const literareHref = await page.getAttribute(
          'a:has-text("Ver na editora")',
          "href"
        );
        if (
          !literareHref?.includes("loja.literarebooks.com.br") ||
          !literareHref?.includes("parceiro=11972")
        ) {
          throw new Error(
            `Link da Literare perdeu parceiro=11972: ${literareHref}`
          );
        }
      } else if (route === "/palestras") {
        const hasRealSpeakingPhoto = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll("main img"));
          return imgs.some((img) => {
            const src = img.getAttribute("src") || "";
            const srcset = img.getAttribute("srcset") || "";
            return (
              src.includes("simone-rodrigues-palestrando") ||
              srcset.includes("simone-rodrigues-palestrando")
            );
          });
        });
        if (!hasRealSpeakingPhoto) {
          throw new Error(
            "Página /palestras não exibiu a foto real simone-rodrigues-palestrando!"
          );
        }
      } else if (route === "/sobre") {
        if (!READONLY) {
          await decodeAllImagesWithScroll(page);
          await page.screenshot({
            path: path.join(screenshotsDir, "sobre-desktop-1440.png"),
            fullPage: true,
          });
        }
      } else if (route === "/admin/login") {
        if (!READONLY) {
          await page.screenshot({
            path: path.join(screenshotsDir, "admin-login-desktop-1440.png"),
            fullPage: true,
          });
        }
      }

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve))
            )
        );
        await assertResponsiveFit(page, route, vp);
      }
    }

    // 3. Capturas completas da Home nas faixas-chave e teste do drawer mobile em 390px
    for (const vp of VIEWPORTS) {
      const screenshotFile = HOME_SCREENSHOT_VIEWPORTS.get(vp.name);
      if (!screenshotFile) continue;

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/`, { waitUntil: "load" });
      await assertResponsiveFit(page, "/", vp);
      if (!READONLY) {
        await decodeAllImagesWithScroll(page);
        await page.screenshot({
          path: path.join(screenshotsDir, screenshotFile),
          fullPage: true,
        });
      }

      if (vp.width === 390) {
        await page.click('button[aria-label="Abrir menu de navegação"]');
        await page.waitForSelector("dialog[open]");
        const drawerText = await page.textContent("dialog[open]");
        for (const tab of [
          "Pilares",
          "Literatura",
          "Encontros",
          "Empreendedorismo",
          "Ações sociais",
          "Seja parceiro",
        ]) {
          if (!drawerText?.includes(tab)) {
            throw new Error(`Aba "${tab}" ausente no menu mobile!`);
          }
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
      }
    }

    // 3b. Valida pré-seleção contextual em /contato?assunto=parceria e /parcerias?tipo=patrocinio
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${BASE_URL}/contato?assunto=parceria`, { waitUntil: "load" });
    const selectedCategory = await page.$eval(
      'select[name="category"]',
      (el) => el.value
    );
    if (selectedCategory !== "parceria") {
      throw new Error(
        `/contato?assunto=parceria selecionou "${selectedCategory}", esperado "parceria".`
      );
    }

    await page.goto(`${BASE_URL}/parcerias?tipo=patrocinio`, { waitUntil: "load" });
    const selectedPartnershipType = await page.$eval(
      'select[name="partnershipType"]',
      (el) => el.value
    );
    if (selectedPartnershipType !== "patrocinio") {
      throw new Error(
        `/parcerias?tipo=patrocinio selecionou "${selectedPartnershipType}", esperado "patrocinio".`
      );
    }

    // 3c. Valida acessibilidade do dropdown de navegação no desktop (1280px): click -> abre -> Escape -> fecha e devolve foco
    await page.goto(`${BASE_URL}/`, { waitUntil: "load" });
    const dropdownTrigger = page.locator('header nav button[aria-expanded]').first();
    await dropdownTrigger.click();
    const expandedAfterClick = await dropdownTrigger.getAttribute("aria-expanded");
    if (expandedAfterClick !== "true") {
      throw new Error(
        `Dropdown desktop não abriu ao clicar (aria-expanded=${expandedAfterClick}).`
      );
    }
    await page.keyboard.press("Escape");
    const expandedAfterEsc = await dropdownTrigger.getAttribute("aria-expanded");
    if (expandedAfterEsc !== "false") {
      throw new Error(
        `Dropdown desktop não fechou com Escape (aria-expanded=${expandedAfterEsc}).`
      );
    }
    const focusReturnedToTrigger = await dropdownTrigger.evaluate(
      (el) => document.activeElement === el
    );
    if (!focusReturnedToTrigger) {
      throw new Error(
        "Dropdown desktop não devolveu foco ao botão gatilho após Escape."
      );
    }

    // Capturas mobile das páginas de livro e palestras
    if (!READONLY) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${BASE_URL}/livros/da-dor-a-sua-maior-forca`, {
        waitUntil: "load",
      });
      await decodeAllImagesWithScroll(page);
      await page.screenshot({
        path: path.join(screenshotsDir, "livro-dador-mobile-390.png"),
        fullPage: true,
      });

      await page.goto(`${BASE_URL}/palestras`, { waitUntil: "load" });
      await decodeAllImagesWithScroll(page);
      await page.screenshot({
        path: path.join(screenshotsDir, "palestras-mobile-390.png"),
        fullPage: true,
      });
    }

    await context.close();

    // 4. Checagens completas de PWA em modo de produção (ativadas com SMOKE_PWA=1)
    if (RUN_PWA_CHECKS) {
      await runPwaProductionChecks(executablePath, http);
    }
  } finally {
    await browser.close();
  }

  const allErrors = [...consoleErrors, ...requestErrors, ...responseErrors];
  if (allErrors.length > 0) {
    throw new Error(`Erros de página/rede detectados:\n${allErrors.join("\n")}`);
  }

  console.log(
    READONLY
      ? "Smoke test SOMENTE LEITURA concluído com sucesso! Todas as rotas, 9 viewports, console/rede e links validados."
      : "Smoke test concluído com sucesso! Todas as rotas, 9 viewports, console/rede, links e capturas validados."
  );
  } finally {
    await http.dispose();
  }
}

run().catch((err) => {
  console.error("Smoke test falhou:", err);
  process.exit(1);
});
