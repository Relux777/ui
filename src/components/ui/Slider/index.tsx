"use client";

// Ползунок RenDit: трек, заполненная часть и кружок. Тянуть можно мышью и пальцем по всей высоте
// (зона нажатия 44px), работают стрелки ← →/↑ ↓, Home/End и PageUp/PageDown — как у нативного
// range, но вид наш. role=slider: скринридер читает значение (aria-valuenow), а показать его
// по-человечески можно через format — например «12px».

import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from "react";

const TINTS = {
  accent: "bg-accent",
  secondary: "bg-secondary",
  success: "bg-success",
  danger: "bg-danger",
} as const;

export type SliderTint = keyof typeof TINTS;

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  disabled = false,
  tint = "accent",
  format,
  className = "",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** подпись для скринридера — обязательна, если рядом нет видимого заголовка */
  label: string;
  disabled?: boolean;
  tint?: SliderTint;
  /** как показать значение скринридеру: (v) => `${v}px` */
  format?: (value: number) => string;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const span = max - min || 1;
  const percent = Math.min(100, Math.max(0, ((value - min) / span) * 100));

  // значение к ближайшему шагу и в границы
  const quantize = (raw: number) => {
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
  };

  const fromClientX = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    onChange(quantize(min + ((clientX - box.left) / box.width) * span));
  };

  const down = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    fromClientX(event.clientX);
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    fromClientX(event.clientX);
  };
  const up = () => setDragging(false);

  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const big = step * 10;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = value + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = value - step;
        break;
      case "PageUp":
        next = value + big;
        break;
      case "PageDown":
        next = value - big;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
    }
    if (next === null) return;
    event.preventDefault();
    onChange(quantize(next));
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={format ? format(value) : String(value)}
      aria-disabled={disabled || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      onKeyDown={key}
      className={`relative flex h-44 w-full min-w-0 items-center touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
        disabled ? "opacity-40 pointer-events-none" : "cursor-pointer"
      } ${className}`}
    >
      {/* трек: по нему считается значение, высота маленькая — палец всё равно попадает в 44px */}
      <div
        ref={track}
        className="relative h-6 w-full br-full bg-foreground/12 overflow-hidden"
      >
        <span
          className={`absolute inset-y-0 left-0 br-full ${TINTS[tint]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {/* кружок: всегда поверх заливки */}
      <span
        aria-hidden="true"
        data-dragging={dragging || undefined}
        style={{ left: `${percent}%` }}
        className={`pointer-events-none absolute top-1/2 size-20 -translate-x-1/2 -translate-y-1/2 br-full border bg-surface shadow-2 transition-[scale] duration-150 ease-spring motion-reduce:transition-none ${
          dragging ? "scale-110" : ""
        }`}
      />
    </div>
  );
}
