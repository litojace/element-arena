// The website's champion data, from the game's own code, so the site never
// says something the game doesn't (docs/website.md):
//
//   npx tsx apps/site/tools/gen-data.ts
//
// Writes apps/site/data/champions.json (stats, the basic attack, the three
// skills and the ultimate, featured skins) and the page's markup made from
// the game (index.html, between its markers). The skins' loops and stills
// are recorded from the fitting room (scripts/site-clips/skins.spec.ts,
// make-skin-clips.py). tests/unit/site.test.ts fails when the JSON no longer
// matches the game, so a balance change can't leave the site stale: run this
// again and commit.
import { shownBossWords } from "../../../packages/shared/src/boss-shown-names";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { siteChampions } from "./champion-data";
import { skillIconFile } from "./skill-icons";
import {
  CHAMPION_SKIN_BY_ID,
  COLLECTION_NAMES,
  LOOK_ITEM_BY_ID,
  MYTHIC_SHARDS,
  RARITY_NAMES,
} from "../../../packages/shared/src/shop";
import { CHARACTERS } from "../../../packages/shared/src/index";
import {
  PETS,
  PET_FAIR_NOTE,
  PET_POWERS,
  PET_SKINS,
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../../packages/shared/src/pets";
import { DENS, DEN_IDS } from "../../../packages/shared/src/lobby-dens";
import { WEEKEND_CUP } from "../../../packages/shared/src/weekend-cup";
import { CUP_FRAME } from "../../../packages/shared/src/journey";
import { GOLDEN_HOUR } from "../../../packages/shared/src/golden-hour";
import {
  ORB_SHOWER,
  PLAZA,
  PLAZA_PLACES,
  PLAZA_QUESTS,
} from "../../../packages/shared/src/plaza";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  RAID_REWARDS,
  type RaidBossId,
} from "../../../packages/shared/src/raid";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const champions = siteChampions();

mkdirSync(path.join(site, "data"), { recursive: true });
writeFileSync(
  path.join(site, "data/champions.json"),
  JSON.stringify(champions, null, 1) + "\n",
);
// Each move's icon, the game's own (skill-icons.ts).
mkdirSync(path.join(site, "img/skills"), { recursive: true });
for (const c of champions)
  for (const m of [c.basic, ...c.skills, c.ultimate])
    writeFileSync(
      path.join(site, `img/skills/${m.icon}.svg`),
      skillIconFile(m.name)!,
    );

console.log(
  `wrote ${champions.length} champions with ${champions.reduce((n, c) => n + c.skins.length, 0)} featured skins`,
);

// The roster's markup in index.html, between its markers: the page works
// (and search engines read it) before any script runs.
const ELEMENTS = [...new Set(champions.map((c) => c.element))];
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const cards = champions
  .map(
    (
      c,
    ) => `<li class="mon" data-el="${c.element}" style="--el: var(--el-${c.element.toLowerCase()})">
  <a class="mon-btn" href="#champion-${c.id}" data-champion="${c.id}">
    <div class="mon-art"><img src="img/creatures/${c.id}.svg" alt="" width="200" height="202" loading="lazy" /></div>
    <div class="mon-tx">
      <h3>${esc(c.name)}</h3>
      <p class="el">${c.element}</p>
    </div>
  </a>
</li>`,
  )
  .join("\n");
