"use client";

// Живые примеры для страницы «Liquid Glass»: стейт держит этот клиентский файл,
// сами компоненты — в src/components/ui/Glass. Страница остаётся серверной.

import { Heart } from "@boxicons/react/Heart";
import { Home } from "@boxicons/react/Home";
import { Pencil } from "@boxicons/react/Pencil";
import { Search } from "@boxicons/react/Search";
import { Trash } from "@boxicons/react/Trash";
import { User } from "@boxicons/react/User";
import { useState } from "react";
import {
  GlassButton,
  GlassMenu,
  GlassRefraction,
  GlassSegmented,
  GlassSlider,
  GlassSwitch,
  GlassTabBar,
} from "@/components/ui/Glass";
import { GLASS_BG } from "./_glass-bg";

const HINT = "font-12 text-white/85";

// Превью для раздела «Установка»: кнопки со стеклом и выключатель
export function InstallButtonsPreview() {
  const [on, setOn] = useState(true);
  return (
    <div className="p-24 br-xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))] flex flex-wrap items-center gap-12">
      <GlassButton>Что получится</GlassButton>
      <GlassButton variant="tinted">Стекло</GlassButton>
      <GlassSwitch checked={on} onChange={setOn} label="Демо" />
    </div>
  );
}

// Превью для раздела «Установка»: сегменты
export function InstallSegmentedPreview() {
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  return (
    <div className="p-24 br-xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))] flex flex-wrap items-center gap-12">
      <GlassSegmented
        value={period}
        onChange={setPeriod}
        options={[
          { id: "day", label: "День" },
          { id: "week", label: "Неделя" },
          { id: "month", label: "Месяц" },
        ]}
      />
    </div>
  );
}

export function SegmentedDemo() {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">(
    "week",
  );
  return (
    <GlassRefraction className={`${GLASS_BG} flex flex-col items-start gap-12`}>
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
      />
      <span className={HINT}>
        выбрано: <b className="font-w-600 text-white">{period}</b>
      </span>
    </GlassRefraction>
  );
}

export function SwitchDemo() {
  const [wifi, setWifi] = useState(true);
  const [data, setData] = useState(false);
  const [live, setLive] = useState(true);
  return (
    <GlassRefraction className={`${GLASS_BG} flex flex-col gap-14`}>
      {[
        ["Wi-Fi", wifi, setWifi, "accent"],
        ["Сотовые данные", data, setData, "secondary"],
        ["Live-активность", live, setLive, "success"],
      ].map(([name, on, set, tint]) => (
        <div
          key={name as string}
          className="flex items-center justify-between gap-24 min-w-260"
        >
          <span className="font-14 font-w-500 text-white">
            {name as string}
          </span>
          <GlassSwitch
            checked={on as boolean}
            onChange={set as (v: boolean) => void}
            label={name as string}
            tint={tint as "accent" | "secondary" | "success"}
          />
        </div>
      ))}
    </GlassRefraction>
  );
}

export function TabBarDemo() {
  const [tab, setTab] = useState<"home" | "search" | "favorite" | "me">("home");
  return (
    <GlassRefraction
      className={`${GLASS_BG} flex flex-col items-stretch gap-12`}
    >
      <GlassTabBar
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
      <span className={HINT}>
        открыт раздел: <b className="font-w-600 text-white">{tab}</b>
      </span>
    </GlassRefraction>
  );
}

export function SliderDemo() {
  const [volume, setVolume] = useState(60);
  const [brightness, setBrightness] = useState(35);
  return (
    <GlassRefraction className={`${GLASS_BG} flex flex-col gap-14 min-w-280`}>
      <GlassSlider
        value={volume}
        onChange={setVolume}
        label="Громкость"
        showValue
      />
      <GlassSlider
        value={brightness}
        onChange={setBrightness}
        label="Яркость"
        tint="secondary"
        showValue
      />
    </GlassRefraction>
  );
}

export function MenuDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <GlassRefraction className={`${GLASS_BG} flex flex-col items-start gap-14`}>
      <GlassMenu
        label="Действия"
        onSelect={setPicked}
        items={[
          { id: "copy", label: "Скопировать" },
          { id: "edit", label: "Переименовать", icon: <Pencil size="sm" /> },
          {
            id: "delete",
            label: "Удалить",
            icon: <Trash size="sm" />,
            destructive: true,
          },
        ]}
      />
      <span className={HINT}>
        {picked ? (
          <>
            выбрано: <b className="font-w-600 text-white">{picked}</b>
          </>
        ) : (
          "откройте меню"
        )}
      </span>
    </GlassRefraction>
  );
}
