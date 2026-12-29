/**
 * The player avatar library (docs/hidden-picks.md, "Avatars"): who a player
 * is, shown wherever they are (seats, the player card, Friends), whatever
 * fighter they play. Two styles, every avatar free:
 *
 *   - Expressions: the 18 champions and the raid bosses (the Storm Twins
 *     together), each in a mood of its own;
 *   - Comic, the friends' portraits: each champion as it looks at a friend,
 *     worn once it has given you FRIEND_AVATAR_HEARTS hearts in the story.
 *     They are listed in story/friend-avatars.ts. The game paints them
 *     itself (scripts/friend-portraits), and the database refuses one
 *     without those hearts (migration 20261228110000).
 *
 * The first two styles, Soft 3D and Anime 2D, are retired (owner, 29 Dec).
 * Their ids are still saved and sent (players who chose one, apps 1.x), so
 * they stay valid, and show as the same character's Expressions avatar.
 *
 * The pictures are 256 px WebP in apps/client/public/assets/avatars/<id>.webp,
 * transparent outside their circle; the frame is drawn by the game. The id
 * is what is saved (arena_profiles.avatar).
 */
import { z } from "zod";
import type { CharacterId } from "./index.js";
import { FRIEND_AVATARS } from "./story/friend-avatars.js";

export type AvatarStyle = "expressions" | "comic";
export interface Avatar {
  id: string;
  name: string;
  style: AvatarStyle;
  kind: "champion" | "boss";
  /** The champion whose friends may wear it (the Comic style); none: everyone. */
  friendOf?: CharacterId;
}

const LIST: [string, string, AvatarStyle, Avatar["kind"]][] = [
  ["ea-avatar-053", "Voltkit", "expressions", "champion"],
  ["ea-avatar-054", "Cindrake", "expressions", "champion"],
  ["ea-avatar-055", "Tidefin", "expressions", "champion"],
  ["ea-avatar-056", "Auralynx", "expressions", "champion"],
  ["ea-avatar-057", "Lumoth", "expressions", "champion"],
  ["ea-avatar-058", "Mystowl", "expressions", "champion"],
  ["ea-avatar-059", "Terradon", "expressions", "champion"],
  ["ea-avatar-060", "Duskveil", "expressions", "champion"],
  ["ea-avatar-061", "Coilemur", "expressions", "champion"],
  ["ea-avatar-062", "Pyranda", "expressions", "champion"],
  ["ea-avatar-063", "Glacelle", "expressions", "champion"],
  ["ea-avatar-064", "Halcyra", "expressions", "champion"],
  ["ea-avatar-065", "Sunbara", "expressions", "champion"],
  ["ea-avatar-066", "Astrabun", "expressions", "champion"],
  ["ea-avatar-067", "Wombolder", "expressions", "champion"],
  ["ea-avatar-068", "Shadopus", "expressions", "champion"],
  ["ea-avatar-069", "Pangrove", "expressions", "champion"],
  ["ea-avatar-070", "Mossloth", "expressions", "champion"],
  ["ea-avatar-071", "Cragmuff", "expressions", "boss"],
  ["ea-avatar-072", "Tidelotl", "expressions", "boss"],
  ["ea-avatar-073", "Inkpurr", "expressions", "boss"],
  ["ea-avatar-074", "Snoozaku", "expressions", "boss"],
  ["ea-avatar-075", "Prismell", "expressions", "boss"],
  ["ea-avatar-076", "Lumiwick", "expressions", "boss"],
  ["ea-avatar-077", "Storm Twins", "expressions", "boss"],
];
export const AVATARS: readonly Avatar[] = [
  ...LIST.map(([id, name, style, kind]) => ({ id, name, style, kind })),
  ...FRIEND_AVATARS.map(([id, name, friendOf]): Avatar => ({
    id,
    name,
    style: "comic",
    kind: "champion",
    friendOf,
  })),
];
export const AVATAR_IDS = AVATARS.map((a) => a.id) as [string, ...string[]];
export const AVATAR_BY_ID: ReadonlyMap<string, Avatar> = new Map(
  AVATARS.map((a) => [a.id, a]),
);
/** A new player's avatar until they choose one. */
export const DEFAULT_AVATAR = "ea-avatar-053";

const avatarId = (n: number) => `ea-avatar-${String(n).padStart(3, "0")}`;
/**
 * The retired styles' ids, each with the avatar it shows as now. Both sets
 * were in the order of Expressions, but with the Storm Twins, Fizz and
 * Crackle, one each at the end.
 */
export const RETIRED_AVATARS: ReadonlyMap<string, string> = new Map(
  [1, 27].flatMap((first) =>
    Array.from({ length: 26 }, (_, i): [string, string] => [
      avatarId(first + i),
      avatarId(53 + Math.min(i, 24)),
    ]),
  ),
);
export const AVATAR_STYLES: { id: AvatarStyle; name: string }[] = [
  { id: "expressions", name: "Expressions" },
  { id: "comic", name: "Comic" },
];
/** The hearts a champion gives before you wear its Comic portrait. */
export const FRIEND_AVATAR_HEARTS = 2;
/** What a client may save: apps 1.x still offer the retired ones. */
export const avatarSchema = z.enum([
  ...AVATAR_IDS,
  ...RETIRED_AVATARS.keys(),
] as [string, ...string[]]);

/**
 * Your own picture (migration 20261119110000): "photo:" and its id. The
 * game server serves it at /api/avatar-photo/<id> (a hidden or removed
 * one redirects to the default avatar).
 */
const PHOTO =
  /^photo:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
export const photoIdOf = (avatar: unknown) =>
  typeof avatar === "string" ? (PHOTO.exec(avatar)?.[1] ?? null) : null;
/** Pictures sent from a phone: 256 px square, at most this many bytes. */
export const PHOTO_SIZE = 256;
export const PHOTO_MAX_BYTES = 65536;
/** The biggest photo a player may pick on their device. */
export const PHOTO_SOURCE_MAX_BYTES = 10 * 1024 * 1024;

/** A library avatar (a retired one too) or a picture. */
export const isAvatar = (id: unknown) =>
  typeof id === "string" &&
  (AVATAR_BY_ID.has(id) || RETIRED_AVATARS.has(id) || !!photoIdOf(id));
/** The avatar a saved value shows as: the default when it isn't one. */
export const knownAvatar = (id: unknown) =>
  isAvatar(id)
    ? (RETIRED_AVATARS.get(id as string) ?? (id as string))
    : DEFAULT_AVATAR;
/**
 * Where the picture is served from: the client's public folder for the
 * library, the game server for a photo (prefix the server's origin).
 */
export const avatarUrl = (id: unknown) => {
  const known = knownAvatar(id);
  const photo = photoIdOf(known);
  return photo ? `/api/avatar-photo/${photo}` : `/assets/avatars/${known}.webp`;
};
