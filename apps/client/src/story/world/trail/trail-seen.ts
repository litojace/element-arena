/**
 * What the player last saw of a chapter's trail, kept on this device, so
 * the map can show what changed since: the road drawn on to a newly
 * opened stop, the token hopping there, new stars filling in
 * (trail-arrival.ts). Only a convenience: when storage is blocked or
 * empty the trail shows as it is, with no animation.
 */
import type { TrailStop } from "../world-model";
import { stopId } from "../world-model";

export interface TrailSeen {
  /** The furthest stop open (its index on the trail). */
  reach: number;
  /** The stop the token stood on. */
  token: string | null;
  /** Each stage's stars, as bits. */
  stars: Readonly<Record<string, number>>;
}

const key = (chapter: string) => `ea-story-trail-seen:${chapter}`;

/** The trail as it is now, in the record's terms. */
export function trailNow(
  stops: readonly TrailStop[],
  token: TrailStop | null,
): TrailSeen {
  let reach = 0;
  stops.forEach((s, i) => {
    const open = s.kind === "comic" ? s.open : !!s.state?.open;
    if (open) reach = i;
  });
  const stars: Record<string, number> = {};
  for (const s of stops)
    if (s.kind === "stage") stars[s.stage.id] = s.state?.stars ?? 0;
  return { reach, token: token ? stopId(token) : null, stars };
}

export function readSeen(chapter: string): TrailSeen | null {
  try {
    const raw = localStorage.getItem(key(chapter));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<TrailSeen>;
    if (typeof v.reach !== "number" || typeof v.stars !== "object" || !v.stars)
      return null;
    return { reach: v.reach, token: v.token ?? null, stars: v.stars };
  } catch {
    return null;
  }
}

export function writeSeen(chapter: string, seen: TrailSeen) {
  try {
    localStorage.setItem(key(chapter), JSON.stringify(seen));
  } catch {
    // Storage blocked: the next visit shows the trail without the show.
  }
}

/**
 * What changed between two looks: stops newly opened, stars newly won. `ids`
 * are the trail's stops as they are now. An update may have set new stops
 * among them since, so the furthest open then is never taken for less than
 * the stop the token stood on: those before it would stay hidden.
 */
export function trailNews(
  before: TrailSeen | null,
  now: TrailSeen,
  ids: readonly string[],
) {
  if (!before) return null;
  const from = Math.max(
    before.reach,
    before.token ? ids.indexOf(before.token) : -1,
  );
  const stars: Record<string, number> = {};
  for (const [id, bits] of Object.entries(now.stars)) {
    const fresh = bits & ~(before.stars[id] ?? 0);
    if (fresh) stars[id] = fresh;
  }
  const opened = now.reach > from;
  const moved = !!before.token && before.token !== now.token;
  if (!opened && !moved && !Object.keys(stars).length) return null;
  return { from, to: now.reach, token: before.token, stars };
}
export type TrailNews = NonNullable<ReturnType<typeof trailNews>>;
