// Градиенты --gradient-ИМЯ → bg-gradient-ИМЯ, свой — bg-[linear-gradient(…)], металл и рамки,
// градиентный текст. Всё из классов RenDit Code: примеры можно копировать как есть.

import type { CSSProperties } from "react";
import {
  ClassPage,
  classPageMetadata,
  Part,
} from "../../../../_docs/class-page";
import { ClassTable } from "../../../../_docs/class-table";
import { Callout, Code, CodeBlock, Example } from "../../../../_docs/docs";
import type { TocItem } from "../../../../_docs/toc";
import { TABLE_CLASSES } from "./_classes";

const HREF = "/docs/scss/gradients";

export const metadata = classPageMetadata(HREF);

const TOC: TocItem[] = [
  { id: "samples", title: "Готовые градиенты" },
  { id: "metal", title: "Металл и серебро" },
  { id: "frame", title: "Рамка iPhone" },
  { id: "classes", title: "Все классы" },
  { id: "text", title: "Градиентный текст" },
  { id: "own", title: "Свой градиент" },
];

// сетка образцов: плашка + подпись под ней
const Swatch = ({ cls, title }: { cls: string; title: string }) => (
  <div className="flex flex-col gap-6 min-w-0">
    <div className={`h-88 br-xl border ${cls}`} />
    <span className="font-12 font-w-600">{title}</span>
    <code className="font-11 font-mono text-foreground-muted break-all">
      {cls}
    </code>
  </div>
);

