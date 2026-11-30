// Liquid Glass: стеклянные компоненты RenDit UI — кнопки, сегменты, таб-бар, переключатель, меню,
// ползунок и карточка. Стекло — класс .liquid-glass (components/_glass.scss), остальное — классы
// RenDit Code. Без SVG-фильтров: работает и на iPhone, а на телефонах размытие ослаблено само.

import { Check } from "@boxicons/react/Check";
import { Star } from "@boxicons/react/Star";
import { Trash } from "@boxicons/react/Trash";
import { GlassButton, GlassCard, GlassRefraction } from "@/components/ui/Glass";
import { Part } from "../../../_docs/class-page";
import {
  Callout,
  Code,
  CodeBlock,
  Example,
  Files,
  Table,
} from "../../../_docs/docs";
import type { TocItem } from "../../../_docs/toc";
import { ComponentPage } from "../_page";
import { GLASS_BG } from "./_glass-bg";
import {
  InstallButtonsPreview,
  InstallSegmentedPreview,
  MenuDemo,
  SegmentedDemo,
  SliderDemo,
  SwitchDemo,
  TabBarDemo,
} from "./_glass-demo";

export const metadata = { title: "Liquid Glass" };

const TOC: TocItem[] = [
  { id: "buttons", title: "Кнопки" },
  { id: "press", title: "Нажатие" },
  { id: "segmented", title: "Сегменты" },
  { id: "tabbar", title: "Таб-бар" },
  { id: "switch", title: "Переключатель" },
  { id: "menu", title: "Меню" },
  { id: "slider", title: "Ползунок" },
  { id: "card", title: "Карточка" },
  { id: "phone", title: "Телефон и оптимизация" },
  { id: "install", title: "Установка" },
  { id: "props", title: "Свойства" },
];

// стеклянные кнопки без обработчиков — пример можно рендерить прямо из серверной страницы
const BUTTONS_CODE = `<GlassButton>Стекло</GlassButton>
<GlassButton variant="clear">Прозрачная</GlassButton>
<GlassButton variant="tinted" size="lg">Тонированная</GlassButton>
<GlassButton variant="filled" icon={<Check size="sm" />}>Заливка</GlassButton>
<GlassButton variant="destructive" icon={<Trash size="sm" />}>Удалить</GlassButton>`;

