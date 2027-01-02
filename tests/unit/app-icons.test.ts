import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import {
  APP_ICONS,
  appIconCardHTML,
  appIconThumbnail,
} from "../../apps/client/src/app-icon-setting";

// Settings → App icon (docs/ios-app.md). Three lists name the alternate
// icons and must agree, or iOS refuses the switch on a player's phone: the
// Settings picker, the generator that renders them, and the Xcode build
// setting that puts them in the app.
const ios = "apps/client/ios/App/";
const catalog = `${ios}App/Assets.xcassets/`;
const alternates = APP_ICONS.flatMap((c) => (c.set ? [c.set] : []));

/** A PNG's width, height and colour type, read from its IHDR chunk. */
function pngHeader(path: string) {
  const bytes = readFileSync(path);
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    colourType: bytes[25],
  };
}
/**
 * One pixel of a PNG the generator wrote (scripts/generate-icons.mjs `png`:
 * one IDAT chunk, every row in the Paeth filter).
 */
function pngPixel(path: string, x: number, y: number) {
  const bytes = readFileSync(path);
  const { width, colourType } = pngHeader(path);
  const channels = { 2: 3, 4: 2, 6: 4 }[colourType]!;
  const at = bytes.indexOf("IDAT");
  const rows = inflateSync(
    bytes.subarray(at + 4, at + 4 + bytes.readUInt32BE(at - 4)),
  );
  const stride = width * channels;
  let above = new Uint8Array(stride);
  for (let row = 0; ; row++) {
    const start = row * (stride + 1);
    expect(rows[start], `${path} row ${row}: Paeth`).toBe(4);
    const line = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? line[i - channels] : 0;
      const b = above[i];
      const c = i >= channels ? above[i - channels] : 0;
      const [pa, pb, pc] = [b - c, a - c, a + b - 2 * c].map(Math.abs);
      line[i] =
        rows[start + 1 + i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
    }
    if (row === y) return [...line.subarray(x * channels, (x + 1) * channels)];
    above = line;
  }
}
/** The alternate icons' sources the generator lists, under scripts/. */
const generatorSources = (generator: string) =>
  [...generator.matchAll(/\["AppIcon-\w+", "([\w-]+\.svg)"\]/g)].map(
    ([, file]) => `app-icons/${file}`,
  );
const RGB = 2;
const GRAY_ALPHA = 4;
const RGBA = 6;

