// Пружины RenDit: одно общее место для всех движений компонентов.
// Значение считается аналитически на каждом кадре (замкнутое решение демпфированного
// осциллятора), поэтому резкое движение не разъезжается, а мягкое возвращение честно
// покачивается. Все пружины шагают в одном requestAnimationFrame.

export type Feel = {
  /** жёсткость: чем больше, тем быстрее едет */
  stiffness: number;
  /** затухание: 2·√жёсткости — без отскока, меньше — покачивается */
  damping: number;
};

/** Apple-стиль: response — длительность в секундах, dampingFraction — 1 без отскока. */
export const feel = (response: number, dampingFraction: number): Feel => {
  const omega = (2 * Math.PI) / Math.max(0.01, response);
  return { stiffness: omega * omega, damping: 2 * dampingFraction * omega };
};

// Общие ощущения: нажали — собранно, отпустили — с лёгким покачиванием
export const FEELS = {
  press: feel(0.2, 0.9),
  swing: feel(0.34, 0.78),
  settle: feel(0.44, 0.5),
} as const;

type State = {
  value: number;
  target: number;
  velocity: number;
  stiffness: number;
  damping: number;
  onUpdate: (value: number) => void;
};

export type Spring = {
  readonly value: number;
  set(target: number, settings?: Feel): void;
  tune(settings: Feel): void;
  stop(): void;
};

const running = new Set<State>();
let frame = 0;
let last = 0;

/** Один кадр: решения для критического, вязкого и колебательного случаев. */
function step(state: State, dt: number) {
  const x = state.value - state.target;
  const v = state.velocity;
  const half = state.damping / 2;
  const disc = half * half - state.stiffness;

  if (Math.abs(disc) < 1e-6) {
    const decay = Math.exp(-half * dt);
    const b = v + half * x;
    state.value = state.target + decay * (x + b * dt);
    state.velocity = decay * (v - half * b * dt);
    return;
  }
  if (disc > 0) {
    const root = Math.sqrt(disc);
    const r1 = -half + root;
    const r2 = -half - root;
    const a = (v - r2 * x) / (r1 - r2);
    const b = x - a;
    const e1 = Math.exp(r1 * dt);
    const e2 = Math.exp(r2 * dt);
    state.value = state.target + a * e1 + b * e2;
    state.velocity = a * r1 * e1 + b * r2 * e2;
    return;
  }
  const omega = Math.sqrt(-disc);
  const decay = Math.exp(-half * dt);
  const cos = Math.cos(omega * dt);
  const sin = Math.sin(omega * dt);
  state.value =
    state.target + decay * (x * cos + ((v + half * x) / omega) * sin);
  state.velocity =
    decay * (v * cos - ((half * v + state.stiffness * x) / omega) * sin);
}

function loop(time: number) {
  frame = 0;
  const dt = Math.min(0.064, Math.max(0, (time - last) / 1000));
  last = time;
  for (const state of [...running]) {
    step(state, dt);
    const done =
      Math.abs(state.value - state.target) < 0.001 &&
      Math.abs(state.velocity) < 0.01;
    if (done) {
      state.value = state.target;
      state.velocity = 0;
      running.delete(state);
    }
    state.onUpdate(state.value);
  }
  if (running.size && !frame) frame = requestAnimationFrame(loop);
}

const wake = () => {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(loop);
};

export const prefersReducedMotion = () =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createSpring(
  initial: number,
  settings: Feel,
  onUpdate: (value: number) => void,
): Spring {
  const state: State = {
    value: initial,
    target: initial,
    velocity: 0,
    stiffness: settings.stiffness,
    damping: settings.damping,
    onUpdate,
  };

  return {
    get value() {
      return state.value;
    },
    set(target, next) {
      state.target = target;
      if (next) {
        state.stiffness = next.stiffness;
        state.damping = next.damping;
      }
      // без анимации: reduce motion и скрытая вкладка
      if (prefersReducedMotion() || document.visibilityState === "hidden") {
        state.value = target;
        state.velocity = 0;
        running.delete(state);
        onUpdate(target);
        return;
      }
      running.add(state);
      wake();
    },
    tune(next) {
      state.stiffness = next.stiffness;
      state.damping = next.damping;
    },
    stop() {
      running.delete(state);
    },
  };
}

/** Резинка: чем дальше тянут, тем сильнее сопротивление — край не отрывается. */
export const rubberband = (
  offset: number,
  dimension: number,
  friction = 0.55,
) => {
  const sign = Math.sign(offset);
  const x = Math.abs(offset);
  return (
    sign * (1 - 1 / ((x * friction) / Math.max(dimension, 1) + 1)) * dimension
  );
};

/** Держит число в границах. */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
