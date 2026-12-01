"use client";

// Стеклянная карточка: поверхность из .liquid-glass, всё остальное — классами.
// Стеклу нужно что-то за спиной (градиент, фото, прокрутка) — на плоском фоне оно почти незаметно.

import type { ReactNode } from "react";

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`liquid-glass relative br-2xl p-20 ${className}`}>
      {children}
    </div>
  );
}
