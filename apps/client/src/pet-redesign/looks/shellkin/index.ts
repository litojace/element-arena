import type { Looks } from "../look";
import { bubbleWizard } from "./bubble-wizard";
import { captain } from "./captain";
import { coral } from "./coral";
import { diver } from "./diver";
import { fortress } from "./fortress";
import { gentleman } from "./gentleman";
import { lagoon } from "./lagoon";
import { mossStone } from "./moss-stone";
import { pearlBelle } from "./pearl-belle";
import { pebble } from "./pebble";
import { plum } from "./plum";
import { sailor } from "./sailor";
import { sandy } from "./sandy";
import { abyssalEmperor } from "./abyssal";
import { lanternKeeper } from "./lantern-keeper";
import { leviathan } from "./leviathan";
import { moonTide } from "./moon-tide";
import { nebula } from "./nebula";
import { reefRoyal } from "./reef-royal";
import { shellkinClimber } from "./tiny-climber";
import { treasure } from "./treasure";

/** Shellkin's looks designed for its 2.0 body, by skin id. */
export const SHELLKIN_LOOKS: Looks = {
  "pet-shellkin-sandy": sandy,
  "pet-shellkin-lagoon": lagoon,
  "pet-shellkin-coral": coral,
  "pet-shellkin-mossstone": mossStone,
  "pet-shellkin-plum": plum,
  "pet-shellkin-pebble": pebble,
  "pet-shellkin-sailor": sailor,
  "pet-shellkin-gentleman": gentleman,
  "pet-shellkin-diver": diver,
  "pet-shellkin-captain": captain,
  "pet-shellkin-pearl": pearlBelle,
  "pet-shellkin-lantern": lanternKeeper,
  "pet-shellkin-reef": reefRoyal,
  "pet-shellkin-treasure": treasure,
  "pet-shellkin-tiny-climber": shellkinClimber,
  "pet-shellkin-abyssal": abyssalEmperor,
  "pet-shellkin-moontide": moonTide,
  "pet-shellkin-nebula": nebula,
  "pet-shellkin-leviathan": leviathan,
  "pet-shellkin-bubblewizard": bubbleWizard,
  "pet-shellkin-fortress": fortress,
};
