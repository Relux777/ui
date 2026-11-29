"use client";

// Переключатель на стекле: точка на пружине, при нажатии вытягивается от края, как в iOS.
// При включении трек подсвечивается цветом (accent по умолчанию). role=switch — скринридер
// говорит «включён / выключен».

import { useState } from "react";

const TINTS = {
  accent: "aria-[checked=true]:bg-accent/85",
  secondary: "aria-[checked=true]:bg-secondary/85",
  success: "aria-[checked=true]:bg-success/85",
  danger: "aria-[checked=true]:bg-danger/85",
} as const;

export function GlassSwitch({
  checked,
  onChange,
  label,
  tint = "accent",
  className = "",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** подпись для скринридера; видимую подпись ставит страница */
  label?: string;
  tint?: keyof typeof TINTS;
  className?: string;
}) {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-press={pressed || undefined}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onBlur={release}
      onClick={() => onChange(!checked)}
      className={`liquid-glass relative inline-flex shrink-0 items-center w-58 h-36 p-4 br-full touch-manipulation transition-colors duration-300 ease-spring motion-reduce:transition-none ${TINTS[tint]} ${className}`}
    >
      <span
        className={`size-28 br-full bg-white shadow-2 transition-[translate,scale] duration-300 ease-spring motion-reduce:transition-none ${
          checked ? "translate-x-22 origin-right" : "translate-x-0 origin-left"
        } ${pressed ? "scale-x-125" : ""}`}
      />
    </button>
  );
}
