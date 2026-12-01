// Шаги установки: данные guide.ts превращаются в блоки справки (Steps, CodeBlock, Files, Callout).
// Выбора платформы нет — путь один, Next.js.

import Link from "next/link";
import {
  Callout,
  Code,
  CodeBlock,
  Files,
  type Step,
  Steps,
} from "../../../_docs/docs";
import { DONE, type GuideAnswer, type GuideStep, inline, STEPS } from "./guide";

// `код` → <Code>, [текст](адрес) → ссылка, остальное — обычный текст
function Inline({ source }: { source: string }) {
  return inline(source).map((part, i) => {
    const key = `${i}-${part.text}`;
    if (part.code) return <Code key={key}>{part.text}</Code>;
    if (part.href)
      return part.href.startsWith("/") ? (
        <Link
          key={key}
          href={part.href}
          className="font-w-500 text-secondary hover:underline"
        >
          {part.text}
        </Link>
      ) : (
        <a
          key={key}
          href={part.href}
          target="_blank"
          rel="noreferrer"
          className="font-w-500 text-secondary hover:underline"
        >
          {part.text}
        </a>
      );
    return part.text;
  });
}

// ответы на вопросы create-next-app: «TypeScript — Да»
function Answers({ items }: { items: GuideAnswer[] }) {
  return (
    <ul className="br-lg border bg-surface overflow-hidden shadow-1">
      {items.map(([question, answer]) => (
        <li
          key={question}
          className="flex flex-wrap items-center gap-x-10 gap-y-2 px-14 py-10 border-t first:border-t-0"
        >
          <span className="font-13 font-mono font-w-500">
            <Inline source={question} />
          </span>
          <span className="font-13 text-foreground-muted">
            — <Inline source={answer} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// живой пример из шага «Первый компонент» — те же классы и токены, что в коде
function Preview() {
  return (
    <div className="flex flex-col items-start gap-12">
      <p className="font-36 font-w-700 -letter-s-2">Привет, RenDit UI</p>
      <p className="max-w-480 text-foreground-muted">
        Классы в разметке, цвета из токенов — тёмная тема работает сама.
      </p>
      <button
        type="button"
        className="h-40 px-16 br-full bg-primary text-primary-foreground font-w-600 transition-colors hover:bg-primary-hover"
      >
        Кнопка
      </button>
    </div>
  );
}

function stepOf(step: GuideStep): Step {
  const blocks = [
    step.answers && <Answers key="answers" items={step.answers} />,
    ...(step.code ?? []).map((snippet) => (
      <CodeBlock
        key={snippet.code}
        file={snippet.file}
        terminal={snippet.terminal}
        code={snippet.code}
      />
    )),
    step.files && <Files key="files" items={step.files} />,
    step.note && (
      <Callout key="note" tone={step.note.tone}>
        <Inline source={step.note.text} />
      </Callout>
    ),
  ].filter(Boolean);

  return {
    title: step.title,
    optional: step.optional,
    text: step.text && <Inline source={step.text} />,
    block: blocks.length ? (
      <div className="flex flex-col gap-12">{blocks}</div>
    ) : undefined,
    result: step.preview === "hero" ? <Preview /> : undefined,
  };
}

export function InstallSteps() {
  return <Steps steps={STEPS.map(stepOf)} done={stepOf(DONE)} />;
}
