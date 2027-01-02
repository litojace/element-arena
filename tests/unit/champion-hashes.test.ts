import { expect, it } from "vitest";
import { championHashes } from "../../scripts/sticker-paint/champion-art";

const hashOf = (drawn: string) => championHashes({ auralynx: drawn }).auralynx;

// Chromium paints and notes the hash, Node checks it: the last digits of one
// turn differed between the two, and the check could never pass (1 Jan).
it("is one hash for the same drawing in the page and in Node", () => {
  expect(hashOf('<g transform="rotate(-12.288277993217989)"/>')).toBe(
    hashOf('<g transform="rotate(-12.288277993217974)"/>'),
  );
});

it("is another hash for anything a person could see", () => {
  expect(hashOf('<g transform="rotate(-12.289)"/>')).not.toBe(
    hashOf('<g transform="rotate(-12.288277993217974)"/>'),
  );
  expect(hashOf('<path d="M1.23 4"/>')).not.toBe(hashOf('<path d="M1.24 4"/>'));
});
