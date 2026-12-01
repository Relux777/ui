"use client";

// Выбор с линзой для таб-бара и сегментов — наш собственный движок.
// В покое выбранный пункт подсвечен пилюлей, а наведение мышью линзу не поднимает: пункт просто
// становится полностью непрозрачным (opacity — в _lens-track.scss). Коснулись — из пилюли
// «надувается» капсула-линза: она выше бара и выходит за него сверху и снизу, едет за пальцем
// (у краёв — резинка, при быстром жесте слегка вытягивается), а внутри неё — увеличенная копия
// содержимого бара. Копию рисует lens-track.tsx: React собирает её один раз в начале жеста, а
// положение копии считается из --lg-x без пересборки. Настоящее содержимое под линзой гаснет
// ровно на столько, на сколько линза его накрыла (--lg-hide у пункта), поэтому иконка и подпись
// не двоятся. На отпускании выбор падает в ближайший пункт, линза сжимается обратно в пилюлю.
// Фон бара при этом не меняется: двигаются только пилюля и линза.
//
// Геометрия линзы считается один раз при замере и уходит в CSS-переменные --lg-lens-w/h,
// --lg-slot, --lg-track-w/h; на каждом кадре обновляются только --lg-x, --lg-lift, --lg-stretch
// и --lg-kx/ky (надувание от размера пилюли к размеру капсулы) плюс --lg-hide у пунктов.
// В покое линза прозрачна на 0 и ничего не стоит браузеру.

import { type RefObject, useEffect, useRef } from "react";
import {
  clamp,
  createSpring,
  FEELS,
  feel,
  prefersReducedMotion,
  rubberband,
} from "./spring";

const FOLLOW = feel(0.16, 0.86);
const RISE = feel(0.2, 0.82);
/** подъём линзы на жесте: полный, капсула выходит за края бара */
const PRESS_LIFT = 1;
/** подъём, на котором линза уже погасла (opacity = --lg-lift) */
const GONE = 0.02;
/** сколько пикселей содержимого пункта гасим на подходе кромки линзы */
const HIDE_FADE = 14;
/** короткий тап: линза успевает подняться целиком, а не мигает на полпути */
const TAP_SHOW = 220;

