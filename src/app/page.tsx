// Главная RenDit UI — каркас лендинга в духе HeroUI / 21st.dev: минимализм, цифры, преимущества,
// скорость, простая интеграция и готовые компоненты. Дальше страницу можно переделывать как угодно:
// вся вёрстка — наши же классы, никаких отдельных стилей.

import { ArrowRight } from "@boxicons/react/ArrowRight";
import { Code as CodeIcon } from "@boxicons/react/Code";
import { Layers } from "@boxicons/react/Layers";
import { Package } from "@boxicons/react/Package";
import { Play } from "@boxicons/react/Play";
import { Star } from "@boxicons/react/Star";
import Link from "next/link";
import { CopyButton } from "./_docs/copy-button";
import { Code } from "./_docs/docs";

const PRIMARY =
  "inline-flex items-center justify-center gap-8 h-48 px-24 br-full bg-primary text-primary-foreground font-15 font-w-600 transition hover:opacity-90 active:scale-98 motion-reduce:transition-none";
const SECONDARY =
  "inline-flex items-center justify-center gap-8 h-48 px-24 br-full border bg-surface font-15 font-w-600 transition hover:bg-surface-muted active:scale-98 motion-reduce:transition-none";

const INSTALL = "cp -r rendit-code src/assets/scss . && npm run rendit-code";

const STATS = [
  ["1800+", "утилит в движке"],
  ["~0.3 с", "сборка CSS"],
  ["137 КБ", "CSS только из ваших классов"],
  ["0", "зависимостей у движка"],
];

const FEATURES = [
  {
    icon: <CodeIcon size="sm" />,
    title: "Только нужные классы",
    text: "Движок читает разметку и пишет CSS ровно для тех классов, что есть в коде. Ничего лишнего в бандле.",
  },
  {
    icon: <Layers size="sm" />,
    title: "Токены и две темы",
    text: "Цвета, тени и скругления — CSS-переменные. Светлая и тёмная темы переключаются без пересборки.",
  },
  {
    icon: <Package size="sm" />,
    title: "Компоненты целиком",
    text: "Окно, поле, меню, стекло — отдельные папки: скопировал файл, стили уже есть. Телефон и клавиатура из коробки.",
  },
  {
    icon: <Star size="sm" />,
    title: "Префиксы вместо медиазапросов",
    text: "md:p-20, hover:, dark:, group-hover: — состояния и адаптив словами, движок сам следит за порядком в каскаде.",
  },
];

const COMPONENTS = [
  {
    href: "/docs/components/liquid-glass",
    title: "Liquid Glass",
    text: "Стеклянные кнопки, сегменты, таб-бар и меню — Apple-стиль на нашем стекле.",
    preview: (
      <div className="flex items-center gap-6 w-full p-10 br-lg bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))]">
        <span className="liquid-glass relative h-30 px-10 br-full grid place-items-center font-11 font-w-600">
          Стекло
        </span>
        <span className="liquid-glass relative w-36 h-22 p-3 br-full">
          <span className="block size-16 br-full bg-white shadow-2" />
        </span>
      </div>
    ),
  },
  {
    href: "/docs/components/modal",
    title: "Окно",
    text: "Четыре позиции, смахивание вниз на телефоне и варианты затемнения фона.",
    preview: (
      <div className="w-full h-full grid place-items-center">
        <span className="w-120 p-8 br-lg bg-surface shadow-4 flex flex-col gap-4">
          <span className="h-6 w-2/3 br-full bg-foreground/15" />
          <span className="h-6 w-full br-full bg-foreground/10" />
        </span>
      </div>
    ),
  },
  {
    href: "/docs/components/input",
    title: "Поле ввода",
    text: "Подпись, подсказка, ошибка, иконка и кнопка — и тринадцать необычных вариантов.",
    preview: (
      <div className="w-full flex flex-col gap-6">
        <span className="h-30 px-10 br-md border bg-surface flex items-center font-12 text-foreground-subtle">
          you@mail.ru
        </span>
        <span className="h-30 px-10 br-md border border-secondary bg-surface flex items-center font-12">
          renat@rendit.ru
        </span>
      </div>
    ),
  },
  {
    href: "/docs/components/button",
    title: "Кнопка",
    text: "Главная, контурная, призрачная и металлик: переливы на градиенте без @keyframes.",
    preview: (
      <div className="flex items-center gap-6">
        <span className="h-30 px-12 br-full bg-primary text-primary-foreground grid place-items-center font-11 font-w-600">
          Сохранить
        </span>
        <span className="h-30 px-12 br-full border bg-surface grid place-items-center font-11 font-w-600">
          Отмена
        </span>
      </div>
    ),
  },
];

