import { rmSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";
import { fillLegalPages } from "../../../scripts/legal-name.mjs";
import { isPhoneApp } from "./phone-app";

/** The website's own pages, that an app opens live (PRIVACY_URL, termsUrl). */
const WEB_PAGES = ["terms.html", "privacy.html", "support.html"];

/**
 * The website's legal pages get the owner's name (scripts/legal-name.mjs).
 * The apps carry none of these pages, so an app can't show an old text or an
 * unfilled name.
 */
export function legalPages(mode: string): Plugin {
  let outDir = "dist";
  return {
    name: "legal-pages",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (isPhoneApp(mode))
        for (const page of WEB_PAGES)
          rmSync(join(outDir, page), { force: true });
      else fillLegalPages(outDir);
    },
  };
}
