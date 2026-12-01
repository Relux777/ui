"use client";

// Трек выбора: стеклянный бар, пилюля выбранного пункта и капсула-линза, которая «надувается»
// из пилюли при нажатии. Собственный движок (use-selection): без постоянных копий DOM.
// Наведение мышью линзу не поднимает — оно только делает пункт непрозрачным (opacity в SCSS).
// Линза выше бара и выходит за его верх и низ, а шириной — больше слота: это капсула, как в
// референсе (Apple Liquid Glass), а не круг. Внутри — увеличенная копия содержимого бара под
// линзой: React собирает её один раз в начале жеста (пункты бара одним рядом) и убирает после
// отпускания; положение копии считается из --lg-x/CSS без пересборки, поэтому линза едет плавно.
// Настоящее содержимое под линзой гаснет ровно на столько, на сколько его накрыла кромка
// (--lg-hide у пункта) — иконка и подпись не двоятся.
// Кромка: свой SVG-фильтр преломления (feImage + feDisplacementMap) на содержимом линзы —
// в середине сдвига нет, у края копия «втягивается» в линзу. Фильтр работает только в Chromium,
// только пока линза поднята и без blur — середина остаётся чёткой; в других браузерах линза —
// чистое стекло без искажений.
// Свечение и размазывание: у линзы мягкий ореол (box-shadow от --lg-active, сила от --lg-lift),
// а перед ней лежит слой .lg-track__lens-rim с backdrop-filter blur и маской-кольцом — размыт
// только периметр капсулы, середина с копией остаётся чёткой. Слой — сосед линзы, а не её
// ребёнок: у поднятой линзы стоит backdrop-filter преломления, и вложенный blur размывал бы
// только её заливку.
// Геометрию линзы меряет use-selection и отдаёт в CSS: --lg-slot, --lg-lens-w/h, --lg-track-w/h.
// Цвет активного пункта — переменная --lg-active.

import type { CSSProperties, ReactNode, Ref } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { clamp } from "./spring";
import { useLensTrack } from "./use-selection";

export type LensTrackItem = { id: string; label: string; icon?: ReactNode };

// Карта смещения для кромки линзы (canvas → PNG в feImage). Капсула: расстояние считаем от
// её срединной линии, поэтому карта точно повторяет форму, а не «эллипс» — у прямоугольника
// с круглыми концами углы не размазываются. В середине карта 128 (сдвига нет — там содержимое
// линзы чёткое), к кромке сдвиг плавно растёт и направлен к центру: фон у края втягивается
// в линзу. Карта бьёт по backdrop-filter, поэтому само стекло и увеличенная копия не мажутся —
// гнётся только то, что за линзой (кромка бара, фон страницы).
function rimMap(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const image = ctx.createImageData(w, h);
  const data = image.data;
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  const r = Math.max(1, h / 2);
  const straight = Math.max(0, w / 2 - r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const dx = Math.max(Math.abs(x - cx) - straight, 0);
      const edge = Math.hypot(dx, y - cy) / r;
      const k = clamp((edge - 0.42) / 0.58, 0, 1);
      // плавное нарастание без ступеньки: иначе на границе кольца видно разрыв картинки
      const wave = k * k * (3 - 2 * k);
      const len = Math.hypot(x - cx, y - cy) || 1;
      data[i] = Math.round(128 - ((x - cx) / len) * wave * 127);
      data[i + 1] = 128;
      data[i + 2] = Math.round(128 - ((y - cy) / len) * wave * 127);
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

// url() в filter понимает Chromium (Chrome, Edge, Opera, Яндекс) — проверка как в refraction.tsx.
// В остальных браузерах линза останется чистым стеклом.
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
  // фильтр преломления появляется только после замера линзы и только в Chromium: в разметке
  // сервера его нет, поэтому гидратация не расходится
  const [wave, setWave] = useState<{
    w: number;
    h: number;
    map: string;
    depth: number;
  } | null>(null);
  // пункт под линзой: по нему рисуем увеличенную копию содержимого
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
    // таб-бар: капсула выше бара на 14px и шире слота на 30%; сегменты — компактнее
    overhang: variant === "tabbar" ? 14 : 12,
    spread: variant === "tabbar" ? 0.3 : 0.16,
  });

  useEffect(() => {
    if (!waveAllowed()) return;
    const el = lens.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 2 || h < 2) return;
      const map = rimMap(w, h);
      if (!map) return;
      setWave((prev) =>
        prev?.w === w && prev.h === h
          ? prev
          : { w, h, map, depth: Math.max(6, Math.round(Math.min(w, h) * 0.2)) },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
      {/* Фильтр преломления: ничего не рисует, только ссылка url(#…) из --lg-wave */}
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
            {/* у середины сдвига нет, у кромки содержимое линзы втягивается внутрь */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={wave.depth}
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
          style={{ "--lg-i": i } as CSSProperties}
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
      {/* Кромка линзы: размыт только периметр капсулы (маска-кольцо), середина остаётся
          чёткой. Слой-сосед перед линзой, а не внутри: у поднятой линзы свой backdrop-filter
          преломления, и вложенный blur размывал бы только её заливку, а не бар. */}
      <span className="lg-track__lens-rim" aria-hidden="true" />
      {/* Линза: капсула поверх пунктов. Копия содержимого живёт только на время жеста,
          собирается из тех же пунктов, но без кнопок и ролей. Порядок слоёв: преломлённый
          backdrop (backdrop-filter у самой линзы) → заливка/кромка → увеличенная копия. */}
      <span ref={lens} className="lg-track__lens" aria-hidden="true">
        {preview !== null ? (
          <span className="lg-track__lens-row" aria-hidden="true">
            {items.map((item, i) => (
              <span
                key={item.id}
                className="lg-track__lens-item"
                data-active={i === preview ? "" : undefined}
              >
                {item.icon ? (
                  <span className="lg-track__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                {labels ? (
                  <span className="lg-track__label">{item.label}</span>
                ) : null}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </div>
  );
}
