// Установка и настройка — первая вкладка «Справки». Только Next.js: страница не предлагает выбрать платформу,
// а ведёт одним путём — требования, проект, движок, стили, тема, первый компонент (install/steps.tsx, guide.ts),
// проверка, деплой на Vercel, настройка проекта, что лежит в проекте, вопросы и ответы. Справа — оглавление
// (от 1200px); на телефоне те же разделы — в быстром переходе.

import { ArrowDown } from "@boxicons/react/ArrowDown";
import { BookOpen } from "@boxicons/react/BookOpen";
import { Code as CodeIcon } from "@boxicons/react/Code";
import { Cog } from "@boxicons/react/Cog";
import { Github } from "@boxicons/react/Github";
import { History } from "@boxicons/react/History";
import { Moon } from "@boxicons/react/Moon";
import { Palette } from "@boxicons/react/Palette";
import { Ruler } from "@boxicons/react/Ruler";
import { Shapes } from "@boxicons/react/Shapes";
import { Terminal } from "@boxicons/react/Terminal";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cdnCss, REPO_URL, VERSION, zipUrl } from "@/config/release";
import { Accordion } from "../../../_docs/accordion";
import { CopyButton } from "../../../_docs/copy-button";
import {
  Callout,
  Code,
  CodeBlock,
  DocHeader,
  FileTree,
  Heading,
  Lead,
  LinkCards,
  type TreeItem,
} from "../../../_docs/docs";
import { Toc, type TocItem } from "../../../_docs/toc";
import { InstallSteps } from "./steps";

export const metadata: Metadata = { title: "Установка и настройка" };

const TOC: TocItem[] = [
  { id: "install", title: "Установка" },
  { id: "check", title: "Проверка" },
  { id: "deploy", title: "Деплой на Vercel", sub: true },
  { id: "setup", title: "Настройка проекта" },
  { id: "files", title: "Что в проекте" },
  { id: "faq", title: "Вопросы и ответы" },
];

const SETUP = [
  {
    href: "/docs/code/config",
    title: "Конфиг",
    text: "rendit.config.mjs: где искать классы, брейкпоинты, safelist.",
    Icon: Cog,
  },
  {
    href: "/docs/scss/tokens",
    title: "Токены",
    text: "Свои цвета, тени и скругления — классы появятся сами.",
    Icon: Palette,
  },
  {
    href: "/docs/scss/colors",
    title: "Цвета",
    text: "Смысловые цвета, палитра, конструктор и контраст.",
    Icon: Palette,
  },
  {
    href: "/docs/scss/dark",
    title: "Тёмная тема",
    text: "Атрибут data-theme, вариант dark: и кнопка переключения.",
    Icon: Moon,
  },
  {
    href: "/docs/code/variants",
    title: "Варианты",
    text: "Брейкпоинты md:, max-md:, состояния hover:, dark: и другие.",
    Icon: Ruler,
  },
  {
    href: "/docs/code/cli",
    title: "Команды",
    text: "dev, build, watch и check — что делает каждая.",
    Icon: Terminal,
  },
  {
    href: "/docs/code/vscode",
    title: "VS Code",
    text: "Подсказки классов и CSS при наведении.",
    Icon: CodeIcon,
  },
];

const NEXT = [
  {
    href: "/docs/components",
    title: "Компоненты",
    text: "Готовые компоненты с кодом под Next.js.",
    Icon: Shapes,
  },
  {
    href: "/docs/releases",
    title: "Обновления",
    text: "Что нового в каждой версии RenDit UI.",
    Icon: History,
  },
  {
    href: "/docs",
    title: "Обзор справки",
    text: "Из чего состоит RenDit UI и все разделы.",
    Icon: BookOpen,
  },
];

