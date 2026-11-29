"use client";

// Указатель для стеклянных панелей (сегменты, таб-бар): пишет на трек позицию активного пункта
// в --il / --ir и направление переезда в data-dir. Сама плашка — отдельный слой .glass-indicator,
// поэтому она едет и «вытягивается» без перерисовки текста и кнопок.
// Наведение двигает плашку к пункту под курсором, ушли — возвращается к активному.

import {
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
} from "react";

export function useGlassIndicator(trackRef: RefObject<HTMLElement | null>) {
  const moveTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const item = track?.querySelector<HTMLElement>(`[data-item="${index}"]`);
      if (!track || !item) return;
      const left = item.offsetLeft;
      const previous = Number.parseFloat(track.style.getPropertyValue("--il"));
      if (!Number.isNaN(previous) && left !== previous)
        track.dataset.dir = left > previous ? "right" : "left";
      track.style.setProperty("--il", `${left}px`);
      track.style.setProperty("--ir", `${left + item.offsetWidth}px`);
    },
    [trackRef],
  );

  // первый замер, смена размера окна и шрифта — пересчитываем позицию активного пункта
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const active = () => Number(track.dataset.active ?? 0);
    moveTo(active());
    const observer = new ResizeObserver(() => moveTo(active()));
    observer.observe(track);
    return () => observer.disconnect();
  }, [trackRef, moveTo]);

  const setActive = (index: number) => {
    const track = trackRef.current;
    if (track) track.dataset.active = String(index);
    moveTo(index);
  };

  const bind = {
    onPointerOver: (e: PointerEvent<HTMLElement>) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-item]",
      );
      if (item) moveTo(Number(item.dataset.item));
    },
    onPointerLeave: () => {
      const track = trackRef.current;
      if (track) moveTo(Number(track.dataset.active ?? 0));
    },
  };

  return { setActive, bind };
}
