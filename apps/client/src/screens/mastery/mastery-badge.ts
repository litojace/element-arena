import { MASTERY_TIERS } from "../../../../../packages/shared/src/accounts";
import type { TierName } from "./mastery-model";

/**
 * The four mastery badges, drawn (64-unit box, light from above): Bronze a
 * hammered round medal with rivets, Silver a beveled shield, Gold a crowned
 * sun, Crystal a cluster of cut crystals in a claw. Each has a silhouette of
 * its own, so they are told apart without their color; an unearned one is
 * the same silhouette as an empty mold. Shipped as one picture each
 * (badgeImage), shared by every copy on the page.
 */
const INK = "#17120f";
const paw = (fill: string, light: string, y = 0) => {
  const pad = (dy: number, color: string) =>
    `<g fill="${color}" transform="translate(0 ${y + dy})"><path d="M32 32.5c-4 0-7.6 3.6-7.6 6.8 0 2.4 1.9 3.6 4 3.3 1.3-.2 2.3-.6 3.6-.6s2.3.4 3.6.6c2.1.3 4-.9 4-3.3 0-3.2-3.6-6.8-7.6-6.8z"/><ellipse cx="24.3" cy="31.5" rx="2.3" ry="3" transform="rotate(-24 24.3 31.5)"/><ellipse cx="29.2" cy="27.6" rx="2.4" ry="3.2" transform="rotate(-7 29.2 27.6)"/><ellipse cx="34.8" cy="27.6" rx="2.4" ry="3.2" transform="rotate(7 34.8 27.6)"/><ellipse cx="39.7" cy="31.5" rx="2.3" ry="3" transform="rotate(24 39.7 31.5)"/></g>`;
  return pad(1.1, light) + pad(0, fill);
};
const fade = (id: string, stops: string[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map(
      (c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`,
    )
    .join("")}</linearGradient>`;
const around = (n: number, r: number, cx: number, cy: number, from = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(
      (v) => +v.toFixed(2),
    );
  });

const SHIELD =
  "M32 5.5 53.5 12.5V31C53.5 44.5 44 53 32 58 20 53 10.5 44.5 10.5 31V12.5Z";
const SUN = (() => {
  const tips = around(14, 25, 32, 36, -Math.PI / 2);
  const dips = around(14, 18.5, 32, 36, -Math.PI / 2 + Math.PI / 14);
  return `M${tips.map((p, i) => `${p} ${dips[i]}`).join(" ")}Z`;
})();
const CROWN = "M20.5 20 18.5 7.5 26 12.5 32 3.5 38 12.5 45.5 7.5 43.5 20Z";
const CLUSTER =
  "M32 3 40.5 12.5 41 24 50.5 18.5 56.5 25 50 44 43.5 53.5 47 60H17L20.5 53.5 14 44 7.5 25 13.5 18.5 23 24 23.5 12.5Z";

/** Each badge's outline, for the empty mold. */
const SILHOUETTE: Record<TierName, string> = {
  Bronze: `<circle cx="32" cy="32" r="25"/>`,
  Silver: `<path d="${SHIELD}"/>`,
  Gold: `<path d="${SUN}"/><path d="${CROWN}"/>`,
  Crystal: `<path d="${CLUSTER}"/>`,
};

const ART: Record<TierName, () => string> = {
  Bronze: () =>
    `<defs>${fade("a", ["#f3c79f", "#d69a6a", "#8a5130"])}${fade("b", ["#9c6138", "#c98a5a"])}</defs><circle cx="32" cy="32" r="25" fill="url(#a)" stroke="${INK}" stroke-width="2.4"/><circle cx="32" cy="32" r="18" fill="url(#b)" stroke="#6d3f22" stroke-width="1.4"/><path d="M14.5 35a18 18 0 0 0 35 0" fill="none" stroke="#f0c39a" stroke-width="1.2" opacity=".8"/><g fill="#e9b488" opacity=".45"><ellipse cx="21" cy="24" rx="3.2" ry="2"/><ellipse cx="42.5" cy="23.5" rx="2.6" ry="1.7"/><ellipse cx="20.5" cy="40" rx="2.2" ry="1.5"/><ellipse cx="44" cy="40.5" rx="3" ry="1.9"/><ellipse cx="32" cy="46.5" rx="3" ry="1.3"/></g>${around(
      8,
      21.5,
      32,
      32,
      Math.PI / 8,
    )
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="1.9" fill="#7a4526"/><circle cx="${x}" cy="${(y - 0.5).toFixed(2)}" r="1.3" fill="#ffdcb8"/>`,
      )
      .join("")}${paw("#6d3f22", "#f0c39a", -2.5)}`,
  Silver: () =>
    `<defs>${fade("a", ["#ffffff", "#cfd8e6", "#8b97ac"])}${fade("b", ["#b9c4d6", "#76839a"])}${fade("c", ["#8f9bb1", "#dbe3ee"])}</defs><path d="${SHIELD}" fill="url(#a)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 6.5 52.5 13.2V31C52.5 43.8 43.6 52 32 57Z" fill="url(#b)" opacity=".75"/><path d="M32 12 47.5 17V31C47.5 40.5 41 47 32 51.2 23 47 16.5 40.5 16.5 31V17Z" fill="url(#c)" stroke="#5f6b81" stroke-width="1.3" stroke-linejoin="round"/><path d="M18 18.2 32 13.7 46 18.2" fill="none" stroke="#5f6b81" stroke-width="1" opacity=".5"/><g stroke="#f7faff" stroke-width=".9" opacity=".6"><path d="M20 25 27 18M20 31.5 24.5 27M39 46 46 39M37 41.5 46 32.5"/></g><g fill="#5f6b81"><circle cx="14" cy="16" r="1.5"/><circle cx="50" cy="16" r="1.5"/><circle cx="32" cy="54.3" r="1.5"/></g><g fill="#fff"><circle cx="14" cy="15.5" r=".9"/><circle cx="50" cy="15.5" r=".9"/><circle cx="32" cy="53.8" r=".9"/></g>${paw("#4d586d", "#ffffff", -5)}`,
  Gold: () =>
    `<defs>${fade("a", ["#fff1b8", "#ffd166", "#b8780f"])}${fade("b", ["#c98a17", "#ffdc7c"])}${fade("c", ["#fff6d2", "#ffc845", "#c4830f"])}</defs><path d="${SUN}" fill="url(#a)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="${around(
      14,
      24,
      32,
      36,
      -Math.PI / 2,
    )
      .map(([x, y]) => `M32 36 ${x} ${y}`)
      .join(
        "",
      )}" stroke="#a86a0c" stroke-width=".9" opacity=".55"/><circle cx="32" cy="36" r="15.5" fill="url(#c)" stroke="#8a5608" stroke-width="1.5"/><circle cx="32" cy="36" r="12" fill="url(#b)" stroke="#8a5608" stroke-width="1"/>${paw("#7a4a05", "#fff1b8", 0.5)}<path d="${CROWN}" fill="url(#c)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 17h22l-.5 3h-21z" fill="#a86a0c"/><circle cx="32" cy="14" r="2.5" fill="#e0143a" stroke="#7c0a20" stroke-width=".9"/><circle cx="31.2" cy="13.2" r=".8" fill="#ffd0d8"/>`,
  Crystal: () =>
    `<defs>${fade("a", ["#e9fdff", "#9ff3ff"])}${fade("b", ["#9ff3ff", "#3fa6cc"])}${fade("c", ["#62c6e4", "#256a9a"])}${fade("d", ["#f4f8ff", "#a9b6ca", "#66728a"])}</defs><g stroke-linejoin="round"><g stroke="${INK}" stroke-width="2.4" fill="${INK}"><path d="${CLUSTER}"/></g><path d="M13.5 19.5 8.7 25.2 15.2 44 24 51 23 31Z" fill="url(#b)"/><path d="M13.5 19.5 8.7 25.2 15.2 44 18 30Z" fill="url(#a)"/><path d="M50.5 19.5 55.3 25.2 48.8 44 40 51 41 31Z" fill="url(#c)"/><path d="M50.5 19.5 41 25.5 41 47 46 30Z" fill="url(#b)"/><path d="M32 4.5 24.7 12.8 24 49H40L39.3 12.8Z" fill="url(#b)"/><path d="M32 4.5 24.7 12.8 24 49 28.7 49 29 15.5Z" fill="url(#a)"/><path d="M32 4.5 39.3 12.8 40 49H35.5L35 15.5Z" fill="url(#c)"/><path d="M24.7 12.8 29 15.5H35L39.3 12.8M29 15.5 32 4.5 35 15.5" fill="none" stroke="#fff" stroke-width=".8" opacity=".85"/><path d="M26.3 18v14" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/><path d="M12.5 25.5 15.5 35" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".9"/><path d="M15 43.5C20 49.5 26 50.5 32 50.5S44 49.5 49 43.5L43 53.5 46 59H18L21 53.5Z" fill="url(#d)" stroke="${INK}" stroke-width="1.6"/><path d="M21.5 53.5H42.5" stroke="#66728a" stroke-width="1.2"/><path d="M32 50.5 35.5 54 32 57.5 28.5 54Z" fill="url(#a)" stroke="#256a9a" stroke-width="1"/></g>`,
};

const SVG = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${inner}</svg>`;
export const badgeSvg = (tier: TierName, earned = true) =>
  SVG(
    earned
      ? `<ellipse cx="32" cy="60.5" rx="17" ry="2.5" fill="#000" opacity=".45"/>${ART[tier]()}`
      : `<g fill="#0d0d0f" stroke="#6c6c75" stroke-width="2.2" stroke-linejoin="round">${SILHOUETTE[tier]}</g>`,
  );

const urls = new Map<string, string>();
/** A badge as a picture. It is decoration: the words beside it say it. */
export function badgeImage(tier: TierName, earned = true) {
  const key = `${tier}${earned ? "" : " mold"}`;
  let url = urls.get(key);
  if (!url) {
    url = URL.createObjectURL(
      new Blob([badgeSvg(tier, earned)], { type: "image/svg+xml" }),
    );
    urls.set(key, url);
  }
  return `<img class="ms-badge" src="${url}" alt="" data-badge="${tier}"${earned ? "" : ' data-mold=""'} draggable="false">`;
}

/** The token that holds a tier's color (themes/poster/tokens.css). */
export const tierColor = (tier: TierName) =>
  `var(--mastery-${tier.toLowerCase()})`;
export const TIER_NAMES = MASTERY_TIERS.map((t) => t.name);
