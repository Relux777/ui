// npm run test:e2e — страница «Тени»: свои тени произвольным значением (цвет, прозрачность,
// слои) и конструктор, где своя тень собирается из токена и прозрачности.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { launch, sleep, unavailable, warm } from "./browser.mjs";

const skip = await unavailable();
const PAGE = "/docs/scss/shadows";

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

  // содержимое раздела по id
  const SECTION = (id) =>
    `(document.getElementById('${id}').closest('section') ?? document.getElementById('${id}').parentElement)`;

  test("цвет тени: четыре токена дают четыре разных свечения", async () => {
    const page = await open();
    const result = await page.eval(`(() => {
      const section = ${SECTION("color")};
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
      const section = ${SECTION("color")};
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
      const section = ${SECTION("color")};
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

  test("конструктор: своя тень попадает в код и превью", async () => {
    const page = await open();
    const click = (text) =>
      page.eval(`(() => {
        const section = ${SECTION("builder")};
        const b = [...section.querySelectorAll('button')].find((x) => x.textContent.trim() === '${text}');
        if (!b) throw new Error('нет кнопки ${text}');
        b.click();
      })()`);

    await click("цвет");
    await sleep(400);
    const color = await page.eval(`(() => {
      const section = ${SECTION("builder")};
      const button = document.querySelector('[data-preview] button');
      return {
        inCode: (section.querySelector('pre')?.textContent ?? '').includes(
          'shadow-[0_12px_32px_-12px_color-mix',
        ),
        inPreviewClass: button.className.includes(
          'shadow-[0_12px_32px_-12px_color-mix',
        ),
        preview: getComputedStyle(button).boxShadow,
      };
    })()`);
    assert.ok(color.inCode, "класс своей тени виден в коде");
    assert.ok(color.inPreviewClass, "класс стоит на элементе превью");
    assert.match(color.preview, /0px 12px 32px -12px/, "превью со своей тенью");
    assert.notEqual(color.preview, "none");

    await click("60%");
    await sleep(400);
    const stronger = await page.eval(
      `getComputedStyle(document.querySelector('[data-preview] button')).boxShadow`,
    );
    assert.notEqual(stronger, color.preview, "сила меняет цвет тени");

    await click("кольцо");
    await sleep(400);
    assert.ok(
      await page.eval(`(() => {
        const shadow = getComputedStyle(document.querySelector('[data-preview] button')).boxShadow;
        let depth = 0;
        let layers = 1;
        for (const ch of shadow) {
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          else if (ch === ',' && depth === 0) layers++;
        }
        return layers >= 2;
      })()`),
      "пресет «кольцо» даёт несколько слоёв",
    );

    await click("нет");
    await sleep(400);
    const reset = await page.eval(`(() => {
      const button = document.querySelector('[data-preview] button');
      return {
        custom: button.className.includes('shadow-['),
        token: button.className.includes('shadow-4'),
      };
    })()`);
    assert.equal(reset.custom, false, "«нет» убирает свою тень с превью");
    assert.equal(reset.token, true, "возвращается готовая shadow-4");
    assert.deepEqual(page.errors, []);
    await page.close();
  });
});
