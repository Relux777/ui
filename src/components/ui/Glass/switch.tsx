"use client";

// Выключатель на собственных пружинах (components/ui/Glass/spring.ts).
// Трек статичен: его цвет не меняется ни от нажатия, ни от наведения — под пальцем живёт
// только белая точка. Она чуть набухает (лёгкая линза, максимум ×1.12) и мягко оседает
// обратно; если потянуть — едет за пальцем с резинкой у краёв и переключается, когда
// пересечена середина. Пока точку держат или тянут, она становится полупрозрачным стеклом
// (фон и тень плавно меняет CSS — см. _lg-switch.scss, состояние — data-pressed), а
// --lg-lift поднят на всём жесте, а не только на клике.
// Заливка трека едет только от checked, поэтому нажатие не меняет фон. Тап, Enter и Space
// переключают как обычная кнопка; при prefers-reduced-motion полёта нет — точка и заливка
// встают сразу.

import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  clamp,
  createSpring,
  FEELS,
  feel,
  prefersReducedMotion,
  rubberband,
} from "./spring";

/** Насколько точка набухает под пальцем: лёгкая линза, максимум ×1.12. */
const LIFT_SCALE = 0.12;
/** Ход точки: 64 − 2·2 − 38 — точка встаёт по краям трека без зазоров. */
const TRAVEL = 22;
/** Отпустили — точка оседает обратно с мягким покачиванием. */
const SETTLE = feel(0.36, 0.68);
/** Заливка проявляется без отскока, чтобы цвет не «щёлкал». */
const TINT = feel(0.5, 1);

const TINTS = {
  accent: "var(--accent)",
  secondary: "var(--secondary)",
  success: "var(--success)",
  danger: "var(--danger)",
} as const;

