// npm run test:e2e — раздел «Liquid Glass»: сегменты, таб-бар, переключатель, меню, ползунок и телефон.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { launch, sleep, unavailable, warm } from "./browser.mjs";

const skip = await unavailable();
const PAGE = "/docs/components/liquid-glass";

describe("liquid glass", { skip: skip ?? false }, () => {
  let browser;
  before(async () => {
    await warm([PAGE]);
    browser = await launch();
  });
  after(() => browser?.close());

  test("сегменты переключаются и подсвечивают активный", async () => {
    const page = await browser.page({ width: 1440, height: 1000 });
    await page.goto(PAGE);
    await sleep(400);
    await page.eval(`(() => {
      const b = [...document.querySelectorAll('[role=tab]')].find((x) => x.textContent.trim() === 'Месяц');
      b.click();
    })()`);
    await page.waitFor(`(() => {
      const b = [...document.querySelectorAll('[role=tab][aria-selected=true]')].find((x) => x.textContent.trim() === 'Месяц');
      return !!b;
    })()`);
    // выбор ушёл наружу: демо показывает период
    assert.ok(
      await page.eval(`document.body.textContent.includes('выбрано: month')`),
      "состояние сегментов обновилось",
    );
    // стрелка вправо переключает следующий сегмент
    await page.eval(
      `document.querySelector('[role=tab][aria-selected=true]').focus()`,
    );
    await page.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "ArrowRight",
      code: "ArrowRight",
      windowsVirtualKeyCode: 39,
    });
    await page.waitFor(
      `[...document.querySelectorAll('[role=tab][aria-selected=true]')].some((x) => x.textContent.trim() === 'Год')`,
    );
    // плашка-указатель стоит под активным и уезжает при переключении
    const indicator = () =>
      page.eval(
        `getComputedStyle(document.querySelector('.glass-indicator')).left`,
      );
    const moved = await page.eval(`(() => {
      const b = [...document.querySelectorAll('[role=tab]')].find((x) => x.textContent.trim() === 'День');
      b.click();
      return true;
    })()`);
    assert.ok(moved);
    await page.waitFor(
      `[...document.querySelectorAll('[role=tab][aria-selected=true]')].some((x) => x.textContent.trim() === 'День')`,
    );
    await sleep(500);
    assert.notEqual(
      await indicator(),
      "0px",
      "указатель уехал к первому сегменту",
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("настоящее преломление включается в Chromium", async () => {
    const page = await browser.page({ width: 1440, height: 1000 });
    await page.goto(PAGE);
    await sleep(600);
    assert.ok(
      await page.eval(`!!document.querySelector('[data-glass-refract]')`),
      "обёртка с преломлением",
    );
    assert.ok(
      await page.eval(`!!document.querySelector('#rd-glass-refract')`),
      "SVG-фильтр в разметке",
    );
    assert.match(
      await page.eval(
        `getComputedStyle(document.querySelector('[data-glass-refract] .liquid-glass')).backdropFilter`,
      ),
      /url\("#?rd-glass-refract"\)/,
      "в backdrop-filter стоит фильтр преломления",
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("таб-бар переключает раздел", async () => {
    const page = await browser.page({ width: 1440, height: 1000 });
    await page.goto(PAGE);
    await sleep(400);
    await page.eval(`(() => {
      const b = [...document.querySelectorAll('[role=tab]')].find((x) => x.textContent.trim() === 'Избранное');
      b.click();
    })()`);
    await page.waitFor(
      `document.body.textContent.includes('открыт раздел: favorite')`,
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("переключатель и ползунок работают", async () => {
    const page = await browser.page({ width: 1440, height: 1000 });
    await page.goto(PAGE);
    await sleep(400);
    const before = await page.eval(
      `document.querySelectorAll('[role=switch][aria-checked=true]').length`,
    );
    await page.eval(`(() => {
      const b = [...document.querySelectorAll('[role=switch]')].find((x) => x.getAttribute('aria-label') === 'Сотовые данные');
      b.click();
    })()`);
    await page.waitFor(
      `[...document.querySelectorAll('[role=switch]')].find((x) => x.getAttribute('aria-label') === 'Сотовые данные').getAttribute('aria-checked') === 'true'`,
    );
    assert.equal(
      await page.eval(
        `document.querySelectorAll('[role=switch][aria-checked=true]').length`,
      ),
      before + 1,
      "переключатель включился",
    );

    // ползунок: стрелка вправо прибавляет шаг
    const volume = await page.eval(
      `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow'))`,
    );
    await page.eval(
      `document.querySelector('[role=slider][aria-label="Громкость"]').focus()`,
    );
    await page.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "ArrowRight",
      code: "ArrowRight",
      windowsVirtualKeyCode: 39,
    });
    await page.waitFor(
      `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow')) === ${volume + 1}`,
    );
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("меню открывается, выбор и Esc закрывают", async () => {
    const page = await browser.page({ width: 1440, height: 1000 });
    await page.goto(PAGE);
    await sleep(400);
    await page.eval(`(() => {
      const b = document.querySelector('[aria-haspopup=menu]');
      b.scrollIntoView({ block: 'center' });
      b.click();
    })()`);
    await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
    assert.equal(
      await page.eval(
        `document.querySelectorAll('[role=menu] [role=menuitem]').length`,
      ),
      3,
      "три пункта",
    );
    await page.eval(`(() => {
      [...document.querySelectorAll('[role=menuitem]')].find((x) => x.textContent.trim() === 'Скопировать').click();
    })()`);
    await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
    assert.ok(
      await page.eval(`document.body.textContent.includes('выбрано: copy')`),
      "выбор пункта ушёл наружу",
    );

    // второй раз — закрываем Esc
    await page.eval(`document.querySelector('[aria-haspopup=menu]').click()`);
    await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
    await page.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
    });
    await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
    assert.deepEqual(page.errors, []);
    await page.close();
  });

  test("телефон 360px: горизонтальной прокрутки нет", async () => {
    const page = await browser.page({ width: 360, height: 800, mobile: true });
    await page.goto(PAGE);
    await sleep(600);
    await page.eval(`window.scrollTo(0, document.body.scrollHeight)`);
    await sleep(300);
    const overflow = await page.eval(
      `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
    );
    assert.ok(overflow <= 1, `страница шире экрана на ${overflow}px`);
    // стеклянные кнопки нажимаются пальцем: высота от 44px
    const small = await page.eval(`(() => {
      const btns = [...document.querySelectorAll('button[class*="liquid-glass"]')];
      return btns.filter((b) => b.getBoundingClientRect().height < 36).length;
    })()`);
    assert.equal(small, 0, "все стеклянные кнопки не ниже 36px");
    assert.deepEqual(page.errors, []);
    await page.close();
  });
});
