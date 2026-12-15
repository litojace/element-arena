/**
 * v8c, "The capybara tower": Sunbara soaks in a hot spring, perfectly
 * calm, with a Shellkin on its orange, a Quillpup on the Shellkin and a
 * Sproutling on top. Pyranda can't watch. Meanwhile a Quillpup in a
 * bandit's headband makes off with an orange from the picnic, another
 * flies a kite, and a knight rides a tortoise over the hill.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, fig, mix, px } from "../v7/kit";
import type { Format } from "../v7/kit";
import { at, cutBySides, frame, groundShadow, pet, svgLayer } from "./kit";
import { drop, kite, orange, picnic, steam, whoosh, wobble } from "./props";
import { bush, stone } from "./scenery";

const HERO: CharacterId = "sunbara";
const GRASS = EL("nature");

/** A daisy seen from above: six cream petals round a gold heart. */
function daisy(x: number, y: number, r: number, turn: number) {
  const petals = Array.from({ length: 6 }, (_, k) => {
    const a = ((k * 60 + turn) * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(a) * r * 0.62).toFixed(0)}" cy="${(y + Math.sin(a) * r * 0.42).toFixed(0)}" r="${(r * 0.42).toFixed(0)}"/>`;
  }).join("");
  return `<g fill="${PAPER}">${petals}</g><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(r * 0.36).toFixed(0)}" ry="${(r * 0.26).toFixed(0)}" fill="${GOLD}"/>`;
}