// что попадает в проект: движок, RenDit SCSS и сам сайт на Next.js
const TREE: TreeItem[] = [
  {
    name: "rendit.config.mjs",
    note: "настройки движка; по нему подсказки VS Code находят проект",
  },
  {
    name: "next.config.ts",
    note: "sassOptions: короткие пути в SCSS",
  },
  {
    name: "rendit-code/",
    note: "движок RenDit Code",
    children: [
      { name: "cli.mjs", note: "команды: dev, build, watch, check" },
      { name: "core/", note: "парсер, утилиты, варианты, генератор" },
      { name: "vscode/", note: "расширение подсказок для VS Code" },
    ],
  },
  {
    name: "src/",
    note: "сайт",
    children: [
      {
        name: "app/",
        children: [
          { name: "layout.tsx", note: "точка входа: стили, шрифт, тема" },
          { name: "page.tsx", note: "страница на классах RenDit Code" },
          {
            name: "button.module.scss",
            note: "свои стили модулем — по желанию",
          },
        ],
      },
      {
        name: "providers/",
        children: [
          {
            name: "theme-provider.tsx",
            note: "next-themes: data-theme и тема системы",
          },
        ],
      },
      {
        name: "config/",
        children: [
          {
            name: "theme.ts",
            note: "цвета темы и THEME_COLOR_SCRIPT",
          },
        ],
      },
      {
        name: "assets/",
        children: [
          {
            name: "scss/",
            children: [
              {
                name: "RenDit_UI.scss",
                note: "подключаете только его",
                tag: { text: "точка входа", tone: "accent" },
              },
              {
                name: "settings/",
                note: "токены: цвета, тени, скругления, пружины",
              },
              {
                name: "tools/",
                note: "миксины up(), down(), hover, liquid-glass",
              },
              { name: "generic/", note: "сброс и база" },
              { name: "layout/", note: ".container и сетка .row" },
              {
                name: "components/",
                note: ".liquid-glass, .sheet, .tilt и другие",
              },
              {
                name: "generated/",
                note: "CSS классов, брейкпоинты, версия — пишет движок",
                tag: { text: "не редактировать", tone: "warning" },
              },
            ],
          },
          { name: "fonts/", note: "шрифт сайта: GoogleSans-Variable.ttf" },
          {
            name: "css/",
            note: "готовый CSS — необязательно, если есть движок",
          },
        ],
      },
    ],
  },
];

// перед установкой — что это вообще и почему шаги одни
const BEFORE: { q: string; a: ReactNode }[] = [
  {
    q: "Почему на странице только Next.js?",
    a: (
      <p>
        RenDit UI и этот сайт сделаны на Next.js 16 (App Router): инструкция
        одна и проверена на нём целиком — от пустой папки до деплоя. Наборов
        шагов под другие фреймворки здесь больше нет: шаги для них устаревают
        быстрее, чем их успевают читать.
      </p>
    ),
  },
  {
    q: "Что такое RenDit Code и зачем он?",
    a: (
      <p>
        Это движок: он читает разметку и собирает CSS только для тех классов,
        что в ней есть, — <Code>p-20</Code>, <Code>md:flex</Code>,{" "}
        <Code>hover:bg-primary</Code>. Идея как у Tailwind, но на токенах
        RenDit. Можно и без него: поставить RenDit SCSS и готовый CSS (шаг
        «Скачайте RenDit UI») — база, токены и готовый набор классов заработают
        сразу.
      </p>
    ),
  },
  {
    q: "Чем это отличается от Tailwind?",
    a: (
      <p>
        Идея та же — классы в разметке, но всё своё: числа в пикселях (
        <Code>p-20</Code> = 20px), цвета из собственных токенов (новый токен — и
        классы <Code>bg-*</Code> появляются сами), движок маленький и
        прозрачный, а собранный CSS — один файл в проекте.
      </p>
    ),
  },
];

// если что-то не так — частые проблемы после установки
const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "Класс написан, а стиля нет",
    a: (
      <>
        <p>
          Движок читает исходники как текст и видит только классы, написанные
          целиком. <Code>{`bg-\${color}`}</Code> он не соберёт — пишите полные
          строки (<Code>{'active ? "bg-primary" : "bg-surface"'}</Code>) или
          добавьте классы в <Code>safelist</Code>.
        </p>
        <p>
          Проверить класс:{" "}
          <Code>node rendit-code/cli.mjs check имя-класса</Code> — опечатку
          движок отметит строкой «✖ не утилита».
        </p>
      </>
    ),
  },
  {
    q: "Новые классы не появляются без перезапуска",
    a: (
      <p>
        Сайт запущен напрямую <Code>next dev</Code> или собирается{" "}
        <Code>next build</Code> — CSS классов пишет движок. Запускайте{" "}
        <Code>npm run dev</Code> (движок вместе с Next.js) или держите{" "}
        <Code>node rendit-code/cli.mjs watch</Code> в соседнем терминале.
      </p>
    ),
  },
  {
    q: "Sass: Can't find stylesheet to import",
    a: (
      <p>
        Не включены короткие пути: <Code>sassOptions.loadPaths</Code> в{" "}
        <Code>next.config.ts</Code> — шаг «Разрешите короткие пути в SCSS».
        Второй вариант — импортировать RenDit SCSS относительным путём.
      </p>
    ),
  },
  {
    q: "Сборка на Vercel прошла, а классы не работают",
    a: (
      <p>
        Сборка шла без движка: в <Code>package.json</Code> команда{" "}
        <Code>build</Code> должна быть из шага «Замените команды» —{" "}
        <Code>node rendit-code/cli.mjs build && next build</Code>.
      </p>
    ),
  },
  {
    q: "Тёмная тема не включается",
    a: (
      <p>
        Токены переключает атрибут <Code>data-theme="dark"</Code> на{" "}
        <Code>&lt;html&gt;</Code>: его ставит next-themes — проверьте{" "}
        <Code>ThemeProvider</Code> в макете (шаг «Включите тему»).
      </p>
    ),
  },
  {
    q: "Движок пропустил класс со своим значением",
    a: (
      <p>
        Классы с <Code>{"{ } ;"}</Code>, комментариями и непарными кавычками
        отбрасываются — так чужой код, например из конструктора, не допишет в
        CSS лишнее. Пробелы в значении — через подчёркивание:{" "}
        <Code>grid-cols-[1fr_auto]</Code>.
      </p>
    ),
  },
  {
    q: "Где взять шрифт сайта?",
    a: (
      <p>
        <Code>GoogleSans-Variable.ttf</Code> в архив не входит — возьмите его из
        репозитория (<Code>src/assets/fonts/</Code>), подключите свой шрифт тем
        же <Code>next/font/local</Code> или оставьте системный: RenDit SCSS
        подставит его в <Code>font-family</Code>.
      </p>
    ),
  },
  {
    q: "Как обновить RenDit UI?",
    a: (
      <p>
        Скачайте новую версию и замените файлы: <Code>rendit-code/</Code>,{" "}
        <Code>src/assets/scss/</Code> и <Code>rendit.config.mjs</Code>, если он
        менялся. Папка <Code>generated/</Code> пересоберётся сама. Что нового —
        во вкладке «Обновления».
      </p>
    ),
  },
];