const chips = [
  `<button type="button" class="chip" data-filter="all" aria-pressed="true">All</button>`,
  ...ELEMENTS.map(
    (e) =>
      `<button type="button" class="chip" data-filter="${e}" aria-pressed="false" style="--el: var(--el-${e.toLowerCase()})"><span class="dot" aria-hidden="true"></span>${e}</button>`,
  ),
].join("\n");
const indexPath = path.join(site, "index.html");
let page = readFileSync(indexPath, "utf8");
for (const [name, html] of [
  ["roster", cards],
  ["chips", chips],
] as const)
  page = page.replace(
    new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`),
    `$1\n${html}$2`,
  );
writeFileSync(indexPath, page);

// The raid bosses (index.html, between the raids and bosses markers), in
// the Raid Hub's order, from the game's roster: every boss can be raided any
// day; Cragmuff comes first and the other six open after one clear of it
// (raidUnlocked in apps/client/src/screens/raid-hall-view.ts).
// How each boss's fight is framed (img/raids/<id>-fight-*, real fights from
// scripts/site-clips/scenes.spec.ts, make-scenes.py raids; owner, 4 Dec:
// "real, higher-resolution pictures for the raids"): the side the words sit
// on, how far across the picture the boss stands (kept in view where a
// narrower stage cuts its sides), and what the picture shows.
const RAID_ART: Record<
  RaidBossId,
  { side: "left" | "right"; face: number; alt: string }
> = {
  grumblecrag: {
    side: "right",
    face: 46,
    alt: "Cragmuff slams the ground inside a ring of red as the climbers dodge",
  },
  tidewyrm: {
    side: "left",
    face: 30,
    alt: "Crabalot, a coral hermit crab with a sandcastle on its back, throws up a ring of water in the middle of the court while its bubbles fly",
  },
  gloomshade: {
    side: "right",
    face: 40,
    alt: "Inkpurr, the cat in the ink pot, sends a wave of ink with claws and eyes racing across the floor at the climbers",
  },
  somnara: {
    side: "left",
    face: 30,
    alt: "Snoozaku, the moon that dozed off, opens one eye and roars out a ring of dream clouds",
  },
  prismatail: {
    side: "right",
    face: 40,
    alt: "Prismell, the mirror ball snail, flashes its shell inside a ring of rainbow crystals",
  },
  emberwing: {
    side: "left",
    face: 30,
    alt: "Lumiwick, the hot-air balloon, admires its toasted marshmallow above the lane it just set on fire",
  },
  "storm-twins": {
    side: "right",
    face: 52,
    alt: "The Storm Twins, two living umbrellas, stretch a rope of lightning between their crooks",
  },
};
const lineup = RAID_BOSS_ORDER.map((id) => RAID_BOSSES[id]);
/** How wide the raid stage's picture is drawn: the full width on a phone,
 * about three fifths of the band beside the words from 600 px. */
const RAID_SIZES = "(min-width: 1200px) 720px, (min-width: 600px) 62vw, 100vw";
const rewardsOf = (id: RaidBossId) =>
  RAID_REWARDS.filter((r) => r.boss === id).length;
// Filled stars in the boss's colour, empty ones as outlines in grey that
// still reads on ink (dimmed filled stars were 1.7:1); one picture with its
// difficulty as its name.
const stars = (n: number) =>
  `<p class="stars" role="img" aria-label="Difficulty ${n} of 3">${"★".repeat(n)}${n < 3 ? `<span>${"☆".repeat(3 - n)}</span>` : ""}</p>`;
const raidPanels = lineup
  .map(
    (
      b,
      i,
    ) => `<article class="raid" id="raid-${b.id}" role="tabpanel" aria-labelledby="pick-${b.id}" data-side="${RAID_ART[b.id].side}" style="--el: var(--el-${b.element.toLowerCase()}); --fx: ${RAID_ART[b.id].face}%"${i ? " hidden" : ""}>
  <picture class="raid-art">
    <source type="image/avif" srcset="img/raids/${b.id}-fight-960.avif 960w, img/raids/${b.id}-fight-1440.avif 1440w" sizes="${RAID_SIZES}" />
    <img src="img/raids/${b.id}-fight-960.webp" srcset="img/raids/${b.id}-fight-960.webp 960w, img/raids/${b.id}-fight-1440.webp 1440w" sizes="${RAID_SIZES}" alt="${esc(shownBossWords(`A raid on ${b.name} in the game: ${RAID_ART[b.id].alt}`))}" width="1440" height="960" loading="lazy" decoding="async" />
  </picture>
  <div class="raid-tx">
    <p class="raid-when">${i === 0 ? `<span class="start-tag">Start here</span>` : ""}${b.element} · ${rewardsOf(b.id)} rewards</p>
    ${stars(b.stars)}
    <h3>${esc(shownBossWords(b.name))}</h3>
    <p class="epithet">${esc(b.epithet)}</p>
    <p class="blurb">${esc(b.blurb)}</p>
    <div class="beat"><span>How to beat it</span><p class="trick">${esc(b.signature)}</p></div>
  </div>
</article>`,
  )
  .join("\n");
const raidTabs = lineup
  .map(
    (
      b,
      i,
    ) => `<button type="button" class="pick" role="tab" id="pick-${b.id}" aria-controls="raid-${b.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" style="--el: var(--el-${b.element.toLowerCase()})">
  <img src="img/bosses/${b.id}.webp" alt="" width="400" height="600" loading="lazy" decoding="async" />
  <span class="s" aria-hidden="true">${"★".repeat(b.stars)}</span><span class="n">${esc(shownBossWords(b.name))}</span>
</button>`,
  )
  .join("\n");
let page2 = readFileSync(indexPath, "utf8");
for (const [name, html] of [
  ["raids", raidPanels],
  ["bosses", raidTabs],
] as const)
  page2 = page2.replace(
    new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`),
    `$1\n${html}$2`,
  );
