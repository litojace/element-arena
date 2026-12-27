/**
 * "Your first match in 5 swipes": one real round between two bots
 * (../first-match), told as a player's own. Each slide has the whole phone
 * screen, its moment closer up, and what to press, cut from the same
 * screens. The numbers are the round's and the game's rules'; a number that
 * no longer holds stops the drawing.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  RULES,
  ULT_SLOT,
  CHARACTERS,
  fullHealthOf,
} from "../../../packages/shared/src/index";
import { DUEL, MOMENTS, OUT, AROUND } from "../first-match/plan";
import { PLAY_FREE, ROOT, fileUrl, slide } from "./look";

/** A pictured screen, in its own pixels. */
const SCREEN = { width: 2868, height: 1320 };
type Frame = `${keyof typeof MOMENTS}/${string}`;
/** The part of a screen shown closer up: its middle and its width. */
type Part = { frame: Frame; x: number; y: number; width: number };

const image = (frame: Frame) =>
  fileUrl(path.relative(ROOT, path.resolve(ROOT, OUT, `${frame}.png`)));

/** `part`, filling a box of this size. */
const closer = (p: Part, width: number, height: number, extra = "") => {
  const z = width / p.width;
  return `<div class="closer ${extra}" style="width:${width}px;height:${height}px;background-image:url('${image(p.frame)}');background-size:${SCREEN.width * z}px;background-position:${width / 2 - p.x * z}px ${height / 2 - p.y * z}px"></div>`;
};
const phone = (frame: Frame) =>
  `<div class="phone"><img src="${image(frame)}"></div>`;

/** The controls, where a phone this size draws them. */
const BUTTONS = {
  attack: { frame: "dodge/015", x: 2553, y: 1059, width: 296 },
  dash: { frame: "dodge/000", x: 2415, y: 632, width: 164 },
  ultimate: { frame: "ult/000", x: 2128, y: 866, width: 210 },
} satisfies Record<string, Part>;

/** Our health in a pictured frame, in whole percent. */
function healthIn(frame: Frame) {
  const [moment, k] = frame.split("/") as [keyof typeof MOMENTS, string];
  const read = (file: string) =>
    JSON.parse(readFileSync(path.resolve(ROOT, OUT, "dumps", file), "utf8"));
  const round = read("duel.json");
  const at =
    MOMENTS[moment] - read("duel-from.json") - AROUND.before + Number(k);
  const me = (round[at] ?? round.at(-1)).players.find(
    (p: any) => p.id === "me",
  );
  return Math.round((me.hp / fullHealthOf(me, "duel", 2)) * 100);
}

type Step = {
  title: string;
  /** The whole screen, and the moment closer up. The last has only the
   *  result, with the way in under it. */
  shown?: Frame;
  close: Part;
  /** The control to press, or what to look for. */
  look?: Part;
  text: string;
};
/** The green orb on the court. */
const ORB: Part = { frame: "orb/009", x: 1604, y: 646, width: 130 };

function steps(): Step[] {
  const low = healthIn("dodge/018"),
    won = healthIn("win/020");
  if (low > 33 || won > low)
    throw new Error(`first match: health is ${low}%, then ${won}%: retell it`);
  return [
    {
      title: "1. Dash!",
      shown: "dodge/018",
      close: { frame: "dodge/018", x: 1330, y: 560, width: 952 },
      look: BUTTONS.dash,
      text: `You're at ${low}%. Dash aside and the lightning hits the wall. Ready again in ${RULES.dashCooldown} seconds.`,
    },
    {
      title: "2. Grab the orb",
      shown: "orb/012",
      close: { frame: "orb/012", x: 1500, y: 590, width: 952 },
      look: ORB,
      text: `Green gives back ${RULES.orbHeal * 100}% of your health. Orbs show up at the top and bottom of the court.`,
    },
    {
      title: "3. Keep swinging",
      shown: "hit/026",
      close: { frame: "hit/026", x: 1535, y: 620, width: 952 },
      look: BUTTONS.attack,
      text: "Attack as often as you like. Every hit brings your skills back sooner.",
    },
    {
      title: "4. Go big",
      shown: "ult/030",
      close: { frame: "ult/011", x: 1490, y: 560, width: 1060 },
      look: BUTTONS.ultimate,
      text: `Give hits, take hits, fill the ring. READY? ${CHARACTERS[DUEL.us as "shadopus"].skills[ULT_SLOT].name}.`,
    },
    {
      title: "5. Win it",
      close: { frame: "win/105", x: 1580, y: 660, width: 2400 },
      text: `First to ${RULES.roundsToWin} rounds. You had ${won}% left. Nobody has to know.`,
    },
  ];
}

const LOOK = `.page { gap: 18px; } h1 { font-size: 128px; white-space: nowrap; }
.closer, .phone { border: 6px solid var(--ink); box-shadow: 8px 8px 0 var(--ink); background-repeat: no-repeat; flex: none; }
.phone { width: 640px; } .phone img { display: block; width: 100%; }
.round { border-radius: 50%; }
.row { display: flex; align-items: center; justify-content: space-between; }
.side { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 22px; }
.do { flex: 1; min-height: 0; display: flex; align-items: center; }
.do p { font-size: 40px; line-height: 1.22; text-wrap: balance; }`;

export function firstMatch(): string[] {
  const all = steps();
  const of = all.length + 1;
  return [
    slide(
      1,
      of,
      `<h1>Your first match<br>in ${all.length} swipes</h1>${closer({ frame: "ult/034", x: 1520, y: 470, width: 980 }, 952, 636)}<div class="do"><p>2–2. Last round.<br>You're the octopus. →</p></div>`,
      `${LOOK} h1 { font-size: 136px; } .do { justify-content: center; } .do p { font-size: 50px; font-weight: 700; text-align: center; }`,
    ),
    ...all.map((s, n) =>
      slide(
        n + 2,
        of,
        s.shown
          ? `<h1>${s.title}</h1>${closer(s.close, 952, 500)}<div class="row">${phone(s.shown)}<div class="side">${closer(s.look!, 230, 230, "round")}</div></div><div class="do"><p>${s.text}</p></div>`
          : `<h1>${s.title}</h1>${closer(s.close, 952, 520)}<div class="do"><p>${s.text}</p></div>${PLAY_FREE}`,
        LOOK,
      ),
    ),
  ];
}
