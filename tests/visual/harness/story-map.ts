// MOCK ONLY (story design, never merged): the world map, as a screen of the
// Raids and Spire family: the game's own masthead classes (raid-screen.css,
// play-modes.css), its Back, its tabs and its gold button, the Keepers'
// splash art (art/raid-splash) in the roster's colours (raid-roster.ts),
// and two champions' avatars (fighter-art.ts).
import { RAID_BOSSES, type RaidBossId } from "../../../packages/shared/src/raid-roster";
import { menuIcon } from "../../../apps/client/src/menu-icons";
import { fighterAvatar } from "../../../apps/client/src/fighter-art";
import crag from "../../../apps/client/src/art/raid-splash/grumblecrag-thumb.webp";
import tide from "../../../apps/client/src/art/raid-splash/tidewyrm-thumb.webp";
import ink from "../../../apps/client/src/art/raid-splash/gloomshade-thumb.webp";
import snooze from "../../../apps/client/src/art/raid-splash/somnara-thumb.webp";
import prism from "../../../apps/client/src/art/raid-splash/prismatail-thumb.webp";
import lumi from "../../../apps/client/src/art/raid-splash/emberwing-thumb.webp";
import twins from "../../../apps/client/src/art/raid-splash/storm-twins-thumb.webp";

const TEXT = {
  en: {
    kicker: "STORY",
    title: "The Eighth Note",
    map: "Map",
    book: "Notebook",
    plaza: "Plaza",
    spire: "The Spire",
    regions: ["Stonewool Vale", "Pearlwater Shallows", "Inkwell Gardens", "Dozy Heights", "Prism Promenade", "Candlewax Peaks", "Coilworks", "???"],
    chapter: "Chapter 1 · Earth",
    name: "A Mountain Doesn't Ask",
    leads: "With Wombolder and Terradon",
    rows: ["Stars", "Side quests", "Amber chips"],
    go: "Continue",
    next: "Next",
    quest: "Don't Wake the Mountain",
    all: "All stars",
    locked: "Clear chapter 1 to open",
  },
  vi: {
    kicker: "CỐT TRUYỆN",
    title: "Nốt Thứ Tám",
    map: "Bản đồ",
    book: "Sổ tay",
    plaza: "Plaza",
    spire: "Spire",
    regions: ["Thung Lũng Len Đá", "Đầm Ngọc Trai", "Vườn Nghiên Mực", "Đỉnh Lim Dim", "Đại Lộ Lăng Kính", "Núi Sáp Nến", "Xưởng Cuộn Dây", "???"],
    chapter: "Chương 1 · Đất",
    name: "Núi Thì Không Nhờ Ai",
    leads: "Cùng Wombolder và Terradon",
    rows: ["Sao", "Nhiệm vụ phụ", "Mảnh hổ phách"],
    go: "Chơi tiếp",
    next: "Tiếp theo",
    quest: "Đừng Đánh Thức Ngọn Núi",
    all: "Tổng sao",
    locked: "Qua chương 1 để mở",
  },
} as const;

const ORDER: [RaidBossId, string][] = [
  ["grumblecrag", crag],
  ["tidewyrm", tide],
  ["gloomshade", ink],
  ["somnara", snooze],
  ["prismatail", prism],
  ["emberwing", lumi],
  ["storm-twins", twins],
];
/** Where each region sits on the map, in percent of the map's box. */
const AT: [number, number][] = [
  [15, 68],
  [9, 33],
  [22, 16],
  [42, 8],
  [62, 17],
  [83, 33],
  [88, 66],
  [68, 82],
];