writeFileSync(indexPath, page2);

// The Shop spotlight (index.html, between the spotlight and picks markers):
// six pieces from the Shop's catalog (names, rarities, lines), each the
// fitting room's own stage playing it at 60 frames a second
// (scripts/site-clips/skins.spec.ts, make-skin-clips.py: media/skins/<id>.mp4,
// its poster and thumbnail in img/skins/). No prices: the website never
// names an amount of the game's money (owner, 27 Nov). The first piece is
// shown before any script runs.
// The newest piece first (16 Dec: Goldmend, every champion's second Mythical,
// #1273 and #1277), so the hero's New strip opens on it.
const SHOWCASE: [picture: string, item: string][] = [
  ["thunderglaze", "voltkit-goldmend"],
  ["cinder-medic", "pyranda-nova-vanguard"],
  ["storm-corsair", "voltkit-sky-pirates"],
  ["sun-sovereign", "sunbara-sun-dynasty"],
  ["hellforge", "cindrake-sunforged"],
  ["sky-curtain", "borealis-victory"],
];
const SLOT_NAMES: Record<string, string> = {
  aura: "Aura for every fighter",
  victory: "Victory for every fighter",
  entrance: "Entrance for every fighter",
  frame: "Portrait frame",
  colours: "Colors for every fighter",
};
/** The pause and play switch every stage carries (site.js). */
const MOTION_BUTTON = `<button type="button" class="motion" data-motion-toggle aria-label="Pause motion"><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></button>`;
const piecesOf = (list: [string, string][], noteFor?: (id: string) => string) =>
  list.map(([pic, id]) => {
    const skin = CHAMPION_SKIN_BY_ID[id];
    const look = LOOK_ITEM_BY_ID[id];
    const item = skin ?? look;
    if (!item) throw new Error(`showcase: no Shop item ${id}`);
    const kind = skin
      ? `${CHARACTERS[skin.champion].name} skin`
      : (SLOT_NAMES[look.slot] ?? look.slot);
    const set =
      item.collection && item.collection in COLLECTION_NAMES
        ? COLLECTION_NAMES[item.collection as keyof typeof COLLECTION_NAMES]
        : null;
    const note =
      skin && item.rarity === "mythical"
        ? // Void Shards (owner, 1 Dec; #813): no coins, no trial any more.
          `Unlocks with ${MYTHIC_SHARDS.need} of ${CHARACTERS[skin.champion].name}'s Void Shards, won in raids, the Spire and matches, then awakens as you keep winning.`
        : item.rarity === "legendary" && skin
          ? "Comes with its own entrance and victory."
          : "Every fighter can wear it.";
    // What its loop plays (scripts/site-clips/skin-clips.ts), for its description.
    const plays = skin ? "playing its victory" : "playing on Voltkit";
    return { pic, id, item, kind, set, note: noteFor?.(id) ?? note, plays };
  });
type Piece = ReturnType<typeof piecesOf>[number];
const pieces = piecesOf(SHOWCASE);
const spotsOf = (pieces: Piece[]) =>
  pieces
    .map(
      (
        x,
        i,
      ) => `<article class="spot r-${x.item.rarity}" id="spot-${x.pic}" role="tabpanel" aria-labelledby="pick-shop-${x.pic}"${i ? " hidden" : ""}>
  <div class="stage">
    <span class="stage-rays" aria-hidden="true"></span>
    <video muted loop playsinline preload="none" poster="img/skins/${x.id}.webp" width="720" height="720" aria-label="${esc(x.item.name)} in the game's fitting room, ${x.plays}"><source src="media/skins/${x.id}.mp4" type="video/mp4" /></video>
    <span class="stage-sparks" aria-hidden="true"></span>
    <span class="stage-slash" aria-hidden="true"></span>
    ${MOTION_BUTTON}
  </div>
  <div class="spot-tx">
    <p class="spot-r">${RARITY_NAMES[x.item.rarity]}${x.set ? ` · ${esc(x.set)}` : ""}</p>
    <h3>${esc(x.item.name)}</h3>
    <p class="spot-k">${esc(x.kind)}</p>
    <p class="spot-d">${esc(x.item.description)}</p>
    <p class="spot-note">${esc(x.note)}</p>
    <a class="btn btn-play spot-go" href="https://play.tussletails.com/">Try it on in the Shop</a>
  </div>
</article>`,
    )
    .join("\n");
