/** One fighter in one drawn frame. */
export interface Drawn {
  id: string;
  hero: string;
  /** The view its rig shows: "up", "down", "left" or "right". */
  view: string | null;
  state: string | null;
  aim: number;
  vx: number;
  vy: number;
  dash: boolean;
}

/** A turn undone within this long reads as a jerk (s). */
const JERK = 0.35;

/** For each fighter: turns a second, and those of them that were turned back at once. */
export function turnsOf(frames: Drawn[][], fps: number) {
  return Object.fromEntries(
    (frames[0] ?? []).map(({ id, hero }, i) => {
      const views = frames.map((f) => f[i]!.view),
        turns: { at: number; from: string | null }[] = [];
      views.forEach((view, f) => {
        if (f && view !== views[f - 1])
          turns.push({ at: f, from: views[f - 1]! });
      });
      const back = turns.filter((t, k) => {
        const next = turns[k + 1];
        return (
          next && next.at - t.at <= JERK * fps && views[next.at] === t.from
        );
      });
      const per = (n: number) => +((n * fps) / frames.length).toFixed(2);
      return [
        `${id} ${hero}`,
        { turns: per(turns.length), jerks: per(back.length) },
      ];
    }),
  );
}
