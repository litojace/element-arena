import type { Page } from "@playwright/test";

/** The boss frames, with the boss each one belongs to, in raid order. */
export const BOSS_FRAMES = [
  ["conqueror", "Cragmuff"],
  ["reef", "Tidelotl"],
  ["crescent", "Inkpurr"],
  ["moonglass", "Snoozaku"],
  ["stained-glass", "Prismell"],
  ["brazier-frame", "Lumiwick"],
  ["conductor-frame", "Storm Twins"],
] as const;
export const LEVELS = [0, 1, 2, 3, 4, 5];
export const OUT = process.env.FRAMES_OUT ?? "test-results/frame-sheets/out";
/** FRAMES=conqueror,reef: only those frames. */
const only = process.env.FRAMES?.split(",");
export const CHOSEN = BOSS_FRAMES.filter(([id]) => !only || only.includes(id));

/** A module as the page itself loaded it, so what we draw is the game's own. */
export const loaded = (page: Page, name: string) =>
  page.evaluate((file) => {
    const entry = performance
      .getEntriesByType("resource")
      .find((e) => new URL(e.name).pathname.endsWith(file));
    if (!entry) throw new Error(`frame sheets: the page never loaded ${file}`);
    return entry.name;
  }, `/apps/client/src/${name}`);
const portraits = (page: Page) => loaded(page, "portraits.ts");
const AVATAR = "ea-avatar-001";

/** Put a boss frame at a star level on the Lobby header's own portrait. */
export const wearInHeader = async (
  page: Page,
  frame: string,
  stars: number,
  avatar = AVATAR,
) =>
  page.evaluate(
    async ([module, avatar, frame, stars]) => {
      const { avatarImage, framePortrait } = await import(module as string);
      document.querySelector("#account-profile .account-avatar")!.innerHTML =
        framePortrait(avatarImage(avatar), frame, stars);
    },
    [await portraits(page), avatar, frame, stars] as const,
  );

/** A board over the page: one row for each frame, one cell for each level. */
export const board = async (
  page: Page,
  title: string,
  rows: readonly (readonly [string, string])[],
  sizes: readonly number[],
  { levels = LEVELS, wrapper = "", light = false } = {},
) =>
  page.evaluate(
    async ([module, avatar, title, rows, sizes, levels, wrapper, light]) => {
      const { avatarImage, framePortrait } = await import(module as string);
      document.querySelector("#frame-board")?.remove();
      const el = document.createElement("div");
      el.id = "frame-board";
      el.style.cssText =
        "position:absolute;left:0;top:0;z-index:99999;padding:24px;width:max-content;background:#1b2440;box-shadow:0 0 0 12px #1b2440;color:#fff3dc;font:700 15px Archivo,sans-serif";
      if (light)
        el.style.cssText += ";background:#f5ead6;color:#14110d;box-shadow:none";
      const cell = (frame: string, stars: number) =>
        `<td style="padding:0 10px;vertical-align:middle"><div style="display:flex;align-items:center;gap:26px">${(
          sizes as number[]
        )
          .map(
            (s) =>
              `<div style="padding:${s * 0.38}px ${s * 0.24}px"><div class="${wrapper}" style="width:${s}px;height:${s}px">${framePortrait(avatarImage(avatar), frame, stars)}</div></div>`,
          )
          .join("")}</div></td>`;
      el.innerHTML = `<h1 style="font:400 30px Anton,sans-serif;margin:0 0 8px">${title}</h1><table style="border-spacing:0"><tr><th></th>${(levels as number[]).map((n) => `<th style="padding:6px">${n} star${n === 1 ? "" : "s"}</th>`).join("")}</tr>${(
        rows as [string, string][]
      )
        .map(
          ([id, boss]) =>
            `<tr><th style="text-align:left;padding-right:12px">${boss}<br><small>${id}</small></th>${(levels as number[]).map((n) => cell(id, n)).join("")}</tr>`,
        )
        .join("")}</table>`;
      document.body.append(el);
      await Promise.all(
        [...el.querySelectorAll("img")].map((i) => i.decode().catch(() => {})),
      );
      await new Promise((r) => setTimeout(r, 600));
    },
    [
      await portraits(page),
      AVATAR,
      title,
      rows,
      sizes,
      levels,
      wrapper,
      light,
    ] as const,
  );
