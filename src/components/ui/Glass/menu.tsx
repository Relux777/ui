"use client";

// Меню на стекле: кнопка открывает панель пружинкой (появление и уход — переходом, как в iOS),
// клик мимо и Esc закрывают, выбор пункта отдаётся наружу. Панель — тоже стекло (.liquid-glass).

import { ChevronDown } from "@boxicons/react/ChevronDown";
import { type ReactNode, useEffect, useRef, useState } from "react";

export type GlassMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** пункт-удаление: красный */
  destructive?: boolean;
};

export function GlassMenu({
  items,
  onSelect,
  label = "Меню",
  trigger,
  align = "left",
  className = "",
}: {
  items: readonly GlassMenuItem[];
  onSelect?: (id: string) => void;
  /** подпись кнопки и панели для скринридера */
  label?: string;
  /** содержимое кнопки вместо label */
  trigger?: ReactNode;
  /** куда раскрывать панель от кнопки */
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const place =
    align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left";

  return (
    <div ref={root} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        className="liquid-glass relative flex h-44 items-center gap-8 pl-18 pr-14 br-full font-14 font-w-500 touch-manipulation transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        {trigger ?? label}
        <ChevronDown
          size="xs"
          aria-hidden="true"
          className={`transition-[rotate] duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      {/* панель всегда в разметке: так работают и появление, и плавный уход (data-open — переход) */}
      <div
        role="menu"
        aria-label={label}
        aria-hidden={!open}
        inert={!open}
        data-open={open || undefined}
        className={`liquid-glass absolute top-full z-20 mt-8 min-w-200 p-6 br-xl origin-top opacity-0 scale-95 pointer-events-none transition-[opacity,scale] duration-200 ease-spring motion-reduce:transition-none data-open:opacity-100 data-open:scale-100 data-open:pointer-events-auto ${place}`}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            onClick={() => {
              onSelect?.(item.id);
              setOpen(false);
            }}
            className={`flex w-full h-44 items-center gap-10 px-12 br-lg text-left font-14 touch-manipulation transition-colors duration-150 hover:bg-foreground/8 focus-visible:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:transition-none ${item.destructive ? "text-danger" : ""}`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
