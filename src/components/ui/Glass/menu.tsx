"use client";

// Меню — порт анимации GlassMenu из Liquid Glass (github.com/zakisheriff/Liquid-Glass, MIT):
// копия src/components/GlassMenu/GlassMenu.tsx и GlassMenu.css (появление и уход).
// Панель вырастает из угла кнопки каплей: стекло тянется по пружине (transform, без пересчёта
// размеров), пункты проступают из размытия; на закрытии капля втягивается обратно в кнопку.
// Наш контракт сохранён: кнопка с aria-haspopup="menu", панель role="menu" с data-open,
// пункты [role=menuitem], Esc и клик мимо закрывают, выбор отдаётся onSelect.

import { ChevronDown } from "@boxicons/react/ChevronDown";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { haptic } from "./engine/haptics";
import { clamp, createSpring, springFrom } from "./engine/spring";
import { useGlassPress } from "./press";

const OPEN = springFrom(0.36, 0.74);
/** Недемпфированное закрытие: капля садится в кнопку с лёгким покачиванием. */
const CLOSE = springFrom(0.42, 0.66);
const FADE = springFrom(0.24, 1);
const FADE_OUT = springFrom(0.2, 1);
/** Ширина панели до ограничения шириной экрана. */
const PANEL_WIDTH = 200;
/** Конечное скругление панели — --radius-xl; капля в полёте круглая. */
const PANEL_RADIUS = 24;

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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const press = useGlassPress<HTMLDivElement>();
  const alignRef = useRef(align);
  useEffect(() => {
    alignRef.current = align;
  }, [align]);
  const animation = useRef<{
    measure: () => void;
    set: (open: boolean) => void;
  } | null>(null);

  // Геометрия и пружины капли. Панель всегда в разметке: так работают и появление, и плавный
  // уход, а суммарный размер (W×H) меряется один раз и на открытии — по нему же считается клип.
  useEffect(() => {
    const triggerEl = triggerRef.current;
    const glassEl = glass.current;
    const contentEl = content.current;
    if (!triggerEl || !glassEl || !contentEl) return;

    const box = { w: 1, h: 1, W: 1, H: 1, cw: 1, ch: 1, r: 1 };
    let revealScale = 1;
    let closing = false;

    // Пункты масштабированы к углу кнопки — режем их в собственных единицах, а не в экранных.
    const clip = () => {
      const k = revealScale;
      const end = alignRef.current === "right";
      const right = Math.max(0, box.W - box.cw / k);
      const bottom = Math.max(0, box.H - box.ch / k);
      const done = box.cw >= box.W - 0.5 && box.ch >= box.H - 0.5 && k === 1;
      contentEl.style.clipPath = done
        ? ""
        : `inset(0 ${end ? 0 : right}px ${bottom}px ${end ? right : 0}px round ${
            box.r / k
          }px)`;
    };

    // Капля: стекло финального размера сжимается transform'ом к углу кнопки. Радиус живёт
    // в собственных единицах панели, поэтому делится на масштаб — иначе в полёте он поедет.
    const shape = (p: number) => {
      const cw = Math.max(1, box.w + (box.W - box.w) * p);
      const ch = Math.max(1, box.h + (box.H - box.h) * p);
      const sx = cw / box.W;
      const sy = ch / box.H;
      glassEl.style.transform = `scale(${sx}, ${sy})`;
      const land = clamp((p - 0.5) / 0.5, 0, 1);
      const r = (Math.min(cw, ch) / 2) * (1 - land) + PANEL_RADIUS * land;
      glassEl.style.borderRadius = `${r / sx}px / ${r / sy}px`;
      box.cw = cw;
      box.ch = ch;
      box.r = r;
      clip();
      // У размеров кнопки формы совпадают — на этом отрезке стекло проявляется.
      const k = clamp(p / (closing ? 0.7 : 0.35), 0, 1);
      glassEl.style.opacity = String(closing ? Math.min(1, k * 1.4) : k);
    };

    // Пункты проступают из размытия на задемпфированной кривой: размываются один раз, дальше
    // резкие. Прозрачность и масштаб ведёт тот же прогресс.
    const reveal = (q: number) => {
      const t = clamp(q, 0, 1);
      const blur = 9 * (1 - t) ** 2.5;
      contentEl.style.opacity = String(t);
      revealScale = t < 0.999 ? 0.82 + 0.18 * t : 1;
      contentEl.style.scale = revealScale === 1 ? "" : String(revealScale);
      clip();
      contentEl.style.filter =
        blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
    };

    const morph = createSpring(0, OPEN, (p) => shape(p));
    const fade = createSpring(0, FADE, reveal);

    const measure = () => {
      const W = Math.max(
        triggerEl.offsetWidth,
        Math.min(PANEL_WIDTH, window.innerWidth - 24),
      );
      contentEl.style.width = `${W}px`;
      const H = Math.max(triggerEl.offsetHeight, contentEl.offsetHeight);
      glassEl.style.width = `${W}px`;
      glassEl.style.height = `${H}px`;
      box.w = triggerEl.offsetWidth || 1;
      box.h = triggerEl.offsetHeight || 1;
      box.W = W;
      box.H = H;
      shape(morph.value);
      reveal(fade.value);
    };

    const api = {
      measure,
      set(next: boolean) {
        closing = !next;
        fade.tune(next ? FADE : FADE_OUT);
        fade.set(next ? 1 : 0);
        morph.tune(next ? OPEN : CLOSE);
        morph.set(next ? 1 : 0);
      },
    };
    animation.current = api;

    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => {
      animation.current = null;
      window.removeEventListener("resize", onResize);
      morph.stop();
      fade.stop();
      glassEl.style.removeProperty("transform");
      glassEl.style.removeProperty("opacity");
      glassEl.style.removeProperty("border-radius");
      glassEl.style.removeProperty("width");
      glassEl.style.removeProperty("height");
      for (const name of ["clip-path", "opacity", "scale", "filter", "width"])
        contentEl.style.removeProperty(name);
    };
  }, []);

  useEffect(() => {
    const motion = animation.current;
    if (!motion) return;
    if (!open) {
      motion.set(false);
      return;
    }
    motion.measure();
    motion.set(true);
    // Фокус — в первый пункт, как в iOS.
    content.current
      ?.querySelector<HTMLElement>('[role^="menuitem"]')
      ?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={(el) => {
        root.current = el;
        press.current = el;
      }}
      className={`relative inline-block ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        data-glass-press=""
        onClick={() => setOpen((v) => !v)}
        className="liquid-glass relative flex h-44 items-center gap-8 pl-18 pr-14 br-full font-14 font-w-500 touch-manipulation transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        {trigger ?? label}
        <ChevronDown
          size="xs"
          aria-hidden="true"
          className={`transition-[rotate] duration-200 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {/* Панель всегда в разметке: открытость — data-open, скрытость — aria-hidden + inert. */}
      <div className="lg-menu__shell" data-align={align}>
        <div
          ref={glass}
          className="lg-menu__glass liquid-glass"
          aria-hidden="true"
        />
        <div
          ref={content}
          role="menu"
          aria-label={label}
          aria-hidden={!open}
          inert={!open}
          data-open={open || undefined}
          className="lg-menu__content"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              data-glass-press=""
              data-destructive={item.destructive ? "" : undefined}
              onClick={() => {
                haptic();
                onSelect?.(item.id);
                setOpen(false);
              }}
              className="lg-menu__item"
            >
              {item.icon != null && (
                <span className="lg-menu__icon">{item.icon}</span>
              )}
              <span className="lg-menu__label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
