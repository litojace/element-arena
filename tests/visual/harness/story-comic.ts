// MOCK ONLY (story design, never merged): one comic page of chapter 1 as it
// would sit on a phone, built in the real client's page: Poster's fonts and
// tokens, champions from the game's rig (story-rigs.ts) and its mood art
// (creature-design.ts), rocks from the Plaza's art kit (hub-art/gfx.ts).
import { renderPoses } from "./story-rigs";
import { creatureSvg, AVATAR_VIEWBOX } from "../../../apps/client/src/creature-design";
import { GFX } from "../../../apps/client/src/hub-art/gfx";

const TEXT = {
  en: {
    kicker: "Chapter 1",
    title: "A Mountain Doesn't Ask",
    page: "2 / 5",
    terradon: "Mmm… five more minutes… or fifty…",
    womb1: "Dug a tunnel just to say hi. Hi.",
    womb2: "You're new. New ones get a tussle. It's manners.",
    a: "Bring it.",
    b: "…Is the rock okay?",
    skip: "Skip",
    you: "You",
  },
  vi: {
    kicker: "Chương 1",
    title: "Núi Thì Không Nhờ Ai",
    page: "2 / 5",
    terradon: "Ừm… năm phút nữa… hay năm chục phút…",
    womb1: "Tui đào nguyên cái hầm để chào bạn. Chào.",
    womb2: "Mặt mới ha. Mặt mới là phải vờn một trận. Phép lịch sự đó.",
    a: "Chơi luôn.",
    b: "…Cục đá đó có sao hông?",
    skip: "Bỏ qua",
    you: "Bạn",
  },
} as const;

