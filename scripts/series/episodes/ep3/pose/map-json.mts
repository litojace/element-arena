/** The roof's map as JSON, for the poses in Python: one map for both. */
import * as map from "../roof-map";

console.log(
  JSON.stringify(
    Object.fromEntries(
      Object.entries(map).filter(([, it]) => typeof it !== "function"),
    ),
  ),
);
