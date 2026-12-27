/**
 * The owner's pick (27 Dec): design A at the Journey star's own size, right
 * under it. A close look at the chapter's lead, one short word, the stars.
 */
import { creatureSvg } from "../../apps/client/src/creature-design";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { esc, tag } from "../../apps/client/src/ui/components";
import { painted } from "./scene";
import { momentView, type Moment } from "./story-moments";
import { say } from "./words";

export type Lay = "top" | "side";

/** A chapter's sky and the lead looking out of it. */
const PANELS = {
  1: { sky: "vale-far", who: "terradon" },
  2: { sky: "shallows-far", who: "glacelle" },
} as const;
const faces = new Map<string, string>();
function face(who: "terradon" | "glacelle") {
  let url = faces.get(who);
  if (!url)
    faces.set(
      who,
      (url = URL.createObjectURL(
        new Blob([creatureSvg(who, "down")], { type: "image/svg+xml" }),
      )),
    );
  return url;
}
const word = (moment: Moment) => {
  if (moment === "before") return say("storymap.kicker");
  if (moment === "underway") return say("demo.stage", { stage: 4 });
  return say("demo.chapter", { n: 2 });
};

export function showSmallCard(moment: Moment | null, lay: Lay = "top") {
  document.querySelectorAll("[data-story-intro]").forEach((n) => n.remove());
  const layer = document.querySelector<HTMLElement>(".lobby-layer")!;
  const star = layer.querySelector<HTMLElement>(".lobby-star")!;
  layer.classList.toggle("si-small", !!moment);
  if (!moment) return;
  const v = momentView(moment);
  const { sky, who } = PANELS[v.chapter];
  layer.style.setProperty("--card-w", `${star.offsetWidth}px`);
  layer.style.setProperty("--card-h", `${star.offsetHeight}px`);
  layer
    .querySelector(".lobby-cards")!
    .insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="sc-card is-${lay} is-${moment}" data-story-intro><span class="sc-picture" aria-hidden="true"><img class="sc-sky" src="${painted(sky)}" alt=""><img class="sc-face" src="${face(who)}" alt=""></span><span class="sc-words"><b>${esc(word(moment))}</b>${
        v.stars
          ? `<span class="sc-stars">${menuIcon("star")}<i>${v.stars.won}</i></span>`
          : ""
      }</span>${v.isNew ? tag(say("fighters.new"), "new").replace("is-new", "is-new item-new") : ""}</button>`,
    );
}