const picksOf = (pieces: (Piece & { label?: string })[]) =>
  pieces
    .map(
      (
        x,
        i,
      ) => `<button type="button" class="shop-pick r-${x.item.rarity}" role="tab" id="pick-shop-${x.pic}" aria-controls="spot-${x.pic}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">
  <img src="img/skins/${x.id}-thumb.webp" alt="" width="384" height="384" loading="lazy" decoding="async" />
  <span>${esc(x.label ?? x.item.name)}</span>
</button>`,
    )
    .join("\n");
let page3 = readFileSync(indexPath, "utf8");
for (const [name, markup] of [
  ["spotlight", spotsOf(pieces)],
  ["picks", picksOf(pieces)],
] as const)
  page3 = page3.replace(
    new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`),
    `$1\n${markup}$2`,
  );
writeFileSync(indexPath, page3);

// The Plaza (index.html): a picture for each place on the Plaza's map,
// shown one at a time and turning on its own like the Shop's spotlight
// (owner, 29 Nov), between the places markers; its picker between the
// place-picks markers; three numbers from its rules between the plaza
// markers. Names and lines are the game's map card's (PLAZA_PLACES); the
// pictures are make-scenes.py's (img/plaza/<id>-*). No word of what a
// quest pays.
const placeAlt: Record<string, string> = {
  fountain:
    "Players around the Plaza's fountain waving and dancing as orbs fall in an Orb Shower",
  runway:
    "A player poses on the Runway's stage while the crowd below cheers, their name up on the big screen",
  photo:
    "A polaroid from the Photo Spot: Blaze with Rin and Kai, ready to save to the album",
  cafe: "Players at the Volt Boba truck, with its free drink sign",
  pitch: "Players and the ball on the Orb Ball field",
  track: "Runners in the Dash Track's lane at the start line",
  leader: "The TOP DASH board with this week's fastest laps beside the track",
  pond: "A player fishing from the dock as the bobber dips, two friends behind",
};
const places = PLAZA_PLACES.map((p, i) => {
  const lazy = i ? ' loading="lazy"' : "";
  return `<figure class="plaza-scene" id="place-${p.id}" role="tabpanel" aria-labelledby="pick-place-${p.id}"${i ? " hidden" : ""}>
  <picture>
    <source type="image/avif" srcset="img/plaza/${p.id}-640.avif 640w, img/plaza/${p.id}-1280.avif 1280w, img/plaza/${p.id}-1600.avif 1600w" sizes="(min-width: 900px) 760px, 100vw" />
    <img src="img/plaza/${p.id}-640.webp" srcset="img/plaza/${p.id}-640.webp 640w, img/plaza/${p.id}-1280.webp 1280w, img/plaza/${p.id}-1600.webp 1600w" sizes="(min-width: 900px) 760px, 100vw" alt="${esc(placeAlt[p.id] ?? p.blurb)}" width="1280" height="853"${lazy} decoding="async" />
  </picture>
  <figcaption><b>${esc(p.name)}</b><span>${esc(p.blurb)}</span></figcaption>
</figure>`;
}).join("\n");
const placePicks = PLAZA_PLACES.map(
  (p, i) =>
    `<button type="button" class="plaza-pick" role="tab" id="pick-place-${p.id}" aria-controls="place-${p.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><img src="img/plaza/${p.id}-thumb.webp" alt="" width="480" height="320" loading="lazy" decoding="async" /><span>${esc(p.pin ?? p.name)}</span></button>`,
).join("\n");
const plazaFacts = `<li><b>${PLAZA.capacity}</b><span>players in each Plaza</span></li>
<li><b>${ORB_SHOWER.everyMs / 60_000}</b><span>min between Orb Showers</span></li>
<li><b>${PLAZA_QUESTS.length}</b><span>quests every day</span></li>`;
let page4 = readFileSync(indexPath, "utf8");
for (const [name, markup] of [
  ["places", places],
  ["place-picks", placePicks],
  ["plaza", plazaFacts],
] as const)
  page4 = page4.replace(
    new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`),
    `$1\n${markup}$2`,
  );
writeFileSync(indexPath, page4);

// ---------- Round 7 (owner, 4 Dec: fewer screens, promote what's new) ----------
// The tab rows, the "New" strip, the Weekend Cup's panel and the Shop's
// heritage sets, pets and dens, all from the game's own data. A tab's
// panel is the element with the id it names; site.js opens the tab a link
// to that id points at.
const NEW_TAG = `<span class="tab-new">New</span>`;
const tabs = (
  prefix: string,
  list: [id: string, label: string, isNew?: boolean][],
) =>
  list
    .map(
      ([id, label, isNew], i) =>
        `<button type="button" class="tab" role="tab" id="tab-${id}" aria-controls="${id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-tabs="${prefix}"><span>${esc(label)}</span>${isNew ? NEW_TAG : ""}</button>`,
    )
    .join("\n");