export function buddies(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const horizon = base - S * 0.42;
  const parts: string[] = [];
  // The sky: Aura's pale blue into Water's, a low sun behind the hero.
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle at ${px(cx)} ${px(horizon - S * 0.1)}, ${mix(GOLD, 35, PAPER)} 0, ${mix(PAPER, 70, EL("aura"))} ${px(S * 0.7)}, transparent ${px(S * 1.7)}),
      linear-gradient(180deg, ${EL("water")} 0, ${EL("aura")} ${px(horizon)})"></div>`);
  const cloud = (x: number, y: number, r: number) =>
    `<g fill="${mix(PAPER, 45, "#fff")}" fill-opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 0.55}"/><circle cx="${x - r * 0.55}" cy="${y - r * 0.3}" r="${r * 0.6}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.75}"/></g>`;
  const hill = (y: number, bend: number, shift: number, fill: string) =>
    `<path d="M${-W * 0.1} ${y + bend} Q${cx + shift} ${y - bend} ${W * 1.1} ${y + bend * 0.8} L${W * 1.1} ${H + 50} L${-W * 0.1} ${H + 50}Z" fill="${fill}"/>`;
  // The spring: warm water with a pale rim, where the hero sits.
  const pondY = base + S * 0.02;
  const pond = (id: string, front: boolean) =>
    `<ellipse cx="${cx + S * 0.1}" cy="${pondY}" rx="${S * 1.32}" ry="${S * 0.25}" fill="url(#water)" ${front ? `clip-path="url(#${id})" fill-opacity=".82"` : `stroke="${mix(PAPER, 60, GRASS)}" stroke-width="${S * 0.05}"`}/>`;
  parts.push(
    svgLayer(
      fr,
      1,
      cloud(cx - S * 1.5, horizon - S * 0.95, S * 0.2) +
        cloud(cx + S * 1.25, horizon - S * 1.1, S * 0.24) +
        hill(
          horizon - S * 0.02,
          S * 0.2,
          -S * 1.6,
          mix(GRASS, 62, EL("aura")),
        ) +
        hill(horizon + S * 0.1, S * 0.16, S * 1.4, mix(GRASS, 86, PAPER)) +
        `<defs><linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GRASS}"/><stop offset="1" stop-color="${mix(GRASS, 62, INK)}"/></linearGradient>
         <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(EL("aura"), 70, PAPER)}"/><stop offset="1" stop-color="${EL("water")}"/></linearGradient></defs>` +
        hill(horizon + S * 0.3, S * 0.1, 0, "url(#meadow)") +
        pond("", false),
    ),
  );
  // Bushes on the hills and stones round the spring's far rim.
  const stones = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.5) / 9;
    const a = Math.PI * (1.08 + 0.84 * t);
    return stone(
      cx + S * 0.1 + Math.cos(a) * S * 1.34,
      pondY + Math.sin(a) * S * 0.25,
      S * (0.16 + 0.05 * (i % 3)),
    );
  }).join("");
  const bushes = [
    [-1.42, 0.2, 0.4],
    [1.3, 0.16, 0.34],
    [-2.1, 0.3, 0.3],
    [2.05, 0.3, 0.42],
    [-2.9, 0.22, 0.36],
    [2.95, 0.2, 0.3],
  ]
    .map(([x, up, w]) => bush(cx + x * S, base - up * S, w * S, GRASS))
    .join("");
  parts.push(svgLayer(fr, 2, bushes + stones));
  // Daisies in the grass, clear of the spring.
  const flowers: string[] = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399963;
    const x = cx + Math.cos(a) * S * (0.5 + 0.1 * i);
    const y =
      base + S * 0.34 + (((i * 37) % 100) / 100) * (H - base - S * 0.42);
    const r = S * (0.03 + 0.012 * (i % 3));
    if (x < r * 2 || x > W - r * 2 || y > H - r * 2) continue;
    flowers.push(daisy(x, y, r, i * 29));
  }
  parts.push(svgLayer(fr, 2, flowers.join("")));
  const shadows: string[] = [];
  const extras: string[] = [];
  /** Something out in the auxiliary art: drawn only where it fits whole. */
  const fits = (x: number, reach: number) =>
    !cutBySides(fr, cx + x * S, reach * S * 1.72);

  // The hero in the spring, and the tower on its orange.
  const heroH = S * 0.8;
  parts.push(
    fig(HERO, {
      look: { skin: "sunbara-bathhouse" },
      x: cx,
      y: base,
      h: heroH,
      mood: "happy",
      edge: "ink",
      weight: 0.011,
      shadow: false,
      z: 7,
    }),
  );
  const shell = { x: cx + S * 0.01, y: base - heroH * 0.9, h: S * 0.46 };
  const pup = { x: cx - S * 0.01, y: shell.y - shell.h * 0.5, h: S * 0.36 };
  const sprout = { x: cx + S * 0.02, y: pup.y - pup.h * 0.6, h: S * 0.27 };
  parts.push(
    pet("pet-shellkin-classic", { ...shell, rot: -3, z: 8 }),
    pet("pet-quillpup-classic", { ...pup, rot: 4, z: 9 }),
    pet("pet-sproutling-classic", { ...sprout, rot: -6, z: 10 }),
    svgLayer(
      fr,
      8,
      `<defs><clipPath id="near"><rect x="0" y="${base - S * 0.1}" width="${W}" height="${S}"/></clipPath></defs>` +
        pond("near", true) +
        `<ellipse cx="${cx}" cy="${base - S * 0.08}" rx="${S * 0.42}" ry="${S * 0.07}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="${S * 0.012}"/>` +
        steam(cx - S * 0.46, base - S * 0.1, S * 0.3) +
        steam(cx + S * 0.44, base - S * 0.12, S * 0.26) +
        steam(cx + S * 1.2, base - S * 0.02, S * 0.24) +
        wobble(pup.x, pup.y - pup.h * 0.4, S * 0.22, "#fff") +
        wobble(sprout.x, sprout.y - sprout.h * 0.45, S * 0.15, "#fff"),
    ),
  );
  // Pyranda, in the spring too, sure it will all fall down.
  const worrier = at(fr, -Math.min(0.86, fr.half - 0.3), 0.04);
  shadows.push(groundShadow(worrier.x, worrier.y, S * 0.66, 0.25));
  parts.push(
    fig("pyranda", {
      pose: { armL: 120, armR: -120 },
      ...worrier,
      h: S * 0.66,
      mood: "hurt",
      rot: -5,
      edge: "ink",
      weight: 0.011,
      shadow: false,
      z: 6,
    }),
  );
  extras.push(drop(worrier.x - S * 0.3, worrier.y - S * 0.5, S * 0.03, -20));
  // Tidefin, who lives in water anyway, at the far end of the spring.
  const bather = at(fr, Math.min(0.9, fr.half - 0.3), -0.02);
  parts.push(
    fig("tidefin", {
      look: { skin: "tidefin-rainy-day" },
      ...bather,
      h: S * 0.56,
      mood: "happy",
      rot: 5,
      edge: "ink",
      weight: 0.011,
      shadow: false,
      z: 7,
    }),
  );
  // The picnic, and the bandit making off with an orange.
  const cloth = at(fr, -0.92, -0.44);
  const bandit = at(fr, -1.5, -0.66);
  if (fits(-1.5, 0.2)) {
    extras.push(picnic(cloth.x, cloth.y, S * 0.7));
    shadows.push(groundShadow(bandit.x, bandit.y, S * 0.54, 0.22));
    parts.push(
      pet("pet-quillpup-bandit", {
        ...bandit,
        h: S * 0.52,
        view: "side",
        rot: -8,
        z: 9,
      }),
    );
    extras.push(
      orange(bandit.x - S * 0.23, bandit.y - S * 0.2, S * 0.07) +
        whoosh(
          bandit.x + S * 0.28,
          bandit.y - S * 0.18,
          S * 0.24,
          3,
          1,
          "#fff",
        ),
    );
  }
  // A Quillpup in flying goggles, and its kite.
  const flyer = at(fr, 1.46, -0.2);
  if (fits(1.46, 0.22)) {
    const up = at(fr, 1.58, 1.28);
    shadows.push(groundShadow(flyer.x, flyer.y, S * 0.38, 0.22));
    parts.push(
      pet("pet-quillpup-pilot", {
        ...flyer,
        h: S * 0.36,
        view: "front3q",
        flip: true,
        z: 9,
      }),
    );
    extras.push(
      kite(up.x, up.y, S * 0.13, flyer.x + S * 0.1, flyer.y - S * 0.14),
    );
  }
  // Up in the sky: Lumoth, who has decided the honeybee is a friend, and
  // the honeybee, who has not.
  const chaser = at(fr, -0.86, 1.2);
  parts.push(
    fig("lumoth", {
      ...chaser,
      h: S * 0.44,
      mood: "happy",
      rot: -14,
      edge: "ink",
      weight: 0.011,
      shadow: false,
      z: 6,
    }),
    pet("pet-sproutling-honeybee", {
      x: chaser.x - S * 0.62,
      y: chaser.y - S * 0.2,
      h: S * 0.22,
      view: "side",
      rot: -10,
      z: 6,
    }),
  );
  extras.push(
    whoosh(chaser.x + S * 0.26, chaser.y - S * 0.2, S * 0.16, 3, 1, "#fff") +
      drop(chaser.x - S * 0.46, chaser.y - S * 0.44, S * 0.022, 30),
  );
  // Wombolder took the hill too fast.
  if (fits(-1.95, 0.3)) {
    const roller = at(fr, -1.95, 0.36);
    parts.push(
      fig("wombolder", {
        ...roller,
        h: S * 0.4,
        mood: "dizzy",
        rot: -100,
        edge: "ink",
        weight: 0.011,
        shadow: false,
        z: 3,
      }),
    );
    extras.push(
      whoosh(roller.x - S * 0.3, roller.y - S * 0.3, S * 0.14, 3, -1, "#fff"),
    );
  }
  // A Sproutling in a flower crown at the daisies.
  const bee = at(fr, 0.62, -0.38);
  parts.push(pet("pet-sproutling-rose", { ...bee, h: S * 0.22, z: 9 }));
  // Over the hill (the header's width only): a knight on its steed, and a
  // Quillpup in a cape keeping watch.
  if (fits(-2.5, 0.3)) {
    const steed = at(fr, -2.5, 0.1);
    shadows.push(groundShadow(steed.x, steed.y, S * 0.55, 0.22));
    parts.push(
      pet("pet-shellkin-lagoon", {
        ...steed,
        h: S * 0.46,
        view: "side",
        flip: true,
        z: 5,
      }),
      pet("pet-quillpup-knight", {
        x: steed.x - S * 0.02,
        y: steed.y - S * 0.22,
        h: S * 0.3,
        view: "side",
        flip: true,
        z: 6,
      }),
    );
  }
  if (fits(2.45, 0.24)) {
    const guard = at(fr, 2.45, 0.12);
    shadows.push(groundShadow(guard.x, guard.y, S * 0.42, 0.22));
    parts.push(
      pet("pet-quillpup-super", { ...guard, h: S * 0.4, flip: true, z: 5 }),
      pet("pet-sproutling-fairy", {
        x: guard.x - S * 0.5,
        y: guard.y - S * 0.42,
        h: S * 0.26,
        z: 5,
      }),
    );
  }
  parts.push(
    svgLayer(fr, 4, shadows.join("")),
    svgLayer(fr, 11, extras.join("")),
  );
  return parts.join("");
}
