"use client";

// Стеклянная карточка: поверхность из .liquid-glass, всё остальное — классами.
// Стеклу нужно что-то за спиной (градиент, фото, прокрутка) — на плоском фоне оно почти незаметно.
// Преломление у кромки включает движок (Chromium), в остальных браузерах — обычное размытие.

import { type ReactNode, useRef } from "react";
import { useRefraction } from "./engine/refraction";

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useRefraction(ref, { kind: "surface", strength: 1 });

  return (
    <div ref={ref} className={`liquid-glass relative br-2xl p-20 ${className}`}>
      {children}
    </div>
  );
}
