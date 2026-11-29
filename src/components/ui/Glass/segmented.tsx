"use client";

// Сегментированный переключатель на стекле: 2–5 вариантов, за активным едет плашка-указатель —
// «тянучка» на пружине, как в iOS. Стрелки ← → переключают, role=tablist + aria-selected — скринридеру.

import { type KeyboardEvent, type ReactNode, useRef } from "react";
import { useGlassIndicator } from "./use-indicator";

export type GlassSegmentedOption<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

const ITEM =
  "relative z-1 flex items-center justify-center gap-6 h-36 px-14 br-full font-13 font-w-500 whitespace-nowrap touch-manipulation transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
const ITEM_ON = "text-foreground";
const ITEM_OFF = "text-foreground-muted hover:text-foreground";

export function GlassSegmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: readonly GlassSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** подпись для скринридера, если рядом нет видимого заголовка */
  label?: string;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const { setActive, bind } = useGlassIndicator(track);
  const active = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );

  const pick = (index: number) => {
    const option = options[index];
    if (!option) return;
    setActive(index);
    onChange(option.id);
  };

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    pick((active + step + options.length) % options.length);
  };

  return (
    <div
      ref={track}
      role="tablist"
      aria-label={label}
      data-active={active}
      onKeyDown={move}
      {...bind}
      className={`liquid-glass relative inline-flex max-w-full items-center gap-2 overflow-x-auto p-3 br-full ${className}`}
    >
      <span className="glass-indicator" aria-hidden="true" />
      {options.map((option, index) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            data-item={index}
            onClick={() => pick(index)}
            className={`${ITEM} ${on ? ITEM_ON : ITEM_OFF}`}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
