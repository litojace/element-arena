/** Lets a Node script import what the client does: a sound or a picture is
 *  its file's path (Vite does this in the game), a stylesheet is nothing. */
import { registerHooks } from "node:module";

const ASSET = /\.(m4a|webp|png|jpg|svg|woff2|css)(\?.*)?$/;
registerHooks({
  load(url, context, next) {
    if (!ASSET.test(url)) return next(url, context);
    const path = decodeURIComponent(new URL(url).pathname);
    return {
      format: "module",
      shortCircuit: true,
      source: `export default ${JSON.stringify(path)};`,
    };
  },
});