const wayTabs = tabs("ways", [
  ["duels", "Duels"],
  ["teams", "2v2"],
  ["ffa", "Free-for-all"],
  ["cup", "Weekend Cup", true],
  ["raids", "Raids"],
  ["spire", "Spire"],
  ["plaza", "Plaza"],
]);
// New since 14 Dec: Goldmend, the second Mythical (Skins), and Mythical pets.
const shopTabs = tabs("shop", [
  ["skins", "Skins", true],
  ["heritage", "Heritage sets"],
  ["pets", "Pets", true],
  ["dens", "Dens"],
]);

// Golden Hour's days and hours, Pacific (never a weekday's full name: the
// page names no day, site.test.ts).
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const hour12 = (h: number) => `${h % 12 || 12}${h < 12 ? " AM" : " PM"}`;
const goldenDays = GOLDEN_HOUR.days.map((d) => SHORT_DAYS[d]);
const goldenWhen = `${goldenDays.slice(0, -1).join(", ")} and ${goldenDays.at(-1)}, ${hour12(GOLDEN_HOUR.start).replace(" PM", "")} to ${hour12(GOLDEN_HOUR.end)} Pacific`;
// The Weekend Cup (#859): its rules from WEEKEND_CUP. Never what it pays in
// coins or shards (owner, 27 Nov); the title is a thing, not an amount.
const cup = `<div class="way way-cup" id="cup" role="tabpanel" aria-labelledby="tab-cup" hidden>
  <div class="cup-board">
    <p class="cup-k" aria-hidden="true">Weekend Cup</p>
    <figure class="cup-frame">
      <span class="cup-face"><img src="img/creatures/halcyra.svg" alt="" width="200" height="202" loading="lazy" decoding="async" /></span>
      <img class="cup-ring" src="img/cup/ring.svg" alt="" width="140" height="140" loading="lazy" decoding="async" />
      <img class="cup-trophy" src="img/cup/trophy.svg" alt="" width="40" height="36" loading="lazy" decoding="async" />
      <figcaption class="vh">${esc(CUP_FRAME.name)}: ${esc(CUP_FRAME.description)}</figcaption>
    </figure>
    <ol class="cup-rows" aria-hidden="true">
      <li><b>1</b><span>${esc(WEEKEND_CUP.title)}</span><i></i></li>
      <li><b>2</b><span></span><i></i></li>
      <li><b>3</b><span></span><i></i></li>
    </ol>
  </div>
  <div class="way-tx">
    <p class="count">Golden Hour</p>
    <h3>Weekend Cup</h3>
    <p>Every match against real players in Golden Hour (${esc(goldenWhen)}) counts for the weekend table: ${WEEKEND_CUP.win} points for a win, ${WEEKEND_CUP.loss} for a loss. Play ${WEEKEND_CUP.minMatches} to get on the board, the top ${WEEKEND_CUP.shown} show in Ranks, and #1 takes the title ${esc(WEEKEND_CUP.title)} plus the ${esc(CUP_FRAME.name)}: gold laurels, a red ribbon and the Cup on top. Only the Cup gives it, so it's lowkey iconic.</p>
  </div>
</div>`;