const STEPS = [
  {
    title: "Скопируйте",
    text: "Каталоги rendit-code/ и src/assets/scss — в проект. Это весь фреймворк.",
    code: "cp -r rendit-code src/assets/scss .",
  },
  {
    title: "Настройте",
    text: "rendit.config.mjs: что сканировать и куда писать CSS.",
    code: 'content: ["src"], output: "…/rendit-code.css"',
  },
  {
    title: "Соберите",
    text: "Движок пишет CSS из разметки за секунду. Дальше — только классы.",
    code: "npm run rendit-code",
  },
];

export default function HomePage() {
  return (
    <main className="container flex flex-col gap-96 py-48 md:py-72">
      {/* ── Обложка: заголовок, две кнопки, бейджи ─────────────────────────── */}
      <section className="flex w-full max-w-880 flex-col items-center gap-20 text-center mx-auto">
        <span className="flex items-center gap-8 pl-4 pr-12 py-4 br-full border bg-surface font-13">
          <span className="px-8 py-2 br-full bg-accent text-accent-foreground font-11 font-w-700 uppercase">
            v0.9.0
          </span>
          RenDit UI · MIT · без рантайма
        </span>
        <h1 className="w-full font-40 md:font-60 lg:font-70 font-w-700 -letter-s-4 leading-1.05 text-balance">
          CSS из ваших классов.
          <br />
          Компоненты — из классов.
        </h1>
        <p className="w-full font-16 md:font-18 text-foreground-muted max-w-58ch text-pretty">
          Свой движок классов на Node: читает разметку и пишет CSS только для
          того, что реально используется. Токены, две темы, адаптив и состояния
          — префиксами. Компоненты — файлами, стили — уже есть.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-10">
          <Link href="/docs/install" className={PRIMARY}>
            Начать <ArrowRight size="sm" aria-hidden="true" />
          </Link>
          <Link href="/docs/components" className={SECONDARY}>
            <Play size="sm" aria-hidden="true" /> Компоненты
          </Link>
        </div>
        <div className="flex w-full max-w-560 items-center gap-10 pl-14 pr-4 h-44 br-full border bg-surface font-13 font-mono">
          <span className="text-foreground-subtle">$</span>
          <span className="flex-1 min-w-0 truncate text-left">{INSTALL}</span>
          <CopyButton text={INSTALL} className="shrink-0" />
        </div>
      </section>

      {/* ── Цифры ─────────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-12 md:gap-20">
        {STATS.map(([value, caption]) => (
          <div
            key={caption}
            className="flex flex-col gap-4 p-20 br-xl border bg-surface"
          >
            <span className="font-32 md:font-40 font-w-700 -letter-s-2">
              {value}
            </span>
            <span className="font-13 text-foreground-muted">{caption}</span>
          </div>
        ))}
      </section>

      {/* ── Преимущества ──────────────────────────────────────────────────── */}
      <section className="flex flex-col gap-24">
        <div className="flex flex-col gap-10 max-w-620">
          <h2
            id="why"
            data-toc="Преимущества"
            className="font-28 md:font-34 font-w-700 -letter-s-2"
          >
            Меньше CSS, меньше магии
          </h2>
          <p className="font-15 text-foreground-muted">
            Одна версия, три части: стили, движок и компоненты. Никаких
            плагинов, конфигов сборщика и JS ради стилей.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-14">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col gap-10 p-20 br-xl border bg-surface"
            >
              <span className="size-40 br-lg bg-surface-muted grid place-items-center">
                {f.icon}
              </span>
              <h3 className="font-16 font-w-700">{f.title}</h3>
              <p className="font-13 text-foreground-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Скорость ──────────────────────────────────────────────────────── */}
      <section className="grid lg:grid-cols-2 gap-24 items-start">
        <div className="flex flex-col gap-14">
          <h2
            id="speed"
            data-toc="Скорость"
            className="font-28 md:font-34 font-w-700 -letter-s-2"
          >
            Быстро по умолчанию
          </h2>
          <p className="font-15 text-foreground-muted max-w-52ch">
            CSS собирается один раз — в нём только ваши классы. В браузере нет
            ни рантайма стилей, ни подписки на изменения: обычный файл в{" "}
            <Code>@layer utilities</Code>.
          </p>
          <ul className="flex flex-col gap-10 font-14">
            {[
              "Движок — чистый Node, без зависимостей и плагинов сборщика",
              "Стекло без SVG-фильтров: работает в Safari на iPhone",
              "На телефоне размытие слабее, а слабые устройства его выключают",
              "Анимации — на transform и opacity, без пересчёта макета",
            ].map((t) => (
              <li key={t} className="flex items-start gap-10">
                <span className="mt-6 size-8 shrink-0 br-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2 p-16 br-xl border bg-surface font-mono font-13">
          <span className="px-8 py-4 br-md bg-surface-muted text-foreground-muted">
            # разметка
          </span>
          <span className="px-8 py-4">
            {'<div class="p-20 md:p-40 br-xl bg-surface">'}
          </span>
          <span className="px-8 py-4 text-foreground-muted">
            {'  <button class="bg-primary hover:opacity-90">…'}
          </span>
          <span className="px-8 py-4">{"</div>"}</span>
          <span className="mt-8 px-8 py-4 br-md bg-surface-muted text-foreground-muted">
            # CSS, который напишет движок
          </span>
          <span className="px-8 py-4">.p-20 {"{ padding: 20px }"}</span>
          <span className="px-8 py-4">
            .md\:p-40 {"{ @media (width>=770px) … }"}
          </span>
          <span className="px-8 py-4">
            .bg-primary {"{ background-color: … }"}
          </span>
        </div>
      </section>

      {/* ── Интеграция ────────────────────────────────────────────────────── */}
      <section className="flex flex-col gap-24">
        <div className="flex flex-col gap-10 max-w-620">
          <h2
            id="install"
            data-toc="Интеграция"
            className="font-28 md:font-34 font-w-700 -letter-s-2"
          >
            Три шага — и всё работает
          </h2>
          <p className="font-15 text-foreground-muted">
            Ни npm-пакетов, ни плагинов: два каталога и один конфиг. Подробнее —{" "}
            <Link href="/docs/install" className="underline underline-offset-4">
              в установке
            </Link>
            .
          </p>
        </div>
        <ol className="grid md:grid-cols-3 gap-14">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex flex-col gap-10 p-20 br-xl border bg-surface"
            >
              <span className="size-28 grid place-items-center br-full bg-accent text-accent-foreground font-12 font-w-700">
                {i + 1}
              </span>
              <h3 className="font-16 font-w-700">{s.title}</h3>
              <p className="font-13 text-foreground-muted">{s.text}</p>
              <code className="px-10 py-8 br-md bg-surface-muted font-12 font-mono break-all">
                {s.code}
              </code>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Компоненты ────────────────────────────────────────────────────── */}
      <section className="flex flex-col gap-24">
        <div className="flex flex-wrap items-end justify-between gap-14">
          <div className="flex flex-col gap-10 max-w-520">
            <h2
              id="components"
              data-toc="Компоненты"
              className="font-28 md:font-34 font-w-700 -letter-s-2"
            >
              Компоненты — файлами
            </h2>
            <p className="font-15 text-foreground-muted">
              Каждая папка — отдельный компонент: скопировали, стили уже есть.
              Телефон, клавиатура и тёмная тема — сразу.
            </p>
          </div>
          <Link href="/docs/components" className={SECONDARY}>
            Все компоненты <ArrowRight size="sm" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-14">
          {COMPONENTS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group flex flex-col h-full br-xl border bg-surface overflow-hidden shadow-1 transition-[box-shadow,translate] duration-300 ease-spring hover:shadow-4 hover:-translate-y-2 motion-reduce:transition-none"
            >
              <div className="h-140 p-14 grid place-items-center bg-background bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_10%,transparent)_1px,transparent_1px)] [background-size:14px_14px] border-b overflow-hidden">
                {c.preview}
              </div>
              <div className="flex flex-col gap-6 p-16">
                <h3 className="flex items-center gap-6 font-15 font-w-700">
                  {c.title}
                  <ArrowRight
                    size="xs"
                    aria-hidden="true"
                    className="text-foreground-subtle transition group-hover:translate-x-2 group-hover:text-foreground motion-reduce:transition-none"
                  />
                </h3>
                <p className="font-13 text-foreground-muted">{c.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Финал ─────────────────────────────────────────────────────────── */}
      <section className="flex flex-col items-center gap-16 p-32 md:p-48 br-2xl border bg-surface text-center">
        <h2
          id="start"
          data-toc="Начать"
          className="w-full font-28 md:font-34 font-w-700 -letter-s-2 text-balance"
        >
          Начните с одного класса
        </h2>
        <p className="w-full font-15 text-foreground-muted max-w-50ch">
          Движок подхватит его сам. Остальное — по мере надобности: токены,
          компоненты, стекло.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-10">
          <Link href="/docs/install" className={PRIMARY}>
            Установка <ArrowRight size="sm" aria-hidden="true" />
          </Link>
          <Link href="/docs/scss/width" className={SECONDARY}>
            Справочник классов
          </Link>
        </div>
      </section>
    </main>
  );
}
