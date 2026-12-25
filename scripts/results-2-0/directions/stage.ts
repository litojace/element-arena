/**
 * Runs in the harness's page: draws one end's View as direction A or B over
 * the finished match, with the game's own live rigs (the Lobby's stage) and
 * the scenes they own. A mock-up for the owner to choose from, not the
 * screen itself.
 */
import {
  mountShopPreview,
  type ShopPreviewHandle,
} from "../../../apps/client/src/shop-preview";
import {
  ease,
  VICTORIES,
  type Move,
} from "../../../apps/client/src/animation/champion-moves";
import { menuIcon, coinIcon } from "../../../apps/client/src/menu-icons";
import { raidGuideBossFor } from "../../../apps/client/src/raid-guide-art";
import type { CharacterId } from "@arena/shared";
import Phaser from "phaser";
import { creatureSvg } from "../../../apps/client/src/creature-design";
import { installGraphicsRenderer } from "../../../apps/client/src/graphics-render";
import type { Actor, Reward, View } from "./views";
import "./directions.css";

export type Direction = "a" | "b";

/** Beaten but fine: head sunk, ears down, arms hanging, a slow breath. */
const slump: Move = (s) => {
  const down = ease(s.t, 0, 0.5);
  s.mood("hurt");
  s.p.head.y += (6 + s.sway(1.6) * 0.8) * down;
  s.p.head.rotation = -0.07 * down;
  s.p.ears.y += 3 * down;
  s.p.armL.rotation = -0.12 * down;
  s.p.armR.rotation = 0.12 * down;
  s.p.tail.rotation = 0.35 * down;
  s.squash(1 + 0.03 * down, 1 - 0.05 * down);
};

const figure = (a: Actor, slot: string) => {
  const look = a.victory ? { victory: a.victory } : {};
  return `<figure class="rx-actor ${slot} is-${a.mood}${a.you ? " is-you" : ""}" data-mood="${a.mood}"${a.place ? ` data-place="${a.place}"` : ""}><div class="lobby-fighter-art fighter-rig-stage" aria-label="${a.name}" data-preview-champion="${a.champion}" data-preview-item="${a.champion}" data-preview-look="${encodeURIComponent(JSON.stringify(look))}" data-preview-action="idle" data-preview-moves></div></figure>`;
};
const REWARD_ICON: Record<Reward["kind"], string> = {
  coins: coinIcon("rx-coin"),
  xp: menuIcon("sparkle"),
  rank: menuIcon("leaderboard"),
  best: menuIcon("spire"),
};
const reward = (r: Reward) =>
  `<li class="rx-reward is-${r.kind}"><span class="rx-icon">${REWARD_ICON[r.kind]}</span><b>${r.gain}</b><small>${r.label}</small>${r.bar ? `<span class="rx-bar${r.bar.to < r.bar.from ? " is-down" : ""}" style="--from:${r.bar.from};--to:${r.bar.to}"><i></i></span>` : ""}</li>`;
const button = (cls: string, icon: string, label: string) =>
  `<button type="button" class="ui-btn ${cls}">${menuIcon(icon as never)}<span>${label}</span></button>`;

/** A step of the podium: a stone block, lit from above. */
const step = (a: Actor) =>
  `<span class="rx-step is-${a.place}${a.you ? " is-you" : ""}"><i>${a.place}</i><small>${a.you ? "You" : a.name}</small></span>`;
/** Free-for-all's own part in A: everybody's place, drawn small. */
const placeRow = (actors: Actor[]) =>
  `<ol class="rx-places">${byPlace(actors)
    .map(
      (a) =>
        `<li class="${a.you ? "is-you" : ""}"><b>${a.place}</b>${creatureSvg(a.champion as CharacterId)}<span>${a.you ? "You" : a.name}</span></li>`,
    )
    .join("")}</ol>`;
const byPlace = (actors: Actor[]) =>
  [...actors].sort((a, b) => a.place! - b.place!);