const CHIP = "flex items-center gap-6 h-30 px-12 br-full border bg-surface";

// CSS, который движок ответит на классы из команды check
const CHECK_CSS = `@layer utilities {
  /* все классы живут в одном слое — они всегда сильнее базовых стилей */
  .p-20 {
    padding: 20px; /* числа — пиксели */
  }
  @media (width >= 770px) {
    /* md: — экран от 770px и шире */
    @media (hover: hover) and (pointer: fine) {
      /* hover: — только для мыши, на телефоне не срабатывает */
      .md\\:hover\\:bg-primary\\/50:hover {
        /* цвет — токен primary, /50 — половина прозрачности */
        background-color: color-mix(in oklab, var(--primary) 50%, transparent);
      }
    }
  }
}`;

// Архив версии и готовый CSS с CDN — адреса из config/release.ts
function Download() {
  const css = `<link rel="stylesheet" href="${cdnCss()}">`;
  return (
    <div className="relative isolate flex flex-col gap-16 p-16 sm:p-20 br-2xl border bg-surface shadow-2 overflow-hidden before:absolute before:inset-0 before:-z-1 before:bg-[radial-gradient(70%_120%_at_100%_0%,color-mix(in_oklab,var(--accent)_16%,transparent),transparent),radial-gradient(60%_100%_at_0%_100%,color-mix(in_oklab,var(--secondary)_8%,transparent),transparent)]">
      <div className="flex flex-wrap items-center gap-12">
        <div className="flex flex-col gap-2 mr-auto">
          <span className="flex items-center gap-8 font-17 font-w-700">
            RenDit UI
            <span className="px-8 py-2 br-full bg-accent text-accent-foreground font-12 font-w-700">
              v{VERSION}
            </span>
          </span>
          <span className="font-13 text-foreground-muted">
            Движок, RenDit SCSS, конфиг и готовый CSS — одним архивом
          </span>
        </div>
        <a
          href={zipUrl()}
          className="flex items-center gap-8 h-40 px-16 br-full bg-primary text-primary-foreground font-14 font-w-600 transition hover:bg-primary-hover active:scale-97"
        >
          <ArrowDown size="sm" aria-hidden="true" />
          Скачать .zip
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-8 h-40 px-14 br-full border bg-surface font-14 font-w-600 transition hover:bg-surface-muted active:scale-97"
        >
          <Github size="sm" aria-hidden="true" />
          GitHub
        </a>
      </div>
      <div className="flex flex-col gap-6">
        <span className="font-12 font-w-700 uppercase letter-s-6 text-foreground-subtle">
          Или готовый CSS с CDN — одна строка, без движка
        </span>
        <div className="flex items-center gap-8 pl-12 pr-6 py-6 br-lg border bg-surface-muted/50">
          <code className="flex-1 min-w-0 truncate font-12 font-mono text-foreground-muted">
            {css}
          </code>
          <CopyButton text={css} className="shrink-0" />
        </div>
      </div>
    </div>
  );
}

