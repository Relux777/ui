// Пока тянут линзу или точку выключателя, браузер не должен выделять текст и показывать
// меню «скопировать»/«поделиться»: на время жизни подписки выключаем выделение и callout
// на элементе, а потом возвращаем как было.

export function guardSelection(el: HTMLElement) {
  const previous = {
    userSelect: el.style.getPropertyValue("user-select"),
    webkitUserSelect: el.style.getPropertyValue("-webkit-user-select"),
    callout: el.style.getPropertyValue("-webkit-touch-callout"),
    touchAction: el.style.getPropertyValue("touch-action"),
  };

  el.style.setProperty("user-select", "none");
  el.style.setProperty("-webkit-user-select", "none");
  el.style.setProperty("-webkit-touch-callout", "none");
  el.style.setProperty("touch-action", "none");

  return () => {
    const restore = (name: string, value: string) => {
      if (value) el.style.setProperty(name, value);
      else el.style.removeProperty(name);
    };
    restore("user-select", previous.userSelect);
    restore("-webkit-user-select", previous.webkitUserSelect);
    restore("-webkit-touch-callout", previous.callout);
    restore("touch-action", previous.touchAction);
  };
}