const CSS = `
:root[data-ui="poster"] .sm-screen { --mode-story: #a6e06e; --rs: var(--mode-story); }
/* The mode's own colour on its tag (one thing, one colour); gold stays for Continue. */
:root[data-ui="poster"] .sm-screen .sm-kicker { background: var(--mode-story); color: var(--ink); }
:root[data-ui="poster"] .sm-page {
  position: absolute; top: max(10px, var(--safe-top, 0px)); bottom: max(10px, var(--safe-bottom, 0px));
  left: calc(var(--safe-left, 0px) + 12px); right: calc(var(--safe-right, 0px) + 12px);
  display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 14px; font-family: var(--font-body);
}
:root[data-ui="poster"] .sm-total {
  position: absolute; left: 0; bottom: 0; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px;
  background: var(--ink); color: var(--gold); box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.45);
  font: 800 13px / 1 var(--font-body); font-variant-numeric: tabular-nums;
}
:root[data-ui="poster"] .sm-total span { color: var(--paper); font-weight: 700; }
:root[data-ui="poster"] .sm-next { align-self: end; display: grid; gap: 1px; font: 700 12px / 1.3 var(--font-body); }
:root[data-ui="poster"] .sm-next span { color: var(--head-dim); }
:root[data-ui="poster"] .sm-next b { font: 400 13px / 1.25 var(--font-display); letter-spacing: 0.04em; text-transform: uppercase; padding-top: 0.15em; }
:root[data-ui="poster"] .sm-star {
  width: 15px; height: 15px; background: var(--gold); flex: none;
  clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
}
:root[data-ui="poster"] .sm-body { display: grid; grid-template-columns: minmax(0, 1fr) 236px; gap: 12px; min-height: 0; }
:root[data-ui="poster"] .sm-map { position: relative; min-width: 0; }
:root[data-ui="poster"] .sm-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
:root[data-ui="poster"] .sm-stop {
  position: absolute; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 3px;
  width: 104px; padding: 0; border: 0; background: none; color: var(--paper);
}
:root[data-ui="poster"] .sm-disc {
  position: relative; width: 56px; height: 56px; border-radius: 50%; overflow: hidden;
  border: 4px solid var(--k); box-shadow: 0 0 0 3px var(--ink), 4px 5px 0 3px rgba(0, 0, 0, 0.45);
  background: var(--ink-2);
}
:root[data-ui="poster"] .sm-disc img { width: 100%; height: 100%; object-fit: cover; object-position: var(--pos, 50% 40%); display: block; }
:root[data-ui="poster"] .sm-stop.is-here .sm-disc { box-shadow: 0 0 0 3px var(--ink), 0 0 0 7px var(--paper), 4px 5px 0 7px rgba(0, 0, 0, 0.45); }
:root[data-ui="poster"] .sm-stop.is-locked .sm-disc img { filter: grayscale(1) brightness(0.55); }
:root[data-ui="poster"] .sm-stop.is-locked .sm-disc { border-color: var(--ink-3); }
:root[data-ui="poster"] .sm-lock {
  position: absolute; inset: 0; display: grid; place-items: center; color: var(--paper);
}
:root[data-ui="poster"] .sm-lock svg { width: 22px; height: 22px; }
:root[data-ui="poster"] .sm-q { position: absolute; inset: 0; display: grid; place-items: center; font: 400 26px / 1 var(--font-display); color: var(--paper); }
:root[data-ui="poster"] .sm-name {
  padding: 0.25em 6px 1px; background: var(--ink); color: var(--paper); max-width: 104px;
  font: 400 10.5px / 1.2 var(--font-display); letter-spacing: 0.04em; text-transform: uppercase; text-align: center;
}
:root[data-ui="poster"] .sm-stop.is-here .sm-name { background: var(--paper); color: var(--ink); margin-top: 7px; }
:root[data-ui="poster"] .sm-count { display: inline-flex; align-items: center; gap: 4px; color: var(--gold); font: 800 11px / 1 var(--font-body); font-variant-numeric: tabular-nums; text-shadow: var(--bare-word-edge); }
:root[data-ui="poster"] .sm-count .sm-star { width: 11px; height: 11px; }
:root[data-ui="poster"] .sm-mark {
  position: absolute; transform: translate(-50%, -50%); padding: 0.25em 7px 1px; background: var(--ink); color: var(--paper);
  font: 400 10.5px / 1.2 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap;
}
:root[data-ui="poster"] .sm-card {
  display: grid; grid-template-rows: auto auto auto auto minmax(0, 1fr) auto; gap: 7px; padding: 12px 12px 12px;
  background: var(--board-dots), var(--board); color: var(--paper); border-top: 4px solid var(--el-earth);
  box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.45); min-height: 0;
}
:root[data-ui="poster"] .sm-card small {
  justify-self: start; padding: 3px 6px 1px; background: var(--el-earth); color: var(--ink);
  font: 400 10px / 1.4 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase;
}
:root[data-ui="poster"] .sm-card h3 { margin: 0; padding-top: 0.2em; font: 400 20px / 1.15 var(--font-display); letter-spacing: 0.03em; text-transform: uppercase; }
:root[data-ui="poster"] .sm-leads { display: flex; align-items: center; gap: 8px; font: 700 12px / 1.3 var(--font-body); color: var(--head-dim); }
:root[data-ui="poster"] .sm-leads svg { width: 38px; height: 38px; flex: none; background: var(--el-earth); border: 2px solid var(--ink); }
:root[data-ui="poster"] .sm-rows { display: grid; align-content: start; gap: 4px; margin: 0; padding: 0; list-style: none; font: 700 12px / 1.3 var(--font-body); }
:root[data-ui="poster"] .sm-rows li { display: flex; justify-content: space-between; gap: 8px; }
:root[data-ui="poster"] .sm-rows b { font-weight: 800; font-variant-numeric: tabular-nums; }
:root[data-ui="poster"] .sm-rows li:first-child b { color: var(--gold); }
:root[data-ui="poster"] .sm-card .ui-btn { justify-self: stretch; min-height: 44px; }
`;

