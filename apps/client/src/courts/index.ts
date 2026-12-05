import type { CourtArt } from "./types";
import { BAMBOO_DOJO } from "./bamboo-dojo";

/** The courts painted from their own module (the rest still use arena-courts.ts). */
export const COURT_ART: Partial<Record<string, CourtArt>> = {
  classic: BAMBOO_DOJO,
};
