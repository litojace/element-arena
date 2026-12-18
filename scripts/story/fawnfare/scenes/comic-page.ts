// DESIGN PICTURES ONLY: one comic page of the finale ("The Eighth Note",
// docs/story/02-chapters.md, beats 2, 3 and 5 of the world bible's "The
// finale's twist"), built in the real client's page as the story's comic
// mock is: Poster's fonts and tokens, the champions from the game's battle
// rig in its own poses (story-rigs.ts), Fawnfare from its design pictures
// (fawnfare.ts, passed in as SVG). Not game code: the comic screen is
// step 5 of docs/story/04-systems.md.
import { renderPoses } from "./story-rigs";

type Lang = "en" | "vi";
const TEXT = {
  en: {
    kicker: "Finale",
    title: "The Eighth Note",
    page: "3 / 6",
    pangrove: "Found the singing! It's… very small.",
    terradon: "You planted it the day we met.",
    mossloth: "…Did I?",
    you: "You",
  },
  vi: {
    kicker: "Hồi kết",
    title: "Nốt Thứ Tám",
    page: "3 / 6",
    pangrove: "Tìm ra tiếng hát rồi nè! Mà… nhỏ xíu à.",
    terradon: "Ông trồng nó đúng cái ngày tụi mình gặp nhau đó.",
    mossloth: "…Vậy hả?",
    you: "Bạn",
  },
} as const;

