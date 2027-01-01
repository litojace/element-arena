import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  FOUNDER_PACK,
  FOUNDER_TOP_UP,
} from "../../packages/shared/src/founder-pack";

// Every page that names what the Founder pack gives says the number the game
// pays: a buyer must never read more than they get (docs/founder-pack.md).
const said = (n: number) => n.toLocaleString("en-US");
const text = (file: string) => readFileSync(file, "utf8").replace(/\s+/g, " ");

it.each([
  ["apps/client/public/terms.html", "once per account: {n} coins"],
  ["apps/site/terms/index.html", "once per account: {n} coins"],
  ["apps/client/public/support.html", "It has {n} coins plus the Founder"],
  ["apps/site/support/index.html", "It has {n} coins plus the Founder"],
  ["docs/app-store-2-0.md", "once per account: {n} in-game coins"],
  ["docs/founder-pack.md", "`{n} coins, a Founder frame, aura and title`"],
])("%s", (file, words) => {
  expect(text(file)).toContain(words.replace("{n}", said(FOUNDER_PACK.coins)));
});

it("the reviewer's notes tell what earlier buyers got, in Apple's 4,000 bytes", () => {
  const notes = readFileSync("docs/app-store-2-0.md", "utf8").match(
    /## Notes for the reviewer \(([\d,]+) \/ 4,000 bytes\)\n\n```text\n([\s\S]*?)\n```/,
  )!;
  expect(notes[2]).toContain(
    `Before 2.0 it gave ${said(FOUNDER_TOP_UP.granted)} coins; earlier buyers have received the other ${said(FOUNDER_TOP_UP.coins)}`,
  );
  const bytes = Buffer.byteLength(notes[2]);
  expect(said(bytes)).toBe(notes[1]);
  expect(bytes).toBeLessThanOrEqual(4000);
});

it("the description the owner pastes fits Apple's 45 characters", () => {
  const description = readFileSync(
    "docs/coin-packs-owner-steps.md",
    "utf8",
  ).match(/```founder-description\n\s*(.*?)\n/)![1];
  expect(description).toBe(
    `${said(FOUNDER_PACK.coins)} coins, a Founder frame, aura and title`,
  );
  expect(description.length).toBeLessThanOrEqual(45);
});
