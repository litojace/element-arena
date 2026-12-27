/**
 * "Your first match in 5 swipes": one real round between two bots
 * (../first-match), told as a player's own. Each slide has the whole phone
 * screen, its moment closer up, and the control to press, cut from the same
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
  attack: { frame: "dodge/015", x: 2545, y: 1051, width: 320 },
  dash: { frame: "dodge/000", x: 2410, y: 627, width: 176 },
  ultimate: { frame: "ult/000", x: 2122, y: 861, width: 226 },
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
  shown: Frame;
  close: Part;
  press?: keyof typeof BUTTONS;
  text: string;
};

function steps(): Step[] {
  const low = healthIn("dodge/018"),
    won = healthIn("win/021");
  if (low > 33 || won > low)
    throw new Error(`first match: health is ${low}%, then ${won}%: retell it`);
  return [
    {
      title: "1. Swing away",
      shown: "hit/012",
      close: { frame: "hit/012", x: 1610, y: 574, width: 952 },
      press: "attack",
      text: "Keep attacking. Every hit brings your skills back sooner.",
    },
    {
      title: "2. Dash!",
      shown: "dodge/018",
      close: { frame: "dodge/018", x: 1380, y: 545, width: 952 },
      press: "dash",
      text: `You're at ${low}%. Dash aside and the lightning hits the wall. Ready again in ${RULES.dashCooldown} seconds.`,
    },
    {
      title: "3. Grab the orb",
      shown: "orb/012",
      close: { frame: "orb/012", x: 1500, y: 580, width: 952 },
      text: `Green gives back ${RULES.orbHeal * 100}% of your health. Orbs show up at the top and bottom of the court.`,
    },
    {
      title: "4. Go big",
      shown: "ult/015",
      close: { frame: "ult/015", x: 1690, y: 505, width: 1420 },
      press: "ultimate",
      text: `Give hits, take hits, fill the ring. READY? ${CHARACTERS[DUEL.us as "shadopus"].skills[ULT_SLOT].name}.`,
    },
    {
      title: "5. Win it",
      shown: "win/105",
      close: { frame: "win/021", x: 1450, y: 632, width: 952 },
      text: `First to ${RULES.roundsToWin} rounds. You had ${won}% left. Nobody has to know.`,
    },
  ];
}

const LOOK = `.page { gap: 16px; } h1 { font-size: 128px; white-space: nowrap; }
.closer, .phone { border: 6px solid var(--ink); box-shadow: 8px 8px 0 var(--ink); background-repeat: no-repeat; flex: none; }
.phone img { display: block; width: 100%; }
.press { border-radius: 50%; border-width: 0; box-shadow: none; }
.do { flex: 1; min-height: 0; display: flex; align-items: center; gap: 28px; }
.do p { font-size: 38px; line-height: 1.25; text-wrap: balance; }`;

export function firstMatch(): string[] {
  const all = steps();
  const of = all.length + 1;
  return [
    slide(
      1,
      of,
      `<h1>Your first match<br>in ${all.length} swipes</h1>${closer({ frame: "ult/015", x: 1640, y: 560, width: 1300 }, 952, 640)}<div class="do"><p class="hook">Two rounds each. One to go.<br>You're the octopus. →</p></div>`,
      `${LOOK} h1 { font-size: 136px; } .do { justify-content: center; } .do .hook { font-size: 46px; font-weight: 700; text-align: center; }`,
    ),
    ...all.map((s, n) =>
      slide(
        n + 2,
        of,
        `<h1>${s.title}</h1>${closer(s.close, 952, n === all.length - 1 ? 250 : 330)}${phone(s.shown)}<div class="do">${s.press ? closer(BUTTONS[s.press], 138, 138, "press") : ""}<p>${s.text}</p></div>${n === all.length - 1 ? PLAY_FREE : ""}`,
        n === all.length - 1
          ? `${LOOK} .page { gap: 14px; } h1 { font-size: 104px; } .do p { font-size: 34px; } .play { font-size: 44px; padding: 16px 54px; } .small { font-size: 22px; }`
          : LOOK,
      ),
    ),
  ];
}
