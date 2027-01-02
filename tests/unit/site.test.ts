import { shownBossWords } from "../../packages/shared/src/boss-shown-names";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  RAID_REWARDS,
} from "../../packages/shared/src/raid";
import { APP_STORE_ID, APP_STORE_URL } from "../../apps/server/src/app-store";
import { fighterStats } from "../../apps/client/src/screens/roster-view";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { attackRange } from "../../apps/client/src/screens/fighter-facts";
import {
  siteChampions,
  type SiteChampion,
} from "../../apps/site/tools/champion-data";
import { APPLE_CREDIT } from "../../apps/site/tools/site-locales";
import { skillIconFile } from "../../apps/site/tools/skill-icons";
import {
  ORB_SHOWER,
  PLAZA,
  PLAZA_PLACES,
  PLAZA_QUESTS,
} from "../../packages/shared/src/plaza";
import {
  CHAMPION_SKINS,
  COLLECTION_NAMES,
  LOOK_ITEMS,
  itemListPrice,
} from "../../packages/shared/src/shop";
import {
  SHOP_PRICES,
  SHOP_PRICES_1X,
} from "../../packages/shared/src/shop-prices";
import { PETS, PET_SPECIES_IDS } from "../../packages/shared/src/pets";
import { DENS, DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { WEEKEND_CUP } from "../../packages/shared/src/weekend-cup";
import { CUP_FRAME } from "../../packages/shared/src/journey";
import { CLIPS } from "../../scripts/site-clips/skin-clips";

/** A skin loop and its pictures (scripts/site-clips/skins.spec.ts). */
function expectLoop(name: string) {
  const loop = path.join(SITE, `media/skins/${name}.mp4`);
  expect(existsSync(loop), `${name}.mp4`).toBe(true);
  // One loop downloads at a time; this keeps each a phone's quick fetch.
  expect(statSync(loop).size, `${name}.mp4`).toBeLessThan(900_000);
  for (const f of [`${name}.webp`, `${name}-thumb.webp`])
    expect(existsSync(path.join(SITE, "img/skins", f)), f).toBe(true);
}

// The website (docs/website.md): a static page with no build, so these
// checks stand in for one. Every file it links exists, it leads into the
// game, it uses only the game's own names, and its facts match the game.
const SITE = path.resolve(__dirname, "../../apps/site");
// Whitespace between and inside tags folded, so the checks don't depend on
// how Prettier wraps the markup.
const html = readFileSync(path.join(SITE, "index.html"), "utf8")
  .replace(/\s+/g, " ")
  .replace(/> </g, "><")
  .replace(/" \/>/g, '"/>');
const css = readFileSync(path.join(SITE, "site.css"), "utf8");
const GAME = "https://play.tussletails.com/";
/** The game's Instagram (docs/instagram.md). */
const INSTAGRAM = "https://www.instagram.com/tussletails/";

/** The site's config (tools/write-config.mjs): written at deploy, not in the repo. */
const DEPLOY_CONFIG = "/config.js";

const flatHtml = () =>
  html.replace(/>\s+/g, ">").replace(/\s+</g, "<").replace(/\s+>/g, ">");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("website", () => {
  it("every local file the page or its styles use exists", () => {
    const refs = [
      ...[...html.matchAll(/(?:src|href|poster)="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)].flatMap((m) =>
        m[1].split(",").map((s) => s.trim().split(/\s+/)[0]),
      ),
      ...[...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]),
    ]
      .filter((r) => !/^(https?:|mailto:|#)/.test(r))
      // Written at deploy by tools/write-config.mjs, never committed.
      .filter((r) => r !== DEPLOY_CONFIG);
    expect(refs.length).toBeGreaterThan(40);
    for (const r of refs)
      expect(existsSync(path.join(SITE, r.replace(/^\//, ""))), r).toBe(true);
  });

  // Apple's artwork licence: the files exactly as Apple gave them (the
  // owner's download, 21 Dec 2026), never edited, recolored or redrawn. A
  // new download from Apple brings new sums.
  it("shows Apple's own badge, unchanged, once a page, with the credit line", () => {
    const APPLE_BADGES = {
      en: "a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f",
      es: "f5c911a6fb1861e0ba1007be5aa84162e8bc13ab6eebf953723ea3b282817be9",
      ja: "988fe0a48015c5a56dac88172487a1f5cda96340b34d80fd94312d02e9f67865",
      ko: "fc82d5344d0f2919a7ae697e677fc9c62872f1ee47bd70e24a581245423de9c1",
      vi: "2389eefe10dfd8fbe777ef22814458620e88d23a25696159272aca23c70ebbc3",
      "zh-Hans":
        "65191b2d1182a194e510b27c9985b1367b60ed6ef565f86fc492f585a27bc932",
    };
    for (const [lang, sum] of Object.entries(APPLE_BADGES)) {
      const file = readFileSync(
        path.join(SITE, `badges/app-store-${lang}.svg`),
      );
      expect(createHash("sha256").update(file).digest("hex"), lang).toBe(sum);
      const home = readFileSync(
        path.join(SITE, lang === "en" ? "" : lang, "index.html"),
        "utf8",
      );
      const shown = [...home.matchAll(/src="([^"]*badges\/[^"]+)"/g)];
      expect(shown.map((m) => m[1])).toEqual([
        `${lang === "en" ? "" : "../"}badges/app-store-${lang}.svg`,
      ]);
      // In the hero, the page's first screen (owner, 22 Dec 2026).
      const hero = home.slice(
        home.indexOf('<section class="hero"'),
        home.indexOf('<section class="band" id="champions"'),
      );
      expect(hero, lang).toContain(shown[0][1]);
      expect(home.replace(/\s+/g, " ").split(APPLE_CREDIT)).toHaveLength(2);
    }
  });

  // Gold is the device's main action: the App Store on an iPhone or iPad,
  // where only that device sees it, and the game everywhere else.
  it("every gold button leads into the game, or an iPhone to the App Store", () => {
    const gold = [...html.matchAll(/<a\s[^>]*class="btn btn-play[^>]*>/g)].map(
      ([tag]) => ({
        href: tag.match(/href="([^"]+)"/)![1],
        ios: /\sdata-ios\b/.test(tag),
      }),
    );
    expect(gold.length).toBeGreaterThanOrEqual(5);
    for (const b of gold) expect(b.href).toBe(b.ios ? APP_STORE_URL : GAME);
    // The bar's and the Mobile section's.
    expect(gold.filter((b) => b.ios)).toHaveLength(2);
  });

  it("the QR code is built from its link (npx tsx apps/site/tools/app-qr.ts)", async () => {
    const { APP_QR_FILE, APP_QR_LINK, appQrSvg } =
      await import("../../apps/site/tools/app-qr");
    expect(readFileSync(APP_QR_FILE, "utf8")).toBe(appQrSvg());
    // The short link, which counts the visit and moves on to the listing.
    expect(APP_QR_LINK).toBe("https://tussletails.com/iphone/?utm_source=qr");
  });

  it("names the device before anything is drawn (device.js, not deferred)", () => {
    for (const lang of ["", "vi/", "es/", "zh-Hans/", "ja/", "ko/"])
      expect(
        readFileSync(path.join(SITE, `${lang}index.html`), "utf8"),
        lang || "en",
      ).toMatch(/<script src="(\.\.\/)?device\.js"><\/script>[\s\S]*<\/head>/);
  });

  it("uses only the game's own names, never another brand", () => {
    for (const f of files(SITE).filter((f) =>
      /\.(html|css|txt|xml|svg|md|mjs|py)$/.test(f),
    ))
      expect(readFileSync(f, "utf8"), f).not.toMatch(/pok[eé]mon/i);
  });

  it("shows every champion with its element, and every raid boss", () => {
    const chars = Object.values(CHARACTERS);
    expect(chars).toHaveLength(18);
    for (const c of chars) {
      const card = html.match(
        new RegExp(`<h3>${c.name}</h3><p class="el">(\\w+)</p>`),
      );
      expect(card?.[1], c.name).toBe(c.element);
      expect(html).toContain(`img/creatures/${c.id}.svg`);
    }
    for (const b of Object.values(RAID_BOSSES)) {
      expect(html, b.name).toContain(
        `<h3>${shownBossWords(b.name).replace("&", "&amp;")}</h3>`,
      );
      expect(flatHtml()).toContain(`<p class="trick">${b.signature}</p>`);
      expect(html).toContain(`img/bosses/${b.id}.webp`);
    }
  });

  it("shows the raid bosses as the game does (npx tsx apps/site/tools/gen-data.ts)", () => {
    // One panel and one pick per boss, in the Raid Hub's order. The game has
    // no boss of the day (every boss is open once Cragmuff is cleared), so
    // the page never names a day.
    const flat = html.replace(/>\s+/g, ">").replace(/\s+</g, "<");
    const panels = [
      ...html.matchAll(/<article class="raid" id="raid-([\w-]+)"/g),
    ].map((m) => m[1]);
    expect(panels).toEqual(RAID_BOSS_ORDER);
    expect(html).not.toMatch(/(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)days?\b/);
    for (const id of panels) {
      const b = RAID_BOSSES[id as keyof typeof RAID_BOSSES];
      expect(flat).toContain(`<p class="blurb">${b.blurb}</p>`);
      expect(flat).toContain(
        `${b.element} · ${RAID_REWARDS.filter((r) => r.boss === id).length} rewards`,
      );
      expect(html).toContain(`id="pick-${id}" aria-controls="raid-${id}"`);
      // Each boss's real fight (make-scenes.py raids; owner, 4 Dec: "real,
      // higher-resolution pictures for the raids"), at its full size.
      for (const w of [960, 1440])
        for (const ext of ["webp", "avif"]) {
          const file = path.join(SITE, `img/raids/${id}-fight-${w}.${ext}`);
          expect(existsSync(file), `${id}-fight-${w}.${ext}`).toBe(true);
        }
      expect(html).toContain(`img/raids/${id}-fight-1440.webp 1440w`);
    }
  });

  it("names one canonical address everywhere", () => {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)![1];
    const own = (s: string) =>
      [...s.matchAll(/https:\/\/[^"<\s]+/g)]
        .map((m) => m[0])
        .filter(
          (u) =>
            !u.startsWith(GAME) &&
            !u.includes("schema.org") &&
            !u.includes("sitemaps.org") &&
            // The game's Instagram: someone else's site, checked below.
            u !== INSTAGRAM &&
            // The app's App Store listing, checked below.
            u !== APP_STORE_URL,
        );
    const addresses = [
      ...own(html),
      ...own(readFileSync(path.join(SITE, "robots.txt"), "utf8")),
      ...own(readFileSync(path.join(SITE, "sitemap.xml"), "utf8")),
    ];
    expect(addresses.length).toBeGreaterThan(5);
    for (const u of addresses) expect(u.startsWith(canonical), u).toBe(true);
  });

  // The app is on the App Store since 21 Dec 2026: every page leads to the
  // listing the game server asks Apple about, none to the TestFlight beta.
  it("sends iPhone and iPad players to the App Store, in every language", () => {
    const page = (f: string) => readFileSync(path.join(SITE, f), "utf8");
    const homes = ["", "vi/", "es/", "zh-Hans/", "ja/", "ko/"].map(
      (l) => `${l}index.html`,
    );
    for (const f of [...homes, "iphone/index.html", "support/index.html"]) {
      expect(page(f), f).toContain(`href="${APP_STORE_URL}"`);
      expect(page(f), f).not.toMatch(/testflight\.apple\.com/i);
    }
    // Safari's own banner (Smart App Banner), on the website's home pages.
    for (const f of homes)
      expect(page(f), f).toContain(
        `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}" />`,
      );
    // The short link moves on by itself.
    expect(page("iphone/index.html")).toContain(
      `content="1; url=${APP_STORE_URL}"`,
    );
    // The game has its own offer (iphone-app-offer.ts), so no banner there.
    expect(
      readFileSync(
        path.resolve(__dirname, "../../apps/client/index.html"),
        "utf8",
      ),
    ).not.toContain("apple-itunes-app");
  });

  it("links the game's one Instagram, in the footer, on Support and in the README", () => {
    const pages = {
      "index.html": html,
      "support/index.html": readFileSync(
        path.join(SITE, "support/index.html"),
        "utf8",
      ),
      "support.html": readFileSync(
        path.join(SITE, "../client/public/support.html"),
        "utf8",
      ),
      "README.md": readFileSync(path.join(SITE, "../../README.md"), "utf8"),
    };
    for (const [name, text] of Object.entries(pages)) {
      const links = [
        ...text.matchAll(/https:\/\/[^"<\s)]*instagram\.com[^"<\s)]*/g),
      ].map((m) => m[0]);
      expect(links.length, name).toBeGreaterThan(0);
      for (const u of links) expect(u, name).toBe(INSTAGRAM);
    }
    // It opens in its own tab, without handing the page over.
    for (const text of [pages["index.html"], pages["support.html"]])
      for (const m of text.matchAll(/<a\b[^>]*instagram\.com[^>]*>/g)) {
        expect(m[0]).toContain('target="_blank"');
        expect(m[0]).toContain('rel="noopener"');
      }
  });

  it("has the meta a shared link and a search engine need", () => {
    for (const tag of [
      /<html lang="en"/,
      /<title>[^<]{20,70}<\/title>/,
      /<meta\s+name="description"\s+content="[^"]{80,170}"/,
      /property="og:image" content="https:[^"]+\/og\.jpg"/,
      /name="twitter:card" content="summary_large_image"/,
      /<meta name="viewport" content="[^"]*viewport-fit=cover/,
    ])
      expect(html).toMatch(tag);
    expect(existsSync(path.join(SITE, "og.jpg"))).toBe(true);
  });

  it("its champion data matches the game (npx tsx apps/site/tools/gen-data.ts)", () => {
    const saved = JSON.parse(
      readFileSync(path.join(SITE, "data/champions.json"), "utf8"),
    );
    expect(saved).toEqual(siteChampions());
    // Every look the champion panel can show has its loop: the Classic look
    // (under the champion's id) and each featured skin.
    for (const c of saved) {
      expect(c.skins.length).toBeGreaterThan(0);
      expectLoop(c.id);
      for (const s of c.skins) expectLoop(s.id);
      expect(html).toContain(`data-champion="${c.id}"`);
    }
  });

  it("each champion's three stats and range are the game's own, in every language", () => {
    for (const lang of ["en", "es", "vi", "ja", "ko", "zh-Hans"] as const) {
      const file = lang === "en" ? "" : lang;
      const saved: SiteChampion[] = JSON.parse(
        readFileSync(path.join(SITE, file, "data/champions.json"), "utf8"),
      );
      expect(saved).toHaveLength(Object.keys(CHARACTERS).length);
      for (const c of saved) {
        expect([c.health, c.speed, c.dps], `${lang} ${c.id}`).toEqual(
          fighterStats(c.id).map(([, value]) => value),
        );
        // The game's word for this range: "Close" once took a × button's
        // ("Đóng", "Cerrar"), found by its English line (23 Dec).
        expect(c.range, `${lang} ${c.id}`).toBe(
          MESSAGES[lang][`fighters.range.${attackRange(c.id)}`],
        );
      }
    }
    // The three labels, in the game's order and words.
    const js = readFileSync(path.join(SITE, "site.js"), "utf8");
    expect(
      [...js.matchAll(/\[T\("([^"]+)"\), "(?:health|speed|dps)"\]/g)].map(
        (m) => m[1],
      ),
    ).toEqual(fighterStats("voltkit").map(([label]) => label));
    for (const lang of ["es", "vi", "ja", "ko", "zh-Hans"] as const) {
      const page = readFileSync(path.join(SITE, lang, "index.html"), "utf8");
      for (const key of ["health", "speed", "dps"] as const)
        expect(page, `${lang} ${key}`).toContain(
          `"${MESSAGES.en[`fighters.stat.${key}`]}": "${MESSAGES[lang][`fighters.stat.${key}`]}"`,
        );
    }
  });

  it("every language's champion data keeps the element's key, for its colour", () => {
    // site-i18n.ts translates `element` (the word shown); the panel's colour
    // comes from `elementId`, the same in every language, and site.css has
    // a --el-<id> for each (the language pages' panels had none, 18 Dec).
    const english = JSON.parse(
      readFileSync(path.join(SITE, "data/champions.json"), "utf8"),
    );
    for (const c of english)
      expect(css, c.elementId).toMatch(new RegExp(`--el-${c.elementId}:`));
    for (const lang of ["es", "vi", "ja", "ko", "zh-Hans"]) {
      const local = JSON.parse(
        readFileSync(path.join(SITE, lang, "data/champions.json"), "utf8"),
      );
      expect(
        local.map((c: { elementId: string }) => c.elementId),
        lang,
      ).toEqual(english.map((c: { elementId: string }) => c.elementId));
    }
    const js = readFileSync(path.join(SITE, "site.js"), "utf8");
    expect(js).toContain("var(--el-${c.elementId})");
    expect(js).not.toMatch(/--el-\$\{c\.element\.toLowerCase/);
  });

  it("each champion's moves show the game's own icon (npx tsx apps/site/tools/gen-data.ts)", () => {
    const icons = new Set<string>();
    for (const c of siteChampions())
      for (const m of [c.basic, ...c.skills, c.ultimate]) {
        // One file per move, never shared by two moves.
        expect(icons.has(m.icon), m.name).toBe(false);
        icons.add(m.icon);
        // Current with the game's tile.
        const file = path.join(SITE, `img/skills/${m.icon}.webp`);
        expect(existsSync(file), m.name).toBe(true);
        expect(
          readFileSync(file).equals(skillIconFile(m.name)),
          `${m.name}: run the command above`,
        ).toBe(true);
      }
    expect(icons.size).toBe(90);
    // No icon left over from a move that is gone.
    expect(
      readdirSync(path.join(SITE, "img/skills"))
        .map((f) => f.replace(/\.webp$/, ""))
        .sort(),
    ).toEqual([...icons].sort());
  });

  it("its Shop spotlight shows real Shop pieces, each playing in the fitting room (make-skin-clips.py)", () => {
    const spots = [
      ...flatHtml().matchAll(
        /<article class="spot r-(\w+)" id="spot-([\w-]+)"[\s\S]*?<source src="media\/skins\/([\w-]+)\.mp4"[\s\S]*?<h3[^>]*>([^<]+)<\/h3>/g,
      ),
    ];
    expect(spots.length).toBeGreaterThanOrEqual(4);
    const byName = new Map(
      [...CHAMPION_SKINS, ...LOOK_ITEMS].map((i) => [i.name, i]),
    );
    for (const [, rarity, pic, loop, name] of spots) {
      const item = byName.get(name);
      expect(item, name).toBeDefined();
      expect(rarity, name).toBe(item!.rarity);
      // Its own loop, its poster, and a pick showing its thumbnail.
      expect(loop, name).toBe(item!.id);
      expectLoop(loop);
      expect(flatHtml()).toContain(`poster="img/skins/${loop}.webp"`);
      expect(flatHtml()).toMatch(
        new RegExp(
          `aria-controls="spot-${pic}"[^>]*><img src="img/skins/${loop}-thumb\\.webp"`,
        ),
      );
    }
  });

  it("records every loop the page plays, and keeps no loop it doesn't (skins.spec.ts)", () => {
    // The champion panel plays each champion's Classic look and featured
    // skins (data/champions.json); the page itself plays the Shop's and
    // heritage pieces. A loop the recorder doesn't list keeps an old look
    // (Hồn Việt's, after Goldmend became the featured skin on 14 Dec).
    const champions: { id: string; skins: { id: string }[] }[] = JSON.parse(
      readFileSync(path.join(SITE, "data/champions.json"), "utf8"),
    );
    const played = new Set([
      ...champions.flatMap((c) => [c.id, ...c.skins.map((s) => s.id)]),
      ...[...html.matchAll(/src="media\/skins\/([\w-]+)\.mp4"/g)].map(
        (m) => m[1],
      ),
    ]);
    const recorded = new Set(CLIPS.map((c) => c.name));
    for (const name of played) expect(recorded, name).toContain(name);
    const files = readdirSync(path.join(SITE, "media/skins")).map((f) =>
      f.replace(/\.mp4$/, ""),
    );
    for (const name of files) expect(played, `${name}.mp4`).toContain(name);
    const pictures = readdirSync(path.join(SITE, "img/skins")).map((f) =>
      f.replace(/(-thumb)?\.webp$/, ""),
    );
    for (const name of pictures) expect(played, `${name}.webp`).toContain(name);
  });

  it("its Plaza band has a picture for every place on the Plaza's map, with the game's own names and lines (npx tsx apps/site/tools/gen-data.ts)", () => {
    // Attributes one space apart, wherever Prettier broke the tag.
    const flat = flatHtml().replace(/\s+/g, " ").replace(/ >/g, ">");
    // Every place, in the map's order: its picture, the name and line its
    // map card writes, and a pick with its thumbnail (owner, 29 Nov: all the
    // Plaza has, each with its own picture, turning like the Shop's).
    const scenes = [
      ...flat.matchAll(
        /<figure class="plaza-scene" id="place-([\w-]+)"[^>]*>[\s\S]*?<img src="img\/plaza\/([\w-]+)-640\.webp"[\s\S]*?<figcaption><b>([^<]+)<\/b><span>([^<]+)<\/span><\/figcaption><\/figure>/g,
      ),
    ];
    expect(
      scenes.map(([, id, file, name, blurb]) => [id, file, name, blurb]),
    ).toEqual(PLAZA_PLACES.map((p) => [p.id, p.id, p.name, p.blurb]));
    // The story's place is the game's map's alone (plazaPlaces).
    expect(flat).not.toMatch(/(?:pick-)?place-story/);
    // Only the first shows before the reader or the turn picks another.
    scenes.forEach(([tag], i) =>
      expect(/^<figure[^>]* hidden>/.test(tag), tag.slice(0, 60)).toBe(i > 0),
    );
    const picks = [
      ...flat.matchAll(
        /<button type="button" class="plaza-pick" role="tab" id="pick-place-([\w-]+)" aria-controls="place-\1" aria-selected="(true|false)"[^>]*><img src="img\/plaza\/\1-thumb\.webp"[^>]*\/><span>([^<]+)<\/span><\/button>/g,
      ),
    ];
    expect(picks.map(([, id, on, name]) => [id, on, name])).toEqual(
      PLAZA_PLACES.map((p, i) => [p.id, String(i === 0), p.pin ?? p.name]),
    );
    for (const p of PLAZA_PLACES)
      for (const f of [
        "640.webp",
        "640.avif",
        "1280.webp",
        "1280.avif",
        "1600.webp",
        "1600.avif",
        "thumb.webp",
      ])
        expect(
          existsSync(path.join(SITE, `img/plaza/${p.id}-${f}`)),
          `${p.id}-${f}`,
        ).toBe(true);
    // The numbers beside it, from the Plaza's rules.
    expect(flat).toContain(
      `<li><b>${PLAZA.capacity}</b><span>players in each Plaza</span></li><li><b>${ORB_SHOWER.everyMs / 60_000}</b><span>min between Orb Showers</span></li><li><b>${PLAZA_QUESTS.length}</b><span>quests every day</span></li>`,
    );
    // No fishing lesson and no Fish book: players find those in the game.
    expect(flat).not.toMatch(/class="(pond-steps|fish-book)"/);
    expect(existsSync(path.join(SITE, "img/fish"))).toBe(false);
  });

  // Round 7 (owner, 4 Dec): fewer screens, and what's new promoted. Every
  // tab names a panel that is there, every New link a place on the page, and
  // the words for pets, dens, the heritage sets and the Weekend Cup are the
  // game's (npx tsx apps/site/tools/gen-data.ts).
  it("its tabs and New links lead to panels that are there", () => {
    const tabs = [
      ...flatHtml().matchAll(
        /role="tab" id="tab-([\w-]+)" aria-controls="([\w-]+)"/g,
      ),
    ];
    expect(tabs.map((m) => m[2])).toEqual([
      "duels",
      "teams",
      "ffa",
      "cup",
      "raids",
      "spire",
      "plaza",
      "skins",
      "heritage",
      "pets",
      "dens",
    ]);
    for (const [, tab, panel] of tabs) {
      expect(tab).toBe(panel);
      expect(html).toMatch(
        new RegExp(
          `id="${panel}" role="tabpanel" aria-labelledby="tab-${panel}"`,
        ),
      );
    }
    const news = [...html.matchAll(/<li><a href="#([\w-]+)">/g)].map(
      (m) => m[1],
    );
    expect(news.length).toBeGreaterThanOrEqual(4);
    for (const id of news) expect(html).toContain(`id="${id}"`);
    // The champion tape and the facts band are gone, and so are their rules.
    expect(html).not.toMatch(/class="(ticker|facts)/);
    expect(css).not.toMatch(/\.ticker|\.facts-row/);
  });

  it("shows the game's pets, dens, heritage sets and Weekend Cup as the game names them", () => {
    const flat = flatHtml();
    for (const sp of PET_SPECIES_IDS) {
      expect(flat).toContain(`<b>${PETS[sp].name}</b><span>${PETS[sp].blurb}`);
      for (const f of [
        "640.webp",
        "640.avif",
        "1280.webp",
        "1280.avif",
        "thumb.webp",
      ])
        expect(
          existsSync(path.join(SITE, `img/pets/${sp}-${f}`)),
          `${sp}-${f}`,
        ).toBe(true);
    }
    for (const d of DEN_IDS) {
      expect(flat).toContain(`<b>${DENS[d].name}</b>`);
      for (const f of [
        "640.webp",
        "640.avif",
        "1280.webp",
        "1280.avif",
        "thumb.webp",
      ])
        expect(
          existsSync(path.join(SITE, `img/dens/${d}-${f}`)),
          `${d}-${f}`,
        ).toBe(true);
    }
    // One figure of each heritage set on the stage, a real skin of that set.
    // Every heritage set (a figure for every champion, one culture each).
    for (const set of [
      "hon-viet",
      "wa-no-kokoro",
      "arirang",
      "hua-yun",
      "alma-mexicana",
    ] as const) {
      const m = flat.match(
        new RegExp(
          `id="spot-${set}"[\\s\\S]*?<source src="media/skins/([\\w-]+)\\.mp4"`,
        ),
      );
      expect(m, set).not.toBeNull();
      const skin = CHAMPION_SKINS.find((k) => k.id === m![1]);
      expect(skin?.collection, set).toBe(set);
      expect(flat).toContain(`Legendary · ${COLLECTION_NAMES[set]}`);
    }
    // The Cup's rules, from the game; never what it pays.
    expect(flat).toContain(
      `${WEEKEND_CUP.win} points for a win, ${WEEKEND_CUP.loss} for a loss`,
    );
    expect(flat).toContain(WEEKEND_CUP.title);
    // The Cup frame (#876) is the game's own art, copied as it is.
    expect(flat).toContain(CUP_FRAME.name);
    for (const part of ["ring", "trophy"])
      expect(
        readFileSync(path.join(SITE, `img/cup/${part}.svg`), "utf8"),
        part,
      ).toBe(
        readFileSync(
          path.resolve(SITE, `../client/src/frames/collection-cup-${part}.svg`),
          "utf8",
        ),
      );
    expect(flat).not.toMatch(/void shards? (worth|of \d)/i);
  });

  it("never names an amount of the game's money (owner, 27 Nov)", () => {
    // Coins, gems and prices stay in the game: the page says what a piece
    // is, never what it costs.
    const text = flatHtml().replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\bcoins?\b|\bgems?\b/i);
    expect(flatHtml()).not.toMatch(/class="(coin|spot-price)"/);
    const prices = [...CHAMPION_SKINS, ...LOOK_ITEMS]
      .flatMap((i) =>
        [SHOP_PRICES, SHOP_PRICES_1X].map((l) => itemListPrice(i.id, l) ?? 0),
      )
      .filter((p) => p >= 1000);
    for (const p of new Set(prices)) {
      expect(text).not.toContain(p.toLocaleString("en-US"));
      expect(text).not.toMatch(new RegExp(`\\b${p}\\b`));
    }
    const data = readFileSync(path.join(SITE, "data/champions.json"), "utf8");
    expect(data).not.toMatch(/price|coin/i);
  });

  it("its backdrop draws the game's own element glyphs, in the game's colours (backdrop.js)", async () => {
    const { elementIcon } = await import("../../apps/client/src/element-icons");
    const js = readFileSync(path.join(SITE, "backdrop.js"), "utf8");
    const block = js.slice(js.indexOf("const GLYPHS = {"));
    const shapes = (svg: string) =>
      [...svg.matchAll(/\b(d|cx|cy|r)="([^"]+)"/g)].map((m) => m.join(""));
    const ELEMENTS = [
      "earth",
      "electric",
      "fire",
      "water",
      "aura",
      "light",
      "psychic",
      "shadow",
      "nature",
    ];
    const backdropCss = readFileSync(path.join(SITE, "backdrop.css"), "utf8");
    const token = (sheet: string, el: string) =>
      sheet.match(new RegExp(`--el-${el}:\\s*([^;]+);`))?.[1];
    for (const el of ELEMENTS) {
      const own = block.match(new RegExp(`\\b${el}:\\s*'([^']+)'`))?.[1];
      expect(own, el).toBeTruthy();
      expect(shapes(own!), el).toEqual(shapes(elementIcon(el)));
      // One colour per element: backdrop.css repeats site.css's tokens for
      // the pages that don't load site.css.
      expect(token(css, el), el).toBeTruthy();
      expect(token(backdropCss, el), el).toBe(token(css, el));
    }
    expect(js).toContain("color:var(--el-${el})");
  });

  it("every page has the backdrop, its glyphs clear of every word", () => {
    for (const page of [
      "index.html",
      "account/index.html",
      "stats/index.html",
      "iphone/index.html",
      "support/index.html",
      "privacy/index.html",
      "terms/index.html",
    ]) {
      const text = readFileSync(path.join(SITE, page), "utf8");
      expect(text, page).toMatch(
        /<link rel="stylesheet" href="\/?backdrop\.css" \/>/,
      );
      expect(text, page).toMatch(
        /<script src="\/?backdrop\.js" defer><\/script>/,
      );
    }
    // The glyphs behind the page stay in the margins, clear of every word.
    // On site.css's pages the column runs gutter to gutter: .wrap pads by
    // the gutter, backdrop.js reads that padding, and backdrop.css masks
    // at --drift-edge, the same gutter less 16 px.
    const js = readFileSync(path.join(SITE, "backdrop.js"), "utf8");
    const drift = readFileSync(path.join(SITE, "backdrop.css"), "utf8");
    expect(css).toMatch(/\.wrap \{\s*padding-left: var\(--edge-l\);/);
    expect(css).toMatch(/--edge-l: max\(var\(--gutter\),/);
    expect(css).toContain("--drift-edge: calc(var(--gutter) - 16px);");
    expect(js).toContain('document.querySelector(".wrap")');
    expect(js).toMatch(/getComputedStyle\(wrap\)\.paddingLeft\)/);
    // legal.css's pages keep a centred column, COLUMN wide, as wide as
    // their .layout less its padding at most.
    const column = Number(js.match(/const COLUMN = (\d+);/)![1]);
    expect(drift).toContain(
      `var(--drift-edge, max(0px, calc((100% - ${column}px) / 2 - 16px)))`,
    );
    const legal = readFileSync(path.join(SITE, "legal.css"), "utf8");
    const layout = Number(legal.match(/\.layout \{\s*max-width: (\d+)px;/)![1]);
    expect(column).toBeGreaterThanOrEqual(layout);
    expect(js).toContain('"drift is-edges"');
    // On narrower screens the home page's bands mask every block of words
    // and every control out of their glyphs.
    expect(js).toContain('"drift in-band"');
    expect(js).toMatch(/maskComposite = \["subtract"/);
  });

  it("every long page of the game has the back-to-top button (to-top.js)", () => {
    const PUBLIC = path.resolve(__dirname, "../../apps/client/public");
    // One script, the same on both sites.
    expect(readFileSync(path.join(PUBLIC, "to-top.js"), "utf8")).toBe(
      readFileSync(path.join(SITE, "to-top.js"), "utf8"),
    );
    for (const page of [
      path.join(SITE, "index.html"),
      path.join(SITE, "account/index.html"),
      path.join(PUBLIC, "privacy.html"),
      path.join(PUBLIC, "support.html"),
    ])
      expect(readFileSync(page, "utf8"), page).toMatch(
        /<script src="\/?to-top\.js" defer><\/script>/,
      );
    for (const sheet of [
      path.join(SITE, "site.css"),
      path.join(PUBLIC, "legal.css"),
    ])
      expect(readFileSync(sheet, "utf8"), sheet).toContain(".to-top.is-shown");
  });

  it("its Support, Privacy and Terms pages are the game's, with Home (node apps/site/tools/legal-pages.mjs)", async () => {
    const { sitePage, siteCss, PAGES, LEGAL_NAME_SOURCE, LEGAL_NAME_COPY } =
      await import("../../apps/site/tools/legal-pages.mjs");
    const PUBLIC = path.resolve(__dirname, "../../apps/client/public");
    expect(readFileSync(path.join(SITE, "legal.css"), "utf8")).toBe(
      siteCss(readFileSync(path.join(PUBLIC, "legal.css"), "utf8")),
    );
    for (const name of PAGES) {
      const source = readFileSync(path.join(PUBLIC, `${name}.html`), "utf8");
      const page = readFileSync(path.join(SITE, name, "index.html"), "utf8");
      expect(page, name).toBe(sitePage(source));
      // A Home button to the website on both copies.
      expect(source).toMatch(
        /<a class="home" href="https:\/\/tussletails\.com\/">/,
      );
      expect(page).toMatch(/<a class="home" href="\/">/);
      // Every file the website's copy loads is on the website.
      for (const [, ref] of page.matchAll(/(?:src|href)="(\/[^"#]*)"/g))
        if (ref !== DEPLOY_CONFIG)
          expect(
            existsSync(
              path.join(
                SITE,
                ref.replace(/^\//, ""),
                ref.endsWith("/") ? "index.html" : "",
              ),
            ),
            `${name}: ${ref}`,
          ).toBe(true);
    }
    for (const [, font] of readFileSync(
      path.join(SITE, "legal.css"),
      "utf8",
    ).matchAll(/url\("\/([^"]+)"\)/g))
      expect(existsSync(path.join(SITE, font)), font).toBe(true);
    // The website links its own copies.
    expect(html).toContain('href="/support/"');
    expect(html).toContain('href="/privacy/"');
    expect(html).toContain('href="/terms/"');
    // The step that puts the legal name on them is the game's too.
    expect(readFileSync(LEGAL_NAME_COPY, "utf8")).toBe(
      readFileSync(LEGAL_NAME_SOURCE, "utf8"),
    );
  });

  it("the account and stats pages' scripts are built from their source (node apps/site/tools/build-account.mjs)", async () => {
    const { bundleAccount, bundleStats } =
      await import("../../apps/site/tools/build-account.mjs");
    expect(readFileSync(path.join(SITE, "account/account.js"), "utf8")).toBe(
      await bundleAccount(),
    );
    expect(readFileSync(path.join(SITE, "stats/stats.js"), "utf8")).toBe(
      await bundleStats(),
    );
  });

  it("every public page counts its visit, and the stats page stays out of search (visit.js)", () => {
    for (const page of [
      "index.html",
      "account/index.html",
      "privacy/index.html",
      "terms/index.html",
      "support/index.html",
      // The App Store's short link.
      "iphone/index.html",
    ]) {
      const text = readFileSync(path.join(SITE, page), "utf8");
      const config = text.indexOf('<script src="/config.js"');
      const visit = text.indexOf('<script src="/visit.js" defer>');
      expect(config, page).toBeGreaterThan(-1);
      // After config.js, which holds the database's public address.
      expect(visit, page).toBeGreaterThan(config);
    }
    // The game's own Privacy and Support pages count nothing.
    for (const name of ["privacy", "support", "terms"])
      expect(
        readFileSync(
          path.resolve(__dirname, `../../apps/client/public/${name}.html`),
          "utf8",
        ),
      ).not.toContain("visit.js");
    const stats = readFileSync(path.join(SITE, "stats/index.html"), "utf8");
    expect(stats).toContain(
      '<meta name="robots" content="noindex, nofollow" />',
    );
    expect(stats).not.toContain("visit.js");
    expect(readFileSync(path.join(SITE, "sitemap.xml"), "utf8")).not.toContain(
      "/stats/",
    );
  });
});
