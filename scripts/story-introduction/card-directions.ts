/**
 * Four directions for the Lobby's story card, a demo for the owner (27 Dec
 * 2026: "Thẻ cốt truyện ở lobby chưa nổi bật lắm"): the page side. Each is
 * put where the real card stands, at the star card's size. All motion is
 * CSS, so a clip can step through it. Styles: card-directions.css.
 */
import type { CharacterId } from "@arena/shared";
import { fighterArt, svgPicture } from "../../apps/client/src/fighter-art";
import { t } from "../../apps/client/src/i18n";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { newTag } from "../../apps/client/src/new-marks/marks";
import {
  KEEPER_LIGHTS,
  lightPicture,
} from "../../apps/client/src/story/comic/scenery/hum-lights";
import { pictureUrl } from "../../apps/client/src/story/comic/scenery/pictures";
import { myStoryNow } from "../../apps/client/src/story/intro/my-moment";
import type { StoryNow } from "../../apps/client/src/story/intro/story-now";
import "./card-directions.css";

export type Direction = "now" | "a" | "b" | "c" | "d";

const scenes = import.meta.glob(
  "../../apps/client/src/story/intro/painted/*-scene.webp",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const sceneOf = (now: StoryNow) =>
  `<img class="cd-scene" src="${Object.entries(scenes).find(([f]) => f.includes(`/${now.chapter.id}-scene`))![1]}" alt="">`;
const lead = (id: CharacterId) =>
  `<span class="cd-lead">${svgPicture(`story-window ${id}`, () => fighterArt(id), id)}</span>`;
const front = (now: StoryNow) => now.chapter.leads[1] ?? now.chapter.leads[0];

const title = () => `<b class="cd-title">${t("storymap.kicker")}</b>`;
/** Where you are and your stars; nothing before the first stage. */
const at = (now: StoryNow) =>
  now.moment === "before"
    ? ""
    : `<span class="cd-at"><em>${
        now.moment === "stage"
          ? t("storyintro.card.stage", { n: now.stage!.n })
          : t("storyintro.card.chapter", { n: now.chapter.order })
      }</em>${menuIcon("star")}<i>${now.stars.won}</i></span>`;

const MARKUP: Record<Exclude<Direction, "now">, (now: StoryNow) => string> = {
  // The whole picture, its champion taller than the frame.
  a: (now) =>
    `<span class="cd-frame">${sceneOf(now)}</span>${lead(front(now))}<span class="cd-words">${title()}</span>${at(now)}`,
  // An issue of a comic: pages, spine, cover.
  b: (now) =>
    `<span class="cd-shadow"></span><span class="cd-book"><span class="cd-pages"></span><span class="cd-inside"><u></u><u></u><u></u></span><span class="cd-cover"><span class="cd-art">${sceneOf(now)}${[...now.chapter.leads].slice(0, 2).reverse().map(lead).join("")}</span><span class="cd-mast">${title()}</span>${at(now)}<span class="cd-spine"></span></span></span>`,
  // The film's night: a light a chapter, on one string.
  c: (now) => {
    const lit = now.chapter.order - 1;
    const lights = Array.from({ length: KEEPER_LIGHTS }, (_, i) => {
      const picture = (tuned: boolean, cls = "") =>
        `<img class="${tuned ? "is-lit" : "is-dull"}${cls}" src="${pictureUrl(lightPicture(i, tuned))}" alt="">`;
      return `<span class="cd-light" style="--i:${i}">${i < lit ? picture(true) : picture(false)}${i === lit ? picture(true, " is-next") : ""}</span>`;
    }).join("");
    return `<span class="cd-frame"><img class="cd-sky" src="${pictureUrl("hum-sky")}" alt=""></span><svg class="cd-string" viewBox="0 0 86 20" aria-hidden="true"><path d="M-1 13 C 20 11.8, 60 8.4, 87 6"/><path d="M-1 13 C 20 11.8, 60 8.4, 87 6"/></svg>${lights}<span class="cd-words">${title()}${at(now)}</span>`;
  },
  // A badge: the champion looks out of a round window over a ribbon.
  d: (now) =>
    `<span class="cd-ring"><span class="cd-well">${sceneOf(now)}</span></span><span class="cd-peek">${lead(front(now))}</span><span class="cd-tail is-left"></span><span class="cd-tail is-right"></span><span class="cd-ribbon">${title()}</span>${at(now)}`,
};

/** Put direction `d` in the corner (`scale`: how much bigger than the star). */
export async function showDirection(d: Direction, scale = 1) {
  const layer = document.querySelector<HTMLElement>(".lobby-layer")!;
  layer.querySelector(".cd")?.remove();
  const real = layer.querySelector<HTMLElement>(".story-card")!;
  real.style.display = d === "now" ? "" : "none";
  if (d === "now") return;
  const now = myStoryNow()!;
  const card = document.createElement("button");
  card.type = "button";
  card.className = `cd cd-${d}`;
  card.dataset.moment = now.moment;
  card.style.setProperty("--k", String(scale));
  card.innerHTML = `<span class="cd-box">${MARKUP[d](now)}${now.isNew ? newTag() : ""}</span>`;
  real.after(card);
  await Promise.all([...card.querySelectorAll("img")].map((i) => i.decode()));
}

/** Hold every card animation `ms` in, for one frame of a clip. */
export function holdAt(ms: number) {
  for (const a of document.getAnimations()) {
    const on = (a.effect as KeyframeEffect).target;
    if (!on?.closest(".cd, .story-card")) continue;
    a.pause();
    a.currentTime = ms;
  }
}