// The heritage sets: one Legendary skin for every champion in each, and one
// figure of each set on the website's stage (skins.spec.ts HERITAGE).
export const HERITAGE: [set: string, item: string, culture: string][] = [
  ["hon-viet", "halcyra-hon-viet", "Vietnamese"],
  ["wa-no-kokoro", "auralynx-wa-no-kokoro", "Japanese"],
  ["arirang", "mystowl-arirang", "Korean"],
  ["hua-yun", "cindrake-hua-yun", "Chinese"],
  ["alma-mexicana", "coilemur-alma-mexicana", "Mexican"],
];
const setSize = (set: string) =>
  Object.values(CHAMPION_SKIN_BY_ID).filter((k) => k.collection === set).length;
const heritagePieces = piecesOf(
  HERITAGE.map(([set, id]) => [set, id]),
  (id) => {
    const [set, , culture] = HERITAGE.find((h) => h[1] === id)!;
    return `${culture} heritage, made with love: ${setSize(set)} figures, 1 for every champion, each with its own story.`;
  },
).map((p) => ({ ...p, label: p.set ?? p.item.name }));
const heritage = `<div class="shop-panel" id="heritage" role="tabpanel" aria-labelledby="tab-heritage" hidden>
  <div class="shop-show">
    <div class="spot-wrap">
${spotsOf(heritagePieces)}
    </div>
    <div class="shop-picks shop-picks-5" role="tablist" aria-label="Heritage sets">
${picksOf(heritagePieces)}
    </div>
  </div>
</div>`;

