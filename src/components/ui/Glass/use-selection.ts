"use client";

// Выбор с линзой для таб-бара и сегментов — наш движок.
// В покое выбранный пункт подсвечен пилюлей, а наведение мышью линзу не поднимает: пункт просто
// становится полностью непрозрачным (opacity — в _lens-track.scss). Коснулись — над пунктом
// поднимается круглая стеклянная линза: едет за пальцем (у краёв — резинка, при быстром жесте
// слегка натягивается), внутри круга — увеличенное содержимое пункта под линзой (индекс отдаём
// в lens-track через onPreview), а на отпускании выбор падает в ближайший, и линза гаснет.
// Фон бара при этом не меняется: двигаются только пилюля и линза.
// Середину линза не размывает; по кромке в Chromium работает SVG-волна из lens-track.tsx —
// отсюда только атрибут data-lens-wave и флаг wave в опциях (фильтр есть, только пока линза поднята).
//
// Всё движение — на наших пружинах (./spring): позиция линзы, подъём и натяжение.
// В покое линза прозрачна на 0 и ничего не стоит браузеру.

import { type RefObject, useEffect, useRef } from "react";
import { clamp, createSpring, FEELS, feel, rubberband } from "./spring";

const FOLLOW = feel(0.16, 0.86);
const RISE = feel(0.2, 0.82);
/** подъём линзы на жесте: полный, круг выходит за края бара */
const PRESS_LIFT = 1;
/** подъём, на котором линза уже погасла (opacity = --lg-lift) */
const GONE = 0.02;

type Options = {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  /** пункт под линзой (null — линзы нет): по нему lens-track рисует содержимое круга */
  onPreview?: (index: number | null) => void;
  /** SVG-волна по кромке готова (Chromium): включаем фильтр, пока линза поднята */
  wave?: boolean;
};

