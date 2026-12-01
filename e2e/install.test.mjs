// npm run test:e2e — страница установки: путь один — Next.js, без выбора платформ; все ключевые шаги на месте,
// команды настоящие; проверка, деплой, копирование; ответы на вопросы; цвет панели браузера по теме сайта
// с первого кадра.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { launch, sleep, unavailable, warm } from "./browser.mjs";

const skip = await unavailable();

const SECTION = "section:has(#install)";
// названия шагов: «Требования» … «Свои стили модулями» и «Готово»
const TITLES = `[...document.querySelectorAll('${SECTION} ol > li h3')].map((h) => h.childNodes[0].textContent.trim())`;
const INSTALL_TEXT = `document.querySelector('${SECTION}').textContent`;
// шаги установки — только про Next.js: чужих платформ и выбора в них нет
const OTHER = [
  "Vite",
  "jQuery",
  "React 18",
  "HTML 5",
  "Node.js без фреймворка",
];

const STEPS = [
  "Требования",
  "Создайте проект Next.js",
  "Скачайте RenDit UI",
  "Поставьте зависимости",
  "Скопируйте файлы",
  "Замените команды",
  "Разрешите короткие пути в SCSS",
  "Подключите стили и шрифт",
  "Включите тему",
  "Первый компонент",
  "Свои стили модулями",
  "Готово",
];

