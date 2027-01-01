import { vi } from "vitest";

/**
 * Stands in for the connection a picture's bytes come over
 * (art/picture-download.ts), which Node can't ask by a page's address. Every
 * picture comes at once, and its image's address is the one it was asked for
 * by; `quiet` ones never do. Unstub and restore after the test.
 */
export function stubPictureBytes(quiet: readonly string[] = []) {
  const addresses = new Map<unknown, string>();
  vi.stubGlobal("fetch", (url: string, { signal }: { signal: AbortSignal }) =>
    quiet.includes(url)
      ? new Promise((_, refused) =>
          signal.addEventListener("abort", () => refused(signal.reason)),
        )
      : Promise.resolve({
          ok: true,
          status: 200,
          blob: () => {
            const blob = new Blob([url]);
            addresses.set(blob, url);
            return Promise.resolve(blob);
          },
        }),
  );
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) =>
    addresses.get(blob)!,
  );
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
}
