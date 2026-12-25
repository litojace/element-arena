/**
 * Runs in the harness's page: draws one end's View on its own court, with
 * the game's own live rigs (the Lobby's stage) and the scenes they own. A
 * mock-up for the owner to choose from, not the screen itself.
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
import { SELECTION_PREVIEW } from "../../../apps/client/src/shop-preview-layout";
import { SIGNATURE_VICTORIES } from "../../../apps/client/src/skins/signature";
import { beatenBoss } from "./boss";
import { detailsSheet } from "./details";
import { paintGround } from "./ground";
import { medal } from "./medal";
import type { Actor, Moment, Reward, View } from "./views";
import { inLanguage, type Lang, type Shared } from "./words";
import "./directions.css";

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

/** Your mark, over your head where others stand with you. */
const mark = (you: string) => `<figcaption>${you}</figcaption>`;
const figure = (a: Actor, slot: string, you = "") => {
  const look = a.victory ? { victory: a.victory } : {};
  return `<figure class="rx-actor ${slot} is-${a.mood}${a.you ? " is-you" : ""}" data-mood="${a.mood}"${a.place ? ` data-place="${a.place}"` : ""}><div class="lobby-fighter-art fighter-rig-stage" aria-label="${a.name}" data-preview-champion="${a.champion}" data-preview-item="${a.champion}" data-preview-look="${encodeURIComponent(JSON.stringify(look))}" data-preview-action="idle" data-preview-moves></div>${a.you && you ? mark(you) : ""}</figure>`;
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

/** A step of the podium: a stone block, lit from above; yours is cream. */
const step = (a: Actor, you: string) =>
  `<span class="rx-step is-${a.place}${a.you ? " is-you" : ""}"><i>${a.place}</i><small>${a.you ? you : a.name}</small></span>`;
const moment = (m: Moment) =>
  `<li>${medal(m.color, m.mark)}<b>${m.title}</b><small>${m.note}</small></li>`;

/** Who stands on the court: a podium, a raid's team, or you alone. */
function cast({ actors, boss }: View, you: string) {
  if (actors.some((a) => a.place)) {
    const at = (n: number) => actors.find((a) => a.place === n)!;
    return `<div class="rx-podium">${[2, 1, 3].map((n) => step(at(n), you)).join("")}</div>${actors.map((a) => figure(a, "", you)).join("")}<small class="rx-fourth">4 · ${at(4).name}</small>`;
  }
  if (boss)
    return `<span class="rx-boss-shade"></span>${actors.map((a, i) => figure(a, `is-raider-${i + 1}`, you)).join("")}`;
  return figure(
    actors.find((a) => a.you)!,
    "is-hero",
  );
}
function markup(view: View, { you, details }: Shared) {
  const head = `<header class="rx-head"><p class="rx-mode"><b style="color:var(${view.mode.token})">${view.mode.word}</b> ${view.mode.place}</p><h2>${view.title}</h2><p class="rx-line">${view.line}</p></header>`;
  const moments = view.moments
    ? `<ul class="rx-moments">${view.moments.map(moment).join("")}</ul>`
    : "";
  const rewards = `<ul class="rx-rewards">${view.rewards.map(reward).join("")}</ul>`;
  const next = view.next ? `<p class="rx-next">${view.next}</p>` : "";
  const foot = `<footer class="rx-foot">${button("is-leave", "leave", view.leave)}${button("rx-more", "more", details)}<span class="rx-go">${button("is-primary", view.main.icon, view.main.label)}${view.main.note ? `<small>${view.main.note}</small>` : ""}</span></footer>`;
  return `<div class="rx-shade"></div><div class="rx-scene${view.actors.length > 2 ? " is-group" : ""}" aria-hidden="true">${cast(view, you)}</div><button type="button" class="rx-chat" aria-label="Chat">${menuIcon("chat")}</button><div class="rx-body">${head}${moments}${rewards}${next}${foot}</div>`;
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
/**
 * You as large as your whole victory scene fits left of the words: a scene
 * states its reach (skins/signature), in the stage's units, and its last
 * glow needs a little air past it.
 */
const AIR = 0.93;
function fitScene(root: HTMLElement, view: View) {
  const hero = root.querySelector<HTMLElement>(".is-hero"),
    owned = view.actors.find((a) => a.you)?.victory;
  if (!hero || !owned) return;
  const scene = SIGNATURE_VICTORIES[owned];
  if (!scene) throw new Error(`no victory scene called ${owned}`);
  const room = root.querySelector(".rx-scene")!.clientWidth,
    { width, scale } = SELECTION_PREVIEW,
    size = (AIR * room * width) / (scene.reach.w * scale),
    most = parseFloat(getComputedStyle(hero).width);
  hero.style.setProperty("--size", `${Math.min(size, most)}px`);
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

export interface Shot {
  view: View;
  lang: Lang;
  /** With the Details sheet open. */
  details?: boolean;
  /** Seconds into every fighter's move at which it stops. */
  at: number;
}
export async function show({ view: told, lang, details, at }: Shot) {
  document.querySelector(".rx")?.remove();
  const [view, shared] = inLanguage(told, lang),
    root = document.createElement("section");
  root.className = `rx is-${view.mood}`;
  root.dataset.end = view.end;
  root.innerHTML = markup(view, shared);
  root.prepend(paintGround(view.ground, devicePixelRatio));
  document.body.append(root);
  if (view.boss)
    root.querySelector(".rx-boss-shade")!.after(await beatenBoss(view.boss));
  await document.fonts.ready;
  fitTitle(root);
  fitScene(root, view);
  for (const a of view.actors)
    if (a.mood === "loss") VICTORIES[a.champion as never] = slump as never;
  await Promise.all(
    [...root.querySelectorAll<HTMLElement>(".rx-actor")].map((el) =>
      play(el, at),
    ),
  );
  if (!details) return;
  if (!view.details) throw new Error(`${view.end} has no details to show`);
  root.insertAdjacentHTML("beforeend", detailsSheet(view.details, shared.you));
}
/** Plays a fighter's move up to `at` seconds and holds it there. */
async function play(el: HTMLElement, at: number) {
  const rig: ShopPreviewHandle = mountShopPreview(el, "lobby"),
    stage = el.querySelector<HTMLElement>(".fighter-rig-stage")!,
    name = stage.dataset.previewChampion;
  if (el.dataset.mood !== "fine")
    await until(`${name} never moved (${rig.perf().failed})`, () =>
      rig.play("victory", 60_000),
    );
  const clock = () => Number(stage.dataset.animationTime ?? 0),
    from = clock();
  await until(`${name} stood still`, () => clock() >= from + at * 1000);
  rig.suspend(true);
}
