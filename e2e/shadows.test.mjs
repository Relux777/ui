// npm run test:e2e — страница «Тени»: свои тени произвольным значением (цвет, прозрачность,
// слои) и конструктор, где своя тень собирается из токена и прозрачности.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { launch, sleep, unavailable, warm } from "./browser.mjs";

const skip = await unavailable();
const PAGE = "/docs/scss/shadows";

// выражение «раздел с таким id»: секция вокруг якоря или его родитель
const sectionExpr = (id) =>
  `(document.getElementById('${id}').closest('section') ?? document.getElementById('${id}').parentElement)`;

describe("страница теней", { skip: skip ?? false }, () => {
  let browser;
  before(async () => {
    await warm([PAGE]);
    browser = await launch();
  });
  after(() => browser?.close());

  async function open() {
    const page = await browser.page({ width: 1280, height: 1000 });
    await page.goto(PAGE);
    await page.waitFor(`!!document.getElementById('color')`);
    await sleep(600);
    return page;
  }

  test("цвет тени: четыре токена дают четыре разных свечения", async () => {
    const page = await open();
    const result = await page.eval(`(() => {
      const section = ${sectionExpr("color")};
      const cards = [...section.querySelectorAll("div")].filter((c) =>
        c.className.includes("shadow-[0_12px_32px_-12px_var(--"),
      );
      return {
        count: cards.length,
        shadows: cards.map((c) => getComputedStyle(c).boxShadow),
        labels: cards.map((c) => c.textContent.trim()),
      };
    })()`);
    assert.equal(result.count, 4, "четыре карточки с цветной тенью");
    assert.deepEqual(result.labels, [
      "accent",
      "secondary",
      "success",
      "danger",
    ]);
    for (const shadow of result.shadows) {
      assert.notEqual(shadow, "none", "тень нарисована");
      assert.match(shadow, /0px 12px 32px -12px/, "своя геометрия тени");
    }
    assert.equal(
      new Set(result.shadows).size,
      4,
      "у каждого токена свой цвет тени",
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("прозрачность: 25% светлее 40%, 60% плотнее", async () => {
    const page = await open();
    const alphas = await page.eval(`(() => {
      const section = ${sectionExpr("color")};
      const cards = [...section.querySelectorAll("div")].filter(
        (c) =>
          c.className.includes("shadow-[0_12px_32px_-12px_color-mix") &&
          !c.className.includes("dark:"),
      );
      return cards.map((c) => {
        const shadow = getComputedStyle(c).boxShadow;
        // computed: oklab(...) / 0.4) 0px 12px 32px -12px
        const m = shadow.match(/\\/\\s*([\\d.]+)\\)/);
        return m ? Number(m[1]) : null;
      });
    })()`);
    assert.deepEqual(alphas, [0.25, 0.4, 0.6], "плотность растёт как задано");
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("слои: кольцо даёт два слоя, внутренняя содержит inset", async () => {
    const page = await open();
    const result = await page.eval(`(() => {
      const section = ${sectionExpr("color")};
      const countLayers = (shadow) => {
        let depth = 0;
        let layers = 1;
        for (const ch of shadow) {
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          else if (ch === ',' && depth === 0) layers++;
        }
        return layers;
      };
      const cards = [...section.querySelectorAll("div")].filter((c) =>
        c.className.includes("shadow-["),
      );
      const find = (part) => cards.find((c) => c.className.includes(part));
      const ring = find("var(--shadow-4)");
      const inset = find("inset");
      const double = find("0_1px_2px");
      return {
        ringLayers: ring ? countLayers(getComputedStyle(ring).boxShadow) : 0,
        inset: inset ? getComputedStyle(inset).boxShadow : "",
        doubleLayers: double ? countLayers(getComputedStyle(double).boxShadow) : 0,
      };
    })()`);
    assert.ok(
      result.ringLayers >= 2,
      `готовый токен + кольцо — несколько слоёв: ${result.ringLayers}`,
    );
    assert.equal(result.doubleLayers, 2, "две тени — два слоя");
    assert.match(result.inset, /inset/, "внутренняя тень");
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("тёмная тема: dark: даёт свою тень", async () => {
    const page = await open();
    const before = await page.eval(
      `getComputedStyle([...document.querySelectorAll("div")].find((c) => c.className.includes("dark:shadow-["))).boxShadow`,
    );
    await page.eval(`document.documentElement.dataset.theme = "dark"`);
    await sleep(400);
    const after = await page.eval(
      `getComputedStyle([...document.querySelectorAll("div")].find((c) => c.className.includes("dark:shadow-["))).boxShadow`,
    );
    assert.notEqual(after, before, "в тёмной теме тень другая");
    await page.eval(`document.documentElement.dataset.theme = "light"`);
    await page.close();
  });

  const builderExpr = (id) =>
    `(document.getElementById('${id}').closest('section') ?? document.body)`;

  // клик по кнопке внутри конструктора по её тексту
  const clickIn = (page, text) =>
    page.eval(`(() => {
      const root = ${builderExpr("builder")};
      const b = [...root.querySelectorAll('button')].find((x) => x.textContent.trim() === '${text}');
      if (!b) throw new Error('нет кнопки ${text}');
      b.click();
    })()`);

  // превью конструктора: кнопка внутри холста
  const PREVIEW = "document.querySelector('[data-preview] button')";
  const previewClass = (page) => page.eval(`${PREVIEW}.className`);
  const previewShadow = (page) =>
    page.eval(`getComputedStyle(${PREVIEW}).boxShadow`);

  test("конструктор: готовая тень ставится классом", async () => {
    const page = await open();
    await clickIn(page, "6");
    await sleep(400);
    assert.ok(
      (await previewClass(page)).includes("shadow-6"),
      "класс на превью",
    );
    assert.notEqual(await previewShadow(page), "none", "тень нарисована");
    await clickIn(page, "none");
    await sleep(300);
    assert.equal(await previewShadow(page), "none", "shadow-none убирает тень");
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("конструктор: своя тень — ползунки, палитра, слои", async () => {
    const page = await open();
    await clickIn(page, "Своя");
    await sleep(400);

    const controls = await page.eval(`(() => {
      const root = ${builderExpr("builder")};
      const names = [...root.querySelectorAll('input[type=range]')].map((i) =>
        i.getAttribute('aria-label'),
      );
      return {
        ranges: names,
        swatches: root.querySelectorAll('button[aria-label][style*="background"]').length,
        search: !!root.querySelector('input[type=search]'),
        presets: ['Мягкая', 'Неоморф', 'Свечение', 'Кольцо', 'Вдавленная'].filter(
          (title) => [...root.querySelectorAll('button')].some((b) => b.textContent.trim() === title),
        ).length,
      };
    })()`);
    assert.deepEqual(controls.ranges, [
      "Сдвиг по X",
      "Сдвиг по Y",
      "Размытие",
      "Растяжение",
      "Прозрачность",
    ]);
    assert.ok(
      controls.swatches > 150,
      `все цвета палитры: ${controls.swatches}`,
    );
    assert.ok(controls.search, "поиск по цвету");
    assert.equal(controls.presets, 5, "пять заготовок");

    // прозрачность: ползунок меняет и класс, и тень
    const before = await previewShadow(page);
    await page.eval(`(() => {
      const input = [...${builderExpr("builder")}.querySelectorAll('input[type=range]')].find(
        (i) => i.getAttribute('aria-label') === 'Прозрачность',
      );
      // React слушает input, но value надо ставить нативным сеттером — иначе он не заметит
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      ).set;
      setValue.call(input, String(input.max));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await sleep(400);
    assert.notEqual(
      await previewShadow(page),
      before,
      "прозрачность меняет тень",
    );
    assert.match(
      await previewClass(page),
      /_100%|var\(--accent\)/,
      "100% — чистый токен",
    );

    // цвет из палитры
    await page.eval(`(() => {
      const root = ${builderExpr("builder")};
      const swatch = [...root.querySelectorAll('button[aria-label="secondary"][style*="background"]')][0];
      swatch.click();
    })()`);
    await sleep(400);
    assert.match(
      await previewClass(page),
      /var\(--secondary\)/,
      "цвет из палитры в классе",
    );

    // второй слой
    await page.eval(
      `[...${builderExpr("builder")}.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Добавить слой').click()`,
    );
    await sleep(400);
    const layers = await page.eval(`(() => {
      const shadow = getComputedStyle(${PREVIEW}).boxShadow;
      let depth = 0;
      let count = 1;
      for (const ch of shadow) {
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        else if (ch === ',' && depth === 0) count++;
      }
      return count;
    })()`);
    assert.ok(layers >= 2, `в тени два слоя: ${layers}`);

    // внутренняя тень
    await page.eval(
      `[...${builderExpr("builder")}.querySelectorAll('[role=switch]')][0].click()`,
    );
    await sleep(400);
    assert.match(await previewClass(page), /inset_/, "inset в классе");
    assert.match(await previewShadow(page), /inset/, "inset в тени");

    // заготовка меняет все слои
    await clickIn(page, "Неоморф");
    await sleep(400);
    assert.match(
      await previewClass(page),
      /6px_6px_14px/,
      "заготовка «Неоморф»",
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });
});
