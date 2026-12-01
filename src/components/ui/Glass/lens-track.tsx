"use client";

// Трек выбора: стеклянный бар, пилюля выбранного пункта и круглая линза, которая «надувается»
// над пунктом при нажатии. Собственный движок (use-selection): без копий DOM.
// Наведение мышью линзу не поднимает — оно только делает пункт непрозрачным (opacity в SCSS).
// Круг больше бара и выходит за его верх и низ; внутри — увеличенное содержимое пункта под линзой:
// индекс приходит из use-selection через onPreview, поэтому бар целиком не клонируется — рисуем
// только иконку и подпись одного пункта. При отпускании круг гаснет, содержимое возвращается в пункт.
// Линза ничего не размывает — текст под ней остаётся чётким, а фон гнётся только у кромки: собственный
// SVG-фильтр (feImage + feDisplacementMap) в backdrop-filter. Карта смещения одна: в красном канале
// сдвиг по x, в синем — по y; в середине круга 0,5 (сдвига нет — середина чёткая), к кромке сдвиг
// растёт, и фон «втягивается» в линзу. Карту рисует canvas и отдаёт PNG-ом в feImage: с двумя
// проходами фильтра и двумя feImage второй проход в Chromium теряется.
// Размер feImage задан в px — под размер линзы, как в header/_lab: с процентными размерами Chromium
// молча не грузит карту и линза темнеет.
// Цвет активного пункта — переменная --lg-active.

import type { CSSProperties, ReactNode, Ref } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useLensTrack } from "./use-selection";

export type LensTrackItem = { id: string; label: string; icon?: ReactNode };

/** карта смещения для круга: R и B — доли по x и y, 128 в середине (сдвига нет) */
function displacementMap(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const image = ctx.createImageData(w, h);
  const data = image.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = Math.round((x / Math.max(1, w - 1)) * 255);
      data[i + 1] = 128;
      data[i + 2] = Math.round((y / Math.max(1, h - 1)) * 255);
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

// url() в backdrop-filter понимает только Chromium (Chrome, Edge, Opera, Яндекс) — проверка
// как в refraction.tsx. Остальные браузеры получат просто прозрачный круг с кромкой.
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
  const [wave, setWave] = useState<{
    w: number;
    h: number;
    map: string;
  } | null>(null);
  // пункт под линзой: по нему рисуем увеличенное содержимое круга
  const [preview, setPreview] = useState<number | null>(null);
  const waveId = `lg-wave-${useId().replace(/[^a-z0-9_-]/gi, "_")}`;
  const setBar = useCallback(
    (el: HTMLDivElement | null) => {
      bar.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  useLensTrack(bar, {
    count: items.length,
    index,
    onSelect: onChange,
    onPreview: setPreview,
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
      const map = displacementMap(w, h);
      if (!map) return;
      setWave((prev) => (prev?.w === w && prev.h === h ? prev : { w, h, map }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shown = preview === null ? undefined : items[preview];
  // сдвиг у кромки: отрицательный — фон втягивается в круг, к середине сходит на нет.
  // 0.4 от диаметра — так кромка бара внутри круга уходит за его край и круг читается как линза
  const shift = wave
    ? -Math.max(4, Math.round(Math.min(wave.w, wave.h) * 0.4))
    : 0;

  return (
    <div
      ref={setBar}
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
              href={wave.map}
              x="0"
              y="0"
              width={wave.w}
              height={wave.h}
              preserveAspectRatio="none"
              result="map"
            />
            {/* фон гнётся к кромке круга: у середины сдвига нет, у кромки фон втягивается в линзу */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={shift}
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
      <span ref={lens} className="lg-track__lens" aria-hidden="true">
        {shown ? (
          <span className="lg-track__lens-content">
            {shown.icon ? (
              <span className="lg-track__icon" aria-hidden="true">
                {shown.icon}
              </span>
            ) : null}
            {labels ? (
              <span className="lg-track__label">{shown.label}</span>
            ) : null}
          </span>
        ) : null}
      </span>
    </div>
  );
}
