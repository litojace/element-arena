import type { TailoredCostume } from "../types";
import { AURALYNX } from "./auralynx";
import { HALCYRA } from "./halcyra";

/** Wa no Kokoro, drawn anew for 2.0 (docs/wa-no-kokoro-references.md). */
export const WA_NO_KOKORO: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-wa-no-kokoro": AURALYNX,
  "halcyra-wa-no-kokoro": HALCYRA,
};
