import type Phaser from "phaser";
import type { Snapshot } from "../../../../../packages/shared/src/index";
import { freshBuffers } from "./fresh-buffers";
import { TrialSchedule } from "./schedule";
import {
  leaveOut,
  sceneObjects,
  TRIAL_SWITCHES,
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

const PAGE_RULES = `
#battle[data-trial="names"] .battle-nameplate { visibility: hidden !important; }
#battle[data-trial="all"] > :not(.arena-stage),
#battle[data-trial="all"] .arena-frame > :not(#game) { opacity: 0 !important; }`;

/** One for the visit: a second match adds to the first one's numbers. */
const run = new TrialSchedule(TRIAL_SWITCHES.map((s) => s.id));

/** Tries the switches in this game's bot matches, and shows what each was
 * worth when a match ends. Nothing is sent or saved. */
export function tryBattle(game: Phaser.Game, battle: TrialBattle) {
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
  if (!gl) return;
  const page = document.getElementById("battle")!,
    fresh = freshBuffers(gl),
    label = new TrialLabel(),
    rules = document.createElement("style");
  rules.textContent = PAGE_RULES;
  document.head.append(rules);

  let now: TrialSwitch | undefined,
    told = false;
  const use = (next: TrialSwitch | undefined) => {
    if (next === now) return;
    if (next?.density !== now?.density) battle.holdDensity(next?.density);
    fresh(!!next?.freshBuffers);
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
      run.frame(
        performance.now(),
        s.players.filter((p) => p.hp > 0 && !p.out).length,
        battle.work(),
      );
    } else run.interrupt();
    use(live ? TRIAL_SWITCHES.find((t) => t.id === run.off) : undefined);
    label.show(live ? `test: ${now?.label ?? "normal"}` : "");
    if (s?.vsBot && s.phase === "finished" && !told) {
      told = true;
      showTrialTable(trialTable(run, battle.about()));
    }
  };
  game.events.on("prerender", before);
  game.events.on("postrender", after);
  game.events.once("destroy", () => {
    use(undefined);
    label.remove();
    rules.remove();
  });
}
