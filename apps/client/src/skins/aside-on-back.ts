import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/**
 * What a redesigned champion wears in the middle of its back, and how far to
 * the left of it a number or a scroll goes: Wombolder's boulder holds a
 * fossil, and a snail lives in Mossloth's moss.
 */
const ASIDE: Partial<Record<CharacterId, number>> = {
  wombolder: 27,
  mossloth: 23,
};
export const asideOnBack = (k: Pick<Kit, "id">) =>
  redesignOf(k.id) ? (ASIDE[k.id] ?? 0) : 0;