export default function LiquidGlassPage() {
  return (
    <ComponentPage
      title="Liquid Glass"
      toc={TOC}
      lead={
        <>
          Стекло в стиле Apple: полупрозрачные панели с размытием, светлой
          кромкой и мягкими отражениями. Сделано на <Code>.liquid-glass</Code> и
          классах RenDit Code — без SVG-фильтров, поэтому одинаково работает в
          Safari на iPhone и в Chromium. Стеклу нужно, что преломлять: градиент,
          фото или прокрутка под ним.
        </>
      }
    >
      <Part
        id="buttons"
        title="Кнопки"
        lead={
          <>
            Пять вариантов: <Code>glass</Code> (по умолчанию),{" "}
            <Code>clear</Code>, <Code>tinted</Code>, <Code>filled</Code> и{" "}
            <Code>destructive</Code>. Размеры <Code>sm</Code> 36 ·{" "}
            <Code>md</Code> 44 · <Code>lg</Code> 52 px — средний и большой
            удобно нажимать пальцем.
          </>
        }
      >
        <Example title="Варианты и размеры" code={BUTTONS_CODE}>
          <GlassRefraction
            className={`${GLASS_BG} flex flex-wrap items-center gap-12`}
          >
            <GlassButton>Стекло</GlassButton>
            <GlassButton variant="clear">Прозрачная</GlassButton>
            <GlassButton variant="tinted" size="lg">
              Тонированная
            </GlassButton>
            <GlassButton variant="filled" icon={<Check size="sm" />}>
              Заливка
            </GlassButton>
            <GlassButton variant="destructive" icon={<Trash size="sm" />}>
              Удалить
            </GlassButton>
          </GlassRefraction>
        </Example>
      </Part>

      <Part
        id="press"
        title="Нажатие"
        lead={
          <>
            Стекло отвечает на палец, как капля: под касанием форма вспухает на
            7–22% (мелкое сильнее, широкое слабее), край светится в точке
            касания, при движении форма тянется за жестом и упирается в предел,
            а после отпускания мягко покачивается на пружине. Всё это уже в
            кнопках, сегментах, таб-баре, переключателе и меню — настраивать
            ничего не нужно.
          </>
        }
      >
        <Example
          title="Попробуйте нажать и потянуть"
          note="Мышь вспухает слабее пальца; при reduced motion пружины выключаются."
          code={`// в компонентах это уже включено
<GlassButton>Нажми и потяни</GlassButton>

// свой элемент: хук на контейнер + data-glass-press
const ref = useGlassPress<HTMLDivElement>();
<button ref={ref} data-glass-press="" className="liquid-glass relative">…</button>`}
        >
          <div className="p-24 br-xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))] flex flex-wrap items-center gap-12">
            <GlassButton>Нажми и потяни</GlassButton>
            <GlassButton variant="filled" size="lg">
              Крупная
            </GlassButton>
            <GlassButton variant="clear" size="sm">
              Мелкая
            </GlassButton>
          </div>
        </Example>
        <Callout tone="tip">
          Пружины считаются аналитически (замкнутое решение, а не шагами
          Эйлера): нажатие не «разъезжается», возврат честно покачивается. Одна
          пружина на канал — сжатие по двум осям и сдвиг; значения сразу уходят
          в <Code>scale</Code> и <Code>translate</Code>, без перерисовки
          раскладки.
        </Callout>
      </Part>

      <Part
        id="segmented"
        title="Сегменты"
        lead={
          <>
            Два-пять вариантов в стеклянной таблетке, активный — светлая
            «таблетка». Зажмите активный сегмент и ведите палец — таблетка
            надувается в линзу, едет по пунктам и падает в тот, где отпустили.
            Стрелки ← → переключают, как в iOS; <Code>role</Code>{" "}
            <Code>tablist</Code> и <Code>aria-selected</Code> — для скринридера.
          </>
        }
      >
        <Example
          title="GlassSegmented"
          code={`const [period, setPeriod] = useState("week");

<GlassSegmented
  value={period}
  onChange={setPeriod}
  options={[
    { id: "day", label: "День" },
    { id: "week", label: "Неделя" },
    { id: "month", label: "Месяц" },
  ]}
/>`}
        >
          <SegmentedDemo />
        </Example>
      </Part>

      <Part
        id="tabbar"
        title="Таб-бар"
        lead={
          <>
            Нижняя панель: иконка и подпись, активный раздел — светлая кнопка, а
            под пальцем из неё поднимается линза: крупнее, выше и с сильным
            размытием. Кнопки делят ширину поровну, панель влезает и в 320px.
          </>
        }
      >
        <Example
          title="GlassTabBar"
          code={`<GlassTabBar
  value={tab}
  onChange={setTab}
  items={[
    { id: "home", label: "Главная", icon: <Home size="sm" /> },
    { id: "search", label: "Поиск", icon: <Search size="sm" /> },
    { id: "me", label: "Профиль", icon: <User size="sm" /> },
  ]}
/>`}
        >
          <TabBarDemo />
        </Example>
      </Part>

      <Part
        id="switch"
        title="Переключатель"
        lead={
          <>
            Трек на стекле, точка на пружине: её можно нажать или перетянуть —
            она надувается в линзу, тянется за пальцем с резинкой и
            переключается на середине пути. Цвет включения — <Code>tint</Code>:{" "}
            <Code>accent</Code>, <Code>secondary</Code>, <Code>success</Code>{" "}
            или <Code>danger</Code>.
          </>
        }
      >
        <Example
          title="GlassSwitch"
          code={`<GlassSwitch checked={wifi} onChange={setWifi} label="Wi-Fi" />
<GlassSwitch checked={data} onChange={setData} label="Сотовые данные" tint="secondary" />
<GlassSwitch checked={live} onChange={setLive} label="Live-активность" tint="success" />`}
        >
          <SwitchDemo />
        </Example>
      </Part>

      <Part
        id="menu"
        title="Меню"
        lead={
          <>
            Кнопка открывает стеклянную панель. Клик мимо и Esc закрывают, выбор
            пункта отдаётся наружу; пункт с <Code>destructive</Code> — красный.
          </>
        }
      >
        <Example
          title="GlassMenu"
          code={`<GlassMenu
  label="Действия"
  onSelect={setPicked}
  items={[
    { id: "copy", label: "Скопировать" },
    { id: "edit", label: "Переименовать" },
    { id: "delete", label: "Удалить", destructive: true },
  ]}
/>`}
        >
          <MenuDemo />
        </Example>
      </Part>

      <Part
        id="slider"
        title="Ползунок"
        lead={
          <>
            Свой ползунок на pointer-событиях: тянуть можно по всей высоте 44px,
            работают стрелки, Home и End. Пока тянешь — бегунок становится
            линзой, а над ним всплывает пузырёк со значением; задержал мышь или
            палец — пузырёк остаётся. Число справа — при <Code>showValue</Code>.
          </>
        }
      >
        <Example
          title="GlassSlider"
          code={`<GlassSlider value={volume} onChange={setVolume} label="Громкость" showValue />
<GlassSlider value={brightness} onChange={setBrightness} label="Яркость" tint="secondary" showValue />`}
        >
          <SliderDemo />
        </Example>
      </Part>

      <Part
        id="card"
        title="Карточка"
        lead={
          <>
            Панель на стекле под любую разметку внутри: <Code>GlassCard</Code> —
            просто <Code>.liquid-glass</Code> плюс отступ и радиус.
          </>
        }
      >
        <Example
          title="GlassCard"
          code={`<GlassCard>
  <p className="font-14 font-w-500">Панель на стекле</p>
  <p className="font-13 text-foreground-muted">Внутри — любые классы.</p>
</GlassCard>`}
        >
          <GlassRefraction
            className={`${GLASS_BG} flex flex-wrap items-start gap-12`}
          >
            <GlassCard className="w-240">
              <p className="font-14 font-w-500">Панель на стекле</p>
              <p className="mt-6 font-13 text-foreground-muted">
                Внутри — любые классы RenDit Code.
              </p>
            </GlassCard>
            <GlassCard className="flex items-center gap-12">
              <span className="size-40 br-full bg-gradient-brand shrink-0" />
              <span className="flex flex-col">
                <span className="font-14 font-w-500">Строка со стеклом</span>
                <span className="font-13 text-foreground-muted">
                  Аватар, текст и что угодно рядом
                </span>
              </span>
              <GlassButton size="sm">Дальше</GlassButton>
            </GlassCard>
          </GlassRefraction>
        </Example>
      </Part>

      <Part
        id="phone"
        title="Телефон и оптимизация"
        lead={
          <>
            Стекло — самое дорогое, что есть в интерфейсе, поэтому на телефоне
            оно ведёт себя скромнее. Это уже встроено, настраивать не нужно.
          </>
        }
      >
        <ul className="grid gap-10 sm:grid-cols-2">
          {[
            {
              title: "Размытие пониже",
              text: (
                <>
                  На экранах уже 620px <Code>.liquid-glass</Code> размывает на
                  8px вместо 14 — плавность важнее глубины.
                </>
              ),
            },
            {
              title: "Без прозрачности — без фильтра",
              text: (
                <>
                  <Code>prefers-reduced-transparency: reduce</Code> выключает
                  размытие совсем: стекло становится плотной поверхностью.
                </>
              ),
            },
            {
              title: "Пальцем без прицела",
              text: (
                <>
                  Кнопки и пункты меню — 44px, ползунок тянется по всей высоте
                  (44px), у всех <Code>touch-manipulation</Code>.
                </>
              ),
            },
            {
              title: "Преломление — где безопасно",
              text: (
                <>
                  Настоящее преломление включается только в Chromium: в Safari и
                  Firefox <Code>url()</Code> в <Code>backdrop-filter</Code> съел
                  бы и размытие. Ещё оно молчит при reduced transparency и на
                  слабых устройствах (<Code>data-weak</Code>).
                </>
              ),
            },
            {
              title: "Отражение по краям",
              text: (
                <>
                  У кромки стекло гнёт фон и отражает содержимое — фон бара,
                  надписи и иконки внутри линзы. Это делает движок{" "}
                  <Code>engine/refraction.ts</Code>: в Chromium — SVG-фильтр по
                  живому фону, в Safari и Firefox — увеличенная копия элемента.
                </>
              ),
            },
            {
              title: "Плашка едет пружиной",
              text: (
                <>
                  В сегментах и таб-баре за пунктом едет{" "}
                  <Code>.glass-indicator</Code>, а под нажатием поднимается{" "}
                  <Code>.glass-lens</Code> — крупнее, выше, с размытием и тенью.
                  Края едут с разной скоростью — «тянучка», как в iOS. При
                  reduced motion движение выключено.
                </>
              ),
            },
            {
              title: "Пружина мягкая",
              text: (
                <>
                  Переходы 300ms на <Code>ease-spring</Code>; при{" "}
                  <Code>prefers-reduced-motion</Code> анимации выключаются.
                </>
              ),
            },
          ].map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-6 p-16 br-xl border bg-surface"
            >
              <span className="flex items-center gap-8 font-14 font-w-700">
                <Star size="xs" aria-hidden="true" /> {item.title}
              </span>
              <p className="font-13 text-foreground-muted">{item.text}</p>
            </li>
          ))}
        </ul>
        <Callout tone="tip">
          Стекло ставится только на поверхность, под которой есть что
          преломлять. Если под панелью плоский фон — это видно: положите под
          стекло градиент или фото. В тёмной теме кромка и тени пересчитываются
          сами — <Code>data-theme=&quot;dark&quot;</Code> на <Code>html</Code>.
        </Callout>
      </Part>

      <Part
        id="install"
        title="Установка"
        lead={
          <>
            Компоненты не публикуются отдельным пакетом — это файлы репозитория
            RenDit UI. Скопируйте папку компонентов и файлы стилей, подключите
            их в своём SCSS-входе: больше ничего не нужно. Зависимость — только
            React.
          </>
        }
      >
        <Files
          items={[
            {
              path: "src/components/ui/Glass",
              text: "компоненты: button, card, segmented, tabbar, switch, menu, slider, lens-track",
              folder: true,
            },
            {
              path: "src/components/ui/Glass/engine",
              text: "движок: пружины, линза, преломление, вибрация, защита от выделения",
              folder: true,
            },
            {
              path: "src/assets/scss/components/_glass.scss",
              text: "класс .liquid-glass: кромка, блик, размытие",
            },
            {
              path: "src/assets/scss/components/_lens-track.scss",
              text: "трек, таблетка выбора и линза таб-бара и сегментов",
            },
            {
              path: "src/assets/scss/components/_lg-refract.scss",
              text: "преломление и отражение по краям",
            },
            {
              path: "src/assets/scss/components/_lg-switch.scss",
              text: "выключатель: линза-точка и трек",
            },
            {
              path: "src/assets/scss/components/_lg-menu.scss",
              text: "меню: стеклянная панель и её появление",
            },
          ]}
        />

        <Example
          title="1. Скачайте файлы"
          note="degit забирает папку из GitHub без истории; отдельные файлы — curl."
          code={`# компоненты и движок одной командой
npx degit Relux777/ui/src/components/ui/Glass src/components/ui/Glass

# стили — рядом с остальными компонентами RenDit SCSS
for f in _glass.scss _lens-track.scss _lg-refract.scss _lg-switch.scss _lg-menu.scss; do
  curl -L -o "src/assets/scss/components/$f" \\
    "https://raw.githubusercontent.com/Relux777/ui/main/src/assets/scss/components/$f"
done`}
        >
          <InstallButtonsPreview />
        </Example>

        <Example
          title="2. Подключите стили"
          note="Один раз в SCSS-входе проекта — до слоя utilities движка RenDit Code."
          code={`// src/assets/scss/RenDit_UI.scss
@use "components/glass";
@use "components/lens-track";
@use "components/lg-refract";
@use "components/lg-switch";
@use "components/lg-menu";`}
        >
          <CodeBlock
            file="src/assets/scss/RenDit_UI.scss"
            code={`@use "components/glass";
@use "components/lens-track";
@use "components/lg-refract";
@use "components/lg-switch";
@use "components/lg-menu";`}
          />
        </Example>

        <Example
          title="3. Используйте"
          note="Импорт из одной точки — компоненты уже с преломлением, пружинами и клавиатурой."
          code={`import {
  GlassButton,
  GlassMenu,
  GlassSegmented,
  GlassSlider,
  GlassSwitch,
  GlassTabBar,
} from "@/components/ui/Glass";

<GlassSwitch checked={on} onChange={setOn} label="Wi-Fi" />
<GlassTabBar items={tabs} value={tab} onChange={setTab} label="Разделы" />
<GlassSegmented options={periods} value={period} onChange={setPeriod} />`}
        >
          <InstallSegmentedPreview />
        </Example>

        <Callout tone="tip">
          Код производных компонентов — MIT. При копировании укажите источник:
          Liquid Glass (<Code>github.com/zakisheriff/Liquid-Glass</Code>).
          Преломление показывает Chromium; в Safari и Firefox стекло остаётся
          размытым и без искажений — это нормальная деградация, а не ошибка.
        </Callout>
      </Part>

      <Part
        id="props"
        title="Свойства"
        lead={
          <>
            Компоненты лежат в <Code>src/components/ui/Glass</Code> — файлами по
            одному компоненту. Поведение — пропсами, вид — классами RenDit Code.
          </>
        }
      >
        <Table
          head={["Компонент", "Пропсы", "Что делает"]}
          rows={[
            [
              "GlassButton",
              "variant, size, icon",
              "glass / clear / tinted / filled / destructive; sm 36 · md 44 · lg 52",
            ],
            [
              "GlassSegmented",
              "options, value, onChange, label",
              "сегменты 2–5, стрелки переключают, aria-selected",
            ],
            [
              "GlassTabBar",
              "items, value, onChange, labels",
              "нижняя панель: иконка и подпись, кнопки делят ширину",
            ],
            [
              "GlassSwitch",
              "checked, onChange, label, tint",
              "переключатель, точку можно перетянуть, цвет включения",
            ],
            [
              "GlassMenu",
              "items, onSelect, label, align",
              "кнопка + стеклянная панель; Esc и клик мимо закрывают",
            ],
            [
              "GlassSlider",
              "value, onChange, min, max, step, label, tint, showValue",
              "ползунок на pointer-событиях: палец по всей высоте, стрелки с клавиатуры",
            ],
            [
              "GlassCard",
              "children, className",
              "панель на стекле под любую разметку",
            ],
          ]}
        />
        <CodeBlock
          file="src/components/ui/Glass/index.tsx"
          code={`export { GlassButton } from "./button";
export { GlassCard } from "./card";
export { GlassMenu } from "./menu";
export { GlassSegmented } from "./segmented";
export { GlassSlider } from "./slider";
export { GlassSwitch } from "./switch";
export { GlassTabBar } from "./tabbar";`}
        />
      </Part>
    </ComponentPage>
  );
}
