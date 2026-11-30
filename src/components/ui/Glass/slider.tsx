"use client";

// Ползунок на стекле: тяните пальцем по всей высоте 44px, работают стрелки, Home и End.
// Значение показывается числом, если передан showValue. role=slider — скринридер читает значение.

import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from "react";
import { useRefraction } from "./engine/refraction";

const TINTS = {
  accent: "bg-accent",
  secondary: "bg-secondary",
  success: "bg-success",
  danger: "bg-danger",
} as const;

export function GlassSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  tint = "accent",
  showValue = false,
  className = "",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** подпись для скринридера */
  label: string;
  tint?: keyof typeof TINTS;
  /** показать число справа */
  showValue?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  // кромка трека преломляет фон (Chromium); в остальных браузерах — обычное стекло
  useRefraction(track, { kind: "surface", strength: 1 });
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  const set = (clientX: number) => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const raw = min + ((max - min) * ratio) / step;
    onChange(Math.min(max, Math.max(min, Math.round(raw) * step)));
  };

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    set(e.clientX);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) set(e.clientX);
  };
  const up = () => setDragging(false);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? value + step
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? value - step
          : e.key === "Home"
            ? min
            : e.key === "End"
              ? max
              : null;
    if (next === null) return;
    e.preventDefault();
    onChange(Math.min(max, Math.max(min, next)));
  };

  return (
    <div className={`flex items-center gap-12 ${className}`}>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value}${max === 100 ? "%" : ""}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        data-dragging={dragging || undefined}
        className="liquid-glass relative flex flex-1 items-center h-44 px-6 br-full touch-none cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        {/* значение над бегунком: видно, пока держишь палец или мышь */}
        <span
          className="glass-bubble"
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        >
          {value}
          {max === 100 ? "%" : ""}
        </span>
        <div className="w-full h-12 br-full bg-foreground/12 overflow-hidden">
          <div
            className={`h-full br-full ${TINTS[tint]}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -mt-14 size-28 -ml-14 br-full shadow-3 transition-[scale,background-color] duration-200 ease-spring motion-reduce:transition-none ${dragging ? "scale-125 bg-white/80 backdrop-blur-8" : "scale-100 bg-white"}`}
          style={{ left: `${pct}%` }}
        />
      </div>
      {showValue ? (
        <span className="w-40 text-right font-13 font-w-600 tabular-nums">
          {value}
          {max === 100 ? "%" : ""}
        </span>
      ) : null}
    </div>
  );
}
