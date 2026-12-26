/**
 * Each active title's own colour, from the public title catalogue
 * (GET /api/title-colors; owner, 2 Dec 2026). A reward preview shows a
 * title you don't own yet in its real colour; until the catalogue is
 * here (or on an older server) it is null and the title takes the default
 * gold (title-tag.ts).
 */
const HEX = /^#[0-9a-fA-F]{6}$/;
let colors = new Map<string, string>();

export function setTitleColors(value: unknown) {
  const next = new Map<string, string>();
  if (value && typeof value === "object")
    for (const [name, color] of Object.entries(value))
      if (typeof color === "string" && HEX.test(color)) next.set(name, color);
  colors = next;
}

/** A title's colour in the catalogue, or null when it isn't known. */
export const titleColorOf = (name: string) => colors.get(name) ?? null;