export default function InstallPage() {
  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_200px] gap-48">
      <div className="min-w-0 flex flex-col gap-56">
        <DocHeader
          path={["Начало", "Установка и настройка"]}
          title="Установка и настройка"
          lead={
            <>
              RenDit UI — стили, токены и классы для сайта в одном архиве.
              Инструкция одна — для Next.js: от пустой папки через движок и тему
              до первого компонента и деплоя. Стек тот же, на котором сделан сам
              RenDit UI: App Router, TypeScript и папка <Code>src/</Code>.
            </>
          }
        >
          <ul className="flex flex-wrap gap-8 pt-2 font-12 font-w-500">
            <li className={CHIP}>
              <span className="size-7 br-full bg-accent" aria-hidden="true" />
              Версия {VERSION}
            </li>
            <li className={CHIP}>Только Next.js 16</li>
            <li className={CHIP}>Node.js 20.9+</li>
            <li className={CHIP}>Лицензия MIT</li>
          </ul>
        </DocHeader>

        <section className="reveal flex flex-col gap-20">
          <Heading id="install">Установка</Heading>
          <Callout>
            Пакета в npm нет: RenDit UI ставится файлами — движок, RenDit SCSS и
            конфиг копируются в проект целиком, так их легко менять под себя.
            Все шаги ниже проверены на этом проекте; выбора платформы больше
            нет.
          </Callout>
          <Download />
          <InstallSteps />
        </section>

        <section className="reveal flex flex-col gap-14">
          <Heading id="check">Проверка</Heading>
          <Lead>
            Соберите проект той же командой, что и Vercel, и откройте собранный
            сайт (<Code>next start</Code> — это{" "}
            <Code>http://localhost:3000</Code>):
          </Lead>
          <CodeBlock terminal code={"npm run build\nnpm run start"} />
          <Lead>
            Страница оформлена, классы работают — движок на месте. Его можно
            спросить напрямую: покажите классы, он ответит готовым CSS.
          </Lead>
          <CodeBlock
            terminal
            code="node rendit-code/cli.mjs check p-20 md:hover:bg-primary/50"
          />
          <CodeBlock lang="css" code={CHECK_CSS} />
          <h3
            id="deploy"
            className="scroll-mt-80 font-19 font-w-700 -letter-s-1"
          >
            Деплой на Vercel
          </h3>
          <Lead>
            Vercel сам определяет Next.js, команда сборки —{" "}
            <Code>npm run build</Code> из шага «Замените команды»: движок
            собирает CSS, затем <Code>next build</Code>. В настройках проекта
            выберите Node.js 20.9 или новее, если Vercel предложит версию ниже.
          </Lead>
          <CodeBlock terminal code={"npx vercel\nnpx vercel --prod"} />
          <Lead>
            Или залейте проект в GitHub и импортируйте на{" "}
            <Code>vercel.com/new</Code> — сборка запустится сама.
          </Lead>
          <Callout tone="tip">
            После деплоя откройте адрес: стили и классы на месте. Если классы не
            работают — сборка прошла без движка: в <Code>package.json</Code>{" "}
            должна быть команда <Code>build</Code> из шага «Замените команды».
          </Callout>
        </section>

        <section className="reveal flex flex-col gap-14">
          <Heading id="setup">Настройка проекта</Heading>
          <Lead>
            Всё работает без настроек. Понадобится своё — вот где что меняется:
          </Lead>
          <LinkCards label="Настройка проекта" items={SETUP} />
        </section>

        <section className="reveal flex flex-col gap-14">
          <Heading id="files">Что в проекте</Heading>
          <Lead>
            Всё лежит обычными файлами — ничего не спрятано в{" "}
            <Code>node_modules</Code>. Меняйте токены, конфиг и даже сам движок.
          </Lead>
          <FileTree root="ваш-проект/" items={TREE} />
        </section>

        <section className="reveal flex flex-col gap-14">
          <Heading id="faq">Вопросы и ответы</Heading>
          {[
            { label: "Перед установкой", items: BEFORE },
            { label: "Если что-то не так", items: FAQ },
          ].map(({ label, items }) => (
            <div key={label} className="flex flex-col gap-8 pt-6">
              <h3 className="font-12 font-w-700 uppercase letter-s-6 text-foreground-subtle">
                {label}
              </h3>
              {items.map(({ q, a }) => (
                <Accordion key={q} question={q}>
                  {a}
                </Accordion>
              ))}
            </div>
          ))}
        </section>

        <LinkCards label="Что дальше" items={NEXT} />
      </div>

      <aside className="max-xl:hidden">
        <div className="sticky top-80">
          <Toc items={TOC} />
        </div>
      </aside>
    </div>
  );
}
