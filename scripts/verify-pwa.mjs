import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { legalDraftsIn } from "./legal-drafts.mjs";
const root = "apps/client/dist/";
assert.deepEqual(
  legalDraftsIn(root),
  [],
  "Legal drafts must not be in the build (apps/client/legal-drafts)",
);
const manifest = JSON.parse(
  readFileSync(root + "manifest.webmanifest", "utf8"),
);
assert.equal(manifest.display, "standalone");
assert.deepEqual(manifest.display_override, ["fullscreen", "standalone"]);
assert.equal(manifest.orientation, "landscape");
assert.equal(manifest.scope, "/");
assert(manifest.icons.some((icon) => icon.purpose === "maskable"));
for (const [path, size] of [
  ["arena-192.png", 192],
  ["arena-512.png", 512],
  ["arena-maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
]) {
  const image = readFileSync(root + "icons/" + path);
  assert.equal(image.readUInt32BE(16), size);
  assert.equal(image.readUInt32BE(20), size);
}
const sw = readFileSync(root + "sw.js", "utf8");
const urls = [...sw.matchAll(/"url":"([^"]+)"/g)].map((match) => match[1]);
/** Each precached file's revision (null: its name carries a content hash). */
const revisions = new Map(
  [...sw.matchAll(/\{"revision":(null|"[^"]*"),"url":"([^"]+)"\}/g)].map(
    (match) => [match[2], match[1] === "null" ? null : match[1]],
  ),
);
assert.equal(revisions.size, urls.length, "Every precache entry is read");
assert(urls.length >= 8, "Build must precache public assets");
assert(
  urls.every((url) =>
    /^(assets\/|icons\/|offline\.html$|manifest\.webmanifest$)/.test(url),
  ),
  "Only public static assets may be cached",
);
assert(urls.includes("offline.html"));
for (const art of [
  // Every raid boss is vector art, drawn by the client: no boss atlases.
  "raid-spell-flipbook",
])
  assert(
    urls.some((url) => new RegExp(`^assets/${art}-[\\w-]+\\.webp$`).test(url)),
    `${art} must use a content-hashed URL and remain available offline`,
  );
assert(
  !urls.some((url) => /^assets\/raid-(whole|directions)-/.test(url)),
  "Boss atlases are gone (every boss is vector art) and must not be precached",
);
// Installed ahead of time: only what a first screen or any battle needs.
// The startup paintings are downloaded one start ahead (loading-art.ts),
// a layered fighter's files are never requested (vite.config.ts
// fighterFileNeeded), and the 512 px icons are the install manifest's.
assert(
  !urls.some((url) => /^assets\/startup-art-/.test(url)),
  "The startup paintings are cached when first used, not installed (3 MB)",
);
for (const url of urls.filter((url) => url.startsWith("assets/fighters/"))) {
  const pack = JSON.parse(
    readFileSync(
      `apps/client/public/assets/fighters/${url.split("/")[2]}/animations.json`,
      "utf8",
    ),
  );
  assert.notEqual(
    pack.kind,
    "layered",
    `${url}: a layered fighter's files are never downloaded`,
  );
}
assert(!urls.some((url) => /^icons\/arena-(maskable-)?512\.png$/.test(url)));
for (const icon of ["icons/arena-192.png", "icons/apple-touch-icon.png"])
  assert(urls.includes(icon), `${icon} must stay available offline`);
// A file whose name carries no content hash needs a revision: without one,
// a phone that has it never fetches it again after it changes.
for (const [url, revision] of revisions)
  assert(
    revision !== null || /^assets\/[^/]+-[\w-]{8}\.\w+$/.test(url),
    `${url} keeps its name between builds, so it needs a revision`,
  );
assert(!urls.includes("assets/town/fountain.webp"));
assert(!urls.includes("assets/town/ground.webp"));
// The hub's Plaza replaced the old town: its art is no longer downloaded.
assert(
  !urls.some((url) => /^assets\/town-/.test(url)),
  "The old town's art must not be precached",
);
// The soundtrack's recordings (assets/*.m4a) are cached when played, not
// installed; the instrument samples of an older soundtrack are gone.
assert(
  !urls.some((url) => url.startsWith("assets/music/")),
  "The retired instrument samples must not be precached",
);
assert(
  !urls.includes("index.html"),
  "Game entry navigation must remain network-only",
);
assert(urls.every((url) => existsSync(root + url)));
// Phaser loads after the first screen (phaser-runtime.ts), not with the
// page, yet stays installed for offline battles; so do the Lobby panels
// that load on first use.
const entry = readFileSync(root + "index.html", "utf8");
assert(
  !/assets\/phaser-[\w-]+\.js/.test(entry),
  "Phaser must not load with the page (phaser-runtime.ts)",
);
assert(
  !/assets\/battle-kit-[\w-]+\.js/.test(entry),
  "The battle kit must not load with the page (phaser-runtime.ts)",
);
for (const chunk of [
  "phaser",
  "battle-kit",
  "raid-hall",
  "fitting-room",
  "journey",
])
  assert(
    urls.some((url) => new RegExp(`^assets/${chunk}-[\\w-]+\\.js$`).test(url)),
    `${chunk} must stay available offline`,
  );
// The portrait frames' pictures (src/frames/, named by url() in the frame
// stylesheets instead of inline in the CSS that blocks the first paint) are
// installed with the game: frames still show offline.
const framePictures = new Set(
  urls
    .filter((url) => /^assets\/[^/]+\.css$/.test(url))
    .flatMap((file) =>
      [
        ...readFileSync(root + file, "utf8").matchAll(
          /url\(["']?\/?(assets\/[\w.-]+\.svg)["']?\)/g,
        ),
      ].map((match) => match[1]),
    ),
);
assert(
  framePictures.size >= 20,
  "The frame stylesheets name their pictures as files",
);
for (const picture of framePictures)
  assert(urls.includes(picture), `${picture} must stay available offline`);
// Every script a precached script imports is precached too: an installed
// game must not open a panel or a battle offline and miss half of it.
const scriptImports = (file) =>
  [
    ...readFileSync(root + file, "utf8").matchAll(
      /\bfrom\s*"\.\/([\w.-]+\.js)"|\bimport\s*"\.\/([\w.-]+\.js)"/g,
    ),
  ].map((match) => "assets/" + (match[1] ?? match[2]));
for (const url of urls.filter((url) => /^assets\/[^/]+\.js$/.test(url)))
  for (const needed of scriptImports(url))
    assert(
      urls.includes(needed),
      `${url} imports ${needed}, which is not precached`,
    );
// The scripts the game starts with: boot.ts (index-*.js, with English)
// and the game itself (main-*.js, which the page preloads). The service
// worker installs nothing over its file cap (vite.config.ts
// maximumFileSizeToCacheInBytes, 12 MiB): a startup script past it is left
// out silently, and installed games lose their entry. This check guards
// that cap, failing 2 MB before it while there is room. The startup size
// itself is not something to cut (owner, 6 Dec: the game is light, a
// longer first load is fine if everything is ready after it): load what a
// player needs up front, and when this fails, raise the cap and this budget
// together rather than split code out.
const PRECACHE_CAP = 12 * 1024 * 1024;
const STARTUP_BUDGET = PRECACHE_CAP - 2_000_000;
const viteConfig = readFileSync("apps/client/vite.config.ts", "utf8");
assert(
  viteConfig.includes("maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,"),
  "PRECACHE_CAP here must match maximumFileSizeToCacheInBytes in apps/client/vite.config.ts",
);
const startupScripts = [
  entry.match(
    /<script type="module"[^>]* src="\/(assets\/index-[\w-]+\.js)"/,
  )?.[1],
  entry.match(
    /rel="modulepreload"[^>]* href="\/(assets\/main-[\w-]+\.js)"/,
  )?.[1],
];
for (const startup of startupScripts) {
  assert(
    startup && urls.includes(startup),
    "The startup scripts are precached",
  );
  const startupBytes = readFileSync(root + startup).length;
  assert(
    startupBytes <= STARTUP_BUDGET,
    `The startup script ${startup} is ${startupBytes} bytes, within 2 MB of the service worker's ${PRECACHE_CAP}-byte file cap (budget ${STARTUP_BUDGET}): raise maximumFileSizeToCacheInBytes in apps/client/vite.config.ts and PRECACHE_CAP here together. Don't split code to fit: the startup size is not a constraint (owner, 6 Dec).`,
  );
}
// Another language stays out of the startup scripts (i18n/index.ts).
for (const startup of startupScripts)
  assert(
    !readFileSync(root + startup, "utf8").includes("Cài đặt"),
    `${startup} holds the Vietnamese lines: they load only for a player who picked Vietnamese`,
  );
// The build's commit is on the page, for battle-perf and the title screen
// (src/build-id.ts), and in no script: a script holding it would change
// name on every deploy (vite.config.ts buildIdMeta).
assert(
  /<meta name="arena-build" content="[a-z0-9-]{1,16}">/.test(entry),
  'The page must carry its build id (<meta name="arena-build">)',
);
// Links in old emails land on these paths; each must be the game page.
const page = readFileSync(root + "index.html", "utf8");
for (const path of ["email-confirmed", "reset-password", "auth/callback"]) {
  assert.equal(
    readFileSync(root + `${path}.html`, "utf8"),
    page,
    `Old auth link page ${path}.html must match index.html`,
  );
  assert(!existsSync(root + path), `Drop the unused ${path}/ copy`);
}
assert(!existsSync(root + "touch-preview.html"));
assert(!existsSync(root + "ability-preview.html"));
console.log(
  `PWA build verified: ${urls.length} static precache entries, icons, manifest, and preview exclusion. Startup scripts ${startupScripts.map((file) => readFileSync(root + file).length).join(" and ")} bytes, each of ${STARTUP_BUDGET}.`,
);

assert(!existsSync(root + "safe-preview.html"));

assert(!existsSync(root + "readiness-preview.html"));

assert(!existsSync(root + "animation-preview.html"));
assert(!existsSync(root + "boss-animation-preview.html"));
assert(!existsSync(root + "mobile-layout-preview.html"));
