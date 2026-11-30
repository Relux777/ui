// Тени shadow-1…12: высота «подъёма», стекло и мягкие тени из ReluxCode. Свои — оформляются
// произвольным значением shadow-[…]: цвет токена, прозрачность, кольцо, внутренняя, несколько слоёв.
// Готовые токены — в settings/_shadows.scss.

import { browserEngine, classCss } from "../../../../_docs/class-css";
import {
  ClassPage,
  classPageMetadata,
  Part,
} from "../../../../_docs/class-page";
import { ClassTable } from "../../../../_docs/class-table";
import { Callout, Code, CodeBlock, Example } from "../../../../_docs/docs";
import type { TocItem } from "../../../../_docs/toc";
import { ShadowBuilder } from "./_builder";
import {
  BODY_CLASSES,
  COMPLEX_CLASSES,
  SHADOW_CLASSES,
  TABLE_CLASSES,
} from "./_classes";

const HREF = "/docs/scss/shadows";

export const metadata = classPageMetadata(HREF);

const TOC: TocItem[] = [
  { id: "builder", title: "Конструктор" },
  { id: "classes", title: "Все классы" },
  { id: "height", title: "Высота" },
  { id: "glass", title: "Стекло" },
  { id: "color", title: "Свой цвет" },
  { id: "complex", title: "Сложные тени" },
  { id: "own", title: "Свои тени" },
];

