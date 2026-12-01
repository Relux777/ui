// npm test — установка RenDit UI на Next.js: шаги и код из guide.ts сверяются с настоящим проектом
// (package.json, next.config.ts, layout.tsx), чужих платформ в шагах нет.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { DONE, type GuideStep, inline, SCRIPTS, STEPS } from "./guide.ts";

// корень проекта RenDit UI: src/app/docs/(getting-started)/install → ui
const ROOT = join(import.meta.dirname, "../../../../..");
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");

// файлы, которые человек создаёт сам: в репозитории RenDit UI их нет
const CREATED = new Set(["src/app/button.module.scss"]);

// все строки шага — чтобы искать в них команды, пути и чужие платформы
function texts(step: GuideStep): string[] {
  const out = [step.title];
  if (step.text) out.push(step.text);
  for (const [question, answer] of step.answers ?? [])
    out.push(question, answer);
  for (const file of step.files ?? []) out.push(file.path, file.text);
  for (const snippet of step.code ?? []) {
    if (snippet.file) out.push(snippet.file);
    out.push(snippet.code);
  }
  if (step.note) out.push(step.note.text);
  return out;
}

const ALL = [...STEPS, DONE].flatMap(texts).join("\n");

test("текст шага: `код` и [ссылка](адрес) разбираются", () => {
  assert.deepEqual(inline("До `p-20` и [док](/docs) после"), [
    { text: "До " },
    { text: "p-20", code: true },
    { text: " и " },
    { text: "док", href: "/docs" },
    { text: " после" },
  ]);
  assert.deepEqual(inline("без разметки"), [{ text: "без разметки" }]);
  assert.deepEqual(inline(""), []);
});

test("путь один: шаги — только Next.js", () => {
  assert.deepEqual(
    [...STEPS, DONE].map((step) => step.title),
    [
      "Требования",
      "Создайте проект Next.js",
      "Скачайте RenDit UI",
      "Поставьте зависимости",
      "Скопируйте файлы",
      "Замените команды",
      "Разрешите короткие пути в SCSS",
      "Подключите стили и шрифт",
      "Включите тему",
      "Первый компонент",
      "Свои стили модулями",
      "Готово",
    ],
  );
});

test("команды, пути и настройки — из настоящего проекта", () => {
  for (const item of [
    "npx create-next-app@latest my-site",
    "npm install sass next-themes",
    "node rendit-code/cli.mjs dev",
    "node rendit-code/cli.mjs build",
    "rendit.config.mjs",
    "rendit-code/",
    "src/assets/scss/",
    "src/assets/css/",
    "next.config.ts",
    "sassOptions",
    "src/app/layout.tsx",
    "src/app/page.tsx",
    "@/assets/scss/RenDit_UI.scss",
    "@/assets/scss/generated/rendit-code.css",
    "THEME_COLOR_SCRIPT",
  ])
    assert.ok(ALL.includes(item), item);

  // команды npm — те же, что в package.json проекта
  const scripts: Record<string, string> = JSON.parse(
    read("package.json"),
  ).scripts;
  for (const [name, command] of Object.entries(SCRIPTS))
    assert.equal(scripts[name], command, name);

  // настройка SCSS — та же, что в next.config.ts проекта
  assert.ok(
    read("next.config.ts").includes(
      'loadPaths: [path.join(process.cwd(), "src/assets/scss")]',
    ),
    "sassOptions.loadPaths",
  );

  // импорты стилей — те же, что в настоящем корневом макете
  const layout = read("src/app/layout.tsx");
  for (const line of [
    'import "@/assets/scss/RenDit_UI.scss";',
    'import "@/assets/scss/generated/rendit-code.css";',
  ])
    assert.ok(layout.includes(line), line);

  // тема: константы и провайдер есть в проекте, а шрифт — в assets
  assert.ok(read("src/config/theme.ts").includes("THEME_COLOR_SCRIPT"));
  assert.ok(
    read("src/providers/theme-provider.tsx").includes('attribute="data-theme"'),
  );
  assert.ok(
    existsSync(join(ROOT, "src/assets/fonts/GoogleSans-Variable.ttf")),
    "шрифт",
  );
});

test("файлы из шагов существуют (кроме тех, что создаёт человек)", () => {
  for (const step of [...STEPS, DONE]) {
    for (const file of step.files ?? [])
      assert.ok(
        existsSync(join(ROOT, file.path.replace(/\/$/, ""))),
        file.path,
      );
    for (const snippet of step.code ?? []) {
      if (!snippet.file || CREATED.has(snippet.file)) continue;
      assert.ok(existsSync(join(ROOT, snippet.file)), snippet.file);
    }
  }
});

test("других платформ в шагах нет", () => {
  for (const other of [
    "Vite",
    "jQuery",
    "create-vite",
    "React 18",
    "HTML без сборки",
    "Node.js без фреймворка",
    "stack=",
    "layout.jsx",
    "next.config.mjs",
  ])
    assert.ok(!ALL.includes(other), other);
});

test("необязательный шаг помечен, у каждого шага есть содержание", () => {
  const optional = STEPS.filter((step) => step.optional);
  assert.equal(optional.length, 1);
  assert.equal(optional[0].title, "Свои стили модулями");
  for (const step of [...STEPS, DONE])
    assert.ok(step.text || step.code || step.answers || step.files, step.title);
});
