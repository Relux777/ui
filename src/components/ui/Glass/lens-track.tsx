"use client";

// Трек выбора: стеклянный бар, пилюля выбранного пункта и линза, которая поднимается
// при касании и наведении. Собственный движок (use-selection): без копий DOM.
// Линза ничего не размывает — текст под ней остаётся чётким. По кромке в Chromium работает
// собственная SVG-волна: feDisplacementMap в backdrop-filter, карта смещения генерируется
// в JS (data-URI SVG с линейными градиентами). Размер feImage задан в px — под размер линзы,
// как в header/_lab: с процентными размерами Chromium молча не грузит карту и линза темнеет.
// Цвет активного пункта — переменная --lg-active.

import type { CSSProperties, ReactNode, Ref } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { useLensTrack } from "./use-selection";

export type LensTrackItem = { id: string; label: string; icon?: ReactNode };

// Карта смещения для feDisplacementMap: середина серая (0,5 — сдвига нет), у боковых кромок
// красный оттенок (сдвиг по x). Синий канал везде 0,5 — по y сдвига нет совсем, иначе у верхней
// и нижней кромки текст и кромка бара двоятся. Карта закрывает весь прямоугольник без прозрачных
// углов: прозрачность дала бы скачок смещения и тёмные полосы.
function waveMap(w: number, h: number) {
  const edge = Math.max(6, Math.round(Math.min(w, h) * 0.18));
  const inner = w - edge * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="x" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#008080"/><stop offset="100%" stop-color="#ff8080"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#x)"/><rect x="${edge}" y="0" width="${inner}" height="${h}" fill="#808080" style="filter:blur(${Math.round(edge / 2)}px)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// url() в backdrop-filter понимает только Chromium (Chrome, Edge, Opera, Яндекс) — проверка
// как в refraction.tsx. Остальные браузеры получат просто прозрачную линзу без фильтра.
function waveAllowed() {
  if (typeof navigator === "undefined" || typeof matchMedia !== "function")
    return false;
  // biome-ignore lint/suspicious/noExplicitAny: userAgentData есть не во всех типах
  const brands = (navigator as any).userAgentData?.brands as
    | { brand: string }[]
    | undefined;
  if (!brands?.some((brand) => brand.brand === "Chromium")) return false;
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches)
    return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return document.documentElement.dataset.weak === undefined;
}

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
  const lens = useRef<HTMLSpanElement>(null);
  // фильтр волны появляется только после замера линзы и только в Chromium: в разметке
  // сервера его нет, поэтому гидратация не расходится
  const [wave, setWave] = useState<{ w: number; h: number } | null>(null);
  const waveId = `lg-wave-${useId().replace(/[^a-z0-9_-]/gi, "_")}`;
  useLensTrack(bar, {
    count: items.length,
    index,
    onSelect: onChange,
    wave: wave !== null,
  });

  useEffect(() => {
    if (!waveAllowed()) return;
    const el = lens.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 2 || h < 2) return;
      setWave((prev) => (prev?.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
        {
          "--lg-count": items.length,
          "--lg-index": index,
          "--lg-wave": wave ? `url(#${waveId})` : "none",
        } as CSSProperties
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
      {/* Фильтр волны: ничего не рисует, только ссылка url(#…) из --lg-wave */}
      {wave ? (
        <svg className="lg-track__wave" aria-hidden="true">
          <filter
            id={waveId}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={waveMap(wave.w, wave.h)}
              x="0"
              y="0"
              width={wave.w}
              height={wave.h}
              preserveAspectRatio="none"
              result="map"
            />
            {/* фон под линзой гнётся у кромки — волна/свёртывание стекла по краям */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={-Math.max(6, Math.round(Math.min(wave.w, wave.h) * 0.2))}
              xChannelSelector="R"
              yChannelSelector="B"
            />
          </filter>
        </svg>
      ) : null}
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
          {labels ? (
            <span className="lg-track__label">{item.label}</span>
          ) : null}
        </button>
      ))}
      <span ref={lens} className="lg-track__lens" aria-hidden="true" />
    </div>
  );
}
