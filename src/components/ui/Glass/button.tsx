"use client";

// Стеклянная кнопка: стекло (по умолчанию), прозрачная, тонированная и заливка.
// Размеры — 36 / 44 / 52 px: md и lg удобно нажимать пальцем.
// Нажатие «жидкое»: форма вспухает, тянется за пальцем, светится в точке касания
// и отпускает с мягким покачиванием (useGlassPress). При reduced motion — без анимаций.

import { type ButtonHTMLAttributes, type ReactNode, useRef } from "react";
import { useRefraction } from "./engine/refraction";
import { useGlassPress } from "./press";

export type GlassButtonVariant =
  | "glass"
  | "clear"
  | "tinted"
  | "filled"
  | "destructive";
export type GlassButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex items-center justify-center gap-8 br-full font-w-500 whitespace-nowrap select-none touch-manipulation transition-[opacity,background-color] duration-200 ease-spring motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:opacity-40 disabled:pointer-events-none";

const SIZES: Record<GlassButtonSize, string> = {
  sm: "h-36 px-14 font-13",
  md: "h-44 px-18 font-14",
  lg: "h-52 px-24 font-16",
};

const VARIANTS: Record<GlassButtonVariant, string> = {
  glass: "liquid-glass text-foreground",
  clear: "relative border bg-background/30 backdrop-blur-8 text-foreground",
  tinted: "relative bg-accent/90 text-accent-foreground",
  filled: "relative bg-primary text-primary-foreground",
  destructive: "liquid-glass text-danger",
};

type Props = {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  /** иконка слева: <Plus size="sm" aria-hidden /> */
  icon?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    className?: string;
  };

export function GlassButton({
  variant = "glass",
  size = "md",
  icon,
  className = "",
  children,
  type = "button",
  ...rest
}: Props) {
  // одна пружина на кнопку: вспухание, натяжение за жестом, свет в точке касания
  const ref = useGlassPress<HTMLButtonElement>();
  // преломление фона у кромки — только у настоящего стекла (glass / destructive)
  const glassRef = useRef<HTMLButtonElement>(null);
  useRefraction(
    glassRef,
    { kind: "surface", strength: 1 },
    variant === "glass" || variant === "destructive",
  );

  return (
    <button
      ref={(el) => {
        ref.current = el;
        glassRef.current = el;
      }}
      type={type}
      data-glass-press=""
      className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
