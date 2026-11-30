// Liquid Glass: полный набор проверок — сегменты, таб-бар, линза при зажатии и перетяжке,
// выключатель (тап + перетаскивание), ползунок с пузырьком, меню, нажатие кнопок,
// преломление, роли для скринридера, телефон 360px.

import assert from "node:assert/strict";
import test from "node:test";
import { launch, sleep } from "./browser.mjs";

const PAGE = "/docs/components/liquid-glass";
const browser = await launch();
test.after(() => browser.close());

// ── помощники ────────────────────────────────────────────────────────────────

async function open(options = {}) {
  const page = await browser.page({ width: 1280, height: 900, ...options });
  await page.goto(PAGE);
  await page.eval("document.documentElement.style.scrollBehavior = 'auto'");
  await page.waitFor(`!!document.querySelector('.lg-track')`);
  await sleep(500);
  return page;
}

const q = (selector) => JSON.stringify(selector);

/** Прокрутить к элементу и вернуть его центр (в координатах окна). */
async function center(page, selector) {
  await page.eval(
    `document.querySelector(${q(selector)}).scrollIntoView({ block: "center" })`,
  );
  await page.waitFor(`(() => {
    const el = document.querySelector(${q(selector)});
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top > 60 && r.bottom < innerHeight - 60;
  })()`);
  return page.eval(`(() => {
    const r = document.querySelector(${q(selector)}).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, right: r.right };
  })()`);
}

const press = (page, point) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: point.x,
    y: point.y,
    button: "left",
    clickCount: 1,
  });
const move = (page, point) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: point.x,
    y: point.y,
    button: "left",
    buttons: 1,
  });
const release = (page, point) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: point.x,
    y: point.y,
    button: "left",
    buttons: 0,
  });
const tap = async (page, point) => {
  await press(page, point);
  await sleep(60);
  await release(page, point);
};
const key = (page, k, code, vk) =>
  page.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: k,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk,
  });

// линза держит живую копию бара внутри себя — берём только настоящие пункты (прямые дети)
const tabsIn = (page, variant) =>
  page.eval(
    `[...document.querySelector('.lg-track--${variant}').querySelectorAll(':scope > [role=tab]')].map((t) => t.textContent.trim())`,
  );
const selectedIn = (page, variant) =>
  page.eval(
    `document.querySelector('.lg-track--${variant} > [role=tab][aria-selected=true]')?.textContent?.trim()`,
  );
