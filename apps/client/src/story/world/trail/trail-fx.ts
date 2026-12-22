/**
 * The win's small one-shot effects on the trail (trail-arrival.ts): a puff
 * of dust where the token lands and a gold ring where a stop opens. Each
 * grows and fades out (CLAUDE.md, "Effects fade in and out"), then leaves
 * the page. Positions are trail units, as the stops' (--x, --y).
 */

function place(world: HTMLElement, cls: string, x: number, y: number) {
  const el = document.createElement("i");
  el.className = `wt-fx ${cls}`;
  el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--x", String(x));
  el.style.setProperty("--y", String(y));
  world.append(el);
  return el;
}

/** A puff of dust at a foot (x, y): a few motes flung out and fading. */
export function dustPuff(world: HTMLElement, x: number, y: number) {
  const motes = 6;
  for (let i = 0; i < motes; i++) {
    const el = place(world, "is-dust", x, y);
    const a = Math.PI * (1 + i / (motes - 1));
    const d = 16 + (i % 2) * 8;
    el.animate(
      [
        { opacity: 0, transform: "translate(0, 0) scale(0.4)" },
        { opacity: 0.9, offset: 0.2 },
        {
          opacity: 0,
          transform: `translate(${Math.round(Math.cos(a) * d)}px, ${Math.round(Math.sin(a) * d * 0.5)}px) scale(1.3)`,
        },
      ],
      { duration: 520, easing: "ease-out" },
    ).finished.then(
      () => el.remove(),
      () => el.remove(),
    );
  }
}

/** A gold ring breathing out from a stop that just opened. */
export function openRing(world: HTMLElement, x: number, y: number) {
  const el = place(world, "is-ring", x, y);
  el.animate(
    [
      { opacity: 0, transform: "scale(0.6)" },
      { opacity: 0.95, offset: 0.25 },
      { opacity: 0, transform: "scale(1.9)" },
    ],
    { duration: 700, easing: "ease-out" },
  ).finished.then(
    () => el.remove(),
    () => el.remove(),
  );
}
