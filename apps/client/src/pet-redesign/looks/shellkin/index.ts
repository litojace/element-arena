import type { Looks } from "../look";
import { bubbleWizard } from "./bubble-wizard";
import { fortress } from "./fortress";
import { mossStone } from "./moss-stone";
import { sailor } from "./sailor";

/** Shellkin's looks designed for its 2.0 body, by skin id. */
export const SHELLKIN_LOOKS: Looks = {
  "pet-shellkin-mossstone": mossStone,
  "pet-shellkin-sailor": sailor,
  "pet-shellkin-bubblewizard": bubbleWizard,
  "pet-shellkin-fortress": fortress,
};
