// Liquid Glass: стеклянные компоненты RenDit UI. Свой движок: стекло на классах,
// выбор с линзой (use-selection + spring), без копий DOM и внешних зависимостей.

import { Check } from "@boxicons/react/Check";
import { Trash } from "@boxicons/react/Trash";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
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
import {
  MenuDemo,
  SegmentedDemo,
  SliderDemo,
  SwitchDemo,
  TabBarDemo,
} from "./_glass-demo";

export const metadata = { title: "Liquid Glass" };

const TOC: TocItem[] = [
  { id: "how", title: "Как это работает" },
  { id: "install", title: "Установка" },
  { id: "buttons", title: "Кнопки" },
  { id: "segmented", title: "Сегменты" },
  { id: "tabbar", title: "Таб-бар" },
  { id: "switch", title: "Переключатель" },
  { id: "menu", title: "Меню" },
  { id: "slider", title: "Ползунок" },
  { id: "card", title: "Карточка" },
  { id: "phone", title: "Телефон" },
  { id: "props", title: "Свойства" },
];

const SCENES =
  "p-24 br-xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))] flex flex-wrap items-center gap-12";

export default function LiquidGlassPage() {
  return (
    <ComponentPage
      title="Liquid Glass"
      toc={TOC}
      lead={
        <>
          Стеклянные компоненты на классах RenDit Code: кнопки, сегменты,
          таб-бар, переключатель, меню, ползунок и карточка. Стекло — класс{" "}
          <Code>.liquid-glass</Code>; линза выбора и пружины — свой небольшой
          движок в папке компонента, без копий DOM и без внешних библиотек.
        </>
      }
    >
      <Part
        id="how"
        title="Как это работает"
        lead="Три части: статичное стекло, пилюля выбранного пункта и линза, которая появляется под пальцем. Понадобились три SCSS-переменные."
      >
        <Files
          items={[
            {
              path: ".liquid-glass",
              text: "поверхность стекла: размытие, светлая кромка, тень; форма и размеры — классами",
              folder: true,
            },
            {
              path: ".lg-track",
              text: "бар таб-бара или сегментов: стекло, пилюля и линза внутри",
              folder: true,
            },
            {
              path: "--lg-active",
              text: "цвет активного пункта — иконка и подпись берут его отсюда",
            },
            {
              path: "--lg-pill",
              text: "фон пилюли выбранного пункта (по умолчанию поверхность)",
            },
            {
              path: "--lg-track-fill",
              text: "фон стекла бара; фон при нажатии не меняется",
            },
          ]}
        />
        <Example
          title="Стекло, пилюля, линза"
          note="Коснитесь пункта и ведите — линза поедет за пальцем; отпустите — выбор упадёт в ближайший."
          code={`<div class="lg-track lg-track--tabbar" style="--lg-count:4;--lg-index:1">
  <span class="lg-track__glass"></span>
  <span class="lg-track__pill"></span>
  <button class="lg-track__item" aria-selected="true">…</button>
  <span class="lg-track__lens"></span>
</div>`}
        >
          <div className={SCENES}>
            <GlassButton>Кнопка</GlassButton>
            <GlassButton variant="clear">Прозрачная</GlassButton>
          </div>
        </Example>
      </Part>

      <Part
        id="install"
        title="Установка"
        lead="Компоненты не публикуются пакетом — это файлы репозитория RenDit UI. Скопируйте папку и четыре файла стилей, подключите в SCSS-входе. Зависимость — только React."
      >
        <Files
          items={[
            {
              path: "src/components/ui/Glass",
              text: "компоненты, пружины (spring.ts) и хук выбора (use-selection.ts)",
              folder: true,
            },
            {
              path: "src/assets/scss/components/_glass.scss",
              text: "класс .liquid-glass — кромка, блик, размытие",
            },
            {
              path: "src/assets/scss/components/_lens-track.scss",
              text: "таб-бар и сегменты: стекло, пилюля, линза, --lg-active",
            },
            {
              path: "src/assets/scss/components/_lg-switch.scss",
              text: "выключатель: трек, заливка, точка",
            },
            {
              path: "src/assets/scss/components/_lg-menu.scss",
              text: "меню: стеклянная панель и её появление",
            },
          ]}
        />
        <Example
          title="1. Скачайте файлы"
          note="degit забирает папку из GitHub без истории; стили — curl."
          code={`# компоненты, пружины и хук выбора
npx degit Relux777/ui/src/components/ui/Glass src/components/ui/Glass

# стили — рядом с остальными компонентами RenDit SCSS
for f in _glass.scss _lens-track.scss _lg-switch.scss _lg-menu.scss; do
  curl -L -o "src/assets/scss/components/$f" \\
    "https://raw.githubusercontent.com/Relux777/ui/main/src/assets/scss/components/$f"
done`}
        >
          <div className={SCENES}>
            <GlassButton>Получится</GlassButton>
            <GlassButton variant="tinted">Стекло</GlassButton>
          </div>
        </Example>
        <Example
          title="2. Подключите стили"
          note="Один раз — до слоя utilities движка RenDit Code."
          code={`// src/assets/scss/RenDit_UI.scss
@use "components/glass";
@use "components/lens-track";
@use "components/lg-switch";
@use "components/lg-menu";`}
        >
          <CodeBlock
            file="src/assets/scss/RenDit_UI.scss"
            code={`@use "components/glass";
@use "components/lens-track";
@use "components/lg-switch";
@use "components/lg-menu";`}
          />
        </Example>
        <Example
          title="3. Используйте"
          note="Импорт из одной точки; всё остальное — пропсами и классами."
          code={`import {
  GlassButton,
  GlassMenu,
  GlassSegmented,
  GlassSlider,
  GlassSwitch,
  GlassTabBar,
} from "@/components/ui/Glass";

<GlassTabBar items={tabs} value={tab} onChange={setTab} label="Разделы" />
<GlassSegmented options={periods} value={period} onChange={setPeriod} />
<GlassSwitch checked={on} onChange={setOn} label="Wi-Fi" />`}
        >
          <div className={SCENES}>
            <GlassButton>Готово</GlassButton>
          </div>
        </Example>
        <Callout tone="tip">
          Лицензия MIT. У компонентов нет сторонних зависимостей: только React и
          классы RenDit Code. Линза — один элемент с прозрачностью, поэтому в
          покое она ничего не стоит; при <Code>prefers-reduced-motion</Code>{" "}
          движение выключается, при <Code>reduce transparency</Code> стекло
          становится сплошным.
        </Callout>
      </Part>

      <Part
        id="buttons"
        title="Кнопки"
        lead={
          <>
            Пять вариантов и три размера. Нажатие — только смена цвета фона (
            <Code>active:</Code>), форма не меняется.
          </>
        }
      >
        <Example
          title="Варианты и размеры"
          note="sm 36 · md 44 · lg 52 — md и lg удобно нажимать пальцем; нажатие уменьшает кнопку на 3 %."
          code={`<GlassButton>Стекло</GlassButton>
<GlassButton variant="clear">Прозрачная</GlassButton>
<GlassButton variant="tinted">Тонированная</GlassButton>
<GlassButton variant="filled" size="lg" icon={<Check size="sm" />}>Заливка</GlassButton>
<GlassButton variant="destructive" icon={<Trash size="sm" />}>Удалить</GlassButton>`}
        >
          <div className={SCENES}>
            <GlassButton size="sm">Мелкая</GlassButton>
            <GlassButton>Стекло</GlassButton>
            <GlassButton variant="clear">Прозрачная</GlassButton>
            <GlassButton variant="tinted">Тонированная</GlassButton>
            <GlassButton variant="filled" size="lg" icon={<Check size="sm" />}>
              Заливка
            </GlassButton>
            <GlassButton variant="destructive" icon={<Trash size="sm" />}>
              Удалить
            </GlassButton>
          </div>
        </Example>
      </Part>

      <Part
        id="segmented"
        title="Сегменты"
        lead={
          <>
            Два–пять вариантов в стеклянной таблетке. Зажмите активный и ведите
            — линза едет по пунктам и выбирает тот, где отпустили. Стрелки ← →,{" "}
            <Code>Home</Code>/<Code>End</Code>.
          </>
        }
      >
        <Example
          title="Период"
          note="role=tablist/tab и aria-selected — для скринридера."
          code={`const [period, setPeriod] = useState("week");

<GlassSegmented
  value={period}
  onChange={setPeriod}
  label="Период"
  options={[
    { id: "day", label: "День" },
    { id: "week", label: "Неделя" },
    { id: "month", label: "Месяц" },
    { id: "year", label: "Год" },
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
            Нижняя панель: иконка и подпись, выбранный пункт — пилюля, под
            пальцем поднимается линза. Фон бара при нажатии не меняется. Цвет
            активного пункта — <Code>--lg-active</Code>: переопределите на баре,
            и иконка с подписью возьмут его.
          </>
        }
      >
        <Example
          title="Разделы"
          note="Кнопки делят ширину поровну — панель влезает и в 320px."
          code={`<GlassTabBar
  value={tab}
  onChange={setTab}
  label="Разделы"
  items={[
    { id: "home", label: "Главная", icon: <Home size="sm" /> },
    { id: "search", label: "Поиск", icon: <Search size="sm" /> },
    { id: "favorite", label: "Избранное", icon: <Heart size="sm" /> },
    { id: "me", label: "Профиль", icon: <User size="sm" /> },
  ]}
/>

/* свой цвет активного пункта */
<div class="lg-track lg-track--tabbar" style="--lg-active:var(--secondary)">…</div>`}
        >
          <TabBarDemo />
        </Example>
        <Callout tone="info">
          Линза — один элемент: она поднимается по<Code>opacity</Code> и едет по{" "}
          <Code>translate</Code>. Копий разметки нет, поэтому фон и иконки под
          ней не двоятся и не темнеют.
        </Callout>
      </Part>

      <Part
        id="switch"
        title="Переключатель"
        lead={
          <>
            Точку можно нажать или перетянуть: она чуть увеличивается под
            пальцем, тянется с резинкой и переключается после середины. Фон
            трека при нажатии не меняется.
          </>
        }
      >
        <Example
          title="Wi-Fi, данные, live"
          note="role=switch и aria-checked — скринридер говорит «включён / выключен»."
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
            Кнопка и стеклянная панель. Открывается пружиной, закрывается по
            Esc, клику мимо и после выбора; пункт-удаление — красный.
          </>
        }
      >
        <Example
          title="Действия"
          note="role=menu / menuitem; фокус уходит в первый пункт."
          code={`<GlassMenu
  label="Действия"
  onSelect={setPicked}
  items={[
    { id: "copy", label: "Скопировать" },
    { id: "edit", label: "Переименовать", icon: <Pencil size="sm" /> },
    { id: "delete", label: "Удалить", icon: <Trash size="sm" />, destructive: true },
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
            Тянуть можно по всей высоте 44px, работают стрелки,{" "}
            <Code>Home</Code> и <Code>End</Code>. Пока тянешь — бегунок
            увеличивается и всплывает пузырёк со значением; число справа —{" "}
            <Code>showValue</Code>.
          </>
        }
      >
        <Example
          title="Громкость и яркость"
          note="Значение — pointer-события и клавиатура, без нативного range."
          code={`<GlassSlider value={volume} onChange={setVolume} label="Громкость" showValue />
<GlassSlider value={brightness} onChange={setBrightness} label="Яркость" tint="secondary" showValue />`}
        >
          <SliderDemo />
        </Example>
      </Part>

      <Part
        id="card"
        title="Карточка"
        lead="Панель на стекле под любую разметку: подложка, диалог, панель с фильтрами."
      >
        <Example
          title="Стеклянная карточка"
          note="Стекло ставится на что-то — градиент, фото или прокрутку под ним."
          code={`<div class="p-24 br-2xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))]">
  <GlassCard>…</GlassCard>
</div>`}
        >
          <div className={SCENES}>
            <GlassCard className="min-w-240">
              <p className="font-14 font-w-500">Стеклянная карточка</p>
              <p className="font-12 text-foreground-muted">
                Кромка, блик и размытие под ней
              </p>
            </GlassCard>
          </div>
        </Example>
      </Part>

      <Part
        id="phone"
        title="Телефон"
        lead="Что учесть на телефоне — коротко и по делу."
      >
        <Files
          items={[
            {
              path: "Зона нажатия",
              text: "кнопки от 36px, пункты таб-бара 56px на узком экране, ползунок тянется по всей высоте 44px",
              folder: true,
            },
            {
              path: "Скролл",
              text: "у трека свой pointer-capture: вертикальная прокрутка страницы не ломается, линза отпускается по pointercancel",
              folder: true,
            },
            {
              path: "Производительность",
              text: "линза — один элемент; в покое прозрачна, анимации только translate/opacity",
              folder: true,
            },
            {
              path: "Настройки системы",
              text: "reduce motion — без полёта линзы; reduce transparency — сплошное стекло",
              folder: true,
            },
          ]}
        />
        <Callout tone="tip">
          Стекло видно только на неоднородном фоне: под панелью должен быть
          градиент, фото или контент. На плоском фоне оно выглядит просто как
          полупрозрачная заливка — это нормально.
        </Callout>
      </Part>

      <Part
        id="props"
        title="Свойства"
        lead={
          <>
            Компоненты лежат в <Code>src/components/ui/Glass</Code>. Поведение —
            пропсами, вид — классами RenDit Code и переменными{" "}
            <Code>--lg-*</Code>.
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
              "сегменты 2–5, линза при касании, стрелки и Home/End",
            ],
            [
              "GlassTabBar",
              "items, value, onChange, labels",
              "нижняя панель: иконка и подпись, линза, --lg-active",
            ],
            [
              "GlassSwitch",
              "checked, onChange, label, tint",
              "точку можно перетащить; цвет включения — tint",
            ],
            [
              "GlassMenu",
              "items, onSelect, label, align",
              "кнопка + стеклянная панель; Esc и клик мимо закрывают",
            ],
            [
              "GlassSlider",
              "value, onChange, min, max, step, label, tint, showValue",
              "ползунок на pointer-событиях и клавиатуре, пузырёк значения",
            ],
            [
              "GlassCard",
              "children, className",
              "панель на стекле под любую разметку",
            ],
            [
              "GlassRefraction",
              "children, className",
              "обёртка настоящего преломления по кромке стекла (Chromium)",
            ],
          ]}
        />
        <CodeBlock
          file="src/components/ui/Glass/index.tsx"
          code={`export { GlassButton } from "./button";
export { GlassCard } from "./card";
export { GlassMenu } from "./menu";
export { GlassRefraction } from "./refraction";
export { GlassSegmented } from "./segmented";
export { GlassSlider } from "./slider";
export { GlassSwitch } from "./switch";
export { GlassTabBar } from "./tabbar";`}
        />
      </Part>
    </ComponentPage>
  );
}
