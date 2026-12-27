import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { wornWeapon } from "../../apps/client/src/champion-redesign/back-weapon";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { measurePieces } from "../../scripts/skins/prop-visibility-measure";

/**
 * A prop carried over the shoulder (a lantern on a pole slung across the
 * back, a sword's hilt, a basket, a scroll: the pieces marked `data-prop`,
 * modern-designs.ts `slungProp`) stays in sight in every view: the
 * champion's own head and body hide at most 40% of it (owner, 15 Dec:
 * Voltkit's star lantern in Hồn Việt sat right behind its head in profile,
 * "many champions also have their accessories hidden"; 20 such props showed
 * 0–11% of themselves in profile). They are placed past the head's measured
 * outline by modern-designs.ts `overShoulder`; Tidefin, whose gills cover
 * its shoulders, holds them in its paw, or slung low on its back, the head up
 * beside its tail (legend-details.ts `poleInHand`).
 */
const SHOWN = 0.6;
/** Props that show less in a view on purpose, at least this share, and why. */
const LESS: Record<string, number> = {
  // In a paw no further out than the free arm reaches (26 Dec): from behind,
  // the body, a wing or a pack is before the part nearest the belly.
  "terradon-nova-vanguard up seedling": 0.37,
  "wombolder-nova-vanguard up marshal-wand": 0.5,
  "mossloth-nova-vanguard up cloud-jar": 0.4,
  "wombolder-sky-pirates up balloon-anchor": 0.37,
  "mossloth-sky-pirates up cocoa": 0.33,
  "terradon-neon-campus up basketball": 0.43,
  "wombolder-neon-campus up watering-can": 0.53,
  "wombolder-stars-stripes up football": 0.13,
  "wombolder-starlight-idol up drumsticks": 0.46,
  "wombolder-wa-no-kokoro up brush": 0.35,
  "pangrove-wa-no-kokoro down wagasa-handle": 0.47,
  "mossloth-wa-no-kokoro up bowl": 0.4,
  "voltkit-hua-yun up firecrackers": 0.55,
  "terradon-hua-yun up clay-horse": 0.49,
  "wombolder-hua-yun up cuju": 0.37,
  "mossloth-hua-yun up penjing": 0.47,
  "terradon-alma-mexicana up jar": 0.52,
  // Held in front: from behind the champion's own membrane, tail or wing
  // hangs between.
  "voltkit-sun-dynasty up chariot-wheel": 0.43,
  "tidefin-sun-dynasty up sounding-pole": 0.34,
  "lumoth-sun-dynasty up hand-lamp": 0,
  // Played in front: from behind only its neck shows past the jacket.
  "auralynx-alma-mexicana up vihuela": 0.1,
  // A hand of cards in the far wing: its body stands before their lower
  // corners in profile, and its wing before them from behind.
  "mystowl-alma-mexicana left cards": 0.55,
  "mystowl-alma-mexicana right cards": 0.55,
  "mystowl-alma-mexicana up cards": 0.4,
  // A harvest basket on the back: from the front only its rim shows.
  "mossloth-alma-mexicana down greens": 0.1,
  // Held out in front, seen past what it has on its back: a boulder, wings.
  "wombolder-hon-viet up sheaf": 0.31,
  "wombolder-wa-no-kokoro up daruma": 0.39,
  "lumoth-wa-no-kokoro up uchiwa": 0.09,
  // In the far paw, behind the mallet in the near one.
  "astrabun-wa-no-kokoro left dango": 0.5,
  "astrabun-wa-no-kokoro right dango": 0.5,
  // An arm is wound round the scroll, so its two ends show.
  "shadopus-wa-no-kokoro down scroll": 0.5,
  "shadopus-wa-no-kokoro left scroll": 0.5,
  "shadopus-wa-no-kokoro right scroll": 0.5,
  "shadopus-wa-no-kokoro up scroll": 0.5,
  // An open umbrella as wide as the body, laid on the shoulder behind the
  // head: its rim stands out all round. Its handle runs down behind the paw.
  "pangrove-wa-no-kokoro down wagasa": 0.35,
  "pangrove-wa-no-kokoro left wagasa": 0.4,
  "pangrove-wa-no-kokoro right wagasa": 0.4,
  "pangrove-wa-no-kokoro left wagasa-handle": 0.21,
  "pangrove-wa-no-kokoro right wagasa-handle": 0.21,
  "pangrove-wa-no-kokoro up wagasa-handle": 0.13,
  // The quiver on its back: its mouth and the arrows show past the wing.
  "halcyra-wa-no-kokoro left quiver": 0.28,
  "halcyra-wa-no-kokoro right quiver": 0.28,
  "halcyra-neon-campus left quiver": 0.55,
  "halcyra-neon-campus right quiver": 0.55,
  // Tied flat on the back: from the front its wing tips and tail show past
  // the body.
  "halcyra-hua-yun down swallow-kite": 0.4,
  // Slung across the back: the hilt shows over one shoulder, the foot under
  // the other arm.
  "shadopus-hua-yun down jian": 0.4,
  // In the far paw in profile, behind the head of its own mallet.
  "astrabun-hua-yun left mortar": 0.5,
  "astrabun-hua-yun right mortar": 0.5,
  // Its wings hang over both paws from behind.
  "lumoth-hua-yun up tangyuan": 0,
  "lumoth-hero-squad up hand-lantern": 0.1,
  // On a palm in front: from behind the champion's own membrane or wing
  // hangs between.
  "voltkit-stars-stripes up rocket": 0.25,
  "lumoth-stars-stripes up milkshake": 0,
  // Under both arms at play, in profile.
  "shadopus-stars-stripes left deck": 0.55,
  "shadopus-stars-stripes right deck": 0.55,
  // On its strap in front: from behind its neck shows past the elbow.
  "mossloth-stars-stripes up guitar": 0.05,
  // In the far paw from behind: its own wings are before most of it.
  "lumoth-nova-vanguard up lamp-staff": 0.03,
  // The same wings hang before its jar.
  "lumoth-abyssal-expedition up plankton-jar": 0.25,
  // On an arm no longer than its own: from behind a membrane, a boulder, moss
  // or a wing covers part of it.
  "voltkit-abyssal-expedition up welding-torch": 0.56,
  "wombolder-abyssal-expedition up hand-drill": 0.57,
  "mossloth-abyssal-expedition up fishbowl": 0.44,
  "cindrake-grand-prix up cup": 0.48,
  // On its palm: from behind, the skin it glides on hangs before it.
  "voltkit-nova-vanguard up parcel": 0.07,
  // Flat across its back, whole from behind: one end over the shoulder.
  "mystowl-nova-vanguard down chart-tube": 0.25,
  "mystowl-nova-vanguard left chart-tube": 0.25,
  "mystowl-nova-vanguard right chart-tube": 0.25,
  // On its back, whole from behind: past the body in profile.
  "pyranda-nova-vanguard left first-aid": 0.5,
  "pyranda-nova-vanguard right first-aid": 0.5,
  // Over the garden on its shell, whole from behind.
  "terradon-nova-vanguard down greenhouse": 0.08,
  "terradon-nova-vanguard left greenhouse": 0.5,
  "terradon-nova-vanguard right greenhouse": 0.5,
  // Played in front, across the belly: from behind only the end of the neck
  // shows, in the paw.
  "voltkit-starlight-idol up electric-guitar": 0.12,
  "coilemur-starlight-idol up keytar": 0.07,
  "pangrove-starlight-idol up ukulele": 0.12,
  // In the paw in front: from behind a membrane or a wing hangs between.
  "voltkit-sky-pirates up storm-compass": 0.25,
  "lumoth-sky-pirates up lantern": 0.24,
  // Strapped to its back: its two ends show past the body.
  "mystowl-sky-pirates down map-tube": 0.25,
  "mystowl-sky-pirates left map-tube": 0.25,
  "mystowl-sky-pirates right map-tube": 0.25,
  "mossloth-sky-pirates down hammock": 0.4,
  // A small pack between its wings, for the back and the sides.
  "halcyra-sky-pirates down propeller-pack": 0.01,
  // The champions' own Epics. In the paw in front: from behind a membrane or
  // the body stands between.
  "voltkit-neon-arcade up joystick": 0.03,
  "wombolder-gold-rush up pan": 0.3,
  // Cyber. In the paw in front: from behind a membrane or a wing hangs between.
  "voltkit-arc-unit up battery": 0.15,
  "lumoth-photon up signal-lamp": 0.07,
  "mystowl-psi-core up robot-chick": 0.45,
  "glacelle-cryo-unit up ice-pop": 0.5,
  // One down each side: the body stands between them.
  "terradon-tank-mk2 down tracks": 0.45,
  "halcyra-sniper-drone down rotors": 0.55,
  // An arm is wound round its handle, and its tail curls up beside it.
  "shadopus-stealth-mk down screwdriver": 0.4,
  "shadopus-stealth-mk left screwdriver": 0.45,
  "shadopus-stealth-mk right screwdriver": 0.45,
  "shadopus-stealth-mk up screwdriver": 0.25,
};

