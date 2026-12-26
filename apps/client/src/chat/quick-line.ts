/**
 * Chat's shared words in the player's language (i18n/areas/chat/).
 *
 * Quick chat travels as an id, so each player reads a preset line in their
 * own language: translated here as it is shown, never before it is sent.
 * Emotes are emoji and stay as they are.
 */
import { serverText } from "../i18n/server-text";
import {
  quickKind,
  quickText,
  type ChatQuick,
} from "../../../../packages/shared/src/chat";
import { ENGLISH, t, translated, type MessageKey } from "../i18n";

/** A quick line's words (the emoji for an emote). */
export const quickLine = (id: ChatQuick): string =>
  quickKind(id) === "emote"
    ? quickText(id)
    : translated(`chat.quick.${id}`, quickText(id));

const REFUSALS: readonly MessageKey[] = [
  "chat.refusal.off",
  "chat.refusal.guest",
  "chat.refusal.quick",
  "chat.refusal.place",
  "chat.refusal.battle",
  "chat.refusal.calls",
  "chat.filter.empty",
  "chat.filter.links",
  "chat.filter.contact",
];

/**
 * Why a line can't go (chat.ts typingRefusal and quickRefusal, the chat
 * filter's refusals, worded in English by the shared rules, the server's
 * replies too): the player's language where it is one of those; anything
 * else as it came.
 */
export function refusalLine(english: string): string {
  const key = REFUSALS.find((k) => ENGLISH[k] === english);
  return key ? t(key) : serverText(english);
}
