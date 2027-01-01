/** Where Pyranda drops its bag in shot 26, there it stays until it fetches it
 *  in 51: what Mossloth's steps are measured by. */
import type { Ready } from "../clips/clip";
import { BAG, BENCH } from "../kitchen-map";

export const bagStays = ({ bag }: Pick<Ready, "bag">) => [
  bag({ ...BAG, up: BENCH.tall }),
];
