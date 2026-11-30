"use client";

// Трек с линзой: разметка и классы как в Liquid Glass, поведение — их useLensTrack.
// Таб-бар: зажали активный пункт — таблетка надувается в линзу, которую можно вести пальцем
// по пунктам (выбор переключается на отпускании). Сегменты: то же, но компактнее.

import type { CSSProperties, ReactNode, Ref } from "react";
import { useRef } from "react";
import { useLensTrack } from "./engine/lensTrack";
import { useRefraction } from "./engine/refraction";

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
  const glass = useRef<HTMLSpanElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const select = useRef<HTMLSpanElement>(null);
  const tabbar = variant === "tabbar";

  // стекло бара: фон гнётся у кромки (Chromium), в остальных браузерах просто стекло
  useRefraction(glass, { kind: "surface", strength: 1 });

  // сама линза: увеличенная копия бара с преломлением по краям — «края отражаются»
  useRefraction(
    lens,
    {
      kind: "lens",
      strength: 1,
      stretch: 1,
      bezel: tabbar ? 24 : 16,
      zoom: tabbar ? 1.04 : 1.1,
      dispersion: 1,
      copy: "refract",
      copyOnly: true,
    },
    true,
    bar,
    () => bar.current?.hasAttribute("data-lifted") ?? false,
  );

  useLensTrack(
    { bar, glass, lens, select },
    {
      count: items.length,
      index,
      onSelect: onChange,
      // линза поднимается выше бара на эту величину и чуть шире слота
      overhang: tabbar ? 14 : 12,
      spread: tabbar ? 0.3 : 0.16,
      contentZoom: tabbar ? 1.04 : 1.1,
      copied: true,
      // насколько распухает весь бар при касании
      swell: tabbar ? 8 : 14,
      // таб-бар и сегменты не тянутся вниз/вверх за жестом
      pull: false,
    },
  );

  return (
    <div
      ref={(el) => {
        bar.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      role="tablist"
      aria-label={label}
      data-liquid-glass=""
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
      <span
        ref={glass}
        className="lg-glass lg-track__glass"
        aria-hidden="true"
      />
      <span ref={select} className="lg-track__select" aria-hidden="true" />
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={item.label}
          tabIndex={i === index ? 0 : -1}
          data-lg-item={i}
          className="lg-track__item"
        >
          {item.icon ? (
            <span className="lg-nav__icon lg-nav__icon--active">
              {item.icon}
            </span>
          ) : null}
          {labels ? <span className="lg-nav__label">{item.label}</span> : null}
        </button>
      ))}
      <span
        ref={lens}
        className="lg-glass lg-track__lens"
        data-lg-mirror-bare=""
        aria-hidden="true"
      />
    </div>
  );
}
