/**
 * The match's information beside its picture (README.md here): who fights,
 * their health, their rounds and the round's clock, from the match's real
 * numbers (match-log.ts). Poster's look; everything read is past what
 * Instagram draws at the phone's top (plan.ts PANEL).
 */
import { fighterAvatar } from "../../../apps/client/src/fighter-art";
import { elementColour, token } from "../../tiktok/tokens";
import { HALFTONE, INK, PAPER, raysOn } from "../launch-reel/words";
import type { MatchLog } from "./match-log";
import { FPS, MATCH, PANEL, WIDE } from "./plan";

/** A foe's health over its head (apps/client/src/style.css,
 * .fighter-health[data-team="enemy"]): the same here. */
const HEALTH = "#ef5963";
/** The four cards: under the clock, one below the other. */
const CARD = { left: 74, top: 232, height: 180, gap: 14, face: 172 };

/** Bare cream words with an ink outline. */
export const bare = (size: number) =>
  `font-family:Anton;letter-spacing:.02em;color:${PAPER};font-size:${size}px;line-height:1.12;white-space:nowrap;-webkit-text-stroke:${Math.round(size * 0.15)}px ${INK};paint-order:stroke fill;text-shadow:0 ${Math.max(3, Math.round(size * 0.05))}px 0 ${INK}`;

/** As big as a name fits its card, in Anton. */
const nameSize = (name: string) =>
  Math.min(40, Math.floor((PANEL.width - 26) / (name.length * 0.47)));

function card(log: MatchLog, seat: number) {
  const { name, champion, element, wins } = log.fighters[seat];
  const text = PANEL.x - CARD.left;
  const pips = Array.from(
    { length: log.toWin },
    (_, i) => `<i class="pip${i < wins ? " won" : ""}"></i>`,
  ).join("");
  return `<div class="card" id="card${seat}" style="top:${CARD.top + seat * (CARD.height + CARD.gap)}px">
    <div class="face" style="background:${HALFTONE}, ${elementColour(element)}">${fighterAvatar(champion, `seat${seat}`)}</div>
    <div class="told" style="left:${text + 10}px">
      <div class="name" data-keep="name ${name}" style="font-size:${nameSize(name)}px">${name}</div>
      <div class="bar"><i id="hp${seat}"></i></div>
      <div class="pips" data-keep="rounds of ${name}">${pips}<b id="wins${seat}">WINS</b></div>
      <div class="out" id="out${seat}">OUT</div>
    </div>
  </div>`;
}

export const PANEL_CSS = `
.card { position:absolute; left:${CARD.left}px; width:${MATCH.x - CARD.left - 6}px; height:${CARD.height}px; background:var(--ground); color:var(--words); border:6px solid ${INK}; box-shadow:7px 8px 0 ${INK}; --ground:${token("--ink-1")}; --words:${PAPER}; --trough:${token("--ink-3")}; }
.card.wins { --ground:${PAPER}; --words:${INK}; }
.face { position:absolute; left:0; top:0; bottom:0; width:${PANEL.x - CARD.left - 6}px; border-right:6px solid ${INK}; overflow:hidden; }
.face svg { position:absolute; left:50%; top:50%; width:${CARD.face}px; height:${CARD.face}px; transform:translate(-50%,-50%); }
.told { position:absolute; top:0; right:10px; bottom:0; }
.name { font-family:Anton; letter-spacing:.01em; line-height:52px; height:52px; margin-top:6px; white-space:nowrap; }
.bar { height:36px; margin-top:4px; border:5px solid ${INK}; background:var(--trough); }
.bar i { display:block; height:100%; background:${HEALTH}; transform-origin:0 0; }
.pips { display:flex; gap:7px; margin-top:14px; }
.pip { width:32px; height:34px; border:5px solid ${INK}; background:var(--trough) padding-box; transform:skewX(-8deg); }
.pips b { font-family:Anton; font-weight:400; font-size:28px; line-height:34px; letter-spacing:.02em; }
.pip.won { background-color:${PAPER}; }
.card.wins .pip.won { background:${INK} border-box; }
.out { position:absolute; right:2px; bottom:14px; font-family:Anton; font-size:36px; line-height:1.4; letter-spacing:.02em; opacity:0; }
`;

/** The panel's ground is the mode's colour, as the Reel's opening. */
export const panelPage = (log: MatchLog) =>
  `<div style="position:absolute;left:0;top:0;width:${MATCH.x}px;height:${WIDE.height}px;overflow:hidden;border-right:10px solid ${INK}">
     ${raysOn(token("--mode-ffa"), WIDE.height / 2, MATCH.x / 2).replace('id="rays"', 'id="panel-rays"')}
     <div data-keep="last round" style="position:absolute;left:${PANEL.x}px;top:${PANEL.y + 4}px;${bare(39)}">LAST ROUND</div>
     <div id="clock" data-keep="clock" style="position:absolute;left:${PANEL.x}px;top:${PANEL.y + 50}px;font-variant-numeric:tabular-nums;${bare(84)}">0:00</div>
     ${log.fighters.map((_, seat) => card(log, seat)).join("")}
   </div>`;

/** What the panel shows on one frame. */
export type PanelState = {
  clock: string;
  /** Each one's health as a share, and how far its card has gone dark. */
  hp: number[];
  out: number[];
  /** The seat that has won, once it has. */
  won: number | null;
};

/** How long a card takes to go dark (s). */
const FALLS = 0.3;
/** The winner's round counts this long after the last blow (s). */
const COUNTS = 0.35;

export function panelAt(log: MatchLog, frame: number): PanelState {
  const last = log.frames.length - 1;
  const { left, hp } = log.frames[Math.min(frame, last)];
  const fell = hp.map((_, seat) =>
    log.frames.findIndex((f) => f.hp[seat] <= 0),
  );
  const seconds = Math.max(0, Math.ceil(left));
  const over = Math.max(...fell);
  return {
    clock: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
    hp: hp.map((n, seat) => Math.min(1, n / log.fighters[seat].full)),
    out: fell.map((f) =>
      f < 0 ? 0 : Math.min(1, Math.max(0, (frame - f) / (FALLS * FPS))),
    ),
    won: frame >= over + COUNTS * FPS ? log.winner : null,
  };
}

/** Draws a state; runs in the page. */
export function drawPanel(state: PanelState) {
  const one = (id: string) => document.getElementById(id)!;
  one("clock").textContent = state.clock;
  state.hp.forEach((share, seat) => {
    one(`hp${seat}`).style.transform = `scaleX(${share})`;
    const card = one(`card${seat}`);
    const out = state.out[seat];
    const face = card.querySelector<HTMLElement>(".face")!;
    face.style.filter = `grayscale(${out}) brightness(${1 - 0.5 * out})`;
    for (const what of [".name", ".pips"])
      card.querySelector<HTMLElement>(what)!.style.opacity =
        `${1 - 0.45 * out}`;
    one(`out${seat}`).style.opacity = `${out}`;
    one(`wins${seat}`).style.opacity = `${1 - out}`;
    const wins = state.won === seat;
    card.classList.toggle("wins", wins);
    if (wins)
      for (const pip of card.querySelectorAll(".pip")) pip.classList.add("won");
  });
}
