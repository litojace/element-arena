/**
 * The modeled courts' pictures (painted/) downloaded before a fight needs
 * them, so its loading screen is short even on a slow connection: a raid's
 * ground as soon as its room is known, the duel courts from the hub.
 * Bytes only: the service worker keeps them (sw.ts, arena-courts), nothing is
 * decoded. One at a time, in the line of all that is downloaded ahead
 * (art/ahead-line.ts), stopped the moment
 * a match is found, and not at all for a player who asked to save data.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";
import { ahead } from "../art/ahead-line";
import { savesData } from "../net/save-data";
import { modelsOf } from "./model-ids";
import { modeledNames, modeledUrl } from "./modeled-pictures";

/** How long the hub has been up first: what it shows itself comes before (ms). */
export const COURTS_AHEAD_MS = 6_000;
/** Between two looks at whether a fight is over (ms). */
const LOOK_AGAIN_MS = 1_000;

/** The model a picture belongs to: `sandstorm-canyon-floor` → `sandstorm-canyon`. */
const modelOf = (picture: string) => picture.replace(/-[a-z]+$/, "");
/** A raid's or a Spire floor's own ground: no duel is fought on it. */
const RAID_GROUND = /^(raid|spire)-/;
const picturesOf = (model: string) =>
  modeledNames().filter((name) => modelOf(name) === model);
/** Every modeled court the queue can deal. */
const duelModels = () =>
  [...new Set(modeledNames().map(modelOf))].filter(
    (id) => !RAID_GROUND.test(id),
  );

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const fighting = () => document.body.classList.contains("battle-active");

type Room = Pick<Snapshot, "arena" | "raid" | "phase" | "pickLeft">;

/**
 * What to have ready: a raid's own ground, which its room names, then the
 * duel courts. Each is as likely as the next: the server draws one at random
 * when the match begins (`drawCourt`), so a room can't name it before. Once a
 * match is found (its pick clock runs) or has begun, nothing: the line is
 * the match's.
 */
function picturesFor(room?: Room) {
  if (room && (room.phase !== "lobby" || room.pickLeft !== undefined))
    return [];
  return [...(room?.raid ? modelsOf(room) : []), ...duelModels()].flatMap(
    picturesOf,
  );
}

/** Pictures that came: asked for once a visit. */
const came = new Set<string>();
/** What is being fetched for; a new wish ends the last one's downloads. */
let wish = "",
  line = new AbortController();

/** From the hub (no room), or from a room as it changes. */
export async function courtsAhead(room?: Room) {
  if (savesData()) return;
  const pictures = picturesFor(room);
  const mine = pictures.join(" ") + (room ? " for a room" : "");
  if (mine === wish) return;
  wish = mine;
  line.abort();
  const { signal } = (line = new AbortController());
  if (!room) await pause(COURTS_AHEAD_MS);
  for (const name of pictures) {
    while (!signal.aborted && fighting()) await pause(LOOK_AGAIN_MS);
    if (signal.aborted) return;
    if (came.has(name)) continue;
    try {
      const url = modeledUrl(name);
      await ahead(
        RAID_GROUND.test(name) ? "raid room" : "courts",
        async () => {
          const response = await fetch(url, { priority: "low", signal });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          await response.blob();
          came.add(name);
        },
        signal,
      );
    } catch (error) {
      if (signal.aborted) return;
      // Offline or a new version: the fight's own loading asks again.
      return console.warn(`court-ahead: "${name}" didn't come`, error);
    }
  }
}
