import { afterEach, expect, it, vi } from "vitest";
import { decodedPicture } from "../../apps/client/src/art/decoded-picture";

/** A picture the browser can't show is never put on a stage
 * (art/decoded-picture.ts); still-cosmetics.ts then paints it again. */
const revoked: string[] = [];
function browser(decode: () => Promise<void>, naturalWidth = 0) {
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      complete = true;
      naturalWidth = naturalWidth;
      decode = decode;
    },
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:one");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation((u) => {
    revoked.push(u);
  });
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  revoked.length = 0;
});

it("gives a decoded picture's address", async () => {
  browser(() => Promise.resolve());
  expect(await decodedPicture(new Blob(["x"]), "test")).toBe("blob:one");
  expect(revoked).toEqual([]);
});

it("says which one can't be shown, and lets it go", async () => {
  browser(() => Promise.reject(new Error("no")));
  await expect(decodedPicture(new Blob(["xyz"]), "test")).rejects.toThrow(
    "test: this browser can't show the picture (3 bytes)",
  );
  expect(revoked).toEqual(["blob:one"]);
});

it("gives one that loaded, though decoding it ahead failed", async () => {
  browser(() => Promise.reject(new Error("no")), 512);
  expect(await decodedPicture(new Blob(["x"]), "test")).toBe("blob:one");
  expect(revoked).toEqual([]);
});