const CSS = `
:root[data-ui="poster"] .sc-comic {
  position: fixed; inset: 0; z-index: 99990;
  display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 8px;
  padding: max(10px, var(--safe-top, 0px)) calc(var(--safe-right, 0px) + 14px)
    max(10px, var(--safe-bottom, 0px)) calc(var(--safe-left, 0px) + 14px);
  background:
    radial-gradient(circle, rgba(13, 13, 15, 0.14) 1.3px, transparent 1.8px) 0 0 / 9px 9px,
    var(--paper);
  color: var(--ink);
  font-family: var(--font-body);
}
:root[data-ui="poster"] .sc-head { display: flex; align-items: center; gap: 10px; min-height: 30px; }
:root[data-ui="poster"] .sc-kicker {
  padding: 3px 8px 2px; background: var(--ink); color: var(--paper);
  font: 400 13px / 1.1 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase;
}
:root[data-ui="poster"] .sc-title {
  margin: 0; padding-top: 0.2em; color: var(--ink);
  font: 400 22px / 1.2 var(--font-display); letter-spacing: 0.03em; text-transform: uppercase;
}
:root[data-ui="poster"] .sc-pageno {
  margin-left: auto; font: 800 12px / 1 var(--font-body); font-variant-numeric: tabular-nums;
}
:root[data-ui="poster"] .sc-page {
  display: grid; grid-template-columns: 0.78fr 1.3fr 1fr; gap: 12px; min-height: 0;
}
:root[data-ui="poster"] .sc-panel {
  position: relative; margin: 0; overflow: hidden; min-width: 0;
  border: 4px solid var(--ink); box-shadow: 5px 5px 0 var(--ink);
  background:
    radial-gradient(circle, rgba(13, 13, 15, 0.16) 1.4px, transparent 1.9px) 0 0 / 8px 8px,
    linear-gradient(to bottom, color-mix(in oklab, var(--el-earth) 38%, var(--paper)) 0 62%,
      color-mix(in oklab, var(--el-earth) 78%, var(--paper)) 62%);
}
:root[data-ui="poster"] .sc-panel.is-burst {
  background:
    radial-gradient(circle, rgba(13, 13, 15, 0.16) 1.4px, transparent 1.9px) 0 0 / 8px 8px,
    repeating-conic-gradient(from -8deg at 56% 64%,
      color-mix(in oklab, var(--el-earth) 82%, var(--paper)) 0 11deg,
      color-mix(in oklab, var(--el-earth) 40%, var(--paper)) 11deg 22deg);
}
:root[data-ui="poster"] .sc-panel > img { position: absolute; display: block; }
:root[data-ui="poster"] .sc-panel > img.sc-actor { object-fit: contain; object-position: 50% 100%; }
:root[data-ui="poster"] .sc-panel > img.sc-actor:not([style*="width"]) { width: auto; }
:root[data-ui="poster"] .sc-hole {
  position: absolute; aspect-ratio: 4 / 1; border-radius: 50%;
  background: color-mix(in oklab, var(--el-earth) 30%, var(--ink)); border: 3px solid var(--ink);
}
:root[data-ui="poster"] .sc-ground {
  position: absolute; left: 0; right: 0; bottom: 0; height: 22%;
  background: color-mix(in oklab, var(--el-earth) 70%, var(--ink));
  border-top: 3px solid var(--ink);
}
:root[data-ui="poster"] .sc-sfx {
  position: absolute; font: 900 clamp(22px, 3.7vw, 34px) / 1 var(--font-body); font-style: italic; font-synthesis: style;
  color: var(--paper); -webkit-text-stroke: 7px var(--ink); paint-order: stroke fill;
  filter: drop-shadow(4px 4px 0 color-mix(in oklab, var(--el-earth) 55%, var(--ink)));
  letter-spacing: 0.01em; white-space: nowrap; padding: 6px 10px;
}
:root[data-ui="poster"] .sc-sfx.is-soft {
  font-size: clamp(16px, 2.4vw, 22px); color: var(--paper); -webkit-text-stroke: 5px var(--ink);
}
:root[data-ui="poster"] .sc-bubble {
  position: absolute; max-width: 86%; padding: 7px 10px 8px;
  background: var(--paper); color: var(--ink); border: 3px solid var(--ink);
  font: 700 13px / 1.3 var(--font-body);
}
:root[data-ui="poster"] .sc-bubble::before,
:root[data-ui="poster"] .sc-bubble::after {
  content: ""; position: absolute; left: var(--tail, 30%); width: 0; height: 0;
  border-style: solid; border-color: transparent;
}
:root[data-ui="poster"] .sc-bubble::before {
  bottom: -14px; margin-left: -12px; border-width: 14px 12px 0 12px; border-top-color: var(--ink);
}
:root[data-ui="poster"] .sc-bubble::after {
  bottom: -8px; margin-left: -8px; border-width: 9px 8px 0 8px; border-top-color: var(--paper);
}
:root[data-ui="poster"] .sc-who {
  position: absolute; left: -3px; top: -19px; padding: 2px 7px 1px;
  background: var(--el-earth); color: var(--ink); border: 3px solid var(--ink);
  font: 400 11px / 1.3 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase;
  white-space: nowrap;
}
:root[data-ui="poster"] .sc-tag {
  position: absolute; padding: 2px 7px 1px; background: var(--ink); color: var(--paper);
  font: 400 11px / 1.3 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase;
}
:root[data-ui="poster"] .sc-foot {
  display: flex; align-items: stretch; justify-content: space-between; gap: 12px; min-height: 44px;
}
:root[data-ui="poster"] .sc-btn {
  min-height: 44px; padding: 0 16px; border: 0; background: var(--ink); color: var(--paper);
  font: 400 15px / 1.2 var(--font-display); letter-spacing: 0.05em; text-transform: uppercase;
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
  display: inline-grid; place-items: center; white-space: nowrap;
}
:root[data-ui="poster"] .sc-replies { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
:root[data-ui="poster"] .sc-replies .sc-btn { text-transform: none; font: 800 14px / 1.2 var(--font-body); letter-spacing: 0; padding: 0 18px; }
:root[data-ui="poster"] .sc-replies .sc-btn::before { content: "▸"; margin-right: 8px; color: var(--gold); }
:root[data-ui="poster"] .sc-replies .sc-btn { grid-auto-flow: column; justify-content: center; }
`;

