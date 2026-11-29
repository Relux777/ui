"use client";

// Конструктор «Окна»: позиция на компьютере и на телефоне, затемнение фона (размытие / фон / без фона,
// тон, процент, сила размытия), закрытие и класс фона окна. Сверху — пресеты оптимизации: «Красиво»,
// «Сбалансировано», «Максимум» — и совет, сколько стоит выбранный вариант на телефоне.
// Окно открывается как настоящее (showModal, верхний слой поверх страницы) — так и проверяется на телефоне.

import { useRef, useState } from "react";
import {
  Modal,
  type ModalBackdrop,
  type ModalClose,
  type ModalHandle,
  type ModalPosition,
  type ModalTone,
} from "@/components/ui/Modal";
import { Content1 } from "@/components/ui/Modal/content/content_1";
import { Field, Range, Seg } from "../../_docs/builder";
import { ComponentLab } from "./_lab";

const POSITIONS = [
  { id: "center", title: "По центру" },
  { id: "right", title: "Справа" },
  { id: "left", title: "Слева" },
  { id: "bottom", title: "Снизу" },
] as const;

const PHONE_POSITIONS = [
  { id: "bottom", title: "Снизу" },
  { id: "center", title: "По центру" },
  { id: "right", title: "Справа" },
  { id: "left", title: "Слева" },
] as const;

const BACKDROPS = [
  { id: "blur", title: "Размытие" },
  { id: "dim", title: "Фон" },
  { id: "none", title: "Нет" },
] as const;

const TONES = [
  { id: "dark", title: "Тёмный" },
  { id: "light", title: "Светлый" },
  { id: "theme", title: "По теме" },
] as const;

const CLOSES = [
  { id: "slide", title: "Уехать" },
  { id: "fade", title: "Растворение" },
  { id: "none", title: "Мгновенно" },
] as const;

const PRESETS = [
  { id: "beauty", title: "Красиво" },
  { id: "balanced", title: "Сбалансировано" },
  { id: "max", title: "Максимум" },
] as const;

// проценты фона в режиме dim: как bg-background/20 … /100
const DIMS = ["20", "30", "40", "50", "60", "70", "80", "90", "100"];
// сила размытия, px
const BLURS = ["4", "8", "12", "16"];

const BACKDROP_NOTE: Record<ModalBackdrop, string> = {
  blur: "blur 8px",
  dim: "без размытия",
  none: "без фона",
};

const CLOSE_NOTE: Record<ModalClose, string> = {
  slide: "плавно",
  fade: "растворение",
  none: "мгновенно",
};

const BACKDROP_HINT: Record<ModalBackdrop, string> = {
  blur: "Затемнение и размытие страницы. Красиво, но каждый кадр прокрутки пересчитывает размытие всего экрана — на слабых телефонах это самое дорогое место.",
  dim: "Только фон, без размытия: фильтр не включается, лишней работы на кадр нет — условно +20% к плавности на слабых телефонах.",
  none: "Фон страницы виден как есть — самый быстрый вариант: не рисуется ни фильтр, ни затемнение.",
};

const CLOSE_HINT: Record<ModalClose, string> = {
  slide:
    "Уезжает за край мягкой кривой за 0.4 с — без отскока пружины, чтобы уход не «дёргал».",
  fade: "Гаснет на месте за 0.22 с: плавно и дешевле — двигать нечего, меняется только прозрачность.",
  none: "Закрывается сразу, без анимации — для максимальной экономии на слабых устройствах.",
};

const PRESET_HINT: Record<string, string> = {
  beauty:
    "Пресет «Красиво»: размытие фона и уезжающее окно. Самое тяжёлое на телефоне — если под окном прокрутка дёргается, попробуйте «Сбалансировано».",
  balanced:
    "Пресет «Сбалансировано»: фон без размытия и растворение. Фильтр экрана не пересчитывается — плавно и заметно дешевле.",
  max: "Пресет «Максимум»: без фона и без анимации закрытия — самый лёгкий вариант для слабых устройств.",
  custom:
    "Свои настройки: подсказки под каждым контролом объясняют цену варианта — собирайте под свои телефоны.",
};

const OPEN_BUTTON =
  "h-40 px-16 br-full bg-primary text-primary-foreground font-13 font-w-600 transition hover:opacity-85 active:scale-97";
const TEXT_INPUT =
  "w-full h-36 px-10 br-md border bg-surface font-16 outline-none placeholder:text-foreground-muted focus:border-secondary";

