/**
 * The visual harness's server for films. Each port keeps its own prepared
 * packages: two servers that start together on one cache throw out each
 * other's, and their pages fail to load.
 */
import { mergeConfig } from "vite";
import harness from "../../tests/visual/vite.config";

const port = process.env.VISUAL_PORT;
export default mergeConfig(harness, {
  cacheDir: `${import.meta.dirname}/../../node_modules/.vite-series-${port}`,
});