export default function GradientsPage() {
  return (
    <ClassPage
      href={HREF}
      toc={TOC}
      lead={
        <>
          <Code>--gradient-ИМЯ</Code> → <Code>bg-gradient-ИМЯ</Code>. Свой —{" "}
          <Code>bg-[linear-gradient(…)]</Code>, пробелы через подчёркивание.
          Металл — это несколько светлых и тёмных остановок под углом; ниже
          готовые варианты серебра, хрома и рамок, которые можно вставить как
          есть.
        </>
      }
    >
      <Part id="samples" title="Готовые градиенты">
        <div className="grid sm:grid-cols-3 gap-12">
          {["bg-gradient-brand", "bg-gradient-dark", "bg-gradient-accent"].map(
            (g) => (
              <div key={g} className="flex flex-col gap-8">
                <span className={`h-80 br-xl ${g}`} />
                <code className="font-12 font-mono">{g}</code>
              </div>
            ),
          )}
        </div>
      </Part>

      <Part
        id="metal"
        title="Металл и серебро"
        lead={
          <>
            Рецепт металла: 5–7 остановок с чередованием светлого и тёмного под
            углом <Code>135–160deg</Code>; для «жидкого хрома» —{" "}
            <Code>conic-gradient</Code>. Всё статичное: без анимации, только
            фон.
          </>
        }
      >
        <Example
          title="Серебро, хром, платина, шлифовка"
          note="Статичные фоны: 135deg для мягкого серебра, conic — для хрома, repeating — для шлифованного алюминия."
          code={`<!-- серебро -->
<div class="h-88 br-xl bg-[linear-gradient(135deg,#e9e9ec_0%,#fafafb_16%,#c9c9d1_34%,#f3f3f5_52%,#b6b6c0_72%,#fdfdfe_100%)]"></div>

<!-- хром -->
<div class="h-88 br-xl bg-[conic-gradient(from_210deg_at_50%_40%,#f7f7f9,#a9a9b3_18%,#ffffff_32%,#8f8f9a_48%,#ececef_64%,#9a9aa5_82%,#f7f7f9)]"></div>

<!-- платина -->
<div class="h-88 br-xl bg-[linear-gradient(160deg,#f4f4f6_0%,#b9b9c2_28%,#ececef_46%,#8e8e99_64%,#dcdce1_100%)]"></div>

<!-- шлифованный алюминий -->
<div class="h-88 br-xl bg-[repeating-linear-gradient(90deg,#f2f2f4_0,#d9d9de_2px,#f7f7f8_4px)]"></div>`}
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
            <Swatch
              title="Серебро"
              cls="bg-[linear-gradient(135deg,#e9e9ec_0%,#fafafb_16%,#c9c9d1_34%,#f3f3f5_52%,#b6b6c0_72%,#fdfdfe_100%)]"
            />
            <Swatch
              title="Хром"
              cls="bg-[conic-gradient(from_210deg_at_50%_40%,#f7f7f9,#a9a9b3_18%,#ffffff_32%,#8f8f9a_48%,#ececef_64%,#9a9aa5_82%,#f7f7f9)]"
            />
            <Swatch
              title="Платина"
              cls="bg-[linear-gradient(160deg,#f4f4f6_0%,#b9b9c2_28%,#ececef_46%,#8e8e99_64%,#dcdce1_100%)]"
            />
            <Swatch
              title="Шлифовка"
              cls="bg-[repeating-linear-gradient(90deg,#f2f2f4_0,#d9d9de_2px,#f7f7f8_4px)]"
            />
          </div>
        </Example>

        <Example
          title="Тёмные металлы: титан, графит, золото"
          note="Тот же приём, но тёмные остановки: титан — холодный, графит — почти чёрный, золото — тёплое."
          code={`<!-- титан -->
<div class="h-88 br-xl bg-[linear-gradient(155deg,#d7d7dc_0%,#8f8f98_30%,#e6e6ea_48%,#6f6f78_66%,#c7c7cd_100%)]"></div>

<!-- графит -->
<div class="h-88 br-xl bg-[linear-gradient(180deg,#5f5f66_0%,#2e2e33_45%,#4b4b52_55%,#1c1c20_100%)]"></div>

<!-- золото -->
<div class="h-88 br-xl bg-[linear-gradient(135deg,#f3e2ad_0%,#c9a44c_35%,#fff4cf_50%,#b88f36_68%,#e8d59a_100%)]"></div>`}
        >
          <div className="grid sm:grid-cols-3 gap-12">
            <Swatch
              title="Титан"
              cls="bg-[linear-gradient(155deg,#d7d7dc_0%,#8f8f98_30%,#e6e6ea_48%,#6f6f78_66%,#c7c7cd_100%)]"
            />
            <Swatch
              title="Графит"
              cls="bg-[linear-gradient(180deg,#5f5f66_0%,#2e2e33_45%,#4b4b52_55%,#1c1c20_100%)]"
            />
            <Swatch
              title="Золото"
              cls="bg-[linear-gradient(135deg,#f3e2ad_0%,#c9a44c_35%,#fff4cf_50%,#b88f36_68%,#e8d59a_100%)]"
            />
          </div>
        </Example>

        <Example
          title="Металл на кнопке и рамке карточки"
          note="Внешний слой — металл, внутри — поверхность: получается объёмная рамка."
          code={`<!-- кнопка -->
<button class="h-44 px-20 br-full font-14 font-w-600 text-foreground
  bg-[linear-gradient(180deg,#fdfdfd_0%,#c9c9d1_45%,#a7a7b1_50%,#e4e4e8_55%,#f7f7f8_100%)]
  shadow-[0_1px_2px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.9)]">
  Металл
</button>

<!-- рамка карточки: 2px металла вокруг поверхности -->
<div class="p-2 br-2xl bg-[linear-gradient(160deg,#fafafa,#c6c6cf_50%,#f2f2f4)]">
  <div class="br-xl bg-surface p-20">…</div>
</div>`}
        >
          <div className="flex flex-wrap items-center gap-16">
            <button
              type="button"
              className="h-44 px-20 br-full font-14 font-w-600 text-foreground bg-[linear-gradient(180deg,#fdfdfd_0%,#c9c9d1_45%,#a7a7b1_50%,#e4e4e8_55%,#f7f7f8_100%)] shadow-[0_1px_2px_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.9)]"
            >
              Металл
            </button>
            <div className="p-2 br-2xl bg-[linear-gradient(160deg,#fafafa,#c6c6cf_50%,#f2f2f4)]">
              <div className="br-xl bg-surface p-20 font-13 font-w-500">
                Рамка карточки
              </div>
            </div>
          </div>
        </Example>

        <Example
          title="Свои свойства: один металл на много элементов"
          note="Задайте остановки переменными и меняйте оттенок в одном месте."
          code={`<div style="--metal-1:#f7f7f9;--metal-2:#9fa0a8;--metal-3:#ffffff">
  <div class="h-88 br-xl bg-[linear-gradient(150deg,var(--metal-1),var(--metal-2)_55%,var(--metal-3))]"></div>
</div>`}
        >
          <div
            style={
              {
                "--metal-1": "#f7f7f9",
                "--metal-2": "#9fa0a8",
                "--metal-3": "#ffffff",
              } as CSSProperties
            }
            className="grid sm:grid-cols-2 gap-12"
          >
            <div className="h-88 br-xl bg-[linear-gradient(150deg,var(--metal-1),var(--metal-2)_55%,var(--metal-3))]" />
            <div className="h-88 br-xl bg-[linear-gradient(150deg,var(--metal-1),var(--metal-2)_55%,var(--metal-3))] grid place-items-center font-13 font-w-600">
              один градиент — разные блоки
            </div>
          </div>
        </Example>

        <Callout tone="tip">
          Серебро под iPhone: берите остановки от <Code>#e9e9ec</Code> до{" "}
          <Code>#fafafb</Code> с тёмными <Code>#b6b6c0</Code> и{" "}
          <Code>#c9c9d1</Code>. Чем больше остановок, тем «глубже» металл; для
          статичного фона хватает трёх-четырёх.
        </Callout>
      </Part>

      <Part
        id="frame"
        title="Рамка iPhone"
        lead="Серебряная рамка вокруг экрана: металл по кругу, тёмный корпус и экран. Готово к вставке — размеры подставьте свои."
      >
        <Example
          title="Серебряный iPhone"
          note="br-[56px] — внешний радиус, вложенные слои дают кромку и экран."
          code={`<div class="p-6 br-[56px] w-220
  bg-[conic-gradient(from_120deg,#f7f7f9,#9fa0a8_20%,#ffffff_38%,#8b8c95_58%,#ececef_76%,#b9bac2_100%)]
  shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]">
  <div class="p-10 br-[50px] bg-[linear-gradient(180deg,#0b0b0d,#1b1b20)]">
    <div class="br-[42px] min-h-240 bg-[linear-gradient(160deg,#2b2b33,#0f0f12)] grid place-items-center text-white font-13">
      экран
    </div>
  </div>
</div>

<!-- боковые кнопки (если нужны) -->
<span class="absolute -left-1 top-80 w-4 h-40 br-full bg-[linear-gradient(90deg,#8b8c95,#f2f2f4,#9fa0a8)]"></span>`}
        >
          <div className="flex flex-wrap items-center gap-24">
            <div className="relative p-6 br-[56px] w-220 bg-[conic-gradient(from_120deg,#f7f7f9,#9fa0a8_20%,#ffffff_38%,#8b8c95_58%,#ececef_76%,#b9bac2_100%)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]">
              <div className="p-10 br-[50px] bg-[linear-gradient(180deg,#0b0b0d,#1b1b20)]">
                <div className="br-[42px] min-h-240 bg-[linear-gradient(160deg,#2b2b33,#0f0f12)] grid place-items-center text-white font-13">
                  экран
                </div>
              </div>
            </div>
            <div className="relative p-6 br-[56px] w-220 bg-[linear-gradient(135deg,#e9e9ec_0%,#fafafb_16%,#c9c9d1_34%,#f3f3f5_52%,#b6b6c0_72%,#fdfdfe_100%)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]">
              <div className="p-10 br-[50px] bg-[linear-gradient(180deg,#0b0b0d,#1b1b20)]">
                <div className="br-[42px] min-h-240 bg-[linear-gradient(160deg,#2b2b33,#0f0f12)] grid place-items-center text-white font-13">
                  серебро
                </div>
              </div>
            </div>
          </div>
        </Example>
        <Callout tone="info">
          Фон под рамкой держите статичным (без анимации): металл читается
          только на однородной подложке. Если нужна тень —{" "}
          <Code>shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]</Code>, мягкая и
          глубокая.
        </Callout>
      </Part>

      <Part
        id="classes"
        title="Все классы"
        lead={
          <>
            Градиенты — тоже токены: <Code>--gradient-brand</Code> и{" "}
            <Code>--gradient-dark</Code> живут в{" "}
            <Code>_tokens.semantic.scss</Code>.
          </>
        }
      >
        <ClassTable rows={TABLE_CLASSES} />
      </Part>

      <Part id="text" title="Градиентный текст">
        <Example
          title="Текст с градиентом"
          note="bg-clip-text обрезает фон по буквам, text-transparent делает буквы прозрачными."
          code={`<h2 class="font-40 font-w-700 bg-gradient-brand bg-clip-text text-transparent">
  RenDit UI
</h2>

<!-- металлический текст -->
<h2 class="font-40 font-w-700 bg-[linear-gradient(160deg,#f7f7f9,#9fa0a8_55%,#ffffff)] bg-clip-text text-transparent">
  Металл
</h2>`}
        >
          <div className="flex flex-col gap-12">
            <h2 className="font-40 font-w-700 bg-gradient-brand bg-clip-text text-transparent">
              RenDit UI
            </h2>
            <h2 className="font-40 font-w-700 bg-[linear-gradient(160deg,#f7f7f9,#9fa0a8_55%,#ffffff)] bg-clip-text text-transparent">
              Металл
            </h2>
          </div>
        </Example>
      </Part>

      <Part id="own" title="Свой градиент">
        <CodeBlock
          lang="html"
          code={`<!-- линейный -->
<div class="bg-[linear-gradient(135deg,#ed70a7,#f7ae49)]">…</div>

<!-- конический: металл по кругу -->
<div class="bg-[conic-gradient(from_210deg,#f7f7f9,#a9a9b3_18%,#ffffff_32%,#8f8f9a_48%,#ececef_64%,#f7f7f9)]">…</div>

<!-- повторяющийся: шлифованный металл -->
<div class="bg-[repeating-linear-gradient(90deg,#f2f2f4_0,#d9d9de_2px,#f7f7f8_4px)]">…</div>

<!-- радиальный: мягкое свечение -->
<div class="bg-[radial-gradient(600px_300px_at_50%_0%,#ffffff,#d9d9de)]">…</div>`}
        />
      </Part>
    </ClassPage>
  );
}
