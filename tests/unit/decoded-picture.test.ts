import { afterEach, expect, it, vi } from "vitest";
import { decodedPicture } from "../../apps/client/src/art/decoded-picture";

/** A picture the browser can't decode is never put on a stage: the fighter
 * stands without it (art/decoded-picture.ts). */
const revoked: string[] = [];
function browser(decode: () => Promise<void>) {
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = decode;
    },
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:one");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation((u) => {
    revoked.push(u);
  });
  return vi.spyOn(console, "warn").mockImplementation(() => {});
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  revoked.length = 0;
});

it("gives a decoded picture's address", async () => {
  const warn = browser(() => Promise.resolve());
  expect(await decodedPicture(new Blob(["x"]), "test")).toBe("blob:one");
  expect(revoked).toEqual([]);
  expect(warn).not.toHaveBeenCalled();
});

it("gives none for one that can't be decoded, lets it go and says which", async () => {
  const warn = browser(() => Promise.reject(new Error("no")));
  expect(await decodedPicture(new Blob(["xyz"]), "test")).toBeNull();
  expect(revoked).toEqual(["blob:one"]);
  expect(warn.mock.calls[0]![0]).toBe(
    "test: this browser can't show the picture (3 bytes)",
  );
});
