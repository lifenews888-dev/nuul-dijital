/**
 * Хөтөч дээрх инвариантуудын шалгуур.
 *
 * Яагаад: энэ төлөвлөгөөний хамгийн ноцтой алдаанууд нь ЦЭВЭР ФУНКЦЭД БИШ,
 * ХОЛБОЛТОД байсан — курсор алга болсон, текст сонгогдохгүй, фонт
 * ачаалагдаагүй, чирэлт суллахад цэвэрлэгдээгүй, дугуй хуудсыг гүйлгэхийн
 * зэрэгцээ тавиурыг эргүүлсэн. Vitest эдгээрийг хүрэхгүй (DOM байхгүй),
 * screenshot ч хүрэхгүй (курсор, сонголт, фонтын орлуулалт зурагдахгүй).
 *
 * Ажиллуулах:  pnpm check:browser            (http://localhost:3014)
 *              pnpm check:browser <origin>
 *
 * Шаардлага: Chrome суусан байх, dev/prod сервер ажиллаж байх.
 */
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME_PATHS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

const ORIGIN = (process.argv[2] || "http://localhost:3014").replace(/\/+$/, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** --- CDP-ийн хамгийн бага жолоодогч ----------------------------------- */

async function launch() {
  const { existsSync } = await import("node:fs");
  const bin = CHROME_PATHS.find((p) => existsSync(p));
  if (!bin) throw new Error("Chrome олдсонгүй: " + CHROME_PATHS.join(", "));
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = mkdtempSync(join(tmpdir(), "pn-check-"));
  const chrome = spawn(
    bin,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--mute-audio",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--window-size=1280,900",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl ?? null;
    } catch {
      /* хараахан гараагүй */
    }
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) throw new Error("Chrome CDP хариулсангүй");

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    const w = m.id && waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    m.error ? w.reject(new Error(JSON.stringify(m.error))) : w.resolve(m.result);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      waiting.set(n, { resolve, reject });
      ws.send(JSON.stringify({ id: n, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");

  return {
    send,
    async goto(path, { width = 1280, height = 900, reduced = false, scheme = "dark" } = {}) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 500,
      });
      await send("Emulation.setEmulatedMedia", {
        features: [
          { name: "prefers-color-scheme", value: scheme },
          ...(reduced ? [{ name: "prefers-reduced-motion", value: "reduce" }] : []),
        ],
      });
      await send("Page.navigate", { url: ORIGIN + path });
      await sleep(3200);
    },
    async evaluate(expression) {
      const r = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (r.exceptionDetails) {
        throw new Error("Хуудсан дээрх алдаа: " + JSON.stringify(r.exceptionDetails));
      }
      return r.result?.value;
    },
    close() {
      ws.close();
      chrome.kill();
    },
  };
}

/**
 * `rgb(…)` мөрийн гэрэлтүүлэг 0..1. ЗӨВХӨН Node талд: хуудсан доторх
 * илэрхийлэл нь template literal-ийн ДОТОР template literal болдог тул
 * регексийн `\d` хоёр удаа задарч, бодитоор `d` болж хувирдаг (ингээд
 * шалгуур чимээгүй үргэлж ногоон болсон). Мөрийг нь гаргаж аваад энд
 * задлах нь тэр ангалыг бүрмөсөн арилгана.
 */
