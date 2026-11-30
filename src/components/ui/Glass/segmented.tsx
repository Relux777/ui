"use client";

// Сегментированный переключатель: порт Liquid Glass — держишь активный сегмент и ведёшь
// палец, таблетка надувается в линзу и едет по пунктам, выбор меняется на отпускании.
// Стрелки ← → переключают, role=tablist + aria-selected — для скринридера.

import type { ReactNode } from "react";
import { LensTrack, type LensTrackItem } from "./lens-track";

export type GlassSegmentedOption<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

export function GlassSegmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: readonly GlassSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** подпись для скринридера, если рядом нет видимого заголовка */
  label?: string;
  className?: string;
}) {
  const index = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );
  const items: LensTrackItem[] = options.map((o) => ({
    id: o.id,
    label: o.label,
    icon: o.icon,
  }));

  return (
    <LensTrack
      items={items}
      index={index}
      onChange={(next) => {
        const option = options[next];
        if (option) onChange(option.id);
      }}
      variant="segmented"
      label={label}
      className={`max-w-full ${className}`}
    />
  );
}
