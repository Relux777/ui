"use client";

// Стеклянная кнопка: стекло (по умолчанию), прозрачная, тонированная и заливка.
// Размеры — 36 / 44 / 52 px: md и lg удобно нажимать пальцем. Стекло берёт из .liquid-glass,
// всё остальное — классами RenDit Code, поэтому тему, радиус и цвет меняет страница.

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type GlassButtonVariant =
  | "glass"
  | "clear"
  | "tinted"
  | "filled"
  | "destructive";
export type GlassButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex items-center justify-center gap-8 br-full font-w-500 whitespace-nowrap select-none touch-manipulation transition-[scale,opacity,background-color] duration-200 ease-spring active:scale-97 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:opacity-40 disabled:pointer-events-none";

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
  return (
    <button
      type={type}
      className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