type Options = {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  /** пункт под линзой (null — линзы нет): по нему lens-track рисует копию внутри круга */
  onPreview?: (index: number | null) => void;
  /** SVG-фильтр преломления готов (Chromium): включаем его, пока линза поднята */
  wave?: boolean;
  /** насколько линза выше бара, px (суммарно сверху и снизу) */
  overhang: number;
  /** насколько линза шире слота (доля слота) */
  spread: number;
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

    // замер: слот, высота бара, размер капсулы. Дальше всё считается отсюда
    const geo = {
      pad: 0,
      slot: 1,
      contentH: 0,
      lensW: 0,
      lensH: 0,
      trackW: 0,
      trackH: 0,
    };
    let buttons: HTMLElement[] = [];
    // половина ширины содержимого пункта: по ней решаем, когда его накрыла линза
    let halves: number[] = [];

    const measure = () => {
      const style = getComputedStyle(root);
      geo.pad = Number.parseFloat(style.paddingLeft) || 0;
      geo.trackW = root.offsetWidth;
      geo.trackH = root.offsetHeight;
      geo.slot = Math.max(
        1,
        (root.clientWidth - geo.pad * 2) / Math.max(1, latest.current.count),
      );
      geo.contentH = Math.max(1, geo.trackH - geo.pad * 2);
      // капсула линзы: выше бара на overhang и шире слота, но не меньше, чем слот + запас
      geo.lensH = Math.round(geo.trackH + latest.current.overhang);
      geo.lensW = Math.round(
        Math.max(
          geo.slot * (1 + latest.current.spread),
          geo.slot + geo.lensH - geo.contentH,
        ),
      );
      root.style.setProperty("--lg-slot", `${geo.slot.toFixed(3)}px`);
      root.style.setProperty("--lg-lens-w", `${geo.lensW}px`);
      root.style.setProperty("--lg-lens-h", `${geo.lensH}px`);
      root.style.setProperty("--lg-track-w", `${geo.trackW}px`);
      root.style.setProperty("--lg-track-h", `${geo.trackH}px`);

      buttons = [...root.querySelectorAll<HTMLElement>(":scope > [data-item]")];
      halves = buttons.map((button) => {
        const width = Math.max(
          button.querySelector<HTMLElement>(".lg-track__icon")?.offsetWidth ??
            0,
          button.querySelector<HTMLElement>(".lg-track__label")?.offsetWidth ??
            0,
          2,
        );
        return width / 2;
      });
    };

    // пункт под линзой: data-preview в баре (метка для тестов и стилей копии)
    // и индекс в lens-track, по которому тот рисует увеличенную копию.
    // На отпускании preview не снимаем сразу: копия живёт, пока линза гаснет.
    let preview: number | null = null;
    let untilGone = false;
    const mark = (index: number | null) => {
      if (preview === index) return;
      preview = index;
      for (const button of buttons) {
        if (index !== null && Number(button.dataset.item) === index)
          button.dataset.preview = "";
        else delete button.dataset.preview;
      }
      latest.current.onPreview?.(index);
    };

    let gesture: {
      id: number;
      startX: number;
      from: number;
      index: number;
      moved: boolean;
      at: number;
    } | null = null;
    // таймер «показать линзу до конца» после короткого тапа
    let dropTimer = 0;

    // пружины: позиция линзы (px), подъём (0…1), натяжение (множитель scaleX)
    const state = { x: 0, lift: 0, stretch: 1, kx: 1, ky: 1 };
    // прячем ли содержимое пунктов (чтобы не дёргать стили в покое)
    let hidden = false;

    // содержимое под линзой гаснет ровно там, где его накрыла капсула:
    // считаем наложение кромки на каждую иконку/подпись и отдаём --lg-hide
    const applyHide = () => {
      const fade = clamp((state.lift - 0.1) * 2.5, 0, 1);
      if (fade === 0) {
        if (hidden) {
          for (const button of buttons)
            button.style.setProperty("--lg-hide", "0");
          hidden = false;
        }
        return;
      }
      const half = (geo.lensW * state.kx) / 2;
      const center = geo.pad + geo.slot / 2 + state.x;
      buttons.forEach((button, i) => {
        const itemCenter = geo.pad + geo.slot * (i + 0.5);
        const overlap = half + (halves[i] ?? 0) - Math.abs(center - itemCenter);
        button.style.setProperty(
          "--lg-hide",
          (fade * clamp(overlap / HIDE_FADE, 0, 1)).toFixed(3),
        );
      });
      hidden = true;
    };

    const paint = () => {
      // надувание: в покое линза ровно с пилюлю (слот × высота контента), на жесте — капсула
      const lift = clamp(state.lift, 0, 1);
      state.kx =
        ((geo.slot + (geo.lensW - geo.slot) * lift) / geo.lensW) *
        state.stretch;
      state.ky = (geo.contentH + (geo.lensH - geo.contentH) * lift) / geo.lensH;
      root.style.setProperty("--lg-x", `${state.x.toFixed(2)}px`);
      root.style.setProperty("--lg-lift", state.lift.toFixed(3));
      root.style.setProperty("--lg-stretch", state.stretch.toFixed(3));
      root.style.setProperty("--lg-kx", state.kx.toFixed(4));
      root.style.setProperty("--lg-ky", state.ky.toFixed(4));
      // фильтр преломления — только пока линза поднята (и только если он готов)
      root.toggleAttribute(
        "data-lens-wave",
        latest.current.wave === true && state.lift > 0.01,
      );
      applyHide();
      // линза погасла — возвращаем пунктам их содержимое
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

    const slotX = (index: number) => index * geo.slot;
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

    // ближайший пункт к точке: копия под линзой должна меняться, когда линза прошла полслота
    const indexAt = (clientX: number) => {
      const box = root.getBoundingClientRect();
      const raw = (clientX - box.left - geo.pad) / geo.slot;
      return clamp(Math.round(raw - 0.5), 0, latest.current.count - 1);
    };

    const listenOff = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };

    // линза гаснет — копия и скрытие содержимого вернутся, когда она погаснет (paint)
    const drop = () => {
      dropTimer = 0;
      lift.set(0, FEELS.settle);
    };

    const end = (clientX?: number, commit = true) => {
      if (!gesture) return;
      const was = gesture;
      const index = clientX === undefined ? was.index : indexAt(clientX);
      gesture = null;
      delete root.dataset.pressed;
      stretch.set(1);
      untilGone = true;
      settle(commit ? index : was.index);
      if (commit && index !== latest.current.index)
        latest.current.onSelect(index);
      listenOff();
      // короткий тап: линза успевает подняться целиком, иначе мигает на полпути
      const hold =
        commit && !was.moved && !prefersReducedMotion()
          ? Math.max(0, TAP_SHOW - (performance.now() - was.at))
          : 0;
      if (hold > 0) dropTimer = window.setTimeout(drop, hold);
      else drop();
    };

    const move = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      if (!gesture.moved && Math.abs(event.clientX - gesture.startX) > 3)
        gesture.moved = true;
      const span = geo.slot;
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

    // жест отменили (система, скролл) — выбор не меняем
    const cancel = (event?: PointerEvent) => {
      if (event && event.pointerId !== gesture?.id) return;
      end(undefined, false);
    };

    const down = (event: PointerEvent) => {
      if (gesture || event.button !== 0) return;
      const button = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-item]",
      );
      if (!button || !root.contains(button)) return;
      const index = Number(button.dataset.item);
      if (!Number.isFinite(index)) return;
      measure();
      clearTimeout(dropTimer);
      root.setPointerCapture(event.pointerId);
      untilGone = false;
      gesture = {
        id: event.pointerId,
        startX: event.clientX,
        from: slotX(index),
        index,
        moved: false,
        at: performance.now(),
      };
      root.dataset.pressed = "";
      lift.set(PRESS_LIFT, FEELS.press);
      x.set(slotX(index), FEELS.press);
      mark(index);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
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
      buttons[next]?.focus();
    };

    // замер: первый, при смене размера (шрифт, ширина окна) и смене набора пунктов
    measure();
    settle(latest.current.index, true);
    const observer = new ResizeObserver(() => {
      measure();
      if (gesture) paint();
      else settle(latest.current.index, true);
    });
    observer.observe(root);

    root.addEventListener("pointerdown", down);
    root.addEventListener("keydown", key);

    return () => {
      observer.disconnect();
      clearTimeout(dropTimer);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      x.stop();
      lift.stop();
      stretch.stop();
      settleAt.current = () => {};
      for (const name of [
        "--lg-x",
        "--lg-lift",
        "--lg-stretch",
        "--lg-kx",
        "--lg-ky",
        "--lg-slot",
        "--lg-lens-w",
        "--lg-lens-h",
        "--lg-track-w",
        "--lg-track-h",
      ])
        root.style.removeProperty(name);
      for (const button of buttons) {
        button.style.removeProperty("--lg-hide");
        delete button.dataset.preview;
      }
      delete root.dataset.pressed;
      delete root.dataset.lensWave;
      preview = null;
    };
  }, [bar]);

  // выбранный пункт сменился снаружи (клик, клавиатура, родитель) — линза едет к нему
  useEffect(() => {
    settleAt.current(options.index);
  }, [options.index]);
}