export default async function ShadowsPage() {
  const [css, engine] = await Promise.all([
    classCss([...SHADOW_CLASSES, ...BODY_CLASSES, ...COMPLEX_CLASSES]),
    browserEngine(),
  ]);
  return (
    <ClassPage
      href={HREF}
      toc={TOC}
      lead={
        <>
          <Code>shadow-1…6</Code> — высота: чем выше элемент над страницей, тем
          больше номер. <Code>shadow-7</Code> и <Code>shadow-9</Code> — стекло,{" "}
          <Code>shadow-8</Code>, <Code>shadow-10…12</Code> — мягкие тени из
          ReluxCode. Своя тень — любым <Code>box-shadow</Code> через{" "}
          <Code>shadow-[…]</Code>: в конструкторе — любой цвет палитры,
          прозрачность, сдвиги, размытие, растяжение, внутренняя тень и до трёх
          слоёв сразу. В тёмной теме тени темнее и заметнее.
        </>
      }
    >
      <Part
        id="builder"
        title="Конструктор"
        lead="Выберите тень, элемент и тему — превью и CSS внизу. «Своя тень» собирает box-shadow из токена и прозрачности. «Система» — как на сайте."
        className="relative z-1"
      >
        <ShadowBuilder css={css} engine={engine} />
      </Part>

      <Part
        id="classes"
        title="Все классы"
        lead={
          <>
            Тень — токен <Code>--shadow-ИМЯ</Code>, класс{" "}
            <Code>shadow-ИМЯ</Code>. Работают варианты:{" "}
            <Code>hover:shadow-4</Code>, <Code>dark:shadow-none</Code>. Своё
            значение — <Code>shadow-[…]</Code>, где <Code>_</Code> — пробел.
          </>
        }
      >
        <ClassTable rows={TABLE_CLASSES} />
      </Part>

      <Part id="height" title="Высота">
        <Example
          title="Подъём карточки"
          note="Чем выше элемент, тем больше номер — от полей до модалок."
          code={`<div class="p-20 br-xl border bg-surface shadow-1">…</div>
<div class="p-20 br-xl border bg-surface shadow-4">…</div>
<div class="p-20 br-xl border bg-surface shadow-6">…</div>`}
        >
          <div className="flex flex-wrap gap-16">
            {["shadow-1", "shadow-4", "shadow-6"].map((s) => (
              <div key={s} className={`p-20 br-xl border bg-surface ${s}`}>
                <code className="font-13 font-mono">{s}</code>
              </div>
            ))}
          </div>
        </Example>
      </Part>

      <Part id="glass" title="Стекло">
        <Example
          title="Кромка и стекло маленьких элементов"
          note="shadow-7 — светлая кромка плавающей панели, shadow-9 — стекло кнопок."
          code={`<div class="p-20 br-xl bg-surface shadow-7">…</div>
<button class="size-40 br-full bg-surface shadow-9">…</button>`}
        >
          <div className="flex flex-wrap items-center gap-16">
            <div className="p-20 br-xl bg-surface shadow-7">
              <code className="font-13 font-mono">shadow-7</code>
            </div>
            <div className="size-40 br-full bg-surface shadow-9 grid place-items-center">
              <code className="font-11 font-mono">9</code>
            </div>
          </div>
        </Example>
      </Part>

      <Part
        id="color"
        title="Свой цвет"
        lead={
          <>
            Любое значение <Code>box-shadow</Code> — произвольным классом{" "}
            <Code>shadow-[…]</Code>. Цвет берём из токенов и подмешиваем
            прозрачность через <Code>color-mix</Code>, поэтому тень живёт вместе
            с темой.
          </>
        }
      >
        <Example
          title="Цвет тени из токена"
          note="Цвет карточки не меняется — меняется только тень: accent, secondary, success, danger."
          code={`<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--accent)]">…</div>
<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--secondary)]">…</div>
<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--success)]">…</div>
<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--danger)]">…</div>`}
        >
          <div className="flex flex-wrap gap-16">
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--accent)] grid gap-6 place-items-center font-13 font-mono">
              accent
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--secondary)] grid gap-6 place-items-center font-13 font-mono">
              secondary
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--success)] grid gap-6 place-items-center font-13 font-mono">
              success
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_var(--danger)] grid gap-6 place-items-center font-13 font-mono">
              danger
            </div>
          </div>
        </Example>

        <Example
          title="Прозрачность цвета"
          note="Силу свечения задаёт процент в color-mix: 25% — намёк, 40% — рабочая тень, 60% — плотная."
          code={`<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_25%,transparent)]">…</div>
<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_40%,transparent)]">…</div>
<div class="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_60%,transparent)]">…</div>`}
        >
          <div className="flex flex-wrap gap-16">
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_25%,transparent)] grid gap-6 place-items-center font-13 font-mono">
              25%
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_40%,transparent)] grid gap-6 place-items-center font-13 font-mono">
              40%
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_60%,transparent)] grid gap-6 place-items-center font-13 font-mono">
              60%
            </div>
          </div>
        </Example>

        <Example
          title="Слои: токен + кольцо, внутренняя, две тени"
          note="В одном значении можно смешивать готовые токены и свои слои — через запятую."
          code={`<!-- готовый токен + кольцо фокуса -->
<div class="p-20 br-xl bg-surface shadow-[var(--shadow-4),0_0_0_3px_color-mix(in_oklab,var(--accent)_40%,transparent)]">…</div>

<!-- внутренняя: кромка света сверху и тень снизу -->
<div class="p-20 br-xl bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(0_0_0/0.25)]">…</div>

<!-- две тени: близкая чёткая и далёкая цветная -->
<div class="p-20 br-xl bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.2),0_12px_24px_-12px_var(--secondary)]">…</div>`}
        >
          <div className="flex flex-wrap gap-16">
            <div className="p-20 br-xl bg-surface shadow-[var(--shadow-4),0_0_0_3px_color-mix(in_oklab,var(--accent)_40%,transparent)] grid gap-6 place-items-center font-13 font-mono">
              токен + кольцо
            </div>
            <div className="p-20 br-xl bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(0_0_0/0.25)] grid gap-6 place-items-center font-13 font-mono">
              внутренняя
            </div>
            <div className="p-20 br-xl bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.2),0_12px_24px_-12px_var(--secondary)] grid gap-6 place-items-center font-13 font-mono">
              две тени
            </div>
          </div>
        </Example>

        <Example
          title="Своя тень в тёмной теме"
          note="Произвольное значение тему не чувствует — для тёмной задайте свой вариант через dark:."
          code={`<div class="shadow-[0_10px_30px_-12px_var(--accent)] dark:shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_45%,transparent)] …">…</div>`}
        >
          <div className="flex flex-wrap gap-16">
            <div className="p-20 br-xl bg-surface shadow-[0_10px_30px_-12px_var(--accent)] dark:shadow-[0_12px_32px_-12px_color-mix(in_oklab,var(--accent)_45%,transparent)] grid gap-6 place-items-center font-13 font-mono">
              shadow-[…] + dark:
            </div>
          </div>
        </Example>

        <Callout tone="tip">
          В произвольном значении <Code>_</Code> — это пробел, а запятая
          разделяет слои:{" "}
          <Code>shadow-[0_1px_2px_#0002,0_12px_24px_-12px_var(--accent)]</Code>.
          Меньше нуля — «размыть наружу»: отрицательный spread (
          <Code>-12px</Code>) делает тень мягче и не вылезает за карточку.
        </Callout>
      </Part>

      <Part
        id="complex"
        title="Сложные тени"
        lead={
          <>
            В одном <Code>box-shadow</Code> можно совместить сколько угодно
            слоёв: кромку изнутри, близкую тень и далёкое свечение. Ниже —
            готовые рецепты, которые легко повторить в конструкторе.
          </>
        }
      >
        <Example
          title="Неоморфизм"
          note="Свет сверху-слева, тень снизу-справа — элемент будто выдавлен из поверхности."
          code={`<div class="p-20 br-2xl bg-surface shadow-[6px_6px_14px_rgb(0_0_0/0.18),-6px_-6px_14px_rgb(255_255_255/0.85)]">…</div>`}
        >
          <div className="p-24 br-2xl bg-surface shadow-[6px_6px_14px_rgb(0_0_0/0.18),-6px_-6px_14px_rgb(255_255_255/0.85)] grid gap-6 place-items-center font-13 font-mono">
            неоморфизм
          </div>
        </Example>

        <Example
          title="Стеклянная карточка"
          note="Кромка изнутри, близкая тень для контакта и далёкое цветное свечение."
          code={`<div class="p-20 br-2xl bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.08),0_16px_40px_-16px_color-mix(in_oklab,var(--secondary)_45%,transparent)]">…</div>`}
        >
          <div className="p-24 br-2xl bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.08),0_16px_40px_-16px_color-mix(in_oklab,var(--secondary)_45%,transparent)] grid gap-6 place-items-center font-13 font-mono">
            стекло
          </div>
        </Example>

        <Example
          title="Светящаяся кнопка"
          note="Тонкое кольцо в цвет и мягкое свечение под кнопкой."
          code={`<button class="px-20 py-10 br-full bg-surface shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_55%,transparent),0_8px_28px_-8px_color-mix(in_oklab,var(--accent)_70%,transparent)] font-13 font-w-600">Кнопка</button>`}
        >
          <button
            type="button"
            className="px-20 py-10 br-full bg-surface shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_55%,transparent),0_8px_28px_-8px_color-mix(in_oklab,var(--accent)_70%,transparent)] font-13 font-w-600"
          >
            Светится
          </button>
        </Example>

        <Example
          title="Стопка карточек"
          note="Три слоя с растущим размытием — мягкая «глубина» без резких краёв."
          code={`<div class="p-20 br-2xl bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_12px_-4px_rgb(0_0_0/0.12),0_18px_32px_-12px_rgb(0_0_0/0.18)]">…</div>`}
        >
          <div className="p-24 br-2xl bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_12px_-4px_rgb(0_0_0/0.12),0_18px_32px_-12px_rgb(0_0_0/0.18)] grid gap-6 place-items-center font-13 font-mono">
            стопка
          </div>
        </Example>

        <Example
          title="Вдавленная"
          note="Внутренняя тень сверху и светлая кромка снизу — «вжато» в страницу."
          code={`<div class="p-20 br-2xl bg-surface shadow-[inset_0_2px_6px_rgb(0_0_0/0.18),inset_0_-1px_0_rgb(255_255_255/0.6)]">…</div>`}
        >
          <div className="p-24 br-2xl bg-surface shadow-[inset_0_2px_6px_rgb(0_0_0/0.18),inset_0_-1px_0_rgb(255_255_255/0.6)] grid gap-6 place-items-center font-13 font-mono">
            вдавленная
          </div>
        </Example>
      </Part>

      <Part id="own" title="Свои тени">
        <CodeBlock
          file="src/assets/scss/settings/_shadows.scss"
          code={`@layer theme {
  :root, [data-theme='light'] {
    --shadow-card: 0 2px 8px rgb(0 0 0 / 0.08);  /* → shadow-card */
  }
  [data-theme='dark'] {
    --shadow-card: 0 2px 8px rgb(0 0 0 / 0.6);
  }
}`}
        />
      </Part>
    </ClassPage>
  );
}