export function useLensTrack(
  bar: RefObject<HTMLDivElement | null>,
  options: Options,
) {
  const latest = useRef(options);
  latest.current = options;
  // наружу (для эффекта смены выбранного пункта) — только переставить линзу к пункту
  const settleAt = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const root = bar.current;
    if (!root) return;

    const items = () => [
      ...root.querySelectorAll<HTMLElement>(":scope > [data-item]"),
    ];
    const pad = () =>
      Number.parseFloat(getComputedStyle(root).paddingLeft) || 0;
    const slot = () =>
      Math.max(
        1,
        (root.clientWidth - pad() * 2) / Math.max(1, latest.current.count),
      );

    // пункт под линзой: data-preview в баре (цвет и «переезд» содержимого в круг — в SCSS)
    // и индекс в lens-track, по которому тот рисует увеличенное содержимое.
    // На отпускании preview не снимаем сразу: содержимое пункта возвращается, пока линза гаснет.
    let preview: number | null = null;
    let untilGone = false;
    const mark = (index: number | null) => {
      if (preview === index) return;
      preview = index;
      for (const item of items()) {
        if (index !== null && Number(item.dataset.item) === index)
          item.dataset.preview = "";
        else delete item.dataset.preview;
      }
      latest.current.onPreview?.(index);
    };

    let gesture: {
      id: number;
      startX: number;
      from: number;
      index: number;
    } | null = null;

    // пружины: позиция линзы (px, от левого края контента), подъём (0…1), натяжение (множитель scaleX)
    const state = { x: 0, lift: 0, stretch: 1 };
    const paint = () => {
      root.style.setProperty("--lg-x", `${state.x.toFixed(2)}px`);
      root.style.setProperty("--lg-lift", state.lift.toFixed(3));
      root.style.setProperty("--lg-stretch", state.stretch.toFixed(3));
      // фильтр волны — только пока линза поднята (и только если он готов в Chromium)
      root.toggleAttribute(
        "data-lens-wave",
        latest.current.wave === true && state.lift > 0.01,
      );
      // линза погасла — возвращаем пункту его содержимое
      if (!gesture && untilGone && state.lift <= GONE) {
        untilGone = false;
        mark(null);
      }
    };
    const x = createSpring(0, FEELS.swing, (value) => {
      state.x = value;
      paint();
    });
    const lift = createSpring(0, RISE, (value) => {
      state.lift = value;
      paint();
    });
    const stretch = createSpring(1, FEELS.settle, (value) => {
      state.stretch = value;
      paint();
    });

    const slotX = (index: number) => index * slot();
    const settle = (index: number, instant = false) => {
      x.tune(FEELS.swing);
      if (instant) {
        x.stop();
        state.x = slotX(index);
        paint();
      } else {
        x.set(slotX(index));
      }
    };
    settleAt.current = settle;

    // замер: первый и при смене размера (шрифт, ширина окна)
    settle(latest.current.index, true);
    const observer = new ResizeObserver(() =>
      settle(latest.current.index, true),
    );
    observer.observe(root);

    const indexAt = (clientX: number) => {
      const box = root.getBoundingClientRect();
      return clamp(
        Math.floor((clientX - box.left - pad()) / slot()),
        0,
        latest.current.count - 1,
      );
    };

    const end = (clientX?: number) => {
      if (!gesture) return;
      const index = clientX === undefined ? gesture.index : indexAt(clientX);
      gesture = null;
      delete root.dataset.pressed;
      stretch.set(1);
      // содержимое пункта под линзой вернётся, когда линза погаснет (paint)
      untilGone = true;
      lift.set(0, FEELS.settle);
      settle(index);
      if (index !== latest.current.index) latest.current.onSelect(index);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };

    const move = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const span = slot();
      const raw = event.clientX - gesture.startX + gesture.from;
      const min = 0;
      const max = span * (latest.current.count - 1);
      // за краями — резинка: линза не отрывается от бара
      const value =
        raw < min
          ? min - rubberband(min - raw, span * 0.5)
          : raw > max
            ? max + rubberband(raw - max, span * 0.5)
            : raw;
      x.set(value, FOLLOW);
      // быстрый жест — линза чуть вытягивается по ходу
      const lean = clamp(
        Math.abs(event.clientX - gesture.startX) / 520,
        0,
        0.16,
      );
      stretch.set(1 + lean);
      mark(indexAt(event.clientX));
    };

    const up = (event?: PointerEvent) => {
      if (event && event.pointerId !== gesture?.id) return;
      end(event?.clientX);
    };

    const down = (event: PointerEvent) => {
      if (gesture || event.button !== 0) return;
      const item = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-item]",
      );
      if (!item || !root.contains(item)) return;
      const index = Number(item.dataset.item);
      if (!Number.isFinite(index)) return;
      root.setPointerCapture(event.pointerId);
      untilGone = false;
      gesture = {
        id: event.pointerId,
        startX: event.clientX,
        from: slotX(index),
        index,
      };
      root.dataset.pressed = "";
      lift.set(PRESS_LIFT, FEELS.press);
      x.set(slotX(index), FEELS.press);
      mark(index);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };

    // клавиатура: стрелки по кругу, Home/End — в края
    const key = (event: KeyboardEvent) => {
      const count = latest.current.count;
      let next: number | null = null;
      if (event.key === "ArrowRight") next = (latest.current.index + 1) % count;
      else if (event.key === "ArrowLeft")
        next = (latest.current.index - 1 + count) % count;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = count - 1;
      if (next === null) return;
      event.preventDefault();
      latest.current.onSelect(next);
      items()[next]?.focus();
    };

    root.addEventListener("pointerdown", down);
    root.addEventListener("keydown", key);

    return () => {
      observer.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      x.stop();
      lift.stop();
      stretch.stop();
      settleAt.current = () => {};
      root.style.removeProperty("--lg-x");
      root.style.removeProperty("--lg-lift");
      root.style.removeProperty("--lg-stretch");
      delete root.dataset.pressed;
      delete root.dataset.lensWave;
      mark(null);
    };
  }, [bar]);

  // выбранный пункт сменился снаружи (клик, клавиатура, родитель) — линза едет к нему
  useEffect(() => {
    settleAt.current(options.index);
  }, [options.index]);
}