function markup(view: View, direction: Direction) {
  const you = view.actors.find((a) => a.you)!,
    others = view.actors.filter((a) => !a.you),
    places = view.actors.some((a) => a.place);
  // The row of places says who won, so it takes the line's place.
  const own = direction === "a" && places ? placeRow(view.actors) : "";
  const head = `<header class="rx-head"><p class="rx-mode"><b style="color:var(${view.mode.token})">${view.mode.word}</b> ${view.mode.place}</p><h2>${view.title}</h2>${own ? "" : `<p class="rx-line">${view.line}</p>`}</header>`;
  const rewards = `<ul class="rx-rewards">${view.rewards.map(reward).join("")}</ul>`;
  const next = view.next ? `<p class="rx-next">${view.next}</p>` : "";
  const foot = `<footer class="rx-foot">${button("is-leave", "leave", view.leave)}${button("rx-more", "more", "Details")}<span class="rx-go">${button("is-primary", view.main.icon, view.main.label)}${view.main.note ? `<small>${view.main.note}</small>` : ""}</span></footer>`;
  const boss = view.boss
    ? `<svg class="rx-boss" viewBox="-65 -65 130 115">${raidGuideBossFor(view.boss)}</svg>`
    : "";
  const stand =
    direction === "b"
      ? places
        ? `<div class="rx-podium">${[2, 1, 3].map((n) => step(view.actors.find((a) => a.place === n)!)).join("")}</div>`
        : `<div class="rx-dais"></div>`
      : "";
  // A shows you, and a raid's team; B shows everybody who fought.
  const cast = direction === "b" || view.boss ? others : [];
  return `<div class="rx-scene${places ? " has-places" : ""}" aria-hidden="true">${boss}${stand}${cast.map((a, i) => figure(a, `is-other-${i + 1}`)).join("")}${figure(you, "is-hero")}</div><div class="rx-shade"></div><div class="rx-body">${head}${own}${rewards}${next}${foot}</div>`;
}

/** The largest size, up to the stylesheet's, at which the title fits. */
function fitTitle(root: HTMLElement) {
  const title = root.querySelector<HTMLElement>("h2")!,
    room = title.parentElement!.clientWidth;
  title.style.display = "inline-block";
  const size = parseFloat(getComputedStyle(title).fontSize),
    wide = title.getBoundingClientRect().width;
  if (wide > room)
    title.style.fontSize = `${Math.floor((size * room) / wide)}px`;
}

const frame = () => new Promise((r) => requestAnimationFrame(r));
/** Waits for `ready`, or says what never came. */
async function until(what: string, ready: () => boolean) {
  const by = performance.now() + 40_000;
  while (!ready()) {
    if (performance.now() > by) throw new Error(`results mock-up: ${what}`);
    await frame();
  }
}

/** Draws `view` and stops `at` seconds into every fighter's move. */
export async function show(
  view: View,
  direction: Direction,
  court: string,
  at: number,
) {
  document.querySelector(".rx")?.remove();
  // After a match, a canvas stage misreads the battle renderer's ellipses
  // (reported to the lead on 25 Dec 2026): Phaser's own calls, back on.
  installGraphicsRenderer(Phaser, false);
  const root = document.createElement("section");
  root.className = `rx is-${direction} is-${view.mood}`;
  root.dataset.end = view.end;
  root.style.setProperty("--court", `url("${court}")`);
  root.style.setProperty("--court-zoom", String(view.court.zoom));
  root.style.setProperty("--court-x", `${view.court.x * 100}%`);
  root.style.setProperty("--court-y", `${view.court.y * 100}%`);
  root.innerHTML = markup(view, direction);
  document.body.append(root);
  await document.fonts.ready;
  fitTitle(root);
  for (const a of view.actors)
    if (a.mood === "loss") VICTORIES[a.champion as never] = slump as never;
  await Promise.all(
    [...root.querySelectorAll<HTMLElement>(".rx-actor")].map(async (el) => {
      const rig: ShopPreviewHandle = mountShopPreview(el, "lobby");
      const stage = el.querySelector<HTMLElement>(".fighter-rig-stage")!;
      const name = stage.dataset.previewChampion;
      if (el.dataset.mood !== "fine")
        await until(`${name} never moved (${rig.perf().failed})`, () =>
          rig.play("victory", 60_000),
        );
      const clock = () => Number(stage.dataset.animationTime ?? 0),
        from = clock();
      await until(`${name} stood still`, () => clock() >= from + at * 1000);
      rig.suspend(true);
    }),
  );
}
