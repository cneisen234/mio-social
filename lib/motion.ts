/** People who asked their device for less motion get everything at rest. */
export const lessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `go` once, the first time this much of `el` is on the screen. Returns how to call it off. */
export function onceSeen(el: Element, much: number, go: () => void): () => void {
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      go();
    },
    { threshold: much },
  );
  watch.observe(el);
  return () => watch.disconnect();
}

/** Starts something heavy only once `el` is about a screen away. `start` answers how to stop it. Returns how to stop or call it off. */
export function startNear(el: Element, start: () => (() => void) | undefined): () => void {
  let stop: (() => void) | undefined;
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      stop = start();
    },
    { rootMargin: "100% 0px" },
  );
  watch.observe(el);
  return () => {
    watch.disconnect();
    stop?.();
  };
}

const LONGEST_FRAME = 1 / 30;

/** Calls `frame` on every screen refresh while it's awake, with the seconds since the last one. It always falls asleep. */
export function ticker(frame: (seconds: number) => void) {
  let waiting = 0;
  let last = 0;
  let until = 0;
  const tick = (now: number) => {
    const seconds = Math.min((now - last) / 1000, LONGEST_FRAME);
    last = now;
    frame(seconds);
    waiting = now < until ? requestAnimationFrame(tick) : 0;
  };
  return {
    wake(ms: number) {
      const now = performance.now();
      until = Math.max(until, now + ms);
      if (waiting) return;
      last = now;
      waiting = requestAnimationFrame(tick);
    },
    /** How long until it falls asleep, in ms. */
    left: () => until - performance.now(),
    stop: () => cancelAnimationFrame(waiting),
  };
}

/** Plays from 0 to 1 over `ms`, once. Returns how to call it off. */
export function play(ms: number, draw: (part: number) => void, done?: () => void): () => void {
  let waiting = 0;
  let start = 0;
  const tick = (now: number) => {
    start ||= now;
    const part = Math.min(1, (now - start) / ms);
    draw(part);
    if (part < 1) waiting = requestAnimationFrame(tick);
    else done?.();
  };
  waiting = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(waiting);
}
