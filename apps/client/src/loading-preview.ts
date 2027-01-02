/**
 * The startup curtain as it ships, held still to look at
 * (loading-preview.html): ?p=<0-1> fills the bar, ?f=<fighter>&skin=<skin
 * id>&stage=<1-3> picks who runs on it, ?art=<scene id> puts a painting
 * behind it. A review page, not part of the game. ?v=roster draws
 * every champion. (The painting brief's reference pictures come from the
 * game's own rig instead: scripts/loading-art/references.ts.)
 * (The styles this page once offered to choose from, tips beside a fighter
 * and so on, went with the tips, 27 Nov 2026.)
 */
import "./ui/tokens.css";
import "./style.css";
import "./server-connection.css";
import "./loading-preview.css";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fighterStageArt } from "./fighter-selection";
import { LOADING_ART } from "./loading-art";
import { openDawnSky } from "./curtain/dawn-sky";
import { CHAMPION_SKINS } from "../../../packages/shared/src/shop";
import {
  curtainStep,
  holdStartupCurtain,
  setCurtainArt,
  setCurtainRunner,
} from "./server-connection";

const query = new URLSearchParams(location.search);
const style = query.get("v") ?? "a";
const fighter = (
  Object.hasOwn(CHARACTERS, query.get("f") ?? "") ? query.get("f") : "voltkit"
) as CharacterId;
const skin = query.get("skin");
const progress = Number(query.get("p") ?? 0.62);
const styles: Record<string, string> = {};

// roster: every champion in its default look, to tell who is in a painting;
// &c=<champion>,... instead shows those champions' Legendary and Mythical
// Shop skins (to tell which skin a painting shows).
if (style === "roster") {
  const only = query.get("c")?.split(",");
  const looks: [CharacterId, string | undefined][] = only
    ? CHAMPION_SKINS.filter(
        (s) =>
          only.includes(s.champion) &&
          (s.rarity === "legendary" || s.rarity === "mythical"),
      ).map((s) => [s.champion as CharacterId, s.id])
    : (Object.keys(CHARACTERS) as CharacterId[]).map((id) => [id, undefined]);
  styles.roster = `<div class="lp-refs">${looks
    .map(
      ([id, skin]) =>
        `<figure data-ref="${skin ?? id}">${fighterStageArt(id, `roster-${skin ?? id}`, skin ? { skin, stage: 1 } : undefined)}<figcaption>${skin ?? id}</figcaption></figure>`,
    )
    .join("")}</div>`;
}
if (styles[style])
  document.querySelector("#loading-preview")!.innerHTML = styles[style];
else {
  await borrowDawnSky();
  holdStartupCurtain();
  setCurtainArt(LOADING_ART.find((a) => a.id === query.get("art")) ?? null);
  setCurtainRunner(
    fighter,
    skin ? { skin, stage: Number(query.get("stage") ?? 1) } : null,
  );
  curtainStep(progress, "Loading your profile…");
}

/** The game page's own sky (index.html draws it, the curtain wears a copy). */
async function borrowDawnSky() {
  const page = await (await fetch("/index.html")).text();
  const game = new DOMParser().parseFromString(page, "text/html");
  const style = game.querySelector("#arena-boot-style");
  const boot = game.querySelector("#app-boot");
  if (!style || !boot) throw new Error("loading-preview: no boot screen");
  document.head.append(document.adoptNode(style));
  document.body.append(document.adoptNode(boot));
  openDawnSky();
  // It would cover the curtain, which has its own copy by now.
  boot.remove();
}
