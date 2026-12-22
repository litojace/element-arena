// What a Cragmuff design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and its painted atlas.
import type { CragmuffBuild } from "../../boss-cragmuff-build";
import type { Atlas } from "../kit/atlas";

export interface CragmuffDesign {
  /** Names its texture. */
  name: string;
  build: CragmuffBuild;
  paint(): Atlas;
}