// Pets (#843 to #852): three species, each with a power and its own skins.
// Pictures: scripts/site-clips/extras.spec.ts (PET_SHOWCASE), make-scenes.py.
const PET_SHOWCASE: Record<string, string> = {
  sproutling: "pet-sproutling-worldseed",
  quillpup: "pet-quillpup-cometking",
  shellkin: "pet-shellkin-leviathan",
};
const petLooks = PET_SKINS.length + PET_SPECIES_IDS.length;
const petPanels = PET_SPECIES_IDS.map((sp, i) => {
  const skin = PET_SKIN_BY_ID[PET_SHOWCASE[sp]];
  const power = PET_POWERS[PETS[sp].power];
  return `<figure class="plaza-scene pet-scene" id="pet-${sp}" role="tabpanel" aria-labelledby="pick-pet-${sp}"${i ? " hidden" : ""}>
  <picture>
    <source type="image/avif" srcset="img/pets/${sp}-640.avif 640w, img/pets/${sp}-1280.avif 1280w" sizes="(min-width: 1180px) 680px, (min-width: 900px) 58vw, (min-width: 760px) 54vw, 100vw" />
    <img src="img/pets/${sp}-640.webp" srcset="img/pets/${sp}-640.webp 640w, img/pets/${sp}-1280.webp 1280w" sizes="(min-width: 1180px) 680px, (min-width: 900px) 58vw, (min-width: 760px) 54vw, 100vw" alt="${esc(`${PETS[sp].name} in ${skin.name}, on the Shop's Pets stage`)}" width="1280" height="853" loading="lazy" decoding="async" />
  </picture>
  <figcaption><b>${esc(PETS[sp].name)}</b><span>${esc(PETS[sp].blurb)} Power: ${esc(power.name)}.</span></figcaption>
</figure>`;
}).join("\n");
const petPicks = PET_SPECIES_IDS.map(
  (sp, i) =>
    `<button type="button" class="plaza-pick" role="tab" id="pick-pet-${sp}" aria-controls="pet-${sp}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><img src="img/pets/${sp}-thumb.webp" alt="" width="480" height="320" loading="lazy" decoding="async" /><span>${esc(PETS[sp].name)}</span></button>`,
).join("\n");
const pets = `<div class="shop-panel" id="pets" role="tabpanel" aria-labelledby="tab-pets" hidden>
  <div class="extra">
    <div class="extra-tx">
      <h3>A pet at your side</h3>
      <p>A tiny sidekick follows your champion into battle and around the Plaza, joins your emotes and dances when your side takes a round. ${PET_SPECIES_IDS.length} kinds, ${petLooks} looks to dress them in, and a free day to try each one. A Mythical look brings its own entrance, aura and signature move.</p>
      <p class="extra-note">${esc(PET_FAIR_NOTE)}</p>
    </div>
    <div class="plaza-show pet-show">
      <div class="plaza-stage">
${petPanels}
      </div>
      <div class="plaza-picks plaza-picks-3" role="tablist" aria-label="Pets">
${petPicks}
      </div>
    </div>
  </div>
</div>`;

// Dens (#868): the room behind your party on the Lobby's stage.
const denCount = (kind: string) =>
  DEN_IDS.filter((d) => DENS[d].unlock.kind === kind).length;
const denPanels = DEN_IDS.map(
  (
    d,
    i,
  ) => `<figure class="plaza-scene den-scene" id="den-${d}" role="tabpanel" aria-labelledby="pick-den-${d}"${i ? " hidden" : ""}>
  <picture>
    <source type="image/avif" srcset="img/dens/${d}-640.avif 640w, img/dens/${d}-1280.avif 1280w" sizes="(min-width: 1180px) 680px, (min-width: 900px) 58vw, (min-width: 760px) 54vw, 100vw" />
    <img src="img/dens/${d}-640.webp" srcset="img/dens/${d}-640.webp 640w, img/dens/${d}-1280.webp 1280w" sizes="(min-width: 1180px) 680px, (min-width: 900px) 58vw, (min-width: 760px) 54vw, 100vw" alt="${esc(`The Lobby in the ${DENS[d].name} den`)}" width="1280" height="853" loading="lazy" decoding="async" />
  </picture>
  <figcaption><b>${esc(DENS[d].name)}</b><span>${DENS[d].unlock.kind === "free" ? "Free" : DENS[d].unlock.kind === "level" ? `Opens at level ${(DENS[d].unlock as { level: number }).level}` : "In the Shop"}</span></figcaption>
</figure>`,
).join("\n");
const denPicks = DEN_IDS.map(
  (d, i) =>
    `<button type="button" class="plaza-pick" role="tab" id="pick-den-${d}" aria-controls="den-${d}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><img src="img/dens/${d}-thumb.webp" alt="" width="480" height="320" loading="lazy" decoding="async" /><span>${esc(DENS[d].name)}</span></button>`,
).join("\n");
const dens = `<div class="shop-panel" id="dens" role="tabpanel" aria-labelledby="tab-dens" hidden>
  <div class="extra">
    <div class="extra-tx">
      <h3>A den of your own</h3>
      <p>Pick the room your Lobby chills in. ${DEN_IDS.length} dens: ${denCount("free")} free, ${denCount("level")} that unlock as you level up and ${denCount("coins")} more in the Shop. Your party hangs in the leader's den.</p>
    </div>
    <div class="plaza-show den-show">
      <div class="plaza-stage">
${denPanels}
      </div>
      <div class="plaza-picks" role="tablist" aria-label="Dens">
${denPicks}
      </div>
    </div>
  </div>
</div>`;

// The "New" strip under the hero's buttons: what changed lately, each a
// link to where the page shows it. Only what is merged on main. 16 Dec:
// Goldmend (the Shop spotlight opens on one), Mythical pets, the Plaza for
// PLAZA.capacity; the Weekend Cup (4 Dec) left so the strip stays two rows
// on a phone held upright (website.spec.ts, "the first screen").
const newItems = [
  ["#skins", "Goldmend Mythicals"],
  ["#pets", "Mythical pets"],
  ["#plaza", `Plaza for ${PLAZA.capacity}`],
  ["#ffa", "Roulette"],
] as const;
const newList = newItems
  .map(([href, label]) =>
    href
      ? `<li><a href="${href}">${esc(label)}</a></li>`
      : `<li><span>${esc(label)}</span></li>`,
  )
  .join("\n");

let page5 = readFileSync(indexPath, "utf8");
for (const [name, markup] of [
  ["way-tabs", wayTabs],
  ["shop-tabs", shopTabs],
  ["cup", cup],
  ["extras", [heritage, pets, dens].join("\n")],
  ["new", newList],
] as const) {
  const re = new RegExp(
    `(<!-- ${name}:start -->)[\\s\\S]*?(\\s*<!-- ${name}:end -->)`,
  );
  if (!re.test(page5)) throw new Error(`index.html: no ${name} markers`);
  page5 = page5.replace(re, `$1\n${markup}$2`);
}
writeFileSync(indexPath, page5);