test("props carried over the shoulder stay in sight in every view", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("**/prop-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/prop-page");
  await showAskedCast(page);
  const pictures = CHAMPION_SKINS.flatMap((s) =>
    (["down", "left", "right", "up"] as const).map((v) => ({
      key: `${s.id} ${v}`,
      svg: creatureSvg(
        s.champion as CharacterId,
        v,
        undefined,
        undefined,
        "normal",
        { skin: s.id, stage: 1 },
      ),
    })),
  ).filter((p) => p.svg.includes("data-prop"));
  const seen = [];
  for (let i = 0; i < pictures.length; i += 30)
    seen.push(
      ...(await measurePieces(page, pictures.slice(i, i + 30), "[data-prop]")),
    );
  // The props this was made for are found, so the test can't pass empty.
  const keys = new Set(seen.map((p) => `${p.key} ${p.prop}`));
  for (const key of [
    "voltkit-hon-viet left star-lantern",
    "cindrake-hon-viet left bamboo",
    "terradon-hon-viet left sword",
    "coilemur-hon-viet left dan-bau",
    "wombolder-hon-viet left sickle",
    "mossloth-hon-viet left scroll",
    "voltkit-alma-mexicana left rocket",
    "voltkit-alma-mexicana up wheel",
    "cindrake-alma-mexicana left brush",
    "tidefin-alma-mexicana left pole",
    "auralynx-alma-mexicana down vihuela",
    "lumoth-alma-mexicana left sprig",
    "terradon-alma-mexicana left jar",
    "sunbara-alma-mexicana down concha",
    "glacelle-alma-mexicana left paleta",
    "glacelle-alma-mexicana down icebox",
    "pangrove-alma-mexicana left tunas",
    "mossloth-alma-mexicana left tray",
    "mossloth-alma-mexicana up greens",
    "shadopus-alma-mexicana down marimba",
    "shadopus-alma-mexicana down mallet",
    "wombolder-alma-mexicana left ball",
    "voltkit-stars-stripes left rocket",
    "cindrake-stars-stripes left flag",
    "lumoth-stars-stripes left milkshake",
    "sunbara-stars-stripes down pie",
    "wombolder-stars-stripes left football",
    "shadopus-stars-stripes down deck",
    "mossloth-stars-stripes down guitar",
    "voltkit-starlight-idol down electric-guitar",
    "coilemur-starlight-idol down keytar",
    "pangrove-starlight-idol down ukulele",
    "sunbara-starlight-idol down tambourine",
    "voltkit-sky-pirates left storm-compass",
    "cindrake-sky-pirates left burner",
    "auralynx-sky-pirates left spyglass",
    "lumoth-sky-pirates left lantern",
    "terradon-sky-pirates left speaking-trumpet",
    "coilemur-sky-pirates left rope-coil",
    "pyranda-sky-pirates left spice-ball",
    "glacelle-sky-pirates left sail-needle",
    "halcyra-sky-pirates up propeller-pack",
    "sunbara-sky-pirates left parrot",
    "wombolder-sky-pirates left balloon-anchor",
    "shadopus-sky-pirates left treasure-chest",
    "pangrove-sky-pirates left ships-bell",
    "mossloth-sky-pirates left cocoa",
    "mossloth-sky-pirates up hammock",
    "cindrake-grand-prix left cup",
    "coilemur-grand-prix left wheel",
    "pyranda-grand-prix down board",
    "shadopus-grand-prix left tablet",
    "pangrove-grand-prix left can",
    "mossloth-grand-prix left flag",
    "halcyra-wa-no-kokoro left yumi",
    "lumoth-wa-no-kokoro left uchiwa",
    // Hero Squad, a line a held thing.
    "cindrake-hero-squad left molten-greatsword",
    "tidefin-hero-squad left pearl-trident",
    "lumoth-hero-squad left hand-lantern",
    "terradon-hero-squad left stone-shield",
    "coilemur-hero-squad left hand-magnet",
    "wombolder-hero-squad left spanner",
    "pangrove-hero-squad left leaf-boomerang",
    "mossloth-hero-squad left pocket-watch",
    // Rainy Day: what keeps the rain off, held up.
    "cindrake-rainy-day left umbrella",
    "tidefin-rainy-day left umbrella",
    "lumoth-rainy-day left leaf",
    "terradon-rainy-day left lily-pad",
    "duskveil-rainy-day left umbrella",
    "astrabun-rainy-day left umbrella",
    "pangrove-rainy-day left toadstool",
    // Sun Dynasty, a line a held thing.
    "tidefin-sun-dynasty left sounding-pole",
    "cindrake-sun-dynasty left feather-fan",
    "auralynx-sun-dynasty left toy-mouse",
    "lumoth-sun-dynasty left hand-lamp",
    "terradon-sun-dynasty left mallet",
    "terradon-sun-dynasty left obelisk",
    "duskveil-sun-dynasty left moon-lamp",
    "coilemur-sun-dynasty left water-jar",
    "pyranda-sun-dynasty left pomegranate",
    "halcyra-sun-dynasty left trumpet",
    "sunbara-sun-dynasty left hand-mirror",
    "astrabun-sun-dynasty left lotus-sceptre",
    "shadopus-sun-dynasty left papyrus-roll",
    "shadopus-sun-dynasty left scribe-kit",
    "pangrove-sun-dynasty left date-cluster",
    "mossloth-sun-dynasty left shade-fan",
    "voltkit-sun-dynasty left chariot-wheel",
    "tidefin-wa-no-kokoro down pinwheel",
    "tidefin-arirang down tewak",
    "shadopus-hua-yun left jian",
    "halcyra-hua-yun left swallow-kite",
    "pyranda-hua-yun left straw-stand",
    "pangrove-hua-yun left tea-basket",
    "mossloth-hua-yun left penjing",
    "astrabun-hua-yun down mortar",
    "wombolder-hua-yun left cuju",
    "voltkit-hua-yun left firecrackers",
    "cindrake-neon-campus left flask",
    "auralynx-neon-campus left gavel",
    "terradon-neon-campus left basketball",
    "coilemur-neon-campus left robot",
    "duskveil-neon-campus left comedy-mask",
    "wombolder-neon-campus left watering-can",
    "pangrove-neon-campus down drum",
    "pangrove-neon-campus left drumstick",
    "mossloth-neon-campus left pillow",
    "pyranda-neon-campus down cake",
    "glacelle-neon-campus left songbook",
    "halcyra-neon-campus left quiver",
    "sunbara-neon-campus down palette",
    "shadopus-neon-campus left magnifier",
    // Abyssal Expedition, a line a held thing.
    "voltkit-abyssal-expedition left welding-torch",
    "lumoth-abyssal-expedition left plankton-jar",
    "coilemur-abyssal-expedition left sea-cable",
    "pyranda-abyssal-expedition down starfish",
    "wombolder-abyssal-expedition left hand-drill",
    "shadopus-abyssal-expedition down ships-wheel",
    "pangrove-abyssal-expedition left hatch",
    "mossloth-abyssal-expedition left fishbowl",
    // In the paw or beside the tail, it shows from behind too (owner, 15 Dec).
    "tidefin-wa-no-kokoro up pinwheel",
    "tidefin-arirang up tewak",
    // Nova Vanguard.
    "auralynx-nova-vanguard left shield",
    "cindrake-nova-vanguard left hammer",
    "coilemur-nova-vanguard left relay-baton",
    "glacelle-nova-vanguard left spindle",
    "halcyra-nova-vanguard left wind-vane",
    "lumoth-nova-vanguard left lamp-staff",
    "mossloth-nova-vanguard left cloud-jar",
    "mystowl-nova-vanguard left chart-tube",
    "mystowl-nova-vanguard left sky-globe",
    "pangrove-nova-vanguard left buckler",
    "pyranda-nova-vanguard left ember-flask",
    "pyranda-nova-vanguard left first-aid",
    "shadopus-nova-vanguard left sonar-globe",
    "sunbara-nova-vanguard left small-sun",
    "terradon-nova-vanguard left greenhouse",
    "terradon-nova-vanguard left seedling",
    "voltkit-nova-vanguard left parcel",
    "voltkit-nova-vanguard left satchel",
    "wombolder-nova-vanguard left marshal-wand",
    // The champions' own Epics (skins/tailored/singles).
    "voltkit-neon-arcade left joystick",
    "wombolder-gold-rush left pan",
    "cindrake-volcano-forge left blowpipe",
    "pyranda-fireside-knit down mug",
    "sunbara-sunflower down sack",
    "pangrove-golden-sap left pail",
    // Cyber.
    "voltkit-arc-unit left battery",
    "auralynx-prism-mech left prism",
    "lumoth-photon left signal-lamp",
    "mystowl-psi-core left robot-chick",
    "terradon-tank-mk2 left tracks",
    "coilemur-tesla-frame left plug",
    "pyranda-afterburner left engine-bell",
    "glacelle-cryo-unit left ice-pop",
    "halcyra-sniper-drone up rotors",
    "sunbara-solar-mech left watering-can",
    "wombolder-bulldozer left blade",
    "wombolder-bulldozer left gear-lever",
    "shadopus-stealth-mk left wrench",
    "shadopus-stealth-mk left screwdriver",
    "pangrove-scaleroller left drum",
    "pangrove-scaleroller left paddle",
    "mossloth-treehugger left sapling",
  ])
    expect(keys).toContain(key);
  const bad = seen
    .filter((p) => p.shown < (LESS[`${p.key} ${p.prop}`] ?? SHOWN))
    .map((p) => `${p.key} ${p.prop}: ${Math.round(p.shown * 100)}% shows`);
  expect(bad).toEqual([]);
});

