// Классы страницы «Тени»: для конструктора (SHADOW_CLASSES) и таблицы «класс → CSS» (TABLE_CLASSES).
// CSS считает движок при сборке страницы.

export const SHADOW_CLASSES = [
  "shadow-1",
  "shadow-2",
  "shadow-3",
  "shadow-4",
  "shadow-5",
  "shadow-6",
  "shadow-7",
  "shadow-9",
  "shadow-8",
  "shadow-10",
  "shadow-11",
  "shadow-12",
  "shadow-inset",
  "shadow-line",
  "shadow-glass",
  "shadow-none",
];

// ── свои тени: обычный box-shadow произвольным значением ────────────────────
// Класс shadow-[…] отдаёт цвет/размеры как есть; «_» в нём — пробел. Готовые токены
// --shadow-1…12 можно смешивать со своими слоями в одном значении.

export const SHADOW_TOKENS = [
  "accent",
  "secondary",
  "success",
  "danger",
] as const;
export type ShadowToken = (typeof SHADOW_TOKENS)[number];

/** Сила цветной тени в процентах токена: чем больше, тем плотнее свечение. */
export const SHADOW_LEVELS = [25, 40, 60] as const;
export type ShadowLevel = (typeof SHADOW_LEVELS)[number];

/** Класс цветной тени: цвет токена + прозрачность, меняется вместе с темой. */
export const colorShadow = (token: ShadowToken, level: ShadowLevel) =>
  `shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--${token})_${level}%,transparent)]`;

// пресеты конструктора: своя тень выключается, включается цветом, кольцом, внутрь или двумя слоями
export const CUSTOM_PRESETS = {
  ring: "shadow-[var(--shadow-4),0_0_0_3px_color-mix(in_oklab,var(--accent)_40%,transparent)]",
  inset:
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(0_0_0/0.25)]",
  double:
    "shadow-[0_1px_2px_rgb(0_0_0/0.2),0_12px_24px_-12px_var(--secondary)]",
} as const;
export type CustomPreset = keyof typeof CUSTOM_PRESETS;

/** Всё, что конструктор может показать: матрица цветов и пресеты. */
export const CUSTOM_CLASSES = [
  ...SHADOW_TOKENS.flatMap((token) =>
    SHADOW_LEVELS.map((level) => colorShadow(token, level)),
  ),
  ...Object.values(CUSTOM_PRESETS),
  // один цвет без примеси и вариант для тёмной темы — как на странице
  "shadow-[0_10px_30px_-12px_var(--accent)]",
  "dark:shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_45%,transparent)]",
];

export const TABLE_CLASSES = [
  ...SHADOW_CLASSES,
  "hover:shadow-4",
  "dark:shadow-none",
];

// фоны и текст конструктора — тоже просим у движка, чтобы вкладка «CSS» показывала их правила
export const BODY_CLASSES = [
  "bg-surface",
  "bg-surface-muted",
  "bg-surface-inverse",
  "bg-primary",
  "bg-secondary",
  "bg-accent",
  "bg-transparent",
  "text-foreground",
  "text-foreground-inverse",
  "text-primary-foreground",
  "text-secondary-foreground",
  "text-accent-foreground",
];