export function GlassSwitch({
  checked,
  onChange,
  label,
  tint = "accent",
  className = "",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** подпись для скринридера; видимую подпись ставит страница */
  label?: string;
  tint?: keyof typeof TINTS;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const latest = useRef({ checked, onChange });
  latest.current = { checked, onChange };
  const sync = useRef<((value: boolean) => void) | null>(null);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const knob = thumb.current;
    const track = fill.current;
    if (!el || !knob || !track) return;

    // x — положение точки (0…1), lift — насколько она набухла (0…1)
    const v = { x: latest.current.checked ? 1 : 0, lift: 0 };

    const paint = () => {
      // Пружина лифта честно покачивается — размер держим в договорных 0…1.12.
      const lift = clamp(v.lift, 0, 1);
      knob.style.transform = `translate(${(v.x * TRAVEL).toFixed(2)}px, 0) scale(${(
        1 + LIFT_SCALE * lift
      ).toFixed(3)})`;
      el.style.setProperty("--lg-lift", String(lift));
      el.toggleAttribute("data-lifted", lift > 0.01);
    };

    const position = createSpring(v.x, FEELS.swing, (value) => {
      v.x = value;
      paint();
    });
    const lift = createSpring(0, FEELS.press, (value) => {
      v.lift = value;
      paint();
    });
    const color = createSpring(
      latest.current.checked ? 1 : 0,
      TINT,
      (value) => {
        track.style.opacity = String(clamp(value, 0, 1));
      },
    );
    track.style.opacity = latest.current.checked ? "1" : "0";
    paint();

    // Внешнее состояние (checked) переводит точку и заливку пружинами.
    sync.current = (value) => {
      position.set(value ? 1 : 0, FEELS.swing);
      color.set(value ? 1 : 0, TINT);
    };

    // Точка должна пройти большую часть пути: случайное касание у середины не переключит.
    const flips = (from: number, raw: number) => (from ? raw > 0.3 : raw > 0.7);

    let gesture: {
      id: number;
      x: number;
      from: number;
      moved: boolean;
      at: number;
    } | null = null;
    let dropTimer = 0;
    let ignoreClick = false;
    let staleTimer = 0;

    const drop = (delay: number) => {
      clearTimeout(dropTimer);
      // «Уменьшение движения»: точка вообще не поднимается, значит и оседать нечему.
      if (prefersReducedMotion()) return;
      dropTimer = window.setTimeout(() => {
        lift.set(0, SETTLE);
      }, delay);
    };

    // Переключили: точка едет в новое положение сразу, заливка — от checked (эффект ниже).
    const apply = (next: boolean) => {
      position.set(next ? 1 : 0, FEELS.swing);
      if (next !== latest.current.checked) latest.current.onChange(next);
    };

    const listen = () => {
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
    };
    const unlisten = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };

    const down = (event: PointerEvent) => {
      el.removeAttribute("data-keyboard");
      if (gesture || !event.isPrimary || event.button !== 0) return;
      clearTimeout(dropTimer);
      clearTimeout(staleTimer);
      ignoreClick = false;
      gesture = {
        id: event.pointerId,
        x: event.clientX,
        from: latest.current.checked ? 1 : 0,
        moved: false,
        at: performance.now(),
      };
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        /* без захвата жесты слушаем на window */
      }
      // При reduced motion точка не набухает: остаётся только мгновенное переключение.
      if (!prefersReducedMotion()) lift.set(1, FEELS.press);
      setPressed(true);
      listen();
    };

    const move = (event: PointerEvent) => {
      const current = gesture;
      if (!current || event.pointerId !== current.id) return;
      const dx = event.clientX - current.x;
      if (!current.moved && Math.abs(dx) < 3) return;
      current.moved = true;
      // Потянули — точка остаётся поднятой на весь жест (не только на клике).
      lift.set(1, FEELS.press);
      const raw = current.from + dx / TRAVEL;
      // За пределами трека — резинка: точка не отрывается от пальца.
      const over =
        raw < 0
          ? rubberband(raw * TRAVEL, TRAVEL, 0.6) / TRAVEL
          : raw > 1
            ? 1 + rubberband((raw - 1) * TRAVEL, TRAVEL, 0.6) / TRAVEL
            : raw;
      position.set(over, FEELS.press);
    };

    const up = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const { from, x, moved, at } = gesture;
      gesture = null;
      unlisten();
      setPressed(false);
      // Следующий клик — от того же касания: гасим его, переключение уже здесь.
      ignoreClick = true;
      clearTimeout(staleTimer);
      // Клик может и не прийти (отпустили вне кнопки) — не держим флаг вечно.
      staleTimer = window.setTimeout(() => {
        ignoreClick = false;
      }, 700);
      const next = moved
        ? flips(from, from + (event.clientX - x) / TRAVEL)
        : !latest.current.checked;
      apply(next);
      // Быстрый тап держит лифт чуть дольше, чтобы увеличение точки было видно.
      drop(moved ? 0 : Math.max(0, 200 - (performance.now() - at)));
    };

    const cancel = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      gesture = null;
      unlisten();
      setPressed(false);
      sync.current?.(latest.current.checked);
      drop(0);
    };

    const click = (event: MouseEvent) => {
      // Клик от только что обработанного касания гасим, клавиатурный (detail = 0) — нет.
      if (ignoreClick) {
        ignoreClick = false;
        if (event.detail > 0) return;
      }
      event.preventDefault();
      if (!prefersReducedMotion()) {
        lift.set(1, FEELS.press);
        drop(220);
      }
      apply(!latest.current.checked);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("click", click);
    return () => {
      clearTimeout(dropTimer);
      clearTimeout(staleTimer);
      unlisten();
      position.stop();
      lift.stop();
      color.stop();
      sync.current = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", click);
      el.style.removeProperty("--lg-lift");
      delete el.dataset.lifted;
      knob.style.removeProperty("transform");
      track.style.removeProperty("opacity");
    };
  }, []);

  // Внешнее состояние изменилось — точка и заливка едут к нему пружинами.
  useEffect(() => {
    sync.current?.(checked);
  }, [checked]);

  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-pressed={pressed || undefined}
      onKeyDown={() => ref.current?.setAttribute("data-keyboard", "")}
      className={`lg-switch ${className}`}
      style={{ "--lg-switch-on": TINTS[tint] } as CSSProperties}
    >
      <span className="lg-switch__track" aria-hidden="true" />
      <span ref={fill} className="lg-switch__fill" aria-hidden="true" />
      <span ref={thumb} className="lg-switch__thumb" aria-hidden="true">
        <span className="lg-switch__face" aria-hidden="true" />
      </span>
    </button>
  );
}