export async function showMap(lang: "en" | "vi") {
  const t = TEXT[lang];
  document.getElementById("story-mock-css")?.remove();
  const style = document.createElement("style");
  style.id = "story-mock-css";
  style.textContent = CSS;
  document.head.append(style);
  document.querySelectorAll(".sm-screen").forEach((e) => e.remove());
  const el = document.createElement("div");
  el.className = "raid-screen is-instant sm-screen";
  el.lang = lang;
  const colors = ORDER.map(([id]) => RAID_BOSSES[id].color);
  // The trail through the eight stops, and the Spire in the middle: seven
  // bands, bottom to top, in the Keepers' colours (the Spire's own order).
  const trail = [[50, 92], ...AT].map(([x, y]) => `${x},${y}`).join(" ");
  const bands = colors
    .map((c, i) => {
      const y0 = 66 - i * 4.4,
        w0 = 4.6 - i * 0.42,
        w1 = 4.6 - (i + 1) * 0.42;
      return `<polygon points="${50 - w0},${y0} ${50 + w0},${y0} ${50 + w1},${y0 - 4.4} ${50 - w1},${y0 - 4.4}" fill="${c}" stroke="#0d0d0f" stroke-width="0.7" vector-effect="non-scaling-stroke"/>`;
    })
    .join("");
  const stops = AT.map(([x, y], i) => {
    const boss = ORDER[i];
    const state = i === 0 ? "is-here" : "is-locked";
    const inner = boss
      ? `<img src="${boss[1]}" alt="">${i ? `<span class="sm-lock">${menuIcon("lock")}</span>` : ""}`
      : `<span class="sm-q">?</span>`;
    const k = boss ? colors[i] : "var(--ink-3)";
    return `<button type="button" class="sm-stop ${state}" style="left:${x}%;top:${y}%;--k:${k}">
      <span class="sm-disc">${inner}</span>
      <span class="sm-name">${t.regions[i]}</span>
      ${i === 0 ? `<span class="sm-count"><i class="sm-star"></i>7 / 30</span>` : ""}
    </button>`;
  }).join("");
  el.innerHTML = `
    <div class="sm-page">
      <header class="rs-head">
        <div class="rs-lead">
          <button type="button" class="rs-back is-leave" aria-label="Back">${menuIcon("back")}</button>
          <div class="pm-heading rs-heading"><span class="pm-kicker sm-kicker">${t.kicker}</span><h2 class="pm-title rs-title">${t.title}</h2></div>
        </div>
        <div class="rs-switch"><div class="pm-tabs" role="group">
          <button type="button" aria-pressed="true">${t.map}</button><button type="button" aria-pressed="false">${t.book}</button>
        </div></div>
      </header>
      <div class="sm-body">
        <div class="sm-map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points="${trail}" fill="none" stroke="#0d0d0f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
            <polyline points="${trail}" fill="none" stroke="#f4ead5" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
            ${bands}
            <polygon points="${50 - 1.66},35.2 ${50 + 1.66},35.2 50,27" fill="#f4ead5" stroke="#0d0d0f" stroke-width="0.7" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="sm-mark" style="left:50%;top:72%">${t.spire}</span>
          <span class="sm-mark" style="left:50%;top:95%">${t.plaza}</span>
          ${stops}
          <div class="sm-total"><span>${t.all}</span><i class="sm-star"></i>7 / 225</div>
        </div>
        <aside class="sm-card">
          <small>${t.chapter}</small>
          <h3>${t.name}</h3>
          <div class="sm-leads">${fighterAvatar("wombolder", "sm-w")}${fighterAvatar("terradon", "sm-t")}<span>${t.leads}</span></div>
          <ul class="sm-rows">
            <li><span>${t.rows[0]}</span><b>7 / 30</b></li>
            <li><span>${t.rows[1]}</span><b>1 / 4</b></li>
            <li><span>${t.rows[2]}</span><b>3 / 8</b></li>
          </ul>
          <div class="sm-next"><span>${t.next}</span><b>${t.quest}</b></div>
          <button type="button" class="ui-btn is-primary"><span>${t.go}</span></button>
        </aside>
      </div>
    </div>`;
  document.body.append(el);
  await Promise.all(
    [...el.querySelectorAll("img")].map((i) => (i as HTMLImageElement).decode().catch(() => {})),
  );
  await document.fonts.ready;
}
