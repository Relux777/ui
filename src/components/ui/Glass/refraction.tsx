"use client";

// Настоящее преломление для стекла: SVG-фильтр с картой смещения — фон гнётся у кромки, три канала
// сдвигаются чуть по-разному, получается радужный край (дисперсия в толстом стекле).
// Включается только там, где это уместно: url() в backdrop-filter понимает лишь Chromium
// (Safari и Firefox потеряли бы размытие целиком), а также не при «уменьшить прозрачность»,
// не на слабом устройстве (data-weak) и не при reduced motion.
// Оберните участок со стеклом: <GlassRefraction> … .liquid-glass … </GlassRefraction>.

import { type ReactNode, useEffect, useState } from "react";

const MAP_W = 240;
const MAP_H = 120;

// карта смещения: к краям — цвет (сдвиг), в середине серый (0,5 — без сдвига)
function displacementMap(w: number, h: number) {
  const r = h / 2;
  const e = Math.round(Math.min(w, h) * 0.22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="x" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#f00"/></linearGradient><linearGradient id="y" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#00f"/></linearGradient></defs><rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:difference"/><rect x="${e}" y="${e}" width="${w - e * 2}" height="${h - e * 2}" rx="${r - e}" fill="#808080" style="filter:blur(${e / 2}px)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// url() в backdrop-filter понимает только Chromium (Chrome, Edge, Opera, Яндекс)
const isChromium = () =>
  // biome-ignore lint/suspicious/noExplicitAny: userAgentData есть не во всех типах
  ((navigator as any).userAgentData?.brands ?? []).some(
    (b: { brand: string }) => b.brand === "Chromium",
  );

export function GlassRefraction({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!isChromium()) return;
    if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.dataset.weak !== undefined) return;
    setOn(true);
  }, []);

  return (
    <div
      data-glass-refract={on ? "" : undefined}
      className={`relative ${className}`}
    >
      {on ? (
        <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
          <filter
            id="rd-glass-refract"
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={displacementMap(MAP_W, MAP_H)}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="map"
            />
            {/* три канала сдвигаются по-разному — радужная кромка */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale="-16"
              xChannelSelector="R"
              yChannelSelector="B"
              result="dr"
            />
            <feColorMatrix
              in="dr"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="r"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale="-13"
              xChannelSelector="R"
              yChannelSelector="B"
              result="dg"
            />
            <feColorMatrix
              in="dg"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="g"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale="-10"
              xChannelSelector="R"
              yChannelSelector="B"
              result="db"
            />
            <feColorMatrix
              in="db"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="b"
            />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
}
