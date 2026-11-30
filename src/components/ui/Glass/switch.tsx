"use client";

// Выключатель — порт GlassSwitch из Liquid Glass (github.com/zakisheriff/Liquid-Glass, MIT):
// копия src/components/GlassSwitch/GlassSwitch.tsx и GlassSwitch.css. Разметка и правила — оттуда.
//
// iOS 26: коснулись точки — она надувается в прозрачную линзу-каплю над треком и преломляет его,
// едет за пальцем (с резинкой и растяжением по скорости), переключается на середине пути и падает
// обратно белой таблеткой с мягким покачиванием. Tab/Enter/Space работают как обычная кнопка.

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { haptic } from "./engine/haptics";
import { useRefraction } from "./engine/refraction";
import { guardSelection } from "./engine/selection";
import {
  clamp,
  createJelly,
  createSpring,
  prefersReducedMotion,
  rubberband,
  SPRINGS,
  springFrom,
} from "./engine/spring";

/** Точка возвращается коротким мягким оседанием, без желатинового отскока. */
const SETTLE = springFrom(0.36, 0.68);
/** Цвет трека проявляется примерно за треть секунды — без «щёлчка» в зелёный. */
const TINT = springFrom(0.5, 1);
/** В покое точка — таблетка 0.655 от коробки линзы (38×25 из 58×38), как в оригинале. */
const REST = 0.655;
/** Ход точки: 64 − 2·2 − 38 — точка встаёт по краям трека без зазоров. */
const TRAVEL = 22;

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

  // Поднятая точка — линза: движок преломляет трек и то, что под ним, уменьшает его внутри
  // линзы. Пока линза не поднялась, копия под ней спит — не тратим кадры зря.
  useRefraction(
    thumb,
    {
      kind: "lens",
      zoom: 0.72,
      zoomX: 1,
      dispersion: 0,
      stretch: 1,
      copy: "refract",
      strength: 1,
    },
    true,
    ref,
    () =>
      Number.parseFloat(
        ref.current?.style.getPropertyValue("--lg-lift") || "0",
      ) > 0.01,
  );

  useEffect(() => {
    const el = ref.current;
    const knob = thumb.current;
    const track = fill.current;
    if (!el || !knob || !track) return;

    // x — положение точки (0…1), lift — насколько надулась, glass — насколько она читается
    // линзой (вверх — вместе с подъёмом, вниз — только вниз: качание пружины подъёма не должно
    // мигать линзой, прежде чем точка снова станет таблеткой), stretch — натяжение за жестом
    const v = {
      x: latest.current.checked ? 1 : 0,
      lift: 0,
      glass: 0,
      stretch: 0,
    };

    const paint = () => {
      // В оригинале коробка линзы 58×38, а в покое она сжата множителем REST. У нас коробка в CSS
      // уже в покое (38×25), поэтому масштаб считаем относительно неё: размеры те же, а transform
      // честно растёт от 1 к 1/REST — так точку видно и в тестах, и в отладчике.
      const s = REST + (1 - REST) * v.lift;
      const scale = s / REST;
      const sx = scale * (1 + v.stretch);
      const sy = scale * (1 - v.stretch * 0.5);
      knob.style.transform = `translate(${v.x * TRAVEL}px, 0) scale(${sx}, ${sy})`;
      const l = clamp(v.glass, 0, 1);
      // Дырка под поднятой линзой: трек не рисуется под ней, иначе линза показала бы его дважды.
      el.style.setProperty(
        "--lg-knob-x",
        `${(21 + v.x * TRAVEL).toFixed(2)}px`,
      );
      el.style.setProperty(
        "--lg-hole",
        `${(l > 0.01 ? 23 * s * (1 + v.stretch) : 0).toFixed(2)}px`,
      );
      el.style.setProperty("--lg-lift", String(l));
      el.toggleAttribute("data-lifted", l > 0.01);
    };

    // Точка растягивается по скорости и покачивается, когда останавливается.
    const jelly = createJelly(
      (value) => {
        v.stretch = value;
        paint();
      },
      0.14,
      5,
    );
    const position = createSpring(v.x, SPRINGS.snap, (value, velocity) => {
      v.x = value;
      jelly.feed(velocity);
      paint();
    });
    const lift = createSpring(0, SPRINGS.lift, (value) => {
      v.lift = value;
      v.glass = lift.target ? value : Math.min(v.glass, value);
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

    sync.current = (value) => {
      position.tune(SPRINGS.snap);
      position.set(value ? 1 : 0);
      color.set(value ? 1 : 0);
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
    let unguard: (() => void) | null = null;

    const drop = (delay: number) => {
      clearTimeout(dropTimer);
      // «Уменьшение движения» — без полёта линзы: сразу вниз.
      if (prefersReducedMotion()) {
        lift.tune(SETTLE);
        lift.set(0);
        return;
      }
      dropTimer = window.setTimeout(() => {
        lift.tune(SETTLE);
        lift.set(0);
      }, delay);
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
      unguard?.();
      unguard = null;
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
      unguard = guardSelection(el);
      lift.tune(SPRINGS.lift);
      lift.set(1);
      setPressed(true);
      haptic();
      listen();
    };

    const move = (event: PointerEvent) => {
      const current = gesture;
      if (!current || event.pointerId !== current.id) return;
      const dx = event.clientX - current.x;
      if (!current.moved && Math.abs(dx) < 3) return;
      current.moved = true;
      const raw = current.from + dx / TRAVEL;
      // За пределами трека — резинка: точка не отрывается от пальца.
      const over =
        raw < 0
          ? rubberband(raw * TRAVEL, TRAVEL, 0.6) / TRAVEL
          : raw > 1
            ? 1 + rubberband((raw - 1) * TRAVEL, TRAVEL, 0.6) / TRAVEL
            : raw;
      position.tune(SPRINGS.drag);
      position.set(over);
      const on = flips(current.from, raw);
      if ((color.target === 1) !== on) haptic();
      color.set(on ? 1 : 0);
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
      position.tune(SPRINGS.snap);
      position.set(next ? 1 : 0);
      color.set(next ? 1 : 0);
      if (next !== latest.current.checked) latest.current.onChange(next);
      // Быстрый тап держит линзу чуть дольше, чтобы её было видно летящей.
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
      if (ignoreClick) {
        ignoreClick = false;
        return;
      }
      // Щелчок с клавиатуры и программного нажатия: lift, как у касания.
      event.preventDefault();
      const next = !latest.current.checked;
      lift.tune(SPRINGS.lift);
      lift.set(1);
      drop(220);
      latest.current.onChange(next);
      sync.current?.(next);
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
      jelly.stop();
      sync.current = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", click);
      el.style.removeProperty("--lg-knob-x");
      el.style.removeProperty("--lg-hole");
      el.style.removeProperty("--lg-lift");
      delete el.dataset.lifted;
      knob.style.removeProperty("transform");
      track.style.removeProperty("opacity");
    };
  }, []);

  // Внешнее состояние изменилось — точка едет к нему пружиной.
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
      <span
        ref={thumb}
        className="lg-glass lg-switch__thumb"
        aria-hidden="true"
      >
        <span className="lg-switch__face" aria-hidden="true" />
      </span>
    </button>
  );
}
