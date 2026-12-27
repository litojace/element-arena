/**
 * The premiere as a player would meet it: the film (premiere-comic.ts) over
 * the whole screen on black, then the title with its two buttons. A tap at
 * any time goes straight to the title. Its sounds are written down by the
 * comic clip's recorder, so the film can be mixed offline.
 */
import { readAsYou } from "../../apps/client/src/story/comic/read-comic";
import type { ComicAudio } from "../../apps/client/src/story/comic/comic-sounds";
import {
  KEEPER_LIGHTS,
  lightBox,
  lightPicture,
} from "../../apps/client/src/story/comic/scenery/hum-lights";
import { esc } from "../../apps/client/src/ui/components";
import { reducedMotion } from "../../apps/client/src/reduced-motion";
import { PANEL_MS, premiereComic } from "./premiere-comic";
import { painted } from "./scene";
import { say, speakDemo } from "./words";

/** The title comes over the last panel; the buttons after it. */
function titleMarkup() {
  // Hung where the comic hangs them, so the thread meets light to light.
  const first = lightBox(0),
    last = lightBox(KEEPER_LIGHTS - 1);
  const wide = last.x + last.w - first.x;
  const lights = Array.from({ length: KEEPER_LIGHTS }, (_, i) => {
    const { x, y, w } = lightBox(i);
    const percent = (n: number) => `${((n / wide) * 100).toFixed(3)}%`;
    return `<img src="${painted(lightPicture(i, false))}" alt="" style="left:${percent(x - first.x)};width:${percent(w)};margin-top:${percent(y - first.y - 60)}">`;
  }).join("");
  return `<div class="si-title-sky" style="background-image:url(${painted("hum-sky")})"></div><div class="si-title-words"><span class="si-title-lights" aria-hidden="true">${lights}</span><span class="si-kicker">${esc(say("demo.new"))}</span><h2>${esc(say("storymap.title"))}</h2><p>${esc(say("demo.first", { title: say("story.ch1.title") }))}</p><div class="si-title-acts"><button type="button" class="ui-btn si-later" data-premiere="lobby"><span>${esc(say("demo.lobby"))}</span></button><button type="button" class="ui-btn is-primary" data-premiere="start"><span>${esc(say("demo.start"))}</span></button></div></div>`;
}

export function openPremiere(audio?: ComicAudio) {
  speakDemo();
  document.documentElement.classList.add("si-premiere-on");
  readAsYou(premiereComic(), audio).catch((error: unknown) =>
    console.error("premiere:", error),
  );
  const started = new MutationObserver(() => {
    const comic = document.querySelector<HTMLElement>(".story-comic");
    if (!comic) return;
    started.disconnect();
    play(comic);
  });
  started.observe(document.body, { childList: true });
}

function play(comic: HTMLElement) {
  comic.insertAdjacentHTML(
    "beforeend",
    `<span class="si-skip">${esc(say("demo.skip"))}</span>`,
  );
  const next = comic.querySelector<HTMLButtonElement>(".sc-next")!;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const title = () => {
    timers.forEach(clearTimeout);
    if (comic.querySelector(".si-premiere-title")) return;
    const node = document.createElement("div");
    node.className = "si-premiere-title";
    node.classList.toggle("is-still", reducedMotion());
    node.innerHTML = titleMarkup();
    comic.append(node);
    comic.classList.add("is-titled");
  };
  let at = 0;
  PANEL_MS.forEach((ms, i) => {
    at += ms;
    timers.push(
      setTimeout(i === PANEL_MS.length - 1 ? title : () => next.click(), at),
    );
  });
  comic.addEventListener(
    "click",
    (event) => {
      if (!event.isTrusted) return;
      event.stopPropagation();
      title();
    },
    true,
  );
}