const svgUrl = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

export async function showComic(lang: "en" | "vi") {
  const t = TEXT[lang];
  const [terradon, wombolder, you] = await renderPoses(
    [
      { id: "terradon", move: "idle", t: 0.3 },
      { id: "wombolder", move: "victory", t: 0.5 },
      { id: "voltkit", move: "hurt", t: 0.15, dir: "right" },
    ],
    6,
  );
  const rocks = [3, 7, 11].map((sd) => GFX.rock(sd, 46).c.toDataURL());
  const close = svgUrl(
    creatureSvg("wombolder", "down", undefined, AVATAR_VIEWBOX, "happy"),
  );
  document.getElementById("story-mock-css")?.remove();
  const style = document.createElement("style");
  style.id = "story-mock-css";
  style.textContent = CSS;
  document.head.append(style);
  document.querySelector(".sc-comic")?.remove();
  const el = document.createElement("div");
  el.className = "sc-comic";
  el.lang = lang;
  el.innerHTML = `
    <header class="sc-head">
      <span class="sc-kicker">${t.kicker}</span>
      <h2 class="sc-title">${t.title}</h2>
      <span class="sc-pageno">${t.page}</span>
    </header>
    <div class="sc-page">
      <figure class="sc-panel">
        <div class="sc-ground"></div>
        <img src="${rocks[0]}" style="left:3%;bottom:13%;width:30%">
        <img src="${rocks[1]}" style="right:2%;bottom:14%;width:27%">
        <img class="sc-actor" src="${terradon}" style="left:18%;right:18%;bottom:9%;height:46%">
        <span class="sc-sfx is-soft" style="right:1%;bottom:47%;transform:rotate(-10deg)">Zzz</span>
        <div class="sc-bubble tail-down" style="left:6%;right:6%;max-width:none;top:11%;--tail:46%">
          <span class="sc-who">Terradon</span>${t.terradon}
        </div>
      </figure>
      <figure class="sc-panel is-burst">
        <div class="sc-ground"></div>
        <span class="sc-hole" style="right:7%;bottom:9%;width:42%"></span>
        <img src="${rocks[0]}" style="right:1%;bottom:27%;width:8%;transform:rotate(-25deg)">
        <img src="${rocks[1]}" style="right:49%;bottom:27%;width:6%;transform:rotate(15deg)">
        <img class="sc-actor" src="${wombolder}" style="right:6%;width:44%;bottom:12%;height:50%">
        <img class="sc-actor" src="${you}" style="left:4%;width:34%;bottom:8%;height:36%">
        <span class="sc-tag" style="left:5%;bottom:3%">${t.you}</span>
        <span class="sc-sfx" style="left:1%;bottom:50%;transform:rotate(-9deg)">KRUMP!</span>
        <div class="sc-bubble tail-down" style="right:4%;top:9%;--tail:66%">
          <span class="sc-who">Wombolder</span>${t.womb1}
        </div>
      </figure>
      <figure class="sc-panel">
        <img class="sc-actor" src="${close}" style="left:4%;right:4%;bottom:-3%;height:64%">
        <div class="sc-bubble tail-down" style="left:7%;right:7%;max-width:none;top:11%;--tail:46%">
          <span class="sc-who">Wombolder</span>${t.womb2}
        </div>
      </figure>
    </div>
    <footer class="sc-foot">
      <button type="button" class="sc-btn">${t.skip}</button>
      <div class="sc-replies">
        <button type="button" class="sc-btn">${t.a}</button>
        <button type="button" class="sc-btn">${t.b}</button>
      </div>
    </footer>`;
  document.body.append(el);
  await Promise.all(
    [...el.querySelectorAll("img")].map((i) => (i as HTMLImageElement).decode().catch(() => {})),
  );
  await document.fonts.ready;
}