describe("alternate app icons", () => {
  it("are made from the approved drawings, not from the game's portraits", () => {
    const generator = readFileSync("scripts/generate-icons.mjs", "utf8");
    expect(generator).not.toContain("assets/fighters/");
    for (const file of ["app-icon.svg", ...generatorSources(generator)]) {
      const icon = readFileSync(`scripts/${file}`, "utf8");
      for (const [, name] of icon.matchAll(
        /<svg data-fighter="(\w+)"[^>]*><\/svg>/g,
      ))
        expect(
          existsSync(`scripts/app-icons/fighters/${name}.svg`),
          `${file} shows ${name}`,
        ).toBe(true);
    }
  });

  it("the picker, the generator and the Xcode build setting list the same icons", () => {
    expect(APP_ICONS[0].set).toBeNull();
    expect(alternates.length).toBeGreaterThan(0);
    const generator = readFileSync("scripts/generate-icons.mjs", "utf8");
    const listed = [
      ...generator
        .slice(generator.indexOf("const ALTERNATES"))
        .matchAll(/\["(AppIcon-\w+)", "[\w-]+\.svg"\]/g),
    ].map((m) => m[1]);
    expect(listed).toEqual(alternates);
    const project = readFileSync(`${ios}App.xcodeproj/project.pbxproj`, "utf8");
    const settings = [
      ...project.matchAll(
        /ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = "([^"]*)";/g,
      ),
    ].map((m) => m[1].split(" "));
    // Debug and Release.
    expect(settings).toEqual([alternates, alternates]);
  });

  it("every icon set has default, dark and tinted 1024 px images of the right kind", () => {
    for (const set of ["AppIcon", ...alternates]) {
      const folder = `${catalog}${set}.appiconset/`;
      const contents = JSON.parse(
        readFileSync(folder + "Contents.json", "utf8"),
      );
      const byAppearance = new Map<string, string>(
        contents.images.map(
          (image: {
            filename: string;
            size: string;
            appearances?: { value: string }[];
          }) => {
            expect(image.size).toBe("1024x1024");
            return [image.appearances?.[0].value ?? "default", image.filename];
          },
        ),
      );
      expect([...byAppearance.keys()].sort()).toEqual([
        "dark",
        "default",
        "tinted",
      ]);
      const kinds = { default: RGB, dark: RGBA, tinted: GRAY_ALPHA };
      for (const [appearance, colourType] of Object.entries(kinds)) {
        const png = pngHeader(folder + byAppearance.get(appearance));
        // The default icon has no alpha channel: App Store Connect rejects one.
        expect({ set, appearance, ...png }).toEqual({
          set,
          appearance,
          width: 1024,
          height: 1024,
          colourType,
        });
      }
    }
  });

  it("the burst is as bright in the dark and tinted icons, over the bolt", () => {
    // Where the bolt crosses the burst (app-icon.svg, #clash): a see-through
    // burst let the bolt show (owner, 25 Dec).
    const folder = `${catalog}AppIcon.appiconset/`;
    const lit = pngPixel(folder + "AppIcon-512@2x.png", 512, 535);
    expect(Math.min(...lit)).toBeGreaterThan(235);
    expect(pngPixel(folder + "AppIcon-dark.png", 512, 535)).toEqual([
      ...lit,
      255,
    ]);
    const [gray, alpha] = pngPixel(folder + "AppIcon-tinted.png", 512, 535);
    expect(gray).toBeGreaterThan(235);
    expect(alpha).toBe(255);
  });

  it("Glacelle's fin is the approved peach, with no blue showing through", () => {
    // On the bare backdrop its 86% fill turned gray-pink (25 Dec): GROUNDED in
    // scripts/generate-icons.mjs lays ice under it.
    const folder = `${catalog}AppIcon.appiconset/`;
    for (const file of ["AppIcon-512@2x.png", "AppIcon-dark.png"]) {
      const [red, , , alpha = 255] = pngPixel(folder + file, 660, 890);
      expect(red, file).toBeGreaterThan(238);
      expect(alpha, file).toBe(255); // the dark icon has no backdrop
    }
  });

  it("Android's adaptive icon has every layer it names, in every density", () => {
    const res = "apps/client/android/app/src/main/res/";
    const densities = {
      mdpi: 108,
      hdpi: 162,
      xhdpi: 216,
      xxhdpi: 324,
      xxxhdpi: 432,
    };
    for (const name of ["ic_launcher", "ic_launcher_round"]) {
      const xml = readFileSync(`${res}mipmap-anydpi-v26/${name}.xml`, "utf8");
      const layers = [...xml.matchAll(/@mipmap\/(\w+)/g)].map((m) => m[1]);
      expect(layers).toEqual([
        "ic_launcher_foreground",
        "ic_launcher_monochrome",
      ]);
      for (const layer of layers)
        for (const [density, size] of Object.entries(densities))
          expect(
            pngHeader(`${res}mipmap-${density}/${layer}.png`),
            `${layer} ${density}`,
          ).toMatchObject({ width: size, height: size });
    }
  });

  it("Android's themed icon is a stencil: solid white or a hole", () => {
    const file =
      "apps/client/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_monochrome.png";
    const solid = [255, 255];
    expect(pngPixel(file, 216, 219), "the burst").toEqual(solid);
    expect(pngPixel(file, 130, 262), "Pyranda's chin").toEqual(solid);
    // The background, and an eye: a shaded picture turned into a negative on
    // a light theme.
    expect(pngPixel(file, 20, 20)[1], "the background").toBe(0);
    expect(pngPixel(file, 148, 244)[1], "Pyranda's eye").toBe(0);
  });

  it("every choice has a Settings thumbnail", () => {
    for (const { set } of APP_ICONS) {
      const file = `apps/client/public${appIconThumbnail(set)}`;
      expect(existsSync(file), file).toBe(true);
      expect(pngHeader(file)).toMatchObject({ width: 144, height: 144 });
    }
  });

  it("the app registers the plugin that switches icons", () => {
    expect(readFileSync(`${ios}App/AppleSignIn.swift`, "utf8")).toContain(
      "registerPluginInstance(AppIconPlugin())",
    );
    const project = readFileSync(`${ios}App.xcodeproj/project.pbxproj`, "utf8");
    expect(project).toContain("/* AppIcon.swift in Sources */,");
  });

  it("the card starts hidden, with one choice per icon and the current one ticked", () => {
    const html = appIconCardHTML("AppIcon-Pyranda");
    expect(html).toMatch(/<section[^>]*id="prefs-app-icon-card"[^>]*\bhidden>/);
    const choices = [
      ...html.matchAll(/data-app-icon="([^"]*)" aria-checked="(\w+)"/g),
    ];
    expect(choices.map((m) => m[1] || null)).toEqual(
      APP_ICONS.map((c) => c.set),
    );
    expect(choices.filter((m) => m[2] === "true").map((m) => m[1])).toEqual([
      "AppIcon-Pyranda",
    ]);
  });
});
