// Liquid Glass: собственный движок. Проверяем таб-бар и сегменты (пилюля, линза, активный цвет,
// статичный фон), кнопки без растягивания, переключатель, ползунок, меню, преломление и телефон.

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

const press = (page, p) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: p.x,
    y: p.y,
    button: "left",
    clickCount: 1,
  });
const move = (page, p) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: p.x,
    y: p.y,
    button: "left",
    buttons: 1,
  });
const release = (page, p) =>
  page.send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: p.x,
    y: p.y,
    button: "left",
    buttons: 0,
  });
const tap = async (page, p) => {
  await press(page, p);
  await sleep(60);
  await release(page, p);
};
const key = (page, k, code, vk) =>
  page.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: k,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk,
  });

const tabsIn = (page, variant) =>
  page.eval(
    `[...document.querySelector('.lg-track--${variant}').querySelectorAll(':scope > [role=tab]')].map((t) => t.textContent.trim())`,
  );
const selectedIn = (page, variant) =>
  page.eval(
    `document.querySelector('.lg-track--${variant} > [role=tab][aria-selected=true]')?.textContent?.trim()`,
  );
async function tabCenter(page, variant, label) {
  await page.eval(`(() => {
    const el = [...document.querySelectorAll('.lg-track--${variant} > [role=tab]')]
      .find((t) => t.textContent.trim() === ${q(label)});
    el.scrollIntoView({ block: "center" });
  })()`);
  await page.waitFor(`(() => {
    const el = [...document.querySelectorAll('.lg-track--${variant} > [role=tab]')]
      .find((t) => t.textContent.trim() === ${q(label)});
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top > 60 && r.bottom < innerHeight - 60;
  })()`);
  return page.eval(`(() => {
    const el = [...document.querySelectorAll('.lg-track--${variant} > [role=tab]')]
      .find((t) => t.textContent.trim() === ${q(label)});
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

// ── сегменты ─────────────────────────────────────────────────────────────────

test("сегменты: тап переключает выбор", async () => {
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
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]')?.textContent.trim() === 'Год'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: стрелки, Home и End", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]').focus()`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]')?.textContent.trim() === 'Месяц'`,
  );
  await key(page, "End", "End", 35);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]')?.textContent.trim() === 'Год'`,
  );
  await key(page, "Home", "Home", 36);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]')?.textContent.trim() === 'День'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: зажатие поднимает линзу, фон не меняется", async () => {
  const page = await open();
  const point = await tabCenter(page, "segmented", "Неделя");
  const before = await page.eval(`(() => {
    const glass = getComputedStyle(document.querySelector('.lg-track--segmented .lg-track__glass'));
    return { bg: glass.backgroundColor, filter: glass.backdropFilter };
  })()`);

  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-track--segmented');
    return el.hasAttribute('data-pressed') && Number(el.style.getPropertyValue('--lg-lift')) > 0.6;
  })()`);

  const during = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--segmented');
    const lens = track.querySelector('.lg-track__lens');
    const glass = getComputedStyle(track.querySelector('.lg-track__glass'));
    const lensBox = lens.getBoundingClientRect();
    const trackBox = track.getBoundingClientRect();
    return {
      lift: Number(track.style.getPropertyValue('--lg-lift')),
      lensOpacity: Number(getComputedStyle(lens).opacity),
      lensWidth: Math.round(lensBox.width),
      trackWidth: Math.round(trackBox.width),
      bg: glass.backgroundColor,
      filter: glass.backdropFilter,
      preview: track.querySelector('[data-preview]')?.textContent?.trim(),
    };
  })()`);

  assert.ok(during.lift > 0.6, `линза поднялась: ${during.lift}`);
  assert.ok(during.lensOpacity > 0.6, "линза видна");
  assert.equal(during.preview, "Неделя", "подсвечен пункт под линзой");
  // фон бара статичен: не меняется ни заливка, ни размытие
  assert.equal(during.bg, before.bg, "фон стекла не меняется при нажатии");
  assert.equal(
    during.filter,
    before.filter,
    "размытие не меняется при нажатии",
  );
  // линза размером со слот, а не с весь бар: чёрной полосы через бар быть не может
  assert.ok(
    during.lensWidth < during.trackWidth * 0.6,
    `линза по слоту: ${during.lensWidth} из ${during.trackWidth}`,
  );

  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--segmented').hasAttribute('data-pressed')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: перетяжка выбирает пункт под линзой", async () => {
  const page = await open();
  const from = await tabCenter(page, "segmented", "Неделя");
  const to = await tabCenter(page, "segmented", "Месяц");
  await press(page, from);
  await sleep(200);
  await move(page, to);
  await sleep(250);
  const during = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--segmented');
    return {
      preview: track.querySelector('[data-preview]')?.textContent?.trim(),
      pressed: track.hasAttribute('data-pressed'),
      selected: track.querySelector('[aria-selected=true]').textContent.trim(),
    };
  })()`);
  assert.equal(during.preview, "Месяц", "подсвечен пункт, над которым линза");
  assert.equal(during.selected, "Неделя", "выбор ждёт отпускания");
  await release(page, to);
  await page.waitFor(
    `document.querySelector('.lg-track--segmented > [role=tab][aria-selected=true]')?.textContent.trim() === 'Месяц'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("сегменты: короткое движение выбор не меняет", async () => {
  const page = await open();
  const point = await tabCenter(page, "segmented", "Неделя");
  await press(page, point);
  await sleep(120);
  await move(page, { x: point.x + 4, y: point.y });
  await sleep(120);
  await release(page, { x: point.x + 4, y: point.y });
  await sleep(500);
  assert.equal(await selectedIn(page, "segmented"), "Неделя");
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── таб-бар ──────────────────────────────────────────────────────────────────

test("таб-бар: тап и рекомендации по ролям", async () => {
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
      list: track.getAttribute("role"),
      name: track.getAttribute("aria-label"),
      tabs: track.querySelectorAll(':scope > [role=tab]').length,
      icons: track.querySelectorAll(':scope > [role=tab] .lg-track__icon svg').length,
      labels: track.querySelectorAll(':scope > [role=tab] .lg-track__label').length,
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
    "в табуляции только активный",
  );

  await tap(page, await tabCenter(page, "tabbar", "Избранное"));
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]')?.textContent.trim() === 'Избранное'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: активный цвет из --lg-active и у иконки, и у подписи", async () => {
  const page = await open();
  const colors = await page.eval(`(() => {
    const selected = document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]');
    const idle = document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=false]');
    const colors = (item) => ({
      label: getComputedStyle(item.querySelector('.lg-track__label')).color,
      icon: getComputedStyle(item.querySelector('.lg-track__icon svg')).fill,
    });
    return { selected: colors(selected), idle: colors(idle), active: getComputedStyle(document.documentElement).getPropertyValue('--lg-active').trim() };
  })()`);
  assert.equal(
    colors.selected.label,
    colors.selected.icon,
    "иконка и подпись одного цвета",
  );
  assert.notEqual(
    colors.selected.icon,
    colors.idle.icon,
    "активный отличается от обычного",
  );
  assert.ok(colors.active.length > 0, `--lg-active задан: ${colors.active}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: перетяжка линзы выбирает раздел и не трогает фон", async () => {
  const page = await open();
  const from = await tabCenter(page, "tabbar", "Главная");
  const to = await tabCenter(page, "tabbar", "Профиль");
  const before = await page.eval(
    `(() => { const g = getComputedStyle(document.querySelector('.lg-track--tabbar .lg-track__glass')); return { bg: g.backgroundColor, filter: g.backdropFilter }; })()`,
  );

  await press(page, from);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar').hasAttribute('data-pressed')`,
  );
  const middle = await tabCenter(page, "tabbar", "Избранное");
  await move(page, middle);
  await sleep(200);
  assert.equal(
    await page.eval(
      `document.querySelector('.lg-track--tabbar [data-preview]')?.textContent?.trim()`,
    ),
    "Избранное",
    "линза подсветила раздел под собой",
  );
  await move(page, to);
  await sleep(200);
  assert.equal(
    await page.eval(
      `document.querySelector('.lg-track--tabbar [data-preview]')?.textContent?.trim()`,
    ),
    "Профиль",
  );

  const during = await page.eval(
    `(() => { const g = getComputedStyle(document.querySelector('.lg-track--tabbar .lg-track__glass')); return { bg: g.backgroundColor, filter: g.backdropFilter }; })()`,
  );
  assert.deepEqual(during, before, "фон бара не меняется, пока ведёшь");

  await release(page, to);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]')?.textContent.trim() === 'Профиль'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: на отпускании линза гаснет, пилюля появляется", async () => {
  const page = await open();
  const from = await tabCenter(page, "tabbar", "Главная");
  const to = await tabCenter(page, "tabbar", "Поиск");
  await press(page, from);
  await sleep(200);
  await move(page, to);
  await sleep(250);
  await release(page, to);

  const frames = await page.eval(`(async () => {
    const track = document.querySelector('.lg-track--tabbar');
    const pill = track.querySelector('.lg-track__pill');
    const lens = track.querySelector('.lg-track__lens');
    const out = [];
    const start = performance.now();
    while (performance.now() - start < 1200) {
      await new Promise((r) => requestAnimationFrame(r));
      out.push({
        pill: Number(getComputedStyle(pill).opacity),
        lens: Number(getComputedStyle(lens).opacity),
      });
    }
    return out;
  })()`);

  // нет кадра, где обе плашки заметно видны — переход чистый, без «мутного» нахлёста
  const muddy = frames.filter((f) => f.pill > 0.5 && f.lens > 0.5).length;
  assert.equal(muddy, 0, `кадров с двумя плашками: ${muddy}`);
  const last = frames.at(-1);
  assert.ok(last.pill > 0.95, `пилюля проявилась: ${last.pill}`);
  assert.ok(last.lens < 0.05, `линза погасла: ${last.lens}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: клавиатура — стрелки и Home/End", async () => {
  const page = await open();
  await page.eval(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]').focus()`,
  );
  await key(page, "ArrowRight", "ArrowRight", 39);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]')?.textContent.trim() === 'Поиск'`,
  );
  await key(page, "End", "End", 35);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]')?.textContent.trim() === 'Профиль'`,
  );
  await key(page, "Home", "Home", 36);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar > [role=tab][aria-selected=true]')?.textContent.trim() === 'Главная'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: линза — капсула, которая выходит за бар", async () => {
  const page = await open();
  const point = await tabCenter(page, "tabbar", "Главная");
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-track--tabbar');
    return el.hasAttribute('data-pressed') && Number(el.style.getPropertyValue('--lg-lift')) > 0.97;
  })()`);

  const box = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--tabbar');
    const lens = track.querySelector('.lg-track__lens');
    const item = track.querySelector(':scope > [role=tab]');
    const t = track.getBoundingClientRect();
    const l = lens.getBoundingClientRect();
    const i = item.getBoundingClientRect();
    return {
      track: { top: t.top, bottom: t.bottom, height: t.height, width: t.width },
      lens: {
        top: l.top,
        bottom: l.bottom,
        height: l.height,
        width: l.width,
        radius: Number.parseFloat(getComputedStyle(lens).borderRadius),
      },
      itemWidth: i.width,
    };
  })()`);

  // капсула выше бара и заметно шире слота — это линза, а не пилюля пункта
  assert.ok(
    box.lens.height > box.track.height + 8,
    `линза выше бара: ${box.lens.height} против ${box.track.height}`,
  );
  assert.ok(
    box.lens.top < box.track.top - 3,
    `линза выходит сверху: ${box.lens.top} < ${box.track.top}`,
  );
  assert.ok(
    box.lens.bottom > box.track.bottom + 3,
    `линза выходит снизу: ${box.lens.bottom} > ${box.track.bottom}`,
  );
  assert.ok(
    box.lens.width > box.itemWidth * 1.1,
    `линза шире слота: ${box.lens.width} против ${box.itemWidth}`,
  );
  assert.ok(
    box.lens.radius >= box.lens.height / 2 - 1,
    `кромка капсулы скруглена: ${box.lens.radius}`,
  );

  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-pressed')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: под линзой нет дубля — настоящий пункт скрыт, в линзе копия", async () => {
  const page = await open();
  const point = await tabCenter(page, "tabbar", "Главная");
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-track--tabbar');
    return el.hasAttribute('data-pressed') && Number(el.style.getPropertyValue('--lg-lift')) > 0.8;
  })()`);

  const during = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--tabbar');
    const preview = track.querySelector('[data-preview]');
    const row = track.querySelector('.lg-track__lens-row');
    const active = row?.querySelector('.lg-track__lens-item[data-active]');
    return {
      preview: preview?.textContent?.trim(),
      iconOpacity: Number(getComputedStyle(preview.querySelector('.lg-track__icon')).opacity),
      labelOpacity: Number(getComputedStyle(preview.querySelector('.lg-track__label')).opacity),
      copy: [...(row?.querySelectorAll('.lg-track__lens-item') ?? [])].map((el) => el.textContent.trim()),
      active: active?.textContent?.trim(),
    };
  })()`);

  assert.equal(during.preview, "Главная", "метка пункта под линзой");
  // настоящие иконка и подпись под капсулой погашены — иначе они двоятся с копией
  assert.ok(
    during.iconOpacity < 0.05,
    `иконка под линзой скрыта: ${during.iconOpacity}`,
  );
  assert.ok(
    during.labelOpacity < 0.05,
    `подпись под линзой скрыта: ${during.labelOpacity}`,
  );
  // а в самой линзе — увеличенная копия всего ряда, подсвечен пункт под линзой
  assert.deepEqual(during.copy, ["Главная", "Поиск", "Избранное", "Профиль"]);
  assert.equal(during.active, "Главная");

  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-pressed')`,
  );
  // копия живёт только на время жеста: после отпускания её в разметке нет
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar .lg-track__lens-row')`,
    4000,
  );
  const after = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--tabbar');
    const icon = track.querySelector(':scope > [role=tab] .lg-track__icon');
    return {
      iconOpacity: Number(getComputedStyle(icon).opacity),
      lens: Number(getComputedStyle(track.querySelector('.lg-track__lens')).opacity),
    };
  })()`);
  assert.ok(after.iconOpacity > 0.95, `иконка вернулась: ${after.iconOpacity}`);
  assert.ok(after.lens < 0.05, `линза в покое прозрачна: ${after.lens}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("таб-бар: фон не меняется, преломление — только на жесте", async () => {
  const page = await open();
  const before = await page.eval(`(() => {
    const glass = getComputedStyle(document.querySelector('.lg-track--tabbar .lg-track__glass'));
    return {
      glassBg: glass.backgroundColor,
      glassFilter: glass.backdropFilter,
      pageBg: getComputedStyle(document.body).backgroundColor,
      wave: document.querySelector('.lg-track--tabbar').hasAttribute('data-lens-wave'),
    };
  })()`);
  assert.equal(before.wave, false, "в покое фильтра нет");

  const point = await tabCenter(page, "tabbar", "Главная");
  await press(page, point);
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-track--tabbar');
    return el.hasAttribute('data-pressed') && Number(el.style.getPropertyValue('--lg-lift')) > 0.6;
  })()`);
  const during = await page.eval(`(() => {
    const track = document.querySelector('.lg-track--tabbar');
    const glass = getComputedStyle(track.querySelector('.lg-track__glass'));
    return {
      glassBg: glass.backgroundColor,
      glassFilter: glass.backdropFilter,
      pageBg: getComputedStyle(document.body).backgroundColor,
      wave: track.hasAttribute('data-lens-wave'),
      waveVar: track.style.getPropertyValue('--lg-wave').trim(),
    };
  })()`);
  assert.equal(during.glassBg, before.glassBg, "фон стекла не меняется");
  assert.equal(during.glassFilter, before.glassFilter, "размытие не меняется");
  assert.equal(during.pageBg, before.pageBg, "фон страницы не меняется");
  // фильтр преломления живёт только пока линза поднята
  assert.equal(during.wave, true, "на жесте преломление включается");
  assert.match(during.waveVar, /lg-wave-/, `фильтр линзы: ${during.waveVar}`);

  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-lens-wave')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── кнопки: без растягивания ─────────────────────────────────────────────────

test("кнопки: нажатие слегка уменьшает, форму не растягивает", async () => {
  const page = await open();
  const point = await center(page, ".liquid-glass");
  const before = await page.eval(`(() => {
    const b = document.querySelector(".liquid-glass");
    return { w: b.offsetWidth, h: b.offsetHeight, rect: Math.round(b.getBoundingClientRect().width) };
  })()`);

  await press(page, point);
  await sleep(320);
  const during = await page.eval(`(() => {
    const b = document.querySelector(".liquid-glass");
    return {
      scale: Number(getComputedStyle(b).scale.split(" ")[0]),
      w: b.offsetWidth,
      h: b.offsetHeight,
      rect: Math.round(b.getBoundingClientRect().width),
      inlineScale: b.style.scale,
      inlineTranslate: b.style.translate,
    };
  })()`);

  // отзыв есть — лёгкий масштаб; ширина не растягивается, inline-трансформа нет
  assert.ok(
    during.scale < 0.999 && during.scale > 0.9,
    `лёгкий масштаб: ${during.scale}`,
  );
  assert.equal(during.w, before.w, "раскладка не меняется");
  assert.equal(during.h, before.h, "высота раскладки не меняется");
  assert.ok(
    Math.abs(during.rect / before.rect - during.scale) < 0.02,
    `визуальная ширина = масштаб: ${during.rect}/${before.rect}`,
  );
  assert.equal(during.inlineScale, "", "без inline scale");
  assert.equal(during.inlineTranslate, "", "форма не сдвигается");
  await release(page, point);
  await page.waitFor(
    `getComputedStyle(document.querySelector(".liquid-glass")).scale.startsWith("1")`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("кнопки: размеры 36 / 44 / 52 и варианты", async () => {
  const page = await open();
  const sizes = await page.eval(`(() => {
    const buttons = [...document.querySelectorAll("button.h-36, button.h-44, button.h-52")];
    return {
      heights: [...new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().height)))].sort((a, b) => a - b),
      count: buttons.length,
    };
  })()`);
  for (const height of [36, 44, 52]) {
    assert.ok(
      sizes.heights.includes(height),
      `есть кнопка ${height}px: ${sizes.heights}`,
    );
  }
  assert.ok(sizes.count >= 8, `кнопок: ${sizes.count}`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── переключатель ───────────────────────────────────────────────────────────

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

test("выключатель: зажатие поднимает точку, фон трека не меняется", async () => {
  const page = await open();
  const before = await page.eval(
    `getComputedStyle(document.querySelector('.lg-switch[aria-label="Сотовые данные"] .lg-switch__track')).backgroundColor`,
  );
  await press(
    page,
    await center(page, '.lg-switch[aria-label="Сотовые данные"]'),
  );
  await page.waitFor(`(() => {
    const el = document.querySelector('.lg-switch[aria-label="Сотовые данные"]');
    return el.hasAttribute('data-lifted') && Number(el.style.getPropertyValue('--lg-lift')) > 0.5;
  })()`);
  const during = await page.eval(`(() => {
    const el = document.querySelector('.lg-switch[aria-label="Сотовые данные"]');
    return {
      lift: Number(el.style.getPropertyValue('--lg-lift')),
      track: getComputedStyle(el.querySelector('.lg-switch__track')).backgroundColor,
      checked: el.getAttribute("aria-checked"),
    };
  })()`);
  assert.ok(during.lift > 0.5);
  assert.equal(during.track, before, "фон трека статичен");
  assert.equal(during.checked, "false", "пока держим — состояние прежнее");
  await release(
    page,
    await center(page, '.lg-switch[aria-label="Сотовые данные"]'),
  );
  await page.waitFor(
    `!document.querySelector('.lg-switch[aria-label="Сотовые данные"]').hasAttribute('data-lifted')`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("выключатель: перетягивание переключает", async () => {
  const page = await open();
  const point = await center(page, '.lg-switch[aria-label="Wi-Fi"]');
  await press(page, point);
  await sleep(120);
  await move(page, { x: point.x - 26, y: point.y });
  await sleep(200);
  assert.equal(
    await page.eval(
      `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked')`,
    ),
    "true",
    "во время жеста состояние прежнее",
  );
  await release(page, { x: point.x - 26, y: point.y });
  await page.waitFor(
    `document.querySelector('.lg-switch[aria-label="Wi-Fi"]').getAttribute('aria-checked') === 'false'`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── ползунок ────────────────────────────────────────────────────────────────

test("ползунок: клик по треку ставит значение", async () => {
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

test("ползунок: пузырёк виден, пока держишь", async () => {
  const page = await open();
  const box = await center(page, '[role=slider][aria-label="Громкость"]');
  const knob = { x: box.left + (box.right - box.left) * 0.6, y: box.y };
  await press(page, knob);
  await page.waitFor(`(() => {
    const el = document.querySelector('[role=slider][aria-label="Громкость"]');
    const bubble = el.querySelector('.glass-bubble');
    return el.hasAttribute('data-dragging') && !!bubble && Number(getComputedStyle(bubble).opacity) > 0.9;
  })()`);
  await sleep(700);
  assert.ok(
    await page.eval(
      `Number(getComputedStyle(document.querySelector('[role=slider][aria-label="Громкость"] .glass-bubble')).opacity) > 0.9`,
    ),
    "держим — пузырёк на месте",
  );
  await release(page, knob);
  await page.waitFor(
    `Number(getComputedStyle(document.querySelector('[role=slider][aria-label="Громкость"] .glass-bubble')).opacity) < 0.1`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── меню ────────────────────────────────────────────────────────────────────

test("меню: открытие, выбор и Esc", async () => {
  const page = await open();
  await tap(page, await center(page, "[aria-haspopup=menu]"));
  await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
  assert.deepEqual(
    await page.eval(
      `[...document.querySelectorAll('[role=menu] [role=menuitem]')].map((b) => b.textContent.trim())`,
    ),
    ["Скопировать", "Переименовать", "Удалить"],
  );
  await tap(page, await center(page, "[role=menu] [role=menuitem]"));
  await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
  await tap(page, await center(page, "[aria-haspopup=menu]"));
  await page.waitFor(`!!document.querySelector('[role=menu][data-open]')`);
  await key(page, "Escape", "Escape", 27);
  await page.waitFor(`!document.querySelector('[role=menu][data-open]')`);
  assert.deepEqual(page.errors, []);
  await page.close();
});

// ── преломление и телефон ───────────────────────────────────────────────────

test("стекло: преломление по кромке включается в Chromium", async () => {
  const page = await open();
  await page.waitFor(`!!document.querySelector('[data-glass-refract]')`);
  assert.ok(await page.eval(`!!document.querySelector('#rd-glass-refract')`));
  const filters = await page.eval(
    `[...document.querySelectorAll('[data-glass-refract] .liquid-glass')].map((el) => getComputedStyle(el).backdropFilter)`,
  );
  assert.ok(filters.length > 0, "в обёртке есть стекло");
  assert.ok(
    filters.some((value) => /url\("#?rd-glass-refract"\)/.test(value)),
    `у стекла фильтр преломления: ${filters}`,
  );
  assert.deepEqual(page.errors, []);
  await page.close();
});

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
    const tabs = [...el.querySelectorAll(':scope > [role=tab]')].map((t) => Math.round(t.getBoundingClientRect().height));
    return { width: Math.round(r.width), left: Math.round(r.left), minHeight: Math.min(...tabs) };
  })()`);
  assert.ok(tabbar.width <= 360, `таб-бар шире экрана: ${tabbar.width}`);
  assert.ok(tabbar.left >= 0, "таб-бар не срезан слева");
  assert.ok(tabbar.minHeight >= 44, `пункт таб-бара ${tabbar.minHeight}px`);

  const point = await center(page, ".lg-track--tabbar");
  await press(page, point);
  await page.waitFor(
    `document.querySelector('.lg-track--tabbar').hasAttribute('data-pressed')`,
  );
  await release(page, point);
  await page.waitFor(
    `!document.querySelector('.lg-track--tabbar').hasAttribute('data-pressed')`,
  );

  const small = await page.eval(`(() => {
    const buttons = [...document.querySelectorAll('.lg-switch, [data-glass-refract] button')].filter((b) => b.getBoundingClientRect().width > 0);
    return Math.min(...buttons.map((b) => Math.round(b.getBoundingClientRect().height)));
  })()`);
  assert.ok(small >= 28, `самый низкий элемент ${small}px`);
  assert.deepEqual(page.errors, []);
  await page.close();
});
