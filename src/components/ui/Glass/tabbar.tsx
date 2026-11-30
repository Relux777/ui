"use client";

// Нижняя панель: порт Liquid Glass. Зажали активный пункт — из таблетки надувается линза,
// ведёшь палец по пунктам — линза едет и подсвечивает тот, над которым сейчас; отпустили —
// выбор падает в ближайший слот с покачиванием. Кнопки делят ширину поровну (влезает и в 320px).

import type { ReactNode } from "react";
import { LensTrack, type LensTrackItem } from "./lens-track";

export type GlassTabBarItem<T extends string> = {
  id: T;
  label: string;
  icon: ReactNode;
};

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
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );
  const trackItems: LensTrackItem[] = items.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
  }));

  return (
    <LensTrack
      items={trackItems}
      index={index}
      onChange={(next) => {
        const item = items[next];
        if (item) onChange(item.id);
      }}
      variant="tabbar"
      labels={labels}
      label={label}
      className={`w-full ${className}`}
    />
  );
}