export function ModalLab() {
  const [position, setPosition] = useState<ModalPosition>("center");
  const [phone, setPhone] = useState<ModalPosition>("bottom");
  const [backdrop, setBackdrop] = useState<ModalBackdrop>("blur");
  const [dim, setDim] = useState("80");
  const [tone, setTone] = useState<ModalTone>("theme");
  const [blur, setBlur] = useState("8");
  const [close, setClose] = useState<ModalClose>("slide");
  const [bg, setBg] = useState("");
  const ref = useRef<ModalHandle>(null);

  const bgClass = bg.trim();

  // какой пресет сейчас собран из настроек; своих — «custom»
  const preset =
    backdrop === "blur" && close === "slide"
      ? "beauty"
      : backdrop === "dim" && close === "fade"
        ? "balanced"
        : backdrop === "none" && close === "none"
          ? "max"
          : "custom";

  const applyPreset = (id: string) => {
    if (id === "beauty") {
      setBackdrop("blur");
      setBlur("8");
      setClose("slide");
      return;
    }
    if (id === "balanced") {
      setBackdrop("dim");
      setTone("theme");
      setDim("80");
      setClose("fade");
      return;
    }
    if (id === "max") {
      setBackdrop("none");
      setClose("none");
    }
  };

  const props = [
    `position="${position}"`,
    `phone="${phone}"`,
    ...(backdrop === "blur" ? [] : [`backdrop="${backdrop}"`]),
    ...(backdrop === "dim" ? [`dim={${dim}}`] : []),
    ...(backdrop === "dim" && tone !== "theme" ? [`tone="${tone}"`] : []),
    ...(backdrop === "blur" && blur !== "8" ? [`blur={${blur}}`] : []),
    ...(close === "slide" ? [] : [`close="${close}"`]),
    ...(bgClass ? [`className="${bgClass}"`] : []),
  ];
  const code = `import { useRef } from "react";
import { Modal, type ModalHandle } from "@/components/ui/Modal";
import { Content1 } from "@/components/ui/Modal/content/content_1";

export default function Page() {
  const ref = useRef<ModalHandle>(null);
  return (
    <>
      <button onClick={() => ref.current?.open()}>Открыть окно</button>
      <Modal
        ref={ref}
        title="Удалить файл?"
${props.map((line) => `        ${line}`).join("\n")}
      >
        <Content1 />
      </Modal>
    </>
  );
}`;

  return (
    <ComponentLab
      controls={
        <>
          <Field
            label="Оптимизация"
            note={preset === "custom" ? "свои" : "пресет"}
          >
            <Seg value={preset} options={PRESETS} onChange={applyPreset} />
            <p className="font-12 leading-18 text-foreground-muted">
              {PRESET_HINT[preset]}
            </p>
          </Field>
          <Field label="Позиция">
            <Seg value={position} options={POSITIONS} onChange={setPosition} />
          </Field>
          <Field label="На телефоне">
            <Seg value={phone} options={PHONE_POSITIONS} onChange={setPhone} />
          </Field>
          <Field label="Затемнение фона" note={BACKDROP_NOTE[backdrop]}>
            <Seg value={backdrop} options={BACKDROPS} onChange={setBackdrop} />
            <p className="font-12 leading-18 text-foreground-muted">
              {BACKDROP_HINT[backdrop]}
            </p>
          </Field>
          {backdrop === "dim" && (
            <>
              <Field
                label="Тон фона"
                note={tone === "theme" ? "по теме" : tone}
              >
                <Seg value={tone} options={TONES} onChange={setTone} />
              </Field>
              <Field label="Процент фона" note={`${tone}/${dim}`}>
                <Range
                  values={DIMS}
                  value={dim}
                  onChange={setDim}
                  label="Процент фона"
                />
              </Field>
            </>
          )}
          {backdrop === "blur" && (
            <Field label="Сила размытия" note={`blur ${blur}px`}>
              <Range
                values={BLURS}
                value={blur}
                onChange={setBlur}
                label="Сила размытия"
              />
            </Field>
          )}
          <Field label="Закрытие" note={CLOSE_NOTE[close]}>
            <Seg value={close} options={CLOSES} onChange={setClose} />
            <p className="font-12 leading-18 text-foreground-muted">
              {CLOSE_HINT[close]}
            </p>
          </Field>
          <Field label="Класс фона окна">
            <input
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              placeholder="bg-primary"
              aria-label="Класс фона окна"
              className={TEXT_INPUT}
            />
          </Field>
        </>
      }
      preview={
        <div className="relative w-full h-340 br-lg border bg-foreground/5 grid place-items-center content-center gap-10 overflow-hidden">
          <button
            type="button"
            onClick={() => ref.current?.open()}
            className={OPEN_BUTTON}
          >
            Открыть окно
          </button>
          <p className="font-12 text-foreground-muted">
            окно откроется поверх страницы
          </p>
          <Modal
            ref={ref}
            title="Удалить файл?"
            position={position}
            phone={phone}
            backdrop={backdrop}
            dim={Number(dim)}
            tone={tone}
            blur={Number(blur)}
            close={close}
            className={bgClass}
          >
            <Content1 />
          </Modal>
        </div>
      }
      code={code}
    />
  );
}
