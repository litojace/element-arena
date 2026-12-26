import { defineConfig } from "@playwright/test";
import base from "../effect-sheets/playwright.config";
export default defineConfig({ ...base, testDir: "." });
