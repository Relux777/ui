// Установка RenDit UI — только Next.js: страница больше не предлагает выбрать платформу, путь один.
// Здесь данные шагов без React — их проверяет юнит-тест (guide.test.ts): команды и файлы сверяются с package.json
// и файлами проекта. Шаги собирает steps.tsx, показывает page.tsx.
//
// В тексте: `код` → <Code>, [текст](адрес) → ссылка. Текст остаётся строкой — его видно тесту.

export type GuideCode = {
  /** имя файла в шапке блока; без него — просто код с кнопкой копирования */
  file?: string;
  /** команда терминала: у строк приглашение $, строки с # — комментарии */
  terminal?: boolean;
  code: string;
};

export type GuideFile = { path: string; text: string; folder?: boolean };

/** вопрос и ответ: что выбрать в create-next-app */
export type GuideAnswer = [question: string, answer: string];

export type GuideNote = { tone?: "info" | "warning" | "tip"; text: string };

export type GuideStep = {
  title: string;
  text?: string;
  answers?: GuideAnswer[];
  /** что положить в проект: путь и зачем */
  files?: GuideFile[];
  code?: GuideCode[];
  note?: GuideNote;
  optional?: boolean;
  /** живой пример под шагом — «так это выглядит» */
  preview?: "hero";
};

// ── Куски кода ─────────────────────────────────────────────────────────────
// SCRIPTS сверяются тестом с настоящим package.json, NEXT_CONFIG — с next.config.ts, LAYOUT_* — с layout.tsx.

export const SCRIPTS = {
  dev: "node rendit-code/cli.mjs dev",
  build: "node rendit-code/cli.mjs build && next build",
  start: "next start",
  "rendit-code": "node rendit-code/cli.mjs build",
  "rendit-code:watch": "node rendit-code/cli.mjs watch",
  "rendit-code:vscode": "node rendit-code/vscode/install.mjs",
} as const;

const PACKAGE_SCRIPTS = `"scripts": {\n${Object.entries(SCRIPTS)
  .map(([name, command]) => `  "${name}": "${command}"`)
  .join(",\n")}\n}`;

const NEXT_CONFIG = `import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "src/assets/scss")],
  },
};

export default nextConfig;`;

// корневой макет: стили, шрифт, тема (как в проекте RenDit UI)
const LAYOUT_BASE = `import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import "@/assets/scss/RenDit_UI.scss";
import "@/assets/scss/generated/rendit-code.css";

// вариативный шрифт: ось wght — 400…700. Next кладёт имя семейства в --font-google-sans,
// а font-family с этой переменной задаёт generic/_base.scss
const googleSans = localFont({
  src: "../assets/fonts/GoogleSans-Variable.ttf",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-google-sans",
});

export const metadata: Metadata = { title: "Мой сайт" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={googleSans.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}`;

const THEME_PROVIDER = `"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import type { ComponentProps } from "react";

// data-theme — на нём токены RenDit SCSS: тема системы по умолчанию, при смене — без переходов
export function ThemeProvider(props: ComponentProps<typeof NextThemes>) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    />
  );
}`;

const THEME_CONFIG = `// тема и цвет панели браузера — как в проекте RenDit UI (src/config/theme.ts)
export const THEME_COLORS = { light: "#fafafb", dark: "#070707" } as const;

// ключ next-themes в localStorage: "light" | "dark" | "system"
export const THEME_KEY = "theme";

// встроенный скрипт для <head>: до первого кадра цвет панели браузера — по теме сайта
export const THEME_COLOR_SCRIPT = \`try {
  var theme = localStorage.getItem("theme");
  var dark = theme === "dark" ||
    (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  var color = dark ? "#070707" : "#fafafb";
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < metas.length; i++) metas[i].content = color;
} catch (e) {}\`;`;

// что поменялось в макете из шага 8 — только тема
const LAYOUT_THEME = `// src/app/layout.tsx — добавьте в макет из шага 8
import type { Viewport } from "next";
import { THEME_COLOR_SCRIPT, THEME_COLORS, THEME_KEY } from "@/config/theme";
import { ThemeProvider } from "@/providers/theme-provider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // браузер знает только тему системы — цвет по теме сайта поставит скрипт ниже
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

// внутри <html> макета:
<head>
  <script dangerouslySetInnerHTML={{ __html: THEME_COLOR_SCRIPT }} />
</head>
<body>
  <ThemeProvider storageKey={THEME_KEY}>{children}</ThemeProvider>
</body>`;

