// Короткий отклик вибрацией там, где браузер это умеет (Android Chrome). iOS Safari не умеет —
// молча пропускаем, никаких ошибок.

export function haptic(ms = 6) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* вибрация не разрешена — не наша забота */
  }
}
