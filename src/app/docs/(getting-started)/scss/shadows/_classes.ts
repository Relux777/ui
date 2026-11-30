// Классы страницы «Тени»: таблица, заготовки конструктора и CSS примеров.
// Классы примеров считает движок при сборке страницы (classCss), а тень из конструктора
// собирается на лету и получает CSS прямо из выбранных значений — см. _builder.tsx.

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

// ── примеры сложных теней на странице ───────────────────────────────────────
// Каждый — обычный box-shadow из нескольких слоёв; «_» в классе — пробел.

export const COMPLEX_CLASSES = [
  // неоморфизм: свет сверху-слева, тень снизу-справа
  "shadow-[6px_6px_14px_rgb(0_0_0/0.18),-6px_-6px_14px_rgb(255_255_255/0.85)]",
  // стеклянная карточка: кромка изнутри, близкая тень, далёкое свечение
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.08),0_16px_40px_-16px_color-mix(in_oklab,var(--secondary)_45%,transparent)]",
  // светящаяся кнопка: тонкое кольцо и мягкое цветное свечение
  "shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_55%,transparent),0_8px_28px_-8px_color-mix(in_oklab,var(--accent)_70%,transparent)]",
  // стопка карточек: три слоя с растущим размытием уходят вниз
  "shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_12px_-4px_rgb(0_0_0/0.12),0_18px_32px_-12px_rgb(0_0_0/0.18)]",
  // вдавленная: внутренняя тень сверху и светлая кромка снизу
  "shadow-[inset_0_2px_6px_rgb(0_0_0/0.18),inset_0_-1px_0_rgb(255_255_255/0.6)]",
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
