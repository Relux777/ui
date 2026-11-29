"use client";

// Нижняя панель на стекле: 2–5 разделов, иконка и подпись, за активным едет плашка-указатель —
// та же «тянучка», что в сегментах. Кнопки делят ширину поровну, панель влезает и в 320px.

import { type ReactNode, useRef } from "react";
import { useGlassIndicator } from "./use-indicator";

export type GlassTabBarItem<T extends string> = {
  id: T;
  label: string;
  icon: ReactNode;
};

const ITEM =
  "relative z-1 flex-1 min-w-0 flex flex-col items-center justify-center gap-3 h-52 px-6 br-full font-11 font-w-500 touch-manipulation transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
const ITEM_ON = "text-foreground";
const ITEM_OFF = "text-foreground-muted hover:text-foreground";

export function GlassTabBar<T extends string>({
  items,
  value,
  onChange,
  labels = true,
  label,
  className = "",
}: {
  items: readonly GlassTabBarItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** подписи под иконками; false — только иконки */
  labels?: boolean;
  /** подпись панели для скринридера */
  label?: string;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const { setActive, bind } = useGlassIndicator(track);
  const active = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );

  const pick = (index: number) => {
    const item = items[index];
    if (!item) return;
    setActive(index);
    onChange(item.id);
  };

  return (
    <div
      ref={track}
      role="tablist"
      aria-label={label}
      data-active={active}
      {...bind}
      className={`liquid-glass relative flex items-center gap-2 p-3 br-full max-w-full ${className}`}
    >
      <span className="glass-indicator" aria-hidden="true" />
      {items.map((item, index) => {
        const on = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            data-item={index}
            onClick={() => pick(index)}
            className={`${ITEM} ${on ? ITEM_ON : ITEM_OFF}`}
          >
            {item.icon}
            {labels ? (
              <span className="max-w-full truncate">{item.label}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
