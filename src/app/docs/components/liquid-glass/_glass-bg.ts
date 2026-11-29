// Фон под стеклом — общая строка для демо и страницы. Отдельный модуль без "use client":
// из клиентского файла обычные экспорты серверной странице не доступны (превращаются в client reference).

export const GLASS_BG =
  "p-24 br-xl bg-[linear-gradient(135deg,var(--violet-500),var(--pink-400))]";
