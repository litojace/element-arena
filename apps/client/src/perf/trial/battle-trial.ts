import type Phaser from "phaser";
import type { Snapshot } from "../../../../../packages/shared/src/index";
import type { TrialRound } from "./asked";
import { drawMarksAsPictures } from "../../fx-floor-marks/marks";
import { freshBuffers } from "./fresh-buffers";
import { TrialSchedule } from "./schedule";
import {
  leaveOut,
  sceneObjects,
  switchesFor,
  type TrialSwitch,
} from "./switches";
import {
  hideTrialTable,
  showTrialTable,
  TrialLabel,
  trialTable,
} from "./table";

/** What the trial needs of the battle renderer. */
export interface TrialBattle {
  state: () => Snapshot | undefined;
  /** Our own work in the last frame (ms). */
  work: () => number;
  /** Draw at this density until told otherwise. */
  holdDensity: (density: number | undefined) => void;
  /** Keep Auto from judging a battle with parts missing. */
  holdLevel: () => void;
  /** The device and the build, for the table's first line. */
  about: () => string;
}

/** `data-trial` on #battle: what is off now. On <body>, while it measures:
 * the read-outs lie over the canvas too, and write twice a second. */
const PAGE_RULES = `
body[data-trial] :is(.perf-overlay, .perf-hud) { display: none !important; }
#battle[data-trial="blurred"] .battle-nameplate { filter: var(--plate-shade) !important; }
#battle[data-trial="blurred"] .battle-nameplate > * { filter: none !important; }
#battle[data-trial="sweeps"] .touch-buttons button { --cooldown: 0% !important; }
#battle[data-trial="sweeps"] .touch-buttons .touch-cooldown { visibility: hidden !important; }
#battle[data-trial="names"] .battle-nameplate { visibility: hidden !important; }
#battle[data-trial="all"] > :not(.arena-stage),
#battle[data-trial="all"] .arena-frame > :not(#game) { opacity: 0 !important; }`;

/** One for the visit: a second match adds to the first one's numbers. */
let run: TrialSchedule | undefined;

/** Tries the switches in this game's bot matches, and shows what each was
 * worth when a match ends. Nothing is sent or saved. */
export function tryBattle(
  game: Phaser.Game,
  battle: TrialBattle,
  round: TrialRound,
) {
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
  if (!gl) return;
  const switches = switchesFor(round),
    trial = (run ??= new TrialSchedule(switches.map((s) => s.id))),
    page = document.getElementById("battle")!,
    fresh = freshBuffers(gl),
    label = new TrialLabel(),
    rules = document.createElement("style");
  rules.textContent = PAGE_RULES;
  document.head.append(rules);

  // Painted now, not in the first stretch that draws them.
  drawMarksAsPictures(false);
  let now: TrialSwitch | undefined,
    told = false;
  const use = (next: TrialSwitch | undefined) => {
    if (next === now) return;
    if (next?.density !== now?.density) battle.holdDensity(next?.density);
    fresh(!!next?.freshBuffers);
    drawMarksAsPictures(!!next?.markPictures);
    if (next?.page) page.dataset.trial = next.page;
    else delete page.dataset.trial;
    now = next;
  };
  let putBack = () => {};
  const before = () => {
    putBack = leaveOut(sceneObjects(game), now?.hides);
  };
  const after = () => {
    putBack();
    battle.holdLevel();
    const s = battle.state(),
      live =
        !!s?.vsBot &&
        s.phase === "playing" &&
        !document.hidden &&
        !document.querySelector("dialog[open]");
    if (live) {
      hideTrialTable();
      told = false;
      trial.frame(
        performance.now(),
        s.players.filter((p) => p.hp > 0 && !p.out).length,
        battle.work(),
      );
    } else trial.interrupt();
    use(live ? switches.find((t) => t.id === trial.off) : undefined);
    document.body.toggleAttribute("data-trial", live);
    label.show(live ? `test: ${now?.label ?? "normal"}` : "");
    if (s?.vsBot && s.phase === "finished" && !told) {
      told = true;
      showTrialTable(trialTable(trial, battle.about()));
    }
  };
  game.events.on("prerender", before);
  game.events.on("postrender", after);
  game.events.once("destroy", () => {
    use(undefined);
    document.body.removeAttribute("data-trial");
    label.remove();
    rules.remove();
  });
}
