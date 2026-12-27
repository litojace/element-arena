import { flat, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { FURS } from "../props/furs";
import { NAVY, SPARK } from "./cloth";

const INK = FURS.voltkit.ink;
const CASE =
    "M-4.4 -9.4H4.4Q7.6 -9.4 7.6 -6.2V8.2Q7.6 11.4 4.4 11.4H-4.4Q-7.6 11.4 -7.6 8.2V-6.2Q-7.6 -9.4 -4.4 -9.4Z",
  CAP = "M-2.8 -9V-12H2.8V-9Z",
  /** The three bars of its charge, one over the other. */
  BARS = "M-2.8 6.4H2.8M-2.8 1H2.8M-2.8 -4.4H2.8";
/** A round-cornered battery cell, fully charged, upright on (0, 0). */
export const batteryCell = (k: Kit) =>
  softGlow(
    k,
    { r: 18, color: "#ffe45c" },
    line(CASE + CAP, INK, 5.4) +
      line(CASE + CAP, SPARK.light, 2) +
      flat(CAP, SPARK.light) +
      flat(CASE, NAVY.deep) +
      line(BARS, SPARK.base, 4) +
      line("M-2.6 5.6H1M-2.6 0.2H1M-2.6 -5.2H1", "#fffbe0", 1.2),
  );