describe("установка", { skip: skip ?? false }, () => {
  let browser;
  before(async () => {
    await warm(["/docs/install"]);
    browser = await launch();
  });
  after(() => browser?.close());

  test("только Next.js: платформу не выбирают, ключевые шаги и команды на месте", async () => {
    const page = await browser.page({ width: 1280, height: 900 });
    await page.goto("/docs/install");

    // блока выбора платформы нет: ни радиокнопок, ни карточек-переключателей
    assert.equal(
      await page.eval(
        `!!document.querySelector('${SECTION} input[type="radio"]')`,
      ),
      false,
      "нет выбора платформы",
    );
    assert.equal(
      await page.eval(
        `[...document.querySelectorAll('${SECTION} label')].length`,
      ),
      0,
      "нет карточек платформ",
    );

    assert.deepEqual(await page.eval(TITLES), STEPS);

    const text = await page.eval(INSTALL_TEXT);
    for (const item of [
      "npx create-next-app@latest my-site",
      "npm install sass next-themes",
      "node rendit-code/cli.mjs dev",
      "node rendit-code/cli.mjs build",
      "next.config.ts",
      "src/app/layout.tsx",
      "src/app/page.tsx",
      "src/providers/theme-provider.tsx",
      "src/config/theme.ts",
      "@/assets/scss/RenDit_UI.scss",
      "@/assets/scss/generated/rendit-code.css",
      "THEME_COLOR_SCRIPT",
      "npm run dev",
    ])
      assert.ok(text.includes(item), `нет «${item}»`);

    for (const other of OTHER)
      assert.ok(!text.includes(other), `осталась другая платформа: ${other}`);

    // архив версии и готовый CSS — настоящие адреса из config/release.ts
    assert.ok(
      await page.eval(
        `!!document.querySelector('${SECTION} a[href*="/releases/latest/download/rendit-ui.zip"]')`,
      ),
      "кнопка архива",
    );
    assert.ok(
      await page.eval(
        `!![...document.querySelectorAll('${SECTION} code')].find((c) => c.textContent.includes("cdn.jsdelivr.net/gh/Relux777/ui@v"))`,
      ),
      "строка готового CSS с CDN",
    );

    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("проверка и деплой: сборка, запуск, check классов, Vercel", async () => {
    const page = await browser.page({ width: 1280, height: 900 });
    await page.goto("/docs/install");
    const text = await page.eval(
      "document.querySelector('section:has(#check)').textContent",
    );
    for (const item of [
      "npm run build",
      "npm run start",
      "localhost:3000",
      "node rendit-code/cli.mjs check p-20 md:hover:bg-primary/50",
      "@layer utilities",
      "npx vercel",
      "npx vercel --prod",
      "vercel.com/new",
    ])
      assert.ok(text.includes(item), `нет «${item}»`);

    // деплой — свой раздел в оглавлении страницы
    assert.equal(
      await page.eval("!!document.querySelector('#deploy')"),
      true,
      "заголовок деплоя",
    );
    assert.equal(
      await page.eval("!!document.querySelector('aside a[href=\"#deploy\"]')"),
      true,
      "пункт оглавления",
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("переключатель платформы в справке шаги установки не меняет", async () => {
    const page = await browser.page({ width: 1280, height: 900 });
    await page.goto("/docs/install");
    const before = await page.eval(TITLES);

    // выбор другой платформы в справке и старые ссылки с ?stack= — установка та же
    await page.eval("localStorage.setItem('docs-platform', 'react')");
    await page.goto("/docs/install?stack=react");
    await sleep(400);
    assert.deepEqual(await page.eval(TITLES), before);
    assert.ok(!(await page.eval(INSTALL_TEXT)).includes("Vite"));

    await page.eval("localStorage.removeItem('docs-platform')");
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("копирование: галочка на пружине и «Скопировано», через пару секунд всё как было", async () => {
    const page = await browser.page({ width: 1280, height: 900 });
    await page.goto("/docs/install");
    // буфер обмена в браузере без окна — заглушка: запоминаем, что скопировали
    await page.eval(
      "navigator.clipboard.writeText = async (t) => { window.__copied = t; }",
    );
    const button =
      "section:has(#install) ol button[aria-label='Скопировать код']";
    await page.eval(
      `document.querySelector("${button}").scrollIntoView({ block: 'center', behavior: 'instant' })`,
    );
    await sleep(300);
    const state = `(() => {
      const b = document.querySelector('section:has(#install) ol button[aria-label="Скопировано"]');
      if (!b) return null;
      const pill = [...b.querySelectorAll('span')].find((s) => s.textContent === 'Скопировано');
      return { pill: +getComputedStyle(pill).opacity, ring: getComputedStyle(b).boxShadow };
    })()`;
    await page.click(button);
    await sleep(700);
    const shown = await page.eval(state);
    assert.ok(shown, "кнопка сменила подпись");
    assert.ok(shown.pill > 0.9, `«Скопировано» видно: ${shown.pill}`);
    assert.match(shown.ring, /4px/, "кольцо вокруг кнопки");
    assert.ok((await page.eval("window.__copied")).length > 5);
    await sleep(2000);
    assert.equal(await page.eval(state), null, "вернулась обычная кнопка");
    await page.close();
  });

  test("ответы на вопросы открываются и закрываются плавно", async () => {
    const page = await browser.page({ width: 1280, height: 900 });
    await page.goto("/docs/install");
    const summary = "section:has(#faq) details:first-of-type summary";
    await page.eval(
      `document.querySelector('${summary}').scrollIntoView({ block: 'center', behavior: 'instant' })`,
    );
    await sleep(400);
    const height = `document.querySelector('section:has(#faq) details:first-of-type > div').getBoundingClientRect().height`;

    let rec = await page.sample(height, 700);
    await page.click(summary);
    let heights = new Set((await rec.done()).map((r) => Math.round(r.v)));
    assert.ok(heights.size > 4, `открывается плавно: ${[...heights]}`);
    assert.equal(
      await page.eval(
        "document.querySelector('section:has(#faq) details').open",
      ),
      true,
    );

    rec = await page.sample(height, 600);
    await page.click(summary);
    heights = new Set((await rec.done()).map((r) => Math.round(r.v)));
    assert.ok(heights.size > 3, `закрывается плавно: ${[...heights]}`);
    await page.waitFor(
      "document.querySelector('section:has(#faq) details').open === false",
    );
    await page.close();
  });

  test("цвет панели браузера — по теме сайта с первого кадра, а не по теме системы", async () => {
    const page = await browser.page({ width: 390, height: 844, theme: "dark" });
    await page.goto("/docs/install");
    await page.eval("localStorage.setItem('theme', 'light')");
    // браузер берёт первый метатег, чей media подходит (React при оживлении может дописать ещё — ниже)
    await page.onNewDocument(`window.__meta = null; requestAnimationFrame(() => {
      const m = [...document.querySelectorAll('meta[name="theme-color"]')].find((m) => !m.media || matchMedia(m.media).matches);
      window.__meta = m ? m.content : 'нет';
    });`);
    await page.reload();
    await page.waitFor("window.__meta !== null");
    assert.equal(await page.eval("window.__meta"), "#fafafb");
    await page.close();
  });
});