const PAGE = `export default function Home() {
  return (
    <main className="container py-48 flex flex-col items-start gap-16">
      <h1 className="font-36 font-w-700 -letter-s-2">Привет, RenDit UI</h1>
      <p className="max-w-480 text-foreground-muted">
        Классы в разметке, цвета из токенов — тёмная тема работает сама.
      </p>
      <button
        type="button"
        className="h-40 px-16 br-full bg-primary text-primary-foreground font-w-600 transition-colors hover:bg-primary-hover"
      >
        Кнопка
      </button>
    </main>
  );
}`;

const BUTTON_MODULE = `@use "tools/mixins" as *;

.button {
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--primary);
  color: var(--primary-foreground);

  @include hover {
    background: var(--primary-hover);
  }
}`;

// ── Шаги ───────────────────────────────────────────────────────────────────

export const STEPS: GuideStep[] = [
  {
    title: "Требования",
    text: "Нужен Node.js 20.9 или новее — его требуют Next.js 16 и движок RenDit Code (в CI проекта стоит Node.js 24). Ещё npm 10+, Git и любой редактор: в VS Code подсказки классов даёт расширение из `rendit-code/vscode/`. Проверьте окружение:",
    code: [{ terminal: true, code: "node -v\nnpm -v" }],
    note: {
      text: "Node.js ещё нет — поставьте LTS с [nodejs.org](https://nodejs.org/): команда `node -v` должна показать 20.9 или больше.",
    },
  },
  {
    title: "Создайте проект Next.js",
    text: "Стандартный `create-next-app`: App Router, TypeScript и папка `src/` — тот же стек, на котором сделан сам RenDit UI. Запустите и ответьте на вопросы:",
    code: [
      {
        terminal: true,
        code: "npx create-next-app@latest my-site\ncd my-site",
      },
    ],
    answers: [
      ["TypeScript", "Да"],
      ["ESLint", "Да"],
      ["Tailwind CSS", "Нет — стили даст RenDit UI"],
      ["src/ directory", "Да"],
      ["App Router", "Да"],
      ["Import alias", "@/* — по умолчанию"],
    ],
    note: {
      tone: "warning",
      text: "App Router обязателен: вся инструкция — для папки `src/app/`. Tailwind не подключайте — его классы пересекаются с RenDit Code. `tsconfig.json` менять не нужно: алиас `@/*` → `src/*` уже есть, импорты в примерах — на нём.",
    },
  },
  {
    title: "Скачайте RenDit UI",
    text: "Пакета в npm нет: RenDit UI ставится файлами. Скачайте архив последней версии — кнопка выше или [страница релизов](https://github.com/Relux777/ui/releases). Внутри:",
    files: [
      {
        path: "rendit-code/",
        text: "движок RenDit Code: CLI, ядро, расширение VS Code",
        folder: true,
      },
      {
        path: "rendit.config.mjs",
        text: "настройки движка: брейкпоинты, где искать классы, safelist",
      },
      {
        path: "src/assets/scss/",
        text: "RenDit SCSS: токены, база, сетка и компоненты",
        folder: true,
      },
      {
        path: "src/assets/css/",
        text: "готовый CSS — на случай быстрого старта без движка",
        folder: true,
      },
    ],
    note: {
      text: "Быстрый старт без движка: возьмите из `src/assets/css/` файл `rendit-ui.css` (там всё — токены и готовый набор классов), положите в `src/styles/` и подключите в макете вместо SCSS: остальные шаги про движок можно пропустить. Но для проекта на Next.js советуем полный путь — свои классы и токены движок собирает сам.",
    },
  },
  {
    title: "Поставьте зависимости",
    text: "`sass` нужен Next.js для `.scss` и движку — из него он читает токены. `next-themes` переключает тему в шаге 9.",
    code: [{ terminal: true, code: "npm install sass next-themes" }],
    note: {
      text: "Менеджер пакетов — любой: `pnpm add sass next-themes` или `yarn add sass next-themes`. Команды движка от него не зависят.",
    },
  },
  {
    title: "Скопируйте файлы",
    text: "Распакуйте архив и положите файлы в проект — рядом с `package.json`, ничего не переименовывая:",
    files: [
      { path: "rendit.config.mjs", text: "настройки движка" },
      {
        path: "rendit-code/",
        text: "движок целиком: CLI, ядро, расширение VS Code",
        folder: true,
      },
      {
        path: "src/assets/scss/",
        text: "RenDit SCSS — её подключает корневой макет",
        folder: true,
      },
    ],
    note: {
      tone: "tip",
      text: "Шрифт сайта (`GoogleSans-Variable.ttf`) в архив не входит: возьмите его из [репозитория](https://github.com/Relux777/ui/tree/main/src/assets/fonts) и положите в `src/assets/fonts/`. Без него будет системный шрифт — всё остальное работает.",
    },
  },
  {
    title: "Замените команды",
    text: "В `package.json` команды `dev` и `build` должны запускать движок: `dev` собирает CSS, следит за классами и поднимает `next dev`; `build` собирает CSS перед `next build`.",
    code: [{ file: "package.json", code: PACKAGE_SCRIPTS }],
    note: {
      tone: "warning",
      text: "Голые `next dev` и `next build` классы не соберут — новые стили не появятся. Старую команду `dev` замените, а не добавляйте рядом: нужна ровно одна.",
    },
  },
  {
    title: "Разрешите короткие пути в SCSS",
    text: 'В `next.config.ts` укажите папку RenDit SCSS — тогда в своих модулях работают `@use "tools/mixins"` и `@use "settings/tokens"` без `../../`.',
    code: [{ file: "next.config.ts", code: NEXT_CONFIG }],
    note: {
      tone: "tip",
      text: "Это единственная настройка Next.js, которая нужна RenDit UI. Остальные настройки — в `rendit.config.mjs`.",
    },
  },
  {
    title: "Подключите стили и шрифт",
    text: "В корневом макете `src/app/layout.tsx` — два импорта: RenDit SCSS, затем CSS классов движка. Шрифт подключите через `next/font/local`: Next положит его семью в `--font-google-sans`, её берёт RenDit SCSS.",
    code: [{ file: "src/app/layout.tsx", code: LAYOUT_BASE }],
    note: {
      text: "`src/assets/scss/generated/rendit-code.css` появится при первом `npm run dev` или `npm run rendit-code` — так и должно быть. Файлы в `generated/` не редактируют: их пишет движок. `suppressHydrationWarning` нужен теме из следующего шага: next-themes меняет атрибут до React.",
    },
  },
  {
    title: "Включите тему",
    text: 'Тёмная тема — атрибут `data-theme="dark"` на `<html>`: на нём токены RenDit SCSS и вариант `dark:`. `next-themes` ставит атрибут до первой отрисовки и помнит выбор. Цвет панели браузера на телефоне — встроенным скриптом в `<head>`, иначе полоса сверху мигает цветом системы.',
    code: [
      { file: "src/providers/theme-provider.tsx", code: THEME_PROVIDER },
      { file: "src/config/theme.ts", code: THEME_CONFIG },
      { code: LAYOUT_THEME },
    ],
    note: {
      text: "Больше о теме и кнопке переключения — в [«Тёмной теме»](/docs/scss/dark).",
    },
  },
  {
    title: "Первый компонент",
    text: "Запустите `npm run dev` — движок соберёт CSS и поднимет Next.js. Замените `src/app/page.tsx`: классы пишутся строками целиком, числа — пиксели, цвета — токены, варианты — `md:`, `hover:`, `dark:`.",
    code: [{ file: "src/app/page.tsx", code: PAGE }],
    note: {
      tone: "tip",
      text: "Класс не появился? Сайт запущен через `next dev` вместо `npm run dev` или класс собран из частей в рантайме (`bg-` плюс цвет) — движок видит только полные строки.",
    },
    preview: "hero",
  },
  {
    title: "Свои стили модулями",
    optional: true,
    text: "Когда классами не выразить: CSS-модуль рядом с компонентом. Миксины и токены RenDit SCSS работают короткими путями из шага 7, тёмная тема переключится сама.",
    code: [{ file: "src/app/button.module.scss", code: BUTTON_MODULE }],
    note: {
      text: 'Импорт обычный: `import styles from "./button.module.scss"`, дальше `styles.button` в `className` — рядом с классами RenDit Code.',
    },
  },
];

export const DONE: GuideStep = {
  title: "Готово",
  text: "Проект на Next.js и RenDit UI работает: стили подключены, классы собираются на лету, тема переключается. Всё лежит обычными файлами — токены, конфиг и даже движок можно менять под себя.",
};

// ── Текст шага → куски ─────────────────────────────────────────────────────

export type InlinePart = { text: string; code?: boolean; href?: string };

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

// обычный текст, `код` и [ссылка](адрес) — так текст шага остаётся строкой
export function inline(source: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of source.matchAll(INLINE)) {
    if (match.index > last)
      parts.push({ text: source.slice(last, match.index) });
    parts.push(
      match[1] !== undefined
        ? { text: match[1], code: true }
        : { text: match[2], href: match[3] },
    );
    last = match.index + match[0].length;
  }
  if (last < source.length) parts.push({ text: source.slice(last) });
  return parts;
}
