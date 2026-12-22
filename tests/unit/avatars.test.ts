import { readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { CHARACTERS, FIGHTER_IDS } from "../../packages/shared/src/index";
import {
  AVATARS,
  AVATAR_STYLES,
  DEFAULT_AVATAR,
  avatarSchema,
  avatarUrl,
  isAvatar,
  knownAvatar,
} from "../../packages/shared/src/avatars";

// The avatar library (packages/shared/src/avatars.ts): 95 avatars in four
// styles, a picture for each and no other (each batch is added to the ones
// before it, which all stay: owner, 19 Nov).
it("has 95 avatars in four styles, each with its picture and no other", () => {
  expect(AVATARS).toHaveLength(95);
  expect(
    AVATAR_STYLES.map((s) => AVATARS.filter((a) => a.style === s.id).length),
  ).toEqual([26, 26, 25, 18]);
  const ids = AVATARS.map((a) => a.id);
  expect(new Set(ids).size).toBe(95);
  expect(ids.at(-1)).toBe("ea-avatar-095");
  const files = readdirSync("apps/client/public/assets/avatars").sort();
  expect(files).toEqual(ids.map((id) => `${id}.webp`).sort());
  expect(avatarSchema.safeParse("ea-avatar-095").success).toBe(true);
  expect(avatarSchema.safeParse("ea-avatar-096").success).toBe(false);
});

it("keeps the Comic style for each champion's friends, and nothing else", () => {
  const comic = AVATARS.filter((a) => a.style === "comic");
  expect(comic.map((a) => a.friendOf)).toEqual([...FIGHTER_IDS]);
  for (const a of comic) expect(a.name).toBe(CHARACTERS[a.friendOf!].name);
  expect(AVATARS.filter((a) => a.friendOf)).toEqual(comic);
});

// The database's id check (migration 20261222170000) takes exactly these.
it("matches the database's id check", () => {
  const check = /^ea-avatar-0(0[1-9]|[1-8][0-9]|9[0-5])$/;
  for (const a of AVATARS) expect(a.id).toMatch(check);
  expect("ea-avatar-096").not.toMatch(check);
});

// Someone on a newer app may wear an avatar this one has never heard of (the
// 1.0 app meets the Comic style that way): the default shows, not a picture
// that isn't there.
it("shows the default for an avatar newer than the app", () => {
  expect(isAvatar("ea-avatar-096")).toBe(false);
  expect(knownAvatar("ea-avatar-096")).toBe(DEFAULT_AVATAR);
  expect(avatarUrl("ea-avatar-096")).toBe(
    `/assets/avatars/${DEFAULT_AVATAR}.webp`,
  );
});