async function tabCenter(page, variant, label) {
  return page.eval(`(() => {
    const el = [...document.querySelector('.lg-track--${variant}').querySelectorAll(':scope > [role=tab]')]
      .find((t) => t.textContent.trim() === ${q(label)});
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

// ── сегменты ─────────────────────────────────────────────────────────────────

test("сегменты: тап по пункту переключает выбор", async () => {
  const page = await open();
  assert.deepEqual(await tabsIn(page, "segmented"), [
    "День",
    "Неделя",
    "Месяц",
    "Год",
  ]);
  assert.equal(await selectedIn(page, "segmented"), "Неделя");
  await tap(page, await tabCenter(page, "segmented", "Год"));
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Год'`,
  );
  assert.match(
    await page.eval(
      `[...document.querySelectorAll('span')].find((s) => s.textContent.startsWith('выбрано:'))?.textContent ?? ''`,
    ),
    /year/,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: стрелки переключают по кругу", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--segmented [aria-selected=true]').focus()`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Месяц'`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Год'`,
  );
  await key(page, "ArrowLeft", "ArrowLeft", 37);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Месяц'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: зажатие активного надувает линзу и бар", async () => {
  const page = await open();
  const point = await center(page, ".lg-track--segmented");
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-track--segmented');
    return el.hasAttribute('data-lifted') && Number(el.style.getPropertyValue('--lg-lift')) > 0.6;
  })()`);
  const state = await page.eval(`(() => {
    const el = document.querySelector('.lg-track--segmented');
    const lens = el.querySelector('.lg-track__lens');
    return {
      lifted: el.hasAttribute('data-lifted'),
      lift: Number(el.style.getPropertyValue('--lg-lift')),
      scale: getComputedStyle(el).scale,
      lensRadius: getComputedStyle(lens).borderTopLeftRadius,
      previewing: el.hasAttribute('data-previewing'),
    };
  })()`);
  assert.equal(state.lifted, true, "линза поднялась");
  assert.ok(state.lift > 0.6, `надулась: ${state.lift}`);
  assert.match(state.lensRadius, /(px|%)/, "у линзы есть скругление");
  assert.equal(state.previewing, true, "включилось превью пункта под линзой");
  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--segmented').hasAttribute('data-lifted')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: зажал активный и перетянул на соседний — выбор меняется", async () => {
  const page = await open();
  const from = await tabCenter(page, "segmented", "Неделя");
  const to = await tabCenter(page, "segmented", "Месяц");
  await press(page, from);
  await sleep(250);
  await move(page, to);
  await sleep(250);
  const over = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--segmented');
    return {
      previewing: track.hasAttribute('data-previewing'),
      preview: track.querySelector('[data-lg-preview]')?.textContent?.trim(),
      stillLifted: track.hasAttribute('data-lifted'),
      selected: track.querySelector('[aria-selected=true]').textContent.trim(),
    };
  })()`);
  assert.equal(over.stillLifted, true, "линза держится, пока тянем");
  assert.equal(over.previewing, true, "подсвечен пункт под линзой");
  assert.equal(
    over.preview,
    "Месяц",
    "подсвечен именно тот, над которым линза",
  );
  assert.equal(
    over.selected,
    "Неделя",
    "выбор ещё не сменился — ждём отпускания",
  );
  await release(page, to);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Месяц'`,
  );
  await page.waitFor(
    `!document.querySelector('.lg-track--segmented').hasAttribute('data-lifted')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: перетяжка через два пункта тоже работает", async () => {
  const page = await open();
  const from = await tabCenter(page, "segmented", "Неделя");
  const to = await tabCenter(page, "segmented", "Год");
  await press(page, from);
  await sleep(200);
  await move(page, to);
  await sleep(200);
  await release(page, to);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented [aria-selected=true]')?.textContent.trim() === 'Год'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: короткое движение не меняет выбор", async () => {
  const page = await open();
  const point = await tabCenter(page, "segmented", "Неделя");
  await press(page, point);
  await sleep(150);
  await move(page, { x: point.x + 4, y: point.y });
  await sleep(150);
  await release(page, { x: point.x + 4, y: point.y });
  await sleep(500);
  assert.equal(await selectedIn(page, "segmented"), "Неделя");
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── таб-бар ──────────────────────────────────────────────────────────────────

test("таб-бар: тап по разделу переключает его", async () => {
  const page = await open();
  await tap(page, await tabCenter(page, "tabbar", "Избранное"));
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]')?.textContent.trim() === 'Избранное'`,
  );
  assert.equal(await selectedIn(page, "tabbar"), "Избранное");
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: зажал активный и перетянул — линза едет по разделам", async () => {
  const page = await open();
  const from = await tabCenter(page, "tabbar", "Главная");
  const to = await tabCenter(page, "tabbar", "Профиль");
  await press(page, from);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar').hasAttribute('data-lifted')`,
  );
  const middle = await tabCenter(page, "tabbar", "Избранное");
  await move(page, middle);
  await sleep(200);
  const preview = await page.eval(
    `document.querySelector('.lg-track--tabbar [data-lg-preview]')?.textContent?.trim()`,
  );
  assert.equal(preview, "Избранное", "линза подсветила раздел под собой");
  await move(page, to);
  await sleep(200);
  assert.equal(
    await page.eval(
      `document.querySelector('.lg-track--tabbar [data-lg-preview]')?.textContent?.trim()`,
    ),
    "Профиль",
  );
  await release(page, to);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]')?.textContent.trim() === 'Профиль'`,
  );
  assert.match(
    await page.eval(
      `[...document.querySelectorAll('span')].find((s) => s.textContent.startsWith('открыт раздел:'))?.textContent ?? ''`,
    ),
    /me/,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: под линзой иконка и подпись активного цвета", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--tabbar').scrollIntoView({ block: 'center' })`,
  );
  await page.waitFor(`(() => {
    const r = document.querySelector('.lg-track--tabbar').getBoundingClientRect();
    return r.top > 40 && r.bottom < innerHeight - 40;
  })()`);
  const points = await page.eval(`(() => {
    const tabs = [...document.querySelectorAll('.lg-track--tabbar > [role=tab]')];
    const a = tabs[0].getBoundingClientRect();
    const b = tabs[1].getBoundingClientRect();
    return { ax: a.left + a.width / 2, ay: a.top + a.height / 2, bx: b.left + b.width / 2, by: b.top + b.height / 2 };
  })()`);
  await press(page, { x: points.ax, y: points.ay });
  await sleep(250);
  await move(page, { x: points.bx - 6, y: points.by });
  await sleep(500);

  const under = await page.eval(`(() => {
    const lens = document.querySelector('.lg-track--tabbar .lg-track__lens');
    const copyItems = [...lens.querySelectorAll('.lg-mirror [data-lg-item]')];
    const hovered = copyItems.find((i) => i.textContent.trim() === 'Поиск');
    const realPreview = document.querySelector('.lg-track--tabbar [data-lg-preview]');
    return {
      copyItems: copyItems.length,
      copyColor: copyItems[0] ? getComputedStyle(copyItems[0]).color : null,
      copyIcon: hovered?.querySelector('svg') ? getComputedStyle(hovered.querySelector('svg')).fill : null,
      copyLabel: hovered?.querySelector('.lg-nav__label') ? getComputedStyle(hovered.querySelector('.lg-nav__label')).color : null,
      realPreview: realPreview?.textContent?.trim(),
      realPreviewColor: realPreview ? getComputedStyle(realPreview).color : null,
      mask: realPreview ? getComputedStyle(realPreview.querySelector('.lg-nav__icon')).maskImage : "",
    };
  })()`);

  assert.ok(under.copyItems >= 4, "в копии линзы все пункты");
  assert.equal(
    under.realPreview,
    "Поиск",
    "под линзой — пункт, на который навели",
  );
  // иконка в копии красится в активный цвет (раньше оставалась тёмной)
  assert.notEqual(under.copyIcon, null, "в копии есть иконка");
  assert.equal(
    under.copyIcon,
    under.copyColor,
    "иконка копии того же цвета, что пункт",
  );
  assert.equal(
    under.copyLabel,
    under.copyColor,
    "подпись копии того же цвета, что пункт",
  );
  assert.equal(
    under.realPreviewColor,
    under.copyColor,
    "настоящий пункт под линзой того же цвета",
  );
  assert.match(
    under.mask,
    /gradient/,
    "у настоящей иконки маска по следу линзы",
  );

  await release(page, { x: points.bx - 6, y: points.by });
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-lifted')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: на отпускании линза гаснет раньше плашки выбора", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--tabbar').scrollIntoView({ block: 'center' })`,
  );
  await page.waitFor(`(() => {
    const r = document.querySelector('.lg-track--tabbar').getBoundingClientRect();
    return r.top > 40 && r.bottom < innerHeight - 40;
  })()`);
  const points = await page.eval(`(() => {
    const tabs = [...document.querySelectorAll('.lg-track--tabbar > [role=tab]')];
    const a = tabs[0].getBoundingClientRect();
    const b = tabs[2].getBoundingClientRect();
    return { ax: a.left + a.width / 2, ay: a.top + a.height / 2, bx: b.left + b.width / 2, by: b.top + b.height / 2 };
  })()`);
  await press(page, { x: points.ax, y: points.ay });
  await sleep(250);
  await move(page, { x: points.bx, y: points.by });
  await sleep(350);
  await release(page, { x: points.bx, y: points.by });

  const frames = await page.eval(`(async () => {
    const track = document.querySelector('.lg-track--tabbar');
    const select = track.querySelector('.lg-track__select');
    const lens = track.querySelector('.lg-track__lens');
    const out = [];
    const start = performance.now();
    while (performance.now() - start < 1500) {
      await new Promise((r) => requestAnimationFrame(r));
      out.push({
        select: Number(getComputedStyle(select).opacity),
        lens: Number(getComputedStyle(lens).opacity),
      });
    }
    return out;
  })()`);

  // «мутного» нахлёста нет: полупрозрачных плашки и линзы одновременно не бывает
  const muddy = frames.filter((f) => f.select > 0.25 && f.lens > 0.25).length;
  assert.equal(muddy, 0, `кадров с двумя полупрозрачными плашками: ${muddy}`);
  const last = frames.at(-1);
  assert.ok(last.select > 0.95, `плашка выбора проявилась: ${last.select}`);
  assert.ok(last.lens < 0.05, `линза погасла: ${last.lens}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: подписи, иконки и роли на месте", async () => {
  const page = await open();
  assert.deepEqual(await tabsIn(page, "tabbar"), [
    "Главная",
    "Поиск",
    "Избранное",
    "Профиль",
  ]);
  const roles = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--tabbar');
    return {
      list: track.getAttribute('role'),
      name: track.getAttribute('aria-label'),
      tabs: [...track.querySelectorAll(':scope > [role=tab]')].length,
      icons: track.querySelectorAll(':scope > [role=tab] .lg-nav__icon svg')
        .length,
      labels: track.querySelectorAll(':scope > [role=tab] .lg-nav__label')
        .length,
      tabIndexes: [...track.querySelectorAll(':scope > [role=tab]')].map((t) => t.tabIndex),
    };
  })()`);
  assert.equal(roles.list, "tablist");
  assert.equal(roles.name, "Разделы");
  assert.equal(roles.tabs, 4);
  assert.equal(roles.icons, 4);
  assert.equal(roles.labels, 4);
  assert.deepEqual(
    roles.tabIndexes,
    [0, -1, -1, -1],
    "в табуляции только активный (Главная)",
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: иконки и подписи переливаются цветом при смене", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--tabbar').scrollIntoView({ block: "center" })`,
  );
  await page.waitFor(`(() => {
    const r = document.querySelector('.lg-track--tabbar').getBoundingClientRect();
    return r.top > 40 && r.bottom < innerHeight - 40;
  })()`);

  // кликаем по второму пункту и снимаем цвет иконки и подписи каждый кадр
  const frames = await page.eval(`(async () => {
    const track = document.querySelector('.lg-track--tabbar');
    const target = [...track.querySelectorAll(':scope > [role=tab]')][1];
    const svg = () => getComputedStyle(target.querySelector('svg')).fill;
    const label = () => getComputedStyle(target.querySelector('.lg-nav__label')).color;
    const out = [{ svg: svg(), label: label() }];
    target.click();
    const start = performance.now();
    while (performance.now() - start < 600) {
      await new Promise((r) => requestAnimationFrame(r));
      out.push({ svg: svg(), label: label() });
    }
    return out;
  })()`);

  const unique = (key) => new Set(frames.map((f) => f[key]));
  const iconColors = unique("svg");
  const labelColors = unique("label");
  assert.ok(
    iconColors.size > 3,
    `иконка переливается плавно, а не скачком: цветов ${iconColors.size}`,
  );
  assert.ok(
    labelColors.size > 3,
    `подпись переливается плавно: цветов ${labelColors.size}`,
  );
  // на каждом кадре иконка идёт следом за подписью одного и того же пункта
  const mismatched = frames.filter((f) => f.svg !== f.label).length;
  assert.equal(
    mismatched,
    0,
    `иконка и подпись одного цвета в каждом кадре: ${mismatched}`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: клавиатура — стрелки и Home/End", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]').focus()`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]')?.textContent.trim() === 'Поиск'`,
  );
  await key(page, "End", "End", 35);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]')?.textContent.trim() === 'Профиль'`,
  );
  await key(page, "Home", "Home", 36);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar [aria-selected=true]')?.textContent.trim() === 'Главная'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── выключатель ──────────────────────────────────────────────────────────────