const CSS = `
:root[data-ui="poster"] .ff-comic {
  position: fixed; inset: 0; z-index: 99990;
  display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 8px;
  padding: max(10px, var(--safe-top, 0px)) calc(var(--safe-right, 0px) + 14px)
    max(12px, var(--safe-bottom, 0px)) calc(var(--safe-left, 0px) + 14px);
  background:
    radial-gradient(circle, rgba(13, 13, 15, 0.14) 1.3px, transparent 1.8px) 0 0 / 9px 9px,
    var(--paper);
  color: var(--ink);
  font-family: var(--font-body);
}
:root[data-ui="poster"] .ff-head { display: flex; align-items: center; gap: 10px; min-height: 30px; }
:root[data-ui="poster"] .ff-kicker {
  padding: 3px 8px 2px; background: var(--ink); color: var(--paper);
  font: 400 13px / 1.1 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase;
}
:root[data-ui="poster"] .ff-title {
  margin: 0; padding-top: 0.2em; color: var(--ink);
  font: 400 22px / 1.2 var(--font-display); letter-spacing: 0.03em; text-transform: uppercase;
}
:root[data-ui="poster"] .ff-pageno { margin-left: auto; font: 800 12px / 1 var(--font-body); font-variant-numeric: tabular-nums; }
:root[data-ui="poster"] .ff-page { display: grid; grid-template-columns: 0.9fr 1.3fr 1fr; gap: 12px; min-height: 0; }
:root[data-ui="poster"] .ff-panel {
  position: relative; margin: 0; overflow: hidden; min-width: 0;
  border: 4px solid var(--ink); box-shadow: 5px 5px 0 var(--ink);
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.07) 1.4px, transparent 1.9px) 0 0 / 8px 8px,
    radial-gradient(ellipse at 50% 72%, color-mix(in oklab, var(--el-nature) 46%, transparent), transparent 62%),
    linear-gradient(to bottom, color-mix(in oklab, var(--el-earth) 34%, var(--ink)) 0 70%,
      color-mix(in oklab, var(--el-earth) 52%, var(--ink)) 70%);
}
:root[data-ui="poster"] .ff-panel.is-burst {
  background:
    radial-gradient(circle, rgba(13, 13, 15, 0.16) 1.4px, transparent 1.9px) 0 0 / 8px 8px,
    repeating-conic-gradient(from -8deg at 48% 60%,
      color-mix(in oklab, var(--el-nature) 86%, var(--paper)) 0 11deg,
      color-mix(in oklab, var(--el-nature) 38%, var(--paper)) 11deg 22deg);
}
:root[data-ui="poster"] .ff-panel > img, :root[data-ui="poster"] .ff-panel > svg { position: absolute; display: block; }
:root[data-ui="poster"] .ff-ground {
  position: absolute; left: 0; right: 0; bottom: 0; height: 20%;
  background: color-mix(in oklab, var(--el-earth) 58%, var(--ink));
  border-top: 3px solid var(--ink);
}
:root[data-ui="poster"] .ff-panel.is-burst .ff-ground { background: color-mix(in oklab, var(--el-nature) 30%, var(--el-earth)); }
:root[data-ui="poster"] .ff-sfx {
  position: absolute; font: 900 clamp(22px, 3.7vw, 34px) / 1 var(--font-body); font-style: italic; font-synthesis: style;
  color: var(--paper); -webkit-text-stroke: 7px var(--ink); paint-order: stroke fill;
  filter: drop-shadow(4px 4px 0 color-mix(in oklab, var(--el-nature) 55%, var(--ink)));
  letter-spacing: 0.01em; white-space: nowrap; padding: 6px 10px;
}
:root[data-ui="poster"] .ff-sfx.is-soft {
  font-size: clamp(16px, 2.4vw, 22px); -webkit-text-stroke: 3.6px var(--ink); letter-spacing: 0.06em;
  /* A drop-shadow filter on these small italic words drew a box, not the
     letters' shape: a text shadow follows the letters. */
  filter: none; text-shadow: 3px 3px 0 color-mix(in oklab, var(--el-nature) 55%, var(--ink));
}
:root[data-ui="poster"] .ff-sfx.is-do {
  font: 400 clamp(54px, 9vw, 84px) / 1 var(--font-display); font-style: normal;
  color: var(--paper); -webkit-text-stroke: 9px var(--ink);
  filter: drop-shadow(6px 6px 0 color-mix(in oklab, var(--el-nature) 55%, var(--ink)));
}
:root[data-ui="poster"] .ff-bubble {
  position: absolute; max-width: 86%; padding: 7px 10px 8px;
  background: var(--paper); color: var(--ink); border: 3px solid var(--ink);
  font: 700 13px / 1.3 var(--font-body);
}
:root[data-ui="poster"] .ff-bubble::before, :root[data-ui="poster"] .ff-bubble::after {
  content: ""; position: absolute; left: var(--tail, 30%); width: 0; height: 0; border-style: solid; border-color: transparent;
}
:root[data-ui="poster"] .ff-bubble::before { bottom: -14px; margin-left: -12px; border-width: 14px 12px 0 12px; border-top-color: var(--ink); }
:root[data-ui="poster"] .ff-bubble::after { bottom: -8px; margin-left: -8px; border-width: 9px 8px 0 8px; border-top-color: var(--paper); }
:root[data-ui="poster"] .ff-who {
  position: absolute; left: -3px; top: -19px; padding: 2px 7px 1px;
  background: var(--who, var(--el-nature)); color: var(--ink); border: 3px solid var(--ink);
  font: 400 11px / 1.3 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap;
}
:root[data-ui="poster"] .ff-tag {
  position: absolute; padding: 2px 7px 1px; background: var(--ink); color: var(--paper);
  font: 400 11px / 1.3 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase;
}
`;

const url = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

/** Roots across a panel's sky: the cavern under the Coliseum. */
const ROOTS = `<svg viewBox="0 0 100 60" preserveAspectRatio="none" style="inset:0;width:100%;height:62%"><g fill="none" stroke-linecap="round" stroke="#0d0d0f" opacity=".85"><path d="M-2 4C14 12 18 2 30 14S46 8 52 22" stroke-width="3.4"/><path d="M104 2C88 14 80 6 70 18S60 26 62 40" stroke-width="3"/><path d="M40 -2C38 8 46 10 42 20" stroke-width="2.2"/><path d="M84 -2C86 10 94 16 92 30" stroke-width="2"/></g><g fill="none" stroke-linecap="round" stroke="#8a6a44" opacity=".9"><path d="M-2 4C14 12 18 2 30 14S46 8 52 22" stroke-width="1.6"/><path d="M104 2C88 14 80 6 70 18S60 26 62 40" stroke-width="1.4"/><path d="M40 -2C38 8 46 10 42 20" stroke-width=".9"/><path d="M84 -2C86 10 94 16 92 30" stroke-width=".8"/></g></svg>`;

export interface FawnPictures {
  /** Startled, eyes wide, its buds ringing (front). */
  startled: string;
  /** Humming, eyes shut (front). */
  humming: string;
  /** The headbutt (side, facing right). */
  headbutt: string;
  /** Panel 1's lettered sound (it grows as the panel plays: "", "hm?", "hm?!"). */
  sound?: string;
  /** The hum's colour (options.ts HUM), for its notes. */
  glow: string;
}

