"use client";

// Трек выбора: стеклянный бар, пилюля выбранного пункта и линза, которая поднимается
// при касании. Собственный движок (use-selection): без копий DOM и без преломляющих
// фильтров — поэтому фон бара статичен, а линза дешёвая по отрисовке.
// Цвет активного пункта — переменная --lg-active (по умолчанию accent).

import type { CSSProperties, ReactNode, Ref } from "react";
import { useRef } from "react";
import { useLensTrack } from "./use-selection";

export type LensTrackItem = { id: string; label: string; icon?: ReactNode };

export function LensTrack({
  items,
  index,
  onChange,
  variant,
  labels = true,
  label,
  className = "",
  ref,
}: {
  items: readonly LensTrackItem[];
  index: number;
  onChange: (index: number) => void;
  variant: "tabbar" | "segmented";
  /** подписи под иконками (таб-бар) или рядом (сегменты) */
  labels?: boolean;
  /** подпись панели для скринридера */
  label?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useLensTrack(bar, { count: items.length, index, onSelect: onChange });

  return (
    <div
      ref={(el) => {
        bar.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      role="tablist"
      aria-label={label}
      style={
        { "--lg-count": items.length, "--lg-index": index } as CSSProperties
      }
      className={[
        "lg-track",
        `lg-track--${variant}`,
        labels ? "" : "lg-track--icons-only",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="lg-track__glass" aria-hidden="true" />
      <span className="lg-track__pill" aria-hidden="true" />
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={item.label}
          tabIndex={i === index ? 0 : -1}
          data-item={i}
          className="lg-track__item"
        >
          {item.icon ? (
            <span className="lg-track__icon" aria-hidden="true">
              {item.icon}
            </span>
          ) : null}
          {labels ? <span className="lg-track__label">{item.label}</span> : null}
        </button>
      ))}
      <span className="lg-track__lens" aria-hidden="true" />
    </div>
  );
}