test("выключатель: тап переключает", async () => {
  const page = await open();
  const sw = () =>
    page.eval(
      `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked')`,
    );
  assert.equal(await sw(), "true");
  await tap(page, await center(page, '.lg-switch[aria-label="Wi-Fi"]'));
  await page.waitFor(
    `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked') === 'false'`,
  );
  assert.equal(await sw(), "false");
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("выключатель: зажатие надувает точку в линзу", async () => {
  const page = await open();
  const point = await center(page, '.lg-switch[aria-label="Сотовые данные"]');
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-switch[aria-label="Сотовые данные"]');
    return el.hasAttribute('data-lifted') && Number(el.style.getPropertyValue('--lg-lift')) > 0.6;
  })()`);
  const liftedState = await page.eval(`(() => {
    const el = document.querySelector('.lg-switch[aria-label="Сотовые данные"]');
    const thumb = el.querySelector('.lg-switch__thumb');
    return {
      lift: Number(el.style.getPropertyValue('--lg-lift')),
      scale: thumb.style.transform,
      pressed: el.hasAttribute('data-pressed'),
      checked: el.getAttribute('aria-checked'),
    };
  })()`);
  assert.ok(liftedState.lift > 0.6, `надулась: ${liftedState.lift}`);
  assert.match(liftedState.scale, /scale\(1\.[0-9]/, "точка выросла");
  assert.equal(liftedState.pressed, true);
  assert.equal(
    liftedState.checked,
    "false",
    "пока просто держим — состояние не менялось",
  );
  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-switch[aria-label="Сотовые данные"]').hasAttribute('data-lifted')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("выключатель: перетягивание точки переключает", async () => {
  const page = await open();
  const point = await center(page, '.lg-switch[aria-label="Wi-Fi"]');
  // тянем влево от «вкл» к «выкл»
  await press(page, point);
  await sleep(120);
  await move(page, { x: point.x - 26, y: point.y });
  await sleep(200);
  const during = await page.eval(
    `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked')`,
  );
  assert.equal(during, "true", "во время перетяжки состояние ещё прежнее");
  await release(page, { x: point.x - 26, y: point.y });
  await page.waitFor(
    `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked') === 'false'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("выключатель: тянем обратно и отпускаем — остаётся как было", async () => {
  const page = await open();
  const point = await center(page, '.lg-switch[aria-label="Wi-Fi"]');
  await press(page, point);
  await sleep(100);
  await move(page, { x: point.x - 20, y: point.y });
  await sleep(120);
  await move(page, { x: point.x - 2, y: point.y });
  await sleep(150);
  await release(page, { x: point.x - 2, y: point.y });
  await sleep(600);
  assert.equal(
    await page.eval(
      `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked')`,
    ),
    "true",
    "маленькое итоговое смещение не переключило",
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── ползунок ─────────────────────────────────────────────────────────────────

test("ползунок: клик по треку ставит значение под курсором", async () => {
  const page = await open();
  const box = await center(page, '[role=slider][aria-label="Громкость"]');
  await tap(page, { x: box.left + (box.right - box.left) * 0.25, y: box.y });
  await sleep(400);
  const value = await page.eval(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow'))`,
  );
  assert.ok(value >= 18 && value <= 32, `значение около 25: ${value}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("ползунок: стрелки, Home и End", async () => {
  const page = await open();
  const before = await page.eval(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow'))`,
  );
  await page.eval(
    `document.querySelector('[role=slider][aria-label="Громкость"]').focus()`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow')) === ${before + 1}`,
  );
  await key(page, "Home", "Home", 36);
  await page.waitFor(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow')) === 0`,
  );
  await key(page, "End", "End", 35);
  await page.waitFor(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow')) === 100`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("ползунок: пузырёк виден, пока держишь, и гаснет после", async () => {
  const page = await open();
  const box = await center(page, '[role=slider][aria-label="Громкость"]');
  const start = await page.eval(
    `Number(document.querySelector('[role=slider][aria-label="Громкость"]').getAttribute('aria-valuenow'))`,
  );

  // жмём там, где стоит бегунок (значение 60%), чтобы оно росло при протяжке вправо
  const knob = { x: box.left + (box.right - box.left) * 0.6, y: box.y };
  await press(page, knob);
  await page.waitFor(`(() => {
    const el = document.querySelector('[role=slider][aria-label="Громкость"]');
    const bubble = el.querySelector('.glass-bubble');
    return el.hasAttribute('data-dragging') && !!bubble && Number(getComputedStyle(bubble).opacity) > 0.9;
  })()`);

  // тянем вправо — значение меняется, пузырёк держится
  await move(page, { x: knob.x + 50, y: box.y });
  await sleep(500);
  const moved = await page.eval(`(() => {
    const el = document.querySelector('[role=slider][aria-label="Громкость"]');
    const bubble = el.querySelector('.glass-bubble');
    return {
      value: Number(el.getAttribute('aria-valuenow')),
      text: bubble.textContent.trim(),
      opacity: Number(getComputedStyle(bubble).opacity),
    };
  })()`);
  assert.ok(moved.value > start, `значение выросло: ${start} → ${moved.value}`);
  assert.match(
    moved.text,
    new RegExp(`^${moved.value}`),
    "в пузырьке то же значение",
  );
  assert.ok(moved.opacity > 0.9, "пузырёк виден при протяжке");

  // держим, не двигая — пузырёк не пропадает
  await sleep(900);
  assert.ok(
    await page.eval(
      `Number(getComputedStyle(document.querySelector('[role=slider][aria-label="Громкость"] .glass-bubble')).opacity) > 0.9`,
    ),
    "держим — пузырёк на месте",
  );

  await release(page, { x: knob.x + 50, y: box.y });
  await page.waitFor(
    `Number(getComputedStyle(document.querySelector('[role=slider][aria-label="Громкость"] .glass-bubble')).opacity) < 0.1`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── меню ─────────────────────────────────────────────────────────────────────

test("меню: открытие, выбор пункта и Esc", async () => {
  const page = await open();
  const trigger = await center(page, "[aria-haspopup=menu]");
  await tap(page, trigger);
  await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
  const items = await page.eval(
    `[...document.querySelectorAll('[role=menu] [role=menuitem]')].map((b) => b.textContent.trim())`,
  );
  assert.deepEqual(items, ["Скопировать", "Переименовать", "Удалить"]);
  await tap(page, await center(page, "[role=menu] [role=menuitem]"));
  await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
  assert.match(
    await page.eval(
      `[...document.querySelectorAll('span')].filter((s) => s.textContent.startsWith('выбрано:')).pop()?.textContent ?? ''`,
    ),
    /copy/,
  );
  // Esc закрывает
  await tap(page, await center(page, "[aria-haspopup=menu]"));
  await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
  await key(page, "Escape", "Escape", 27);
  await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── кнопки и преломление ─────────────────────────────────────────────────────

test("кнопки: нажатие вспухает, тянется за жестом и возвращается", async () => {
  const page = await open();
  const point = await center(page, "[data-glass-press]");
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('[data-glass-press]');
    return el.hasAttribute('data-pressed') && Number(getComputedStyle(el).scale.split(' ')[0]) > 1.02;
  })()`);
  await move(page, { x: point.x + 30, y: point.y + 3 });
  await page.waitFor(
    `getComputedStyle(document.querySelector('[data-glass-press]')).translate !== '0px 0px'`,
  );
  await release(page, { x: point.x + 30, y: point.y + 3 });
  await page.waitFor(
    `!document.querySelector('[data-glass-press]').hasAttribute('data-pressed')`,
  );
  await sleep(1400);
  const settled = await page.eval(
    `Number(getComputedStyle(document.querySelector('[data-glass-press]')).scale.split(' ')[0])`,
  );
  assert.ok(Math.abs(settled - 1) < 0.01, `вернулась: ${settled}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("кнопки: размеры 36 / 44 / 52 и варианты", async () => {
  const page = await open();
  const sizes = await page.eval(`(() => {
    const buttons = [...document.querySelectorAll('[data-glass-press]')].filter((b) => b.tagName === 'BUTTON');
    return {
      heights: [...new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().height)))].sort((a, b) => a - b),
      radius: getComputedStyle(buttons[0]).borderTopLeftRadius,
      count: buttons.length,
    };
  })()`);
  for (const height of [36, 44, 52]) {
    assert.ok(
      sizes.heights.includes(height),
      `есть кнопка ${height}px: ${sizes.heights}`,
    );
  }
  assert.equal(sizes.count >= 8, true, `кнопок: ${sizes.count}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("преломление настоящего стекла включается в Chromium", async () => {
  const page = await open();
  await page.waitFor(`!!document.querySelector('[data-glass-refract]')`);
  assert.ok(await page.eval(`!!document.querySelector('#rd-glass-refract')`));
  assert.match(
    await page.eval(
      `getComputedStyle(document.querySelector('[data-glass-refract] .liquid-glass')).backdropFilter`,
    ),
    /url\("#?rd-glass-refract"\)/,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── телефон ──────────────────────────────────────────────────────────────────

test("телефон 360px: без горизонтальной прокрутки, линза и таб-бар работают", async () => {
  const page = await open({ width: 360, height: 800, mobile: true });
  await page.waitFor(`!!document.querySelector('.lg-track--tabbar')`);
  await page.eval(
    `document.querySelector('.lg-track--tabbar').scrollIntoView({ block: "center" })`,
  );
  await sleep(400);
  const overflow = await page.eval(
    `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
  );
  assert.ok(overflow <= 1, `страница шире экрана на ${overflow}px`);

  const tabbar = await page.eval(`(() => {
    const el = document.querySelector('.lg-track--tabbar');
    const r = el.getBoundingClientRect();
    const tabs = [...el.querySelectorAll(':scope > [role=tab]')].map((t) => t.getBoundingClientRect().height);
    return { width: Math.round(r.width), left: Math.round(r.left), minHeight: Math.min(...tabs) };
  })()`);
  assert.ok(tabbar.width <= 360, `таб-бар шире экрана: ${tabbar.width}`);
  assert.ok(tabbar.left >= 0, "таб-бар не срезан слева");
  assert.ok(tabbar.minHeight >= 44, `пункт таб-бара ${tabbar.minHeight}px`);

  const point = await center(page, ".lg-track--tabbar");
  await press(page, point);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar').hasAttribute('data-lifted')`,
  );
  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-lifted')`,
  );

  // зоны нажатия у стеклянных кнопок ≥ 36px
  const small = await page.eval(`(() => {
    const buttons = [...document.querySelectorAll('[data-glass-press]')].filter((b) => b.tagName === 'BUTTON' && b.getBoundingClientRect().width > 0);
    return Math.min(...buttons.map((b) => Math.round(b.getBoundingClientRect().height)));
  })()`);
  assert.ok(small >= 36, `самая маленькая кнопка ${small}px`);
  assert.deepEqual(page.errors, []);
  await page.close();
});