/** A hum's note, in the option's glow. */
const note = (glow: string) =>
  `<svg viewBox="0 0 40 52"><path d="M14 40V8l20-5v30" fill="none" stroke="#0d0d0f" stroke-width="7" stroke-linejoin="round"/><path d="M14 40V8l20-5v30" fill="none" stroke="${glow}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="9" cy="41" rx="8" ry="6.4" fill="${glow}" stroke="#0d0d0f" stroke-width="3"/><ellipse cx="29" cy="34" rx="8" ry="6.4" fill="${glow}" stroke="#0d0d0f" stroke-width="3"/></svg>`;

export async function showComic(lang: Lang, fawn: FawnPictures) {
  const t = TEXT[lang];
  const [pangrove, terradon, mossloth, you] = await renderPoses(
    [
      { id: "pangrove", move: "victory", t: 0.45 },
      { id: "terradon", move: "idle", t: 0.3 },
      { id: "mossloth", move: "idle", t: 0.6, dir: "left" },
      { id: "voltkit", move: "hurt", t: 0.15, dir: "left" },
    ],
    6,
  );
  document.getElementById("ff-comic-css")?.remove();
  const style = document.createElement("style");
  style.id = "ff-comic-css";
  style.textContent = CSS;
  document.head.append(style);
  document.querySelector(".ff-comic")?.remove();
  const el = document.createElement("div");
  el.className = "ff-comic";
  el.lang = lang;
  el.innerHTML = `
    <header class="ff-head">
      <span class="ff-kicker">${t.kicker}</span>
      <h2 class="ff-title">${t.title}</h2>
      <span class="ff-pageno">${t.page}</span>
    </header>
    <div class="ff-page">
      <figure class="ff-panel">
        ${ROOTS}
        <div class="ff-ground"></div>
        <img src="${pangrove}" style="left:2%;bottom:12%;height:40%">
        <img src="${url(fawn.startled)}" style="right:2%;bottom:4%;height:58%">
        <span class="ff-sfx is-soft" style="right:2%;top:30%;transform:rotate(8deg)">${fawn.sound ?? "hm?!"}</span>
        <div class="ff-bubble" style="left:5%;right:5%;max-width:none;top:10%;--tail:22%;--who:var(--el-nature)">
          <span class="ff-who">Pangrove</span>${t.pangrove}
        </div>
      </figure>
      <figure class="ff-panel">
        ${ROOTS}
        <div class="ff-ground"></div>
        <img src="${terradon}" style="left:1%;bottom:10%;height:44%">
        <img src="${mossloth}" style="right:1%;bottom:10%;height:44%">
        <img src="${url(fawn.humming)}" style="left:31%;bottom:3%;height:54%">
        <div style="position:absolute;left:25%;top:43%;width:8%;transform:rotate(-14deg)">${note(fawn.glow)}</div>
        <div style="position:absolute;left:63%;top:44%;width:6%;transform:rotate(12deg)">${note(fawn.glow)}</div>
        <span class="ff-sfx is-soft" style="left:35%;top:38%">mmm…</span>
        <div class="ff-bubble" style="left:4%;top:9%;max-width:52%;--tail:18%;--who:var(--el-earth)">
          <span class="ff-who">Terradon</span>${t.terradon}
        </div>
        <div class="ff-bubble" style="right:4%;top:9%;max-width:34%;--tail:62%">
          <span class="ff-who">Mossloth</span>${t.mossloth}
        </div>
      </figure>
      <figure class="ff-panel is-burst">
        <div class="ff-ground"></div>
        <img src="${url(fawn.headbutt)}" style="left:0%;bottom:4%;height:52%">
        <img src="${you}" style="right:3%;bottom:9%;height:40%">
        <span class="ff-tag" style="right:6%;bottom:3%">${t.you}</span>
        <span class="ff-sfx is-do" style="left:14%;top:8%;transform:rotate(-8deg)">DO!</span>
      </figure>
    </div>`;
  document.body.append(el);
  await Promise.all([...el.querySelectorAll("img")].map((i) => i.decode()));
  await document.fonts.ready;
}
