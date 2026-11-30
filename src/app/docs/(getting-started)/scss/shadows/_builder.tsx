"use client";

// Конструктор теней: готовая тень (shadow-1…12, стекло) или своя — до трёх слоёв, любой цвет
// палитры, прозрачность, сдвиги, размытие и растяжение, внутренняя тень. Превью — две темы рядом.
// Класс собирается на лету (shadow-[…]), его CSS пишется тут же из выбранных значений и вставляется
// в превью: движок для произвольного значения выдал бы ровно тот же box-shadow.

import { Layers } from "@boxicons/react/Layers";
import { Plus } from "@boxicons/react/Plus";
import { Trash } from "@boxicons/react/Trash";
import { useMemo, useState } from "react";
import {
  Builder,
  Canvas,
  ClassStyle,
  Field,
  Output,
  Range,
  Seg,
  Switch,
} from "../../../../_docs/builder";
import type { CssMap, EngineData } from "../../../../_docs/class-css";

const SHADOWS = [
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

// цвет кнопки/элемента: семантические токены, в каждой половине превью — свой (светлый/тёмный)
const COLORS = [
  {
    id: "surface",
    title: "Поверхность",
    bg: "bg-surface",
    text: "text-foreground",
  },
  {
    id: "muted",
    title: "Приглушённый",
    bg: "bg-surface-muted",
    text: "text-foreground",
  },
  {
    id: "inverse",
    title: "Инверсия",
    bg: "bg-surface-inverse",
    text: "text-foreground-inverse",
  },
  {
    id: "primary",
    title: "Primary",
    bg: "bg-primary",
    text: "text-primary-foreground",
  },
  {
    id: "secondary",
    title: "Secondary",
    bg: "bg-secondary",
    text: "text-secondary-foreground",
  },
  {
    id: "accent",
    title: "Accent",
    bg: "bg-accent",
    text: "text-accent-foreground",
  },
  {
    id: "transparent",
    title: "Прозрачный",
    bg: "bg-transparent",
    text: "text-foreground",
  },
] as const;
type Color = (typeof COLORS)[number]["id"];

// фон позади — куда падает тень; у каждого фона пара: светлая и тёмная половина
const FONDS = [
  { id: "white", title: "Белый", light: "#ffffff", dark: "#141414" },
  { id: "gray", title: "Серый", light: "#eeeeee", dark: "#1f1f1f" },
  { id: "black", title: "Чёрный", light: "#141414", dark: "#070707" },
] as const;
type Fond = (typeof FONDS)[number]["id"];

const ELEMENTS = [
  { id: "svg", title: "SVG" },
  { id: "button", title: "Кнопка" },
] as const;
type Element = (typeof ELEMENTS)[number]["id"];

const MODES = [
  { id: "token", title: "Готовая" },
  { id: "own", title: "Своя" },
] as const;
type Mode = (typeof MODES)[number]["id"];

// шаги ползунков
const range = (from: number, to: number, step: number) => {
  const out: string[] = [];
  for (let v = from; v <= to; v += step) out.push(String(v));
  return out;
};
const OFFSET = range(-40, 40, 4);
const BLUR = range(0, 100, 4);
const SPREAD = range(-30, 30, 3);
const OPACITY = range(0, 100, 5);

type Layer = {
  id: string;
  inset: boolean;
  x: string;
  y: string;
  blur: string;
  spread: string;
  color: string;
  opacity: string;
};

let layerSeq = 0;
const makeLayer = (patch: Partial<Omit<Layer, "id">> = {}): Layer => ({
  id: `layer-${++layerSeq}`,
  inset: false,
  x: "0",
  y: "12",
  blur: "32",
  spread: "-12",
  color: "accent",
  opacity: "40",
  ...patch,
});

const DEFAULT_LAYER: Omit<Layer, "id"> = {
  inset: false,
  x: "0",
  y: "12",
  blur: "32",
  spread: "-12",
  color: "accent",
  opacity: "40",
};

// заготовки сложных теней: сразу меняют все слои
const PRESETS: { id: string; title: string; layers: Omit<Layer, "id">[] }[] = [
  { id: "soft", title: "Мягкая", layers: [DEFAULT_LAYER] },
  {
    id: "neumorph",
    title: "Неоморф",
    layers: [
      {
        ...DEFAULT_LAYER,
        x: "6",
        y: "6",
        blur: "14",
        spread: "0",
        color: "foreground",
        opacity: "18",
      },
      {
        ...DEFAULT_LAYER,
        x: "-6",
        y: "-6",
        blur: "14",
        spread: "0",
        color: "surface",
        opacity: "90",
      },
    ],
  },
  {
    id: "glow",
    title: "Свечение",
    layers: [
      { ...DEFAULT_LAYER, blur: "24", spread: "-8", opacity: "55" },
      { ...DEFAULT_LAYER, y: "0", blur: "64", spread: "-12", opacity: "30" },
    ],
  },
  {
    id: "ring",
    title: "Кольцо",
    layers: [
      { ...DEFAULT_LAYER, y: "0", blur: "0", spread: "3", opacity: "45" },
      {
        ...DEFAULT_LAYER,
        y: "10",
        blur: "24",
        spread: "-12",
        color: "foreground",
        opacity: "20",
      },
    ],
  },
  {
    id: "inner",
    title: "Вдавленная",
    layers: [
      {
        ...DEFAULT_LAYER,
        inset: true,
        y: "2",
        blur: "6",
        spread: "0",
        color: "foreground",
        opacity: "20",
      },
      {
        ...DEFAULT_LAYER,
        inset: true,
        y: "-1",
        blur: "0",
        spread: "0",
        color: "surface",
        opacity: "80",
      },
    ],
  },
];

const CHIP =
  "h-30 px-10 br-full font-mono font-12 font-w-600 text-foreground-muted transition hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-secondary-foreground";
const SWATCH =
  "size-28 br-full border-2 border-border transition-[border-color,scale] duration-200 hover:scale-110 aria-pressed:border-secondary motion-reduce:transition-none";
const CHECKER =
  "conic-gradient(#c8c8c8 25%, transparent 0 50%, #c8c8c8 0 75%, transparent 0)";

// CSS-селектор произвольного класса: скобки, проценты и запятые экранируем вручную,
// чтобы конструктор не зависел от наличия CSS.escape (страница рендерится и на сервере).
const ESCAPED = new Set([
  "[",
  "]",
  "(",
  ")",
  ".",
  ",",
  "%",
  "/",
  ":",
  "!",
  "*",
  "+",
  "_",
]);
const selector = (cls: string) =>
  `.${[...cls].map((ch) => (ESCAPED.has(ch) ? `\\${ch}` : ch)).join("")}`;

/** Значение цвета слоя: чистый токен или токен с прозрачностью. */
const colorValue = (layer: Layer) => {
  const value = `var(--${layer.color})`;
  if (layer.opacity === "100") return value;
  if (layer.opacity === "0") return "transparent";
  return `color-mix(in oklab, ${value} ${layer.opacity}%, transparent)`;
};

/** Один слой в виде части box-shadow и части класса (в классе пробелы — «_»). */
const layerParts = (layer: Layer) => {
  const geometry = [layer.x, layer.y, layer.blur, layer.spread]
    .map((v) => `${v}px`)
    .join(" ");
  const css = `${layer.inset ? "inset " : ""}${geometry} ${colorValue(layer)}`;
  const cls = css.replaceAll(" ", "_");
  return { css, cls };
};

export function ShadowBuilder({
  css,
  engine,
}: {
  css: CssMap;
  engine: EngineData;
}) {
  const [mode, setMode] = useState<Mode>("token");
  const [shadow, setShadow] = useState("shadow-4");
  const [layers, setLayers] = useState<Layer[]>(() => [makeLayer()]);
  const [active, setActive] = useState(0);
  const [palette, setPalette] = useState("");
  const [fond, setFond] = useState<Fond>("white");
  const [color, setColor] = useState<Color>("surface");
  const [el, setEl] = useState<Element>("button");

  const c = COLORS.find((x) => x.id === color) ?? COLORS[0];
  const f = FONDS.find((x) => x.id === fond) ?? FONDS[0];
  const layer = layers[Math.min(active, layers.length - 1)] ?? layers[0];

  const patch = (next: Partial<Layer>) =>
    setLayers((list) =>
      list.map((item, i) => (i === active ? { ...item, ...next } : item)),
    );

  // класс и CSS своей тени
  const own = layers.map(layerParts);
  const ownClass = `shadow-[${own.map((p) => p.cls).join(",")}]`;
  const ownCss = own.map((p) => p.css).join(", ");
  const shadowClass = mode === "own" ? ownClass : shadow;

  // CSS произвольного класса вставляем в превью сами: движок выдал бы тот же box-shadow
  const map = useMemo(() => {
    if (mode !== "own") return css;
    return {
      ...css,
      [ownClass]: {
        props: [],
        rule: `${selector(ownClass)} { box-shadow: ${ownCss}; }`,
        show: `box-shadow: ${ownCss};`,
        ready: false,
      },
    };
  }, [css, mode, ownClass, ownCss]);

  // палитра: все цветовые токены темы, с поиском
  const paletteQuery = palette.trim().toLowerCase();
  const colors = engine.tokenInfo.colors.filter(
    (name) => !paletteQuery || name.includes(paletteQuery),
  );

  const element =
    el === "svg" ? (
      <span
        className={`size-56 br-[100%] grid place-items-center ${c.bg} ${c.text} ${shadowClass}`}
      >
        <Layers width={24} height={24} aria-hidden="true" />
      </span>
    ) : (
      <button
        type="button"
        className={`px-20 py-10 br-full ${c.bg} ${c.text} ${shadowClass} font-13 font-w-600`}
      >
        Кнопка
      </button>
    );

  const cls = `${c.bg} ${c.text} ${shadowClass}`;
  const code = (attr: "className" | "class") =>
    el === "svg"
      ? `<span ${attr}="${cls}">…</span>`
      : `<button ${attr}="${cls}">Кнопка</button>`;

  const side = (theme: "light" | "dark", label: string) => (
    <div
      data-theme={theme}
      style={{ background: f[theme] }}
      className="flex flex-col items-center justify-center gap-10 min-h-140 p-8"
    >
      <span className="font-11 font-w-600 uppercase letter-s-6 text-foreground-subtle">
        {label}
      </span>
      {element}
    </div>
  );

  return (
    <Builder
      controls={
        <>
          <Field label="Тень" note={mode === "own" ? "своя" : shadow}>
            <Seg value={mode} options={MODES} onChange={setMode} />
          </Field>

          {mode === "token" ? (
            <Field label="Готовая тень">
              <div className="flex flex-wrap gap-4 p-3 br-xl bg-foreground/5">
                {SHADOWS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={shadow === s}
                    onClick={() => setShadow(s)}
                    className={CHIP}
                  >
                    {s.replace("shadow-", "")}
                  </button>
                ))}
              </div>
            </Field>
          ) : (
            <>
              <Field label="Слои" note={`${layers.length} из 3`}>
                <div className="flex flex-wrap items-center gap-4 p-3 br-xl bg-foreground/5">
                  {layers.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={i === Math.min(active, layers.length - 1)}
                      onClick={() => setActive(i)}
                      className={CHIP}
                    >
                      Слой {i + 1}
                    </button>
                  ))}
                  {layers.length < 3 ? (
                    <button
                      type="button"
                      aria-label="Добавить слой"
                      onClick={() => {
                        setLayers((list) => [...list, makeLayer()]);
                        setActive(layers.length);
                      }}
                      className={CHIP}
                    >
                      <Plus width={14} height={14} aria-hidden="true" />
                    </button>
                  ) : null}
                  {layers.length > 1 ? (
                    <button
                      type="button"
                      aria-label="Удалить слой"
                      onClick={() => {
                        setLayers((list) =>
                          list.filter((_, i) => i !== active),
                        );
                        setActive(Math.max(0, active - 1));
                      }}
                      className={CHIP}
                    >
                      <Trash width={14} height={14} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </Field>

              <Field label="Заготовки">
                <div className="flex flex-wrap gap-4 p-3 br-xl bg-foreground/5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setLayers(preset.layers.map((l) => makeLayer(l)));
                        setActive(0);
                      }}
                      className={CHIP}
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Внутри" note={layer.inset ? "inset" : "снаружи"}>
                <Switch
                  checked={layer.inset}
                  onChange={(value) => patch({ inset: value })}
                >
                  Внутренняя тень
                </Switch>
              </Field>
              <Field label="Сдвиг по X" note={`${layer.x}px`}>
                <Range
                  label="Сдвиг по X"
                  values={OFFSET}
                  value={layer.x}
                  onChange={(value) => patch({ x: value })}
                />
              </Field>
              <Field label="Сдвиг по Y" note={`${layer.y}px`}>
                <Range
                  label="Сдвиг по Y"
                  values={OFFSET}
                  value={layer.y}
                  onChange={(value) => patch({ y: value })}
                />
              </Field>
              <Field label="Размытие" note={`${layer.blur}px`}>
                <Range
                  label="Размытие"
                  values={BLUR}
                  value={layer.blur}
                  onChange={(value) => patch({ blur: value })}
                />
              </Field>
              <Field label="Растяжение" note={`${layer.spread}px`}>
                <Range
                  label="Растяжение"
                  values={SPREAD}
                  value={layer.spread}
                  onChange={(value) => patch({ spread: value })}
                />
              </Field>
              <Field label="Прозрачность" note={`${layer.opacity}%`}>
                <Range
                  label="Прозрачность"
                  values={OPACITY}
                  value={layer.opacity}
                  onChange={(value) => patch({ opacity: value })}
                />
              </Field>

              <Field label="Цвет тени" note={`--${layer.color}`}>
                <input
                  type="search"
                  value={palette}
                  onChange={(event) => setPalette(event.target.value)}
                  placeholder="Поиск цвета: accent, red, violet…"
                  aria-label="Поиск цвета тени"
                  className="h-36 px-12 br-lg border bg-surface font-13"
                />
                <div className="flex max-h-180 flex-wrap gap-4 overflow-y-auto p-3 br-xl bg-foreground/5">
                  {colors.map((name) => (
                    <button
                      key={name}
                      type="button"
                      title={`--${name}`}
                      aria-label={name}
                      aria-pressed={layer.color === name}
                      onClick={() => patch({ color: name })}
                      style={{ background: `var(--${name})` }}
                      className={SWATCH}
                    />
                  ))}
                  {colors.length === 0 ? (
                    <span className="p-8 font-12 text-foreground-muted">
                      такого цвета нет
                    </span>
                  ) : null}
                </div>
              </Field>
            </>
          )}

          <Field label="Фон" note={f.title}>
            <div className="flex gap-8">
              {FONDS.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  title={x.title}
                  aria-label={x.title}
                  aria-pressed={fond === x.id}
                  onClick={() => setFond(x.id)}
                  style={{
                    background: `linear-gradient(90deg, ${x.light} 50%, ${x.dark} 50%)`,
                  }}
                  className={SWATCH}
                />
              ))}
            </div>
          </Field>
          <Field label="Цвет кнопки" note={c.title}>
            <div className="flex gap-8">
              {COLORS.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  title={x.title}
                  aria-label={x.title}
                  aria-pressed={color === x.id}
                  onClick={() => setColor(x.id)}
                  style={{
                    background:
                      x.id === "transparent"
                        ? CHECKER
                        : `var(${x.bg.replace("bg-", "--")})`,
                  }}
                  className={SWATCH}
                />
              ))}
            </div>
          </Field>
          <Field label="Элемент">
            <Seg value={el} options={ELEMENTS} onChange={setEl} />
          </Field>
        </>
      }
      preview={
        <Canvas className="min-h-180">
          <ClassStyle css={map} classes={[shadowClass]} />
          <div className="grid grid-cols-2 overflow-hidden br-lg">
            {side("light", "Светлая")}
            {side("dark", "Тёмная")}
          </div>
        </Canvas>
      }
      output={<Output classes={cls.split(" ")} css={map} code={code} />}
    />
  );
}
