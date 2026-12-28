/**
 * The friends' portraits, the avatar library's Comic style (avatars.ts):
 * each one's id, name and the champion whose friends may wear it. A file of
 * their own, because the iPhone app is built without them, their pictures
 * included, while story mode is off (build-tools/story-cut.ts): there they
 * are avatars it has never heard of, and show as the default one.
 */
import type { CharacterId } from "../index.js";

export const FRIEND_AVATARS: readonly (readonly [
  id: string,
  name: string,
  friendOf: CharacterId,
])[] = [
  ["ea-avatar-078", "Voltkit", "voltkit"],
  ["ea-avatar-079", "Cindrake", "cindrake"],
  ["ea-avatar-080", "Tidefin", "tidefin"],
  ["ea-avatar-081", "Auralynx", "auralynx"],
  ["ea-avatar-082", "Lumoth", "lumoth"],
  ["ea-avatar-083", "Mystowl", "mystowl"],
  ["ea-avatar-084", "Terradon", "terradon"],
  ["ea-avatar-085", "Duskveil", "duskveil"],
  ["ea-avatar-086", "Coilemur", "coilemur"],
  ["ea-avatar-087", "Pyranda", "pyranda"],
  ["ea-avatar-088", "Glacelle", "glacelle"],
  ["ea-avatar-089", "Halcyra", "halcyra"],
  ["ea-avatar-090", "Sunbara", "sunbara"],
  ["ea-avatar-091", "Astrabun", "astrabun"],
  ["ea-avatar-092", "Wombolder", "wombolder"],
  ["ea-avatar-093", "Shadopus", "shadopus"],
  ["ea-avatar-094", "Pangrove", "pangrove"],
  ["ea-avatar-095", "Mossloth", "mossloth"],
];
