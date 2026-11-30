"use client";

// «Жидкое» нажатие стекла: под пальцем форма вспухает, тянется за жестом, как капля под
// поверхностным натяжением (дальний край почти стоит, ближний вытягивается и упирается в предел),
// светится в точке касания и отпускает с мягким покачиванием. Каждое движение ведут пружины
// (spring.ts), поэтому нет ни CSS-переходов вразнобой, ни дрожания.
//
// Хук вешается на контейнер: нажатие ищет ближайший [data-glass-press] внутри. Один хук на
// компонент обслуживает и кнопку, и все пункты списка — без хука в цикле.

import { useEffect, useRef } from "react";
import {
  clamp,
  createSpring,
  prefersReducedMotion,
  rubberband,
  type SpringConfig,
  springFrom,
} from "./engine/spring";

// Палец ведёт форму: быстро, но без дёрганья
const FOLLOW = springFrom(0.2, 0.82);
// Палец вниз — быстро и без отскока, вверх — мягкое покачивание
const PRESS = springFrom(0.22, 0.86);
const RELEASE = springFrom(0.42, 0.5);

/** Пружина едет к цели с нужным ощущением: сначала настраиваем, потом пускаем. */
const to = (
  spring: ReturnType<typeof createSpring>,
  target: number,
  feel: SpringConfig,
) => {
  spring.tune(feel);
  spring.set(target);
};

type Options = {
  /** насколько вспухнуть (доля); по умолчанию как в iOS: мелкое сильнее, широкое слабее */
  grow?: number;
  /** сколько пикселей форма «наклоняется» за жестом */
  lean?: number;
  /** максимальное вытягивание за жестом (доля) */
  stretch?: number;
  disabled?: boolean;
};

type Springs = {
  sx: ReturnType<typeof createSpring>;
  sy: ReturnType<typeof createSpring>;
  tx: ReturnType<typeof createSpring>;
  ty: ReturnType<typeof createSpring>;
  reset: () => void;
};

export function useGlassPress<T extends HTMLElement>(options: Options = {}) {
  const { grow, lean = 10, stretch = 0.2, disabled = false } = options;
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || disabled || prefersReducedMotion()) return;

    const sets = new Map<HTMLElement, Springs>();
    let pressed: {
      el: HTMLElement;
      id: number;
      x: number;
      y: number;
      box: DOMRect;
      base: number;
      w: number;
      h: number;
    } | null = null;

    const springsFor = (el: HTMLElement) => {
      const known = sets.get(el);
      if (known) return known;
      const v = { sx: 1, sy: 1, tx: 0, ty: 0 };
      const paint = () => {
        if (!el.isConnected) return;
        el.style.scale = `${v.sx} ${v.sy}`;
        el.style.translate = `${v.tx}px ${v.ty}px`;
      };
      const set: Springs = {
        sx: createSpring(1, RELEASE, (x) => {
          v.sx = x;
          paint();
        }),
        sy: createSpring(1, RELEASE, (x) => {
          v.sy = x;
          paint();
        }),
        tx: createSpring(0, RELEASE, (x) => {
          v.tx = x;
          paint();
        }),
        ty: createSpring(0, RELEASE, (x) => {
          v.ty = x;
          paint();
        }),
        reset: () => {
          el.style.removeProperty("scale");
          el.style.removeProperty("translate");
          el.style.removeProperty("--glass-x");
          el.style.removeProperty("--glass-y");
          delete el.dataset.pressed;
        },
      };
      sets.set(el, set);
      return set;
    };

    // свет в точке касания: его рисует ::after с radial-gradient
    const light = (el: HTMLElement, event: PointerEvent, box: DOMRect) => {
      el.style.setProperty(
        "--glass-x",
        `${((event.clientX - box.left) / box.width) * 100}%`,
      );
      el.style.setProperty(
        "--glass-y",
        `${((event.clientY - box.top) / box.height) * 100}%`,
      );
    };

    const track = (event: PointerEvent) => {
      if (!pressed || event.pointerId !== pressed.id) return;
      const { el, box, base, w, h, x: fromX, y: fromY } = pressed;
      light(el, event, box);

      const dx = event.clientX - fromX;
      const dy = event.clientY - fromY;
      const dist = Math.hypot(dx, dy);
      // натяжение: вытягивание смешивается по направлению (cos²/sin²), поэтому боковое
      // движение плавно превращается в вертикальное, а не переключается рывком
      const cx = dist ? (dx / dist) ** 2 : 0;
      const cy = dist ? (dy / dist) ** 2 : 0;
      const span = Math.min(w * cx + h * cy, 64);
      const reach = rubberband(dist, span * stretch * 2, 0.55);
      const ex = (reach * cx) / w;
      const ey = (reach * cy) / h;
      // половина добавленной длины уходит в сдвиг — дальний край остаётся на месте
      const tx =
        (Math.sign(dx) * reach * cx * base) / 2 +
        rubberband(dx, lean * 0.6, 0.4);
      const ty =
        (Math.sign(dy) * reach * cy * base) / 2 +
        rubberband(dy, lean * 0.6, 0.4);

      const set = springsFor(el);
      to(set.sx, base * (1 + ex - ey * 0.35), FOLLOW);
      to(set.sy, base * (1 + ey - ex * 0.35), FOLLOW);
      to(set.tx, tx, FOLLOW);
      to(set.ty, ty, FOLLOW);
    };

    const release = () => {
      const current = pressed;
      pressed = null;
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!current) return;
      const set = sets.get(current.el);
      if (!set) return;
      to(set.sx, 1, RELEASE);
      to(set.sy, 1, RELEASE);
      to(set.tx, 0, RELEASE);
      to(set.ty, 0, RELEASE);
      delete current.el.dataset.pressed;
    };

    const up = (event?: PointerEvent) => {
      if (event && event.pointerId !== pressed?.id) return;
      release();
    };

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || pressed) return;
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-glass-press]",
      );
      if (!el || !root.contains(el)) return;
      if (
        (el as HTMLButtonElement).disabled ||
        el.getAttribute("aria-disabled") === "true"
      )
        return;

      const box = el.getBoundingClientRect();
      const w = el.offsetWidth || 1;
      const h = el.offsetHeight || 1;
      // iOS: мелкие кружки вспухают заметно, широкие таблетки — чуть-чуть
      const natural = clamp(9 / Math.sqrt(w * h), 0.07, 0.22);
      const amount =
        (grow ?? natural) * (event.pointerType === "mouse" ? 0.75 : 1);
      const base = 1 + amount;

      pressed = {
        el,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        box,
        base,
        w,
        h,
      };
      el.dataset.pressed = "";
      light(el, event, box);
      const set = springsFor(el);
      to(set.sx, base, PRESS);
      to(set.sy, base, PRESS);
      to(set.tx, 0, PRESS);
      to(set.ty, 0, PRESS);

      window.addEventListener("pointermove", track);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };

    // у ссылки или картинки внутри стекла браузер иначе начнёт свой перетаск
    const noDrag = (event: DragEvent) => {
      if (pressed) event.preventDefault();
    };
    const onBlur = () => release();

    root.addEventListener("pointerdown", down);
    root.addEventListener("dragstart", noDrag);
    window.addEventListener("blur", onBlur);

    return () => {
      release();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("dragstart", noDrag);
      window.removeEventListener("blur", onBlur);
      for (const set of sets.values()) {
        set.sx.stop();
        set.sy.stop();
        set.tx.stop();
        set.ty.stop();
        set.reset();
      }
      sets.clear();
    };
  }, [grow, lean, stretch, disabled]);

  return ref;
}