/**
 * A prop held in a paw comes out of the paw (owner, 15 Dec: Tidefin's
 * pinwheel stick started in mid-air at its belly in profile): every held
 * stick (`data-grip`, legend-details.ts `poleInHand`) has its grip inside
 * the box of the paw it is held in, the arm part's lowest shape of the
 * champion's own art, in every view. A redesigned arm is one outline, sleeve
 * and cuff over it: there the grip must be on that outline, clear of the
 * sleeve.
 */
test("held props come out of the paw in every view", async ({ page }) => {
  await page.route("**/grip-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/grip-page");
  await showAskedCast(page);
  const pictures = CHAMPION_SKINS.flatMap((s) =>
    (["down", "left", "right", "up"] as const).map((v) => ({
      key: `${s.id} ${v}`,
      svg: creatureSvg(
        s.champion as CharacterId,
        v,
        undefined,
        "0 0 200 200",
        "normal",
        { skin: s.id, stage: 1 },
      ).replace("<svg", '<svg width="400" height="400"'),
    })),
  ).filter((p) => p.svg.includes("data-grip"));
  const found = await page.evaluate((pictures) => {
    const out: { key: string; inside: boolean }[] = [];
    for (const { key, svg } of pictures) {
      document.body.innerHTML = svg;
      for (const grip of document.querySelectorAll<SVGGElement>(
        "[data-grip]",
      )) {
        const [gx, gy] = grip.dataset.grip!.split(" ").map(Number);
        const dot = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "circle",
        );
        dot.setAttribute("cx", String(gx));
        dot.setAttribute("cy", String(gy));
        dot.setAttribute("r", "0.1");
        grip.append(dot);
        const d = dot.getBoundingClientRect();
        const arm = grip.closest("[class^=fighter-]")!;
        // The paw: the arm's own lowest shape (the costume's pieces apart).
        const paw = [
          ...arm.querySelectorAll<SVGGraphicsElement>(
            "path,ellipse,circle,rect",
          ),
        ]
          .filter((s) => !s.closest(".skin-accessory"))
          .map((s) => s.getBoundingClientRect())
          .filter((r) => r.width > 4 && r.height > 4)
          .sort((a, b) => b.bottom - a.bottom)[0];
        const x = d.x + d.width / 2,
          y = d.y + d.height / 2;
        const covers = (cloth: "arm" | "sleeve") => {
          const shape = arm.querySelector<SVGGeometryElement>(
            `path[fill*="-new-${cloth}"]`,
          );
          if (!shape) return null;
          const at = new DOMPoint(x, y).matrixTransform(
            shape.getScreenCTM()!.inverse(),
          );
          return shape.isPointInFill(at);
        };
        out.push({
          key,
          inside:
            covers("arm") === null
              ? x >= paw.left &&
                x <= paw.right &&
                y >= paw.top &&
                y <= paw.bottom
              : covers("arm")! && !covers("sleeve"),
        });
      }
    }
    return out;
  }, pictures);
  // The held props this was made for are found, so the test can't pass empty;
  // a Tidefin that wears its weapon on its back has them there instead
  // (tests/unit/back-weapon.test.ts), and nothing in its paws.
  const slung = !!wornWeapon("tidefin", "down");
  const keys = found.map((f) => f.key);
  for (const skin of ["tidefin-wa-no-kokoro", "tidefin-arirang"])
    for (const v of ["down", "left", "right", "up"])
      expect(keys.includes(`${skin} ${v}`), `${skin} ${v}`).toBe(!slung);
  expect(found.filter((f) => !f.inside).map((f) => f.key)).toEqual([]);
});