function luminance(css) {
  const n = String(css).match(/\d+(\.\d+)?/g);
  if (!n || n.length < 3) return null;
  const [r, g, b] = n.map(Number);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** --- Шалгуурууд -------------------------------------------------------- */

const failures = [];
const pass = [];

function check(name, ok, detail) {
  if (ok) pass.push(name);
  else failures.push(`${name} — ${detail}`);
}

/**
 * Шалгуур хуудсыг УНАГААЖ ч болно.
 *
 * Жишээ нь «богино чирэлт мэдээг нээхгүй» нь эвдэрсэн үед хуудас үнэхээр
 * шилжиж, CDP-ийн бай алга болно. Тэр нь мэдээллийг алдагдуулах ёсгүй:
 * алдааг барьж, уналт болгон бүртгээд үлдсэнийг үргэлжлүүлнэ.
 */
async function guard(name, fn) {
  try {
    return await fn();
  } catch (err) {
    failures.push(`${name} — шалгах үед алдаа: ${String(err).slice(0, 180)}`);
    // Хуудас шилжсэн байж магад — үлдсэн шалгуурт зориулж буцааж нээнэ
    try {
      await page.goto("/");
    } catch {
      /* сэргэхгүй бол дараагийнх нь мөн бүртгэгдэнэ */
    }
    return null;
  }
}

// eslint-disable-next-line no-unused-vars -- guard дотроос хэрэглэгдэнэ
const page = await launch();

try {
  // ---- Нүүр, ширээний компьютер -----------------------------------------
  await page.goto("/");

  const css = await guard("CSS шалгуур", () => page.evaluate(`(() => {
    const cs = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e) : null; };
    return {
      bodyCursor: getComputedStyle(document.body).cursor,
      linkCursor: cs("header a")?.cursor,
      bodySelect: getComputedStyle(document.body).userSelect,
      spineFont: cs(".plate")?.fontFamily,
      tickerFont: cs(".tr")?.fontFamily,
      captionClamp: cs(".m.ct > span")?.webkitLineClamp,
    };
  })()`));

  // C1 — artifact нь өөрийн курсор зурдаг; бид түүнийг портлоогүй
  check("C1 body курсортой", css?.bodyCursor !== "none", `cursor: ${css?.bodyCursor}`);
  check("C1 толгойн холбоос заагчтай", css?.linkCursor === "pointer", `cursor: ${css?.linkCursor}`);

  // C2 — мэдээний сайт дээр текст сонгогдох ёстой
  check("C2 body сонгогдоно", css?.bodySelect !== "none", `user-select: ${css?.bodySelect}`);

  // C3 — next/font нь гэр бүлийн нэрийг hash-дна; шууд нэр ХЭЗЭЭ Ч тохирохгүй
  check(
    "C3 нуруу next/font хэрэглэнэ",
    /Inter_Tight/.test(css?.spineFont || ""),
    `font-family: ${css?.spineFont}`,
  );
  check(
    "C3 гүйдэг мөр next/font хэрэглэнэ",
    /Inter_Tight/.test(css?.tickerFont || ""),
    `font-family: ${css?.tickerFont}`,
  );

  // I6 — урт гарчиг цагийн шугам, хөлийг дарах ёсгүй
  check(
    "I6 гарчиг мөрөөр таслагдана",
    css?.captionClamp && css?.captionClamp !== "none",
    `line-clamp: ${css?.captionClamp}`,
  );

  // C4 — зурваснаас гадуур суллахад чирэлт цэвэрлэгдэх ёстой
  const drag = await guard("C4 чирэлт суллах", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const shelf = document.getElementById("shelf");
    const r = shelf.getBoundingClientRect();
    const y = r.top + r.height / 2;
    const ev = (t, x, yy, target) => target.dispatchEvent(
      new PointerEvent(t, { pointerId: 1, clientX: x, clientY: yy, bubbles: true, cancelable: true }));
    ev("pointerdown", 600, y, shelf);
    ev("pointermove", 500, y, window);
    await sleep(60);
    // Зурваснаас ГАДУУР суллана — artifact ч цонхонд сонсдог
    ev("pointerup", 500, r.bottom + 120, document.body);
    await sleep(900);
    const before = (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "");
    // Товч даралгүй хулгана хөдөлгөнө
    for (let i = 0; i < 12; i++) { ev("pointermove", 500 - i * 40, y, window); await sleep(16); }
    await sleep(900);
    return { before, after: (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "") };
  })()`));
  check("C4 суллалтын дараа чирэлт зогсоно", drag != null && drag.before === drag.after, `${drag ? `"${drag.before}" → "${drag.after}"` : "гүйцээгүй"}`);

  // I1 — богино чирэлт мэдээг НЭЭХ ЁСГҮЙ (хавтасны `<a>` бүх нүүрийг хучна)
  const dragClick = await guard("I1 чирэлтийн дараах дарлат", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    scrollTo(0, 0); await sleep(300);
    const cover = document.querySelector(".tape .cv a");
    const r = cover.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const pe = (t, xx, target) => target.dispatchEvent(
      new PointerEvent(t, { pointerId: 2, clientX: xx, clientY: y, bubbles: true, cancelable: true }));
    pe("pointerdown", x, cover);
    pe("pointermove", x - 20, window);
    await sleep(40);
    pe("pointerup", x - 20, cover);
    // Чирэлтийн дараа хөтөч click гаргана — энэ нь залгигдах ёстой
    cover.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await sleep(900);
    return { path: location.pathname };
  })()`));
  /*
   * I0 — ХАВТАС ДЭЭР ДАРАХАД МЭДЭЭ НЭЭГДЭНЭ.
   *
   * I1 нь «богино чирэлт нээхгүй» гэдгийг л барьдаг байв — СӨРӨГ
   * шалгуур. Дарлат огт ажиллахгүй болоход тэр нь ногоон хэвээр
   * үлддэг. 2026-11-30: `.shelf` нь чирэлтийн гадарга болж бүх номыг
   * бүрхдэг тул хавтасны `<a>` хүртэл дарлат хэзээ ч хүрдэггүй байсныг
   * уншигч мэдээллээ — хоёр долоо хоног хэн ч анзаараагүй.
   *
   * Эерэг шалгуургүй бол «юу ч болдоггүй» нь үргэлж ногоон харагдана.
   */
  const openClick = await guard("I0 хавтасны дарлат", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    scrollTo(0, 0); await sleep(1200);

    const covers = Array.from(document.querySelectorAll(".cv"))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 10 && r.height > 10);
    if (covers.length === 0) return { path: location.pathname, reason: "хавтас алга" };

    const mid = innerWidth / 2;
    covers.sort((a, b) => Math.abs(a.left + a.width / 2 - mid) - Math.abs(b.left + b.width / 2 - mid));
    const r = covers[0];
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;

    const opts = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 };
    const target = document.elementFromPoint(x, y) ?? document.getElementById("shelf");
    target.dispatchEvent(new PointerEvent("pointerdown", { ...opts, pointerId: 7 }));
    target.dispatchEvent(new PointerEvent("pointerup", { ...opts, pointerId: 7 }));
    target.dispatchEvent(new MouseEvent("click", opts));

    await sleep(1500);
    return { path: location.pathname, reason: "" };
  })()`));
  check(
    "I0 хавтас дээр дарахад мэдээ нээгдэнэ",
    openClick != null && openClick.path.startsWith("/news/"),
    `очсон: ${openClick?.path ?? "гүйцээгүй"}${openClick?.reason ? ` (${openClick.reason})` : ""}`,
  );

  await page.goto("/");

  check("I1 богино чирэлт мэдээг нээхгүй", dragClick != null && dragClick.path === "/", `очсон: ${dragClick?.path ?? "гүйцээгүй"}`);

  // I3 — хуудас гүйж эхэлсэн бол дугуй нь тавиурыг хөндөхгүй
  const wheel = await guard("I3 дугуй", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    scrollTo(0, 0); await sleep(120);
    const shelf = document.getElementById("shelf");
    const r = shelf.getBoundingClientRect();
    scrollTo(0, 200);
    // Өмнөх шалгуурын эргэлт тогтсоны ДАРАА уншина: эс бөгөөс тэр нь
    // дугуйны буруу гэж бүртгэгдэнэ (пүрш ~1 сек амардаг)
    await sleep(1600);
    const before = (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "");
    for (let i = 0; i < 8; i++) {
      shelf.dispatchEvent(new WheelEvent("wheel", {
        deltaY: 120, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
      await sleep(30);
    }
    await sleep(900);
    const after = (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "");
    scrollTo(0, 0); await sleep(200);
    return { before, after };
  })()`));
  check("I3 гүйлтийн үед дугуй тавиурыг эргүүлэхгүй", wheel != null && wheel.before === wheel.after, `${wheel ? `"${wheel.before}" → "${wheel.after}"` : "гүйцээгүй"}`);

  // I2 — хөрш ном дээр дарвал урагш эргэнэ
  const neighbour = await guard("I2 хөрш ном", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    scrollTo(0, 0); await sleep(300);
    const before = (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "");
    const tapes = [...document.querySelectorAll(".tape")].filter(t => t.style.display !== "none");
    const mid = tapes[Math.floor(tapes.length / 2)];
    const neighbours = tapes.filter(t => t !== mid);
    const target = neighbours[Math.floor(neighbours.length / 2)] || neighbours[0];
    target.querySelector(".sp")?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    await sleep(1400);
    return { before, after: (document.querySelector(String.fromCharCode(35) + "cT span[data-in]")?.textContent ?? "") };
  })()`));
  check("I2 хөрш ном дээр дарвал солигдоно", neighbour != null && neighbour.before !== neighbour.after, `${neighbour ? `"${neighbour.before}" хэвээр` : "гүйцээгүй"}`);

  // I5 — стори солигдоход фокус давхаргаас гарах ёсгүй
  const focus = await guard("I5 фокус", () => page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const first = document.querySelector('.st[data-sk="0"]');
    if (!first) return { skipped: true };
    first.click();
    await sleep(400);
    const inside = () => document.getElementById("svb")?.contains(document.activeElement) ?? false;
    const atOpen = inside();
    document.getElementById("svr")?.click();
    await sleep(250);
    const afterStep = inside();
    dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await sleep(300);
    return { skipped: false, atOpen, afterStep, closed: document.getElementById("sv").hasAttribute("hidden") };
  })()`));
  if (focus == null) {
    /* guard аль хэдийн бүртгэсэн */
  } else if (focus.skipped) {
    pass.push("I5 стори байхгүй — алгасав");
  } else {
    check("I5 нээхэд фокус давхарга дотор", focus.atOpen, "фокус гадна");
    check("I5 стори солиход фокус үлдэнэ", focus.afterStep, "фокус давхаргаас үсэрсэн");
    check("I5 Escape хаана", focus.closed, "хаагдаагүй");
  }

  // ---- Цэс ба хайлт ------------------------------------------------------
  /*
   * M1-M7: цэс нь НЭЭМЭГЦ илэрцтэй байх ёстой.
   *
   * Эхний хувилбар нь бичих хүртэл хоосон байв — хэрэглэгч нүдээрээ
   * олсон. Artifact-ийн `openMenu()` нь харуулахаасаа ӨМНӨ `renderRes()`
   * дууддаг: цэс нь хэзээ ч хоосон байдаггүй. Цэвэр тест нь
   * `lib/menu-filter.ts`-ийг барина; ЭНЭ нь тэр логик хуудастай
   * холбогдсон эсэхийг барина.
   */
  await page.goto("/");

  const menu = await guard("M цэс", async () => {
    await page.evaluate(`document.getElementById('burger').click()`);
    await new Promise((r) => setTimeout(r, 500));
    return page.evaluate(`(() => {
      const res = document.querySelectorAll('#res .ri').length;
      return {
        open: !document.getElementById('menu').hidden,
        results: res,
        covers: document.querySelectorAll('#res .rcv img').length,
        chips: document.querySelectorAll('#chips .chip').length,
        chipIcons: document.querySelectorAll('#chips .chip svg').length,
        chipCount: document.querySelector('#chips .chip small')?.textContent || '',
        rc: document.getElementById('rc')?.textContent || '',
        times: document.querySelectorAll('#tflt button').length,
      };
    })()`);
  });

  check("M1 бургер цэсийг нээнэ", menu?.open === true, `hidden: ${!menu?.open}`);
  check("M2 нээмэгц илэрц харагдана", (menu?.results ?? 0) > 0, `${menu?.results} илэрц`);
  check("M3 илэрц хавтастай", (menu?.covers ?? 0) > 0, `${menu?.covers} хавтас`);
  check("M4 чип дүрс, тоотой", (menu?.chipIcons ?? 0) > 0 && /\d+ мэдээ/.test(menu?.chipCount || ""), `${menu?.chipIcons} дүрс, «${menu?.chipCount}»`);
  check("M5 хугацааны шүүлтүүр", (menu?.times ?? 0) === 4, `${menu?.times} товч`);
  check("M6 илэрцийн тоолуур", /\d+ мэдээ/.test(menu?.rc || ""), `«${menu?.rc}»`);

  // Бичихэд шүүгдэх ба архиваас хайх санал
  const typed = await guard("M7 хайлт", async () => {
    await page.evaluate(`(() => {
      const i = document.getElementById('q');
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      set.call(i, 'zzzqqqxxx');
      i.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 400));
    return page.evaluate(`({
      empty: !!document.querySelector('#res .empty'),
      more: !!document.querySelector('a[href^="/search?q="]'),
    })`);
  });

  check("M7 илэрцгүйд хоосон төлөв", typed?.empty === true, "«Илэрц олдсонгүй» алга");
  /*
   * Цэс нь зөвхөн сүүлийн 60 мэдээг татдаг. «Илэрц олдсонгүй» гэдэг нь
   * «сайтад байхгүй» гэсэн үг БИШ — архиваас хайх санал ҮРГЭЛЖ үлдэх
   * ёстой, эс бөгөөс цэс нь уншигчид худал хэлнэ.
   */
  check("M8 илэрцгүй ч архиваас хайх санал", typed?.more === true, "/search холбоос алга");

  await guard("M цэс хаах", () => page.evaluate(
    `document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`,
  ));
  await new Promise((r) => setTimeout(r, 300));

  // ---- Нийтлэлийн хуудас -------------------------------------------------
  const slug = await page.evaluate(
    `document.querySelector('#fList a.fi')?.getAttribute('href')?.replace('/news/','') || ''`,
  );
  if (slug) {
    await page.goto("/news/" + slug);
    const article = await page.evaluate(`(() => {
      const el = document.querySelector("main p") || document.querySelector("main");
      return { select: getComputedStyle(el).userSelect, cursor: getComputedStyle(document.body).cursor };
    })()`);
    check("C2 нийтлэлийн текст сонгогдоно", article.select !== "none", `user-select: ${article.select}`);
    check("C1 нийтлэл дээр курсортой", article.cursor !== "none", `cursor: ${article.cursor}`);
  }

  // ---- Студи нь хаалгатай ------------------------------------------------
  /*
   * E1-E2: засварлагчийн замууд нэвтрээгүй хүнд НЭЭГДЭХГҮЙ.
   *
   * Формын өөрийн зан төлөв (талбар дүүрэх, хавтас шинэчлэгдэх,
   * хадгалах) нь жинхэнэ сесс шаарддаг тул энд биш — тэр нь
   * редакцын гишүүнээр нэвтэрч шалгадаг тусдаа скриптэд.
   */
  // ---- Хөдөлгөөн ---------------------------------------------------------
  /*
   * X1-X2: гүйлгэхэд илчлэх нь ажиллах БА хөдөлгөөн хаасан хүнд агуулга
   * ШУУД харагдах.
   *
   * X2 нь илүү чухал: `opacity:0`-ийг CSS-д тавиад JS-ээр нээдэг арга нь
   * `prefers-reduced-motion` үед, эсвэл JS унасан үед хуудсыг БҮРМӨСӨН
   * хоослодог. Тиймээс далдлах ангийг зөвхөн хөтөч дээр, шалгасны дараа
   * тавина — энэ шалгуур тэр гэрээг барина.
   */
  for (const scheme of ["motion", "reduced"]) {
    const reduced = scheme === "reduced";
    const m = await guard(`X ${scheme}`, async () => {
      await page.goto("/", { reduced });
      return page.evaluate(`(() => {
        const nodes = [...document.querySelectorAll('.rv')];
        const hidden = nodes.filter((n) => Number(getComputedStyle(n).opacity) < 0.5);
        return { total: nodes.length, hidden: hidden.length };
      })()`);
    });

    if (!m) continue;
    if (reduced) {
      check(
        "X2 хөдөлгөөн хаасан үед далдлахгүй",
        m.total === 0,
        `${m.total} элемент далдлагдсан`,
      );
    } else {
      check("X1 илчлэх давхарга холбогдсон", m.total > 0, "`.rv` элемент алга");
    }
  }

  // ---- Аюулгүй байдлын толгойнууд ----------------------------------------
  /*
   * H1-H2: толгойнууд нь `next.config.js`-д, `vercel.json`-д БИШ.
   * Эхнийх нь хаана ч ажиллана; хоёр дахь нь зөвхөн Vercel дээр, иймд
   * локалд шалгах боломжгүй — шалгагдаагүй хамгаалалт нь байхгүйтэй адил.
   */
  const head = await guard("H толгойнууд", async () =>
    page.evaluate(`fetch('/', { method: 'HEAD' }).then((r) => ({
      nosniff: r.headers.get('x-content-type-options'),
      referrer: r.headers.get('referrer-policy'),
      frame: r.headers.get('x-frame-options'),
    }))`),
  );

  if (head) {
    check("H1 MIME таамаглал хаасан", head.nosniff === "nosniff", String(head.nosniff));
    check(
      "H2 iframe-д хийхийг хязгаарласан",
      head.frame === "SAMEORIGIN" || head.frame === "DENY",
      String(head.frame),
    );
    check(
      "H3 referrer бодлого",
      head.referrer === "strict-origin-when-cross-origin",
      String(head.referrer),
    );
  }

  // ---- Спекийн хуудаснууд ------------------------------------------------
  /*
   * P1-P5: спек (§5.6) нэрлэсэн боловч байхгүй байсан дөрвөн хаяг.
   * Хуваалцах, индекслэх боломжгүй агуулга нь үгүй агуулгатай адил.
   */
  const paths = await guard("P хуудаснууд", async () => {
    const out = {};
    const sm = await page.evaluate(
      `fetch('/sitemap.xml').then((r) => r.text())`,
    );
    const pick = (re) => (sm.match(re) || [])[0] || "";
    const bill = pick(/\/bill\/[a-z0-9]+/);
    const story = pick(/\/story\/[a-z0-9-]+/);

    for (const [name, path] of [
      ["live", "/live"],
      ["ads", "/ads"],
      ["bill", bill],
      ["story", story],
    ]) {
      if (!path) {
        out[name] = { skipped: true };
        continue;
      }
      await page.goto(path);
      out[name] = await page.evaluate(`({
        path: location.pathname,
        h1: (document.querySelector('h1')?.textContent || '').trim().slice(0, 50),
        notFound: document.title.includes('404') || !!document.querySelector('[data-nextjs-error]'),
      })`);
    }
    return out;
  });

  if (paths) {
    for (const [name, got] of Object.entries(paths)) {
      if (got.skipped) {
        pass.push(`P ${name} — өгөгдөл алга, алгасав`);
        continue;
      }
      check(`P ${name} хуудас нээгдэнэ`, got.h1.length > 0 && !got.notFound, JSON.stringify(got));
    }
  }

  /** `/video` нь богино хаяг — 308-аар ангилал руу */
  const vid = await guard("P video", async () => {
    await page.goto("/video");
    return page.evaluate(`location.pathname`);
  });
  if (vid) check("P video богино хаяг чиглүүлнэ", vid === "/c/video", `буусан зам: ${vid}`);

  // ---- Шууд дамжуулалт ---------------------------------------------------
  /*
   * L1-L2: шууд дамжуулалт АСААЛТТАЙ үед тоглуулагч гарна, УНТРААЛТТАЙ
   * үед блок огт байхгүй. Хоёр дахь нь чухал: «шууд» гэсэн хоосон хайрцаг
   * нь уншигчид дамжуулалт явж байна гэж хэлнэ.
   */
  /** Блок бүр ӨӨРӨӨ хуудсаа нээнэ — өмнөх блок хаана үлдснээс хамаарахгүй. */
  await page.goto("/");
  const lv = await guard("L шууд", async () =>
    page.evaluate(`(() => {
      const box = document.querySelector('.livebox');
      /*
       * Асаалттай эсэхийг ТЕКСТЭЭР биш БҮТЦЭЭР: .tst.on анги нь зөвхөн
       * дамжуулалт явж байх үед зурагддаг. Текстээр шалгавал үг солихоор
       * шалгуур чимээгүй худал болно.
       */
      return {
        box: !!box,
        frame: !!box?.querySelector('.lvframe iframe'),
        src: box?.querySelector('iframe')?.src || '',
        off: !document.querySelector('.today .tst.on'),
      };
    })()`),
  );

  if (lv) {
    if (lv.off) {
      check("L1 унтраалттай үед тоглуулагч гарахгүй", lv.box === false, "хоосон блок байна");
    } else {
      check("L1 асаалттай үед блок гарна", lv.box === true, "блок алга");
      check(
        "L2 шигтгээ зөвхөн зөвшөөрөгдсөн хостоос",
        !lv.frame ||
          /^https:\/\/(www\.youtube\.com|platform\.twitter\.com|www\.facebook\.com)\//.test(lv.src),
        lv.src,
      );
    }
  }

  // ---- Зарын талбай ------------------------------------------------------
  /*
   * A1-A4: зар нь ШОШГОТОЙ, хоосон үед ГЭРИЙН зар гарна, нийтлэлд ч байна.
   *
   * A2 нь редакцын бодлогын амлалт: «сурталчилгаа болон редакцын агуулгыг
   * тусгаарлаж, зарыг «ЗАР» шошготой гаргана». Шошго алга болвол тэр
   * амлалт чимээгүй зөрчигдөнө.
   */
  await page.goto("/");
  const ad = await guard("A зар", async () =>
    page.evaluate(`(() => {
      const w = document.querySelector('.adw');
      return {
        has: !!w,
        label: (w?.querySelector('small')?.textContent || '').trim(),
        house: !!w?.querySelector('.hous'),
        slides: w?.querySelectorAll('.adr2 > *').length || 0,
        dots: w?.querySelectorAll('.add button').length || 0,
        unlabelled: [...document.querySelectorAll('.adw')].filter(
          (x) => (x.querySelector('small')?.textContent || '').trim() !== 'ЗАР',
        ).length,
      };
    })()`),
  );

  if (ad) {
    check("A1 нүүрэнд зарын талбай байна", ad.has === true, "`.adw` алга");
    check("A2 зар бүр «ЗАР» шошготой", ad.unlabelled === 0, `${ad.unlabelled} шошгогүй`);
    check(
      "A3 зар байхгүй үед гэрийн зар гарна",
      ad.slides > 0,
      `${ad.slides} нүд`,
    );
    check(
      "A4 нэгээс олон зар байвал цэгтэй",
      ad.slides <= 1 || ad.dots === ad.slides,
      `${ad.slides} нүд, ${ad.dots} цэг`,
    );
  }

  // ---- Баян текст --------------------------------------------------------
  /*
   * B1-B4: `lib/rich-text.ts`-ийн блокууд хуудсанд ҮНЭХЭЭР элемент болж
   * байгаа эсэх. Цэвэр тест нь задлагчийг барина; энэ нь дүрслэлийг.
   *
   * B4 нь хамгийн чухал: редакцын бичсэн `<script>` нь ХЭЗЭЭ Ч таг болж
   * болохгүй. `dangerouslySetInnerHTML` ашиглаагүй тул боломжгүй, гэхдээ
   * хэн нэг нь хожим «хурдан» гэж түүнийг буцааж тавих магадлалтай.
   */
  const rich = await guard("B баян текст", async () => {
    const href = await page.evaluate(
      `document.querySelector('a[href^="/news/"]')?.getAttribute('href') || ''`,
    );
    if (!href) return { skipped: true };
    await page.goto(href);
    return page.evaluate(`(() => {
      const body = document.querySelector('.dbody');
      return {
        has: !!body,
        h3: document.querySelectorAll('.dbody h3').length,
        quote: document.querySelectorAll('.dbody blockquote').length,
        pull: document.querySelectorAll('.dbody blockquote.pq').length,
        list: document.querySelectorAll('.dbody ul li').length,
        embeds: document.querySelectorAll('.dbody .emb iframe').length,
        badFrames: [...document.querySelectorAll('.dbody iframe')].filter(
          (f) => !/^https:\/\/(www\.youtube\.com|platform\.twitter\.com|www\.facebook\.com)\//.test(f.src),
        ).length,
        scripts: document.querySelectorAll('.dbody script').length,
        markup: (body?.textContent || '').includes('##'),
      };
    })()`);
  });

  if (!rich || rich.skipped) {
    pass.push("B мэдээ байхгүй — алгасав");
  } else {
    check("B1 биет бүтэцлэгдсэн блокоор зурагдана", rich.has === true, "`.dbody` алга");
    check(
      "B2 тэмдэглэгээ ТҮҮХИЙ үлдээгүй",
      rich.markup === false,
      "«##» уншигчид харагдаж байна",
    );
    check("B3 шигтгээ зөвхөн зөвшөөрөгдсөн хостоос", rich.badFrames === 0, `${rich.badFrames} танихгүй iframe`);
    check("B4 биетэд script таг үүсдэггүй", rich.scripts === 0, `${rich.scripts} script`);
  }

  // ---- Цаг агаар ба ханш -------------------------------------------------
  /*
   * W1-W3: тохиргооны цаг агаар, ханш нь НИЙТИЙН талд гарч байгаа эсэх.
   *
   * Гурван харагдац нэг өгөгдлөөс: гүйдэг мөрийн `.tinfo`, цэсний `.minfo`,
   * утасны `.minfo2`. Цэвэр тест нь `lib/info.ts`-ийн шүүлт, бөөрөнхийлөлтийг
   * барина; ЭНЭ нь тэдгээр нь хуудсанд үнэхээр холбогдсон эсэхийг барина.
   *
   * Өгөгдөл байхгүй бол алгасана: редакц ханш оруулаагүй байх нь хэвийн, ба
   * тэр үед БҮХ блок алга болох ёстой — түүнийг нь мөн шалгана.
   */
  await page.goto("/");
  const info = await guard("W мэдээлэл", async () =>
    page.evaluate(`(() => {
      const burger = document.getElementById('burger');
      burger && burger.click();
      return new Promise((done) => setTimeout(() => done({
        ticker: (document.querySelector('.tinfo')?.textContent || '').trim(),
        menu: (document.querySelector('.minfo')?.textContent || '').trim(),
        strip: (document.querySelector('.minfo2')?.textContent || '').trim(),
        stripHidden: document.querySelector('.minfo2')
          ? getComputedStyle(document.querySelector('.minfo2')).display === 'none'
          : null,
        arrows: document.querySelectorAll('.minfo .up, .minfo .dn').length,
        src: (document.querySelector('.isrc')?.textContent || '').trim(),
      }), 600));
    })()`),
  );

  if (!info || (!info.ticker && !info.menu)) {
    pass.push("W цаг агаар, ханш оруулаагүй — алгасав");
  } else {
    check("W1 гүйдэг мөрөнд ханш гарна", /\d/.test(info.ticker), `«${info.ticker.slice(0, 40)}»`);
    check(
      "W2 цэсний ӨНӨӨДӨР блок",
      info.menu.includes("ӨНӨӨДӨР") && /\d/.test(info.menu),
      `«${info.menu.slice(0, 40)}»`,
    );
    check("W3 ханшийн эх сурвалж нэрлэгдэнэ", /Ханш:/.test(info.src), `«${info.src}»`);
    /*
     * `.minfo2` нь ширээн дээр нуугдах ёстой: гүйдэг мөр аль хэдийн
     * харуулж байгаа тул хоёр удаа гарвал цэс давхардсан харагдана.
     */
    check("W4 утасны зурвас ширээн дээр нуугдана", info.stripHidden !== false, "харагдаж байна");
  }

  // ---- Нийтлэлийн унших харагдац -----------------------------------------
  /*
   * R1-R6: artifact-ийн нийтлэлийн дэлгэц нь ЦААСАН ХУУДАС дээр суудаг ба
   * хуулийн шат, үсгийн хэмжээ, санал болгох мэдээ нь ҮЙЛДЭЛТЭЙ. Цэвэр
   * тест нь `lib/reading.ts`-ийн дүрмийг барина; ЭНЭ нь тэр дүрэм хуудсанд
   * үнэхээр холбогдсон эсэхийг барина.
   *
   * R6 нь бодитоор гарсан алдаанаас: artifact-д ГАНЦ хуудас байсан тул
   * `.top{color:#fff}` болзолгүй бөгөөд тавиургүй хуудсанд цэс нь цайвар
   * цаасан дээр цагаанаар бичигдэж, огт үл үзэгдэх болсон.
   */
  await page.goto("/");
  const firstNews = await page.evaluate(
    `document.querySelector('a[href^="/news/"]')?.getAttribute('href') || ''`,
  );

  if (!firstNews) {
    pass.push("R нийтлэл байхгүй — алгасав");
  } else {
    const read = await guard("R унших харагдац", async () => {
      await page.goto(firstNews);
      return page.evaluate(`(() => {
        const trk = document.querySelectorAll('.trk button');
        return {
          sheet: !!document.querySelector('.spread .pg.L'),
          lede: !!document.querySelector('.dlede, .dbody'),
          stages: trk.length,
          current: document.querySelectorAll('.trk button.cu').length,
          panel: (document.querySelector('.stgp')?.textContent || '').trim().slice(0, 40),
          nextLinks: document.querySelectorAll('.nx a[href^="/news/"]').length,
          comments: !!document.querySelector('.cm'),
          fz: getComputedStyle(document.querySelector('.spread')).getPropertyValue('--fz').trim(),
        };
      })()`);
    });

    if (read) {
      check("R1 нийтлэл цаасан хуудсан дээр", read.sheet && read.lede, JSON.stringify(read.sheet));
      check(
        "R2 хуулийн шат — 5 нүд, одоогийнх тэмдэглэгдсэн",
        read.stages === 0 || (read.stages === 5 && read.current === 1),
        `${read.stages} нүд, ${read.current} одоогийн`,
      );
      check("R4 дараагийн ба санал болгох мэдээ холбоостой", read.nextLinks > 0, `${read.nextLinks} холбоос`);
      check("R5 сэтгэгдлийн блок", read.comments === true, "блок алга");
      /*
       * Ялгаралтыг ХОЁР горимд. Эхний хувилбар нь зөвхөн бараанд шалгаж,
       * алдааг БАРИАГҮЙ: цэс нь бараан дэвсгэр дээр цагаанаар зөв гардаг,
       * харин цайвар цаасан дээр мөн цагаанаар гарч алга болдог байв.
       */
      for (const scheme of ["dark", "light"]) {
        const probe = await guard(`R6 ${scheme}`, async () => {
          await page.goto(firstNews, { scheme });
          return page.evaluate(`(() => {
            const a = document.querySelector('.top .navc a');
            return {
              nav: a ? getComputedStyle(a).color : null,
              bg: getComputedStyle(document.body).backgroundColor,
            };
          })()`);
        });
        if (probe) {
          const navLum = luminance(probe.nav);
          const bgLum = luminance(probe.bg);
          check(
            `R6 толгойн цэс ялгарна (${scheme})`,
            navLum === null || bgLum === null || Math.abs(navLum - bgLum) > 0.25,
            `цэс ${probe.nav} vs дэвсгэр ${probe.bg}`,
          );
        }
      }
      await page.goto(firstNews);

      // R3: шат дээр дарвал самбар солигдоно; A+ дарвал үсэг томорно
      const acted = await guard("R3 үйлдэл", async () =>
        page.evaluate(`(async () => {
          const before = (document.querySelector('.stgp')?.textContent || '').trim().slice(0, 40);
          const last = [...document.querySelectorAll('.trk button')].pop();
          last && last.click();
          const fz0 = getComputedStyle(document.querySelector('.spread')).getPropertyValue('--fz').trim();
          document.querySelectorAll('.fzg button')[1]?.click();
          await new Promise((r) => setTimeout(r, 200));
          return {
            changed: (document.querySelector('.stgp')?.textContent || '').trim().slice(0, 40) !== before,
            fz0,
            fz1: getComputedStyle(document.querySelector('.spread')).getPropertyValue('--fz').trim(),
          };
        })()`),
      );
      if (acted) {
        check("R3 шат дээр дарвал тайлбар солигдоно", read.stages === 0 || acted.changed, "өөрчлөгдөөгүй");
        check(
          "R3 A+ үсгийг томруулна",
          Number(acted.fz1 || 1) > Number(acted.fz0 || 1),
          `${acted.fz0} → ${acted.fz1}`,
        );
      }
    }
  }

  // ---- Хавтасны хэвлэмэл бүтэц ------------------------------------------
  /*
   * T1-T3: `lib/cover.ts`-ийн `textureLayer()` нь ҮНЭХЭЭР зурагддаг ба
   * брэндийн өнгийг ҮЛ ГАЖУУДУУЛНА.
   *
   * Яагаад хөтчөөр: эхний хувилбар нь бараан үр тариаг `multiply`-аар,
   * цайварыг `screen`-ээр тавьсан — vitest бүгд ногоон байсан (мөр нь
   * зөв), харин зурагдахдаа #0A22E0 хөх бүдгэрч, #F3F0EA цаас саарал
   * болсон. Цэвэр функцийн тест үүнийг хэзээ ч барихгүй: энэ нь ПИКСЕЛИЙН
   * шинж. Тиймээс хавтсыг canvas-д зурж, бүтэцтэй/бүтэцгүй хоёрыг
   * харьцуулна — палитрыг энд давтахгүй, хавтас өөрөө эталоноо авчирна.
   */
  await page.goto("/");

  const tex = await guard("T хавтасны бүтэц", async () =>
    page.evaluate(`(async () => {
      const src = document.querySelector('.tape .cv img')?.getAttribute('src');
      if (!src) return { skipped: true };
      const svg = await (await fetch(src)).text();
      if (!svg.includes('feTurbulence')) return { missing: true };
      const cut = svg.lastIndexOf('<g pointer-events="none">');
      const bare = cut < 0 ? svg : svg.slice(0, cut) + '</svg>';

      const draw = (text) => new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = 474; c.height = 900;
          const x = c.getContext('2d');
          x.drawImage(img, 0, 0, 474, 900);
          // Гарчиг, хээнээс ЧӨЛӨӨТЭЙ хэсэг: баруун дээд булангийн доод тал
          res(x.getImageData(300, 100, 120, 24).data);
        };
        img.onerror = () => rej(new Error('зурагдсангүй'));
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
      });

      const stat = (d) => {
        let n = 0, s = [0, 0, 0], q = 0;
        for (let i = 0; i < d.length; i += 4) {
          n++; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2];
        }
        const m = s.map((v) => v / n);
        for (let i = 0; i < d.length; i += 4) {
          const l = (d[i] + d[i + 1] + d[i + 2]) / 3;
          q += (l - (m[0] + m[1] + m[2]) / 3) ** 2;
        }
        return { mean: m, sd: Math.sqrt(q / n), sat: Math.max(...m) - Math.min(...m) };
      };

      const a = stat(await draw(bare));
      const b = stat(await draw(svg));
      return {
        drift: Math.max(...a.mean.map((v, i) => Math.abs(v - b.mean[i]))),
        satLoss: a.sat - b.sat,
        sdGain: b.sd - a.sd,
      };
    })()`),
  );

  if (tex?.skipped) {
    pass.push("T хавтас байхгүй — алгасав");
  } else if (tex?.missing) {
    check("T1 хавтсанд бүтэц байна", false, "feTurbulence олдсонгүй");
  } else if (tex) {
    check("T1 бүтэц үнэхээр зурагдана", tex.sdGain > 0.8, `барзгар ${tex.sdGain.toFixed(2)}`);
    check("T2 брэндийн өнгө шилжихгүй", tex.drift < 14, `шилжилт ${tex.drift.toFixed(1)}/255`);
    check("T3 өнгө ханамж алдагдахгүй", tex.satLoss < 14, `ханамж -${tex.satLoss.toFixed(1)}`);
  }

  for (const [name, path] of [
    ["E1 шинэ мэдээ хаалгатай", "/studio/news/new"],
    ["E2 засварлагч хаалгатай", "/studio/news/some-id"],
  ]) {
    const landed = await guard(name, async () => {
      await page.goto(path);
      return page.evaluate(`location.pathname`);
    });
    check(name, landed === "/studio/signin", `буусан зам: ${landed}`);
  }

  // Нийтийн нүүрэнд буцаж ирэх — доорх утасны шалгуур түүнээс хамаарна
  await page.goto("/");

  // ---- Өргөн дэлгэц ------------------------------------------------------
  /*
   * Artifact нь ~1440px-ийн НЭГ макет: түүний доторх өргөн дэлгэцийн дүрэм
   * БАЙХГҮЙ. Тэдгээр нь зөвхөн `app/globals.css`-д амьдардаг тул artifact
   * шинэчлэгдэж CSS дахин задлагдахад чимээгүйхэн алга болж чадна —
   * 3400px дэлгэц дахин агуулгыг гуравны нэгд шахна.
   *
   * Тиймээс НАРИЙН ба ӨРГӨН хоёрыг ХАРЬЦУУЛНА. Дүрэм алга болбол хоёр
   * хэмжилт тэнцэж, шалгуур улаан болно. Ганц өргөнийг шалгавал (жишээ нь
   * «сав 1200-аас их») дүрэмгүй ч ногоон болох эрсдэлтэй.
   */
  const tracks = (css) =>
    String(css)
      .split(" ")
      .filter((t) => t.endsWith("px")).length;

  const MEASURE = `({
    fw: document.querySelector(".fw")?.getBoundingClientRect().width ?? 0,
    list: document.getElementById("fList")
      ? getComputedStyle(document.getElementById("fList")).gridTemplateColumns
      : "none",
    ad: document.querySelector(".adw")?.getBoundingClientRect().width ?? 0,
  })`;

  await page.goto("/", { width: 1280, height: 900 });
  const narrow = await page.evaluate(MEASURE);

  await page.goto("/", { width: 2400, height: 1000 });
  const wide = await page.evaluate(MEASURE);

  check(
    "Ө1 өргөн дэлгэцэд сав өргөснө",
    wide.fw > narrow.fw + 400,
    `${Math.round(narrow.fw)}px → ${Math.round(wide.fw)}px`,
  );

  check(
    "Ө2 шинэ мэдээ хоёр баганад",
    tracks(wide.list) === 2 && tracks(narrow.list) < 2,
    `нарийн ${tracks(narrow.list)} багана, өргөн ${tracks(wide.list)} багана`,
  );

  /*
   * Зар нь саванд ХАМТ сунах ёсгүй: захиалагчийн бүтээл 1200×300. Савтай
   * тэнцүү болсон бол таг алга болсон гэсэн үг — тийм учраас савнаас
   * ЖИЖИГ гэдгийг нь давхар шалгана.
   */
  if (wide.ad === 0) {
    pass.push("Ө3 зар байхгүй — алгасав");
  } else {
    check(
      "Ө3 зар өргөн дэлгэцэд сунахгүй",
      wide.ad <= 1210 && wide.ad < wide.fw - 100,
      `зар ${Math.round(wide.ad)}px, сав ${Math.round(wide.fw)}px`,
    );
  }

  const CARDS = `(() => {
    const g = document.querySelector(".max-w-page > .grid");
    return g ? getComputedStyle(g).gridTemplateColumns : "none";
  })()`;

  await page.goto("/c/chuulgan", { width: 1280, height: 900 });
  const catNarrow = await page.evaluate(CARDS);

  await page.goto("/c/chuulgan", { width: 2400, height: 1000 });
  const catWide = await page.evaluate(CARDS);

  /*
   * Мэдээгүй ангилалд сүлжээ огт зурагддаггүй тул энэ шалгуур нь
   * ӨГӨГДЛӨӨС хамаарна. «0 багана»-г алдаа гэж тооловол шалгуур нь
   * байнга улаан байж, хүнийг улаан өнгөнд дасгана — тэр нь жинхэнэ
   * уналтыг нуух хамгийн найдвартай арга.
   */
  if (tracks(catNarrow) === 0 && tracks(catWide) === 0) {
    pass.push("Ө4 «Чуулган» ангилалд мэдээ алга — алгасав");
  } else {
    check(
      "Ө4 ангилалд дөрөв дэх багана нэмэгдэнэ",
      tracks(catWide) === 4 && tracks(catNarrow) === 3,
      `нарийн ${tracks(catNarrow)} багана, өргөн ${tracks(catWide)} багана`,
    );
  }

  // Нийтийн нүүрэнд буцаж ирэх
  await page.goto("/");

  // ---- Утас --------------------------------------------------------------
  await page.goto("/", { width: 390, height: 844 });
  const phone = await page.evaluate(
    `({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth })`,
  );
  check("Утсан дээр хэвтээ халилтгүй", phone.overflow === 0, `халилт ${phone.overflow}px`);
} finally {
  page.close();
}

for (const name of pass) console.log("  ok   " + name);
for (const f of failures) console.error("  FAIL " + f);
console.log(`\n${pass.length} ok, ${failures.length} fail`);
process.exit(failures.length === 0 ? 0 : 1);
