import { resolveObjectURL } from "node:buffer";
import { expect, it } from "vitest";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { itemPreviewMarkup } from "../../apps/client/src/item-preview";
import {
  frameItemPortrait,
  framePortrait,
  framedAvatar,
  identityPortrait,
  portraitAvatar,
} from "../../apps/client/src/portraits";
import {
  friendsMarkup,
  friendsView,
} from "../../apps/client/src/screens/friends-view";

it("renders every real raid, collection and journey frame without changing the avatar art", () => {
  const catalog = [
    ...Object.entries(RAID_COSMETICS).map(([id, item]) => ({ id, ...item })),
    ...LOOK_ITEMS,
    // Journey rewards and the Void Knight and Cyber Mecha frames.
    ...REWARD_ITEMS,
  ].filter((item) => item.slot === "frame");
  expect(catalog.map((i) => i.id)).toEqual(
    expect.arrayContaining(["void-frame", "cyber-frame"]),
  );
  expect(catalog.length).toBeGreaterThan(15);
  for (const { id } of catalog) {
    const html = framePortrait('<svg data-test-avatar="original"></svg>', id);
    expect(html).toContain(`data-portrait-frame="${id}"`);
    expect(html).toContain('<svg data-test-avatar="original"></svg>');
  }
});
it("ignores cleared, unknown and non-frame cosmetics", () => {
  for (const frame of [
    undefined,
    null,
    "",
    "halo-aura",
    '" onclick="alert(1)',
    "not-a-real-frame",
  ]) {
    const html = framePortrait("portrait", frame);
    expect(html).toBe('<span class="portrait-disc">portrait</span>');
    expect(html).not.toContain("data-portrait-frame");
  }
});
it("uses the worn champion skin inside a single circular frame", () => {
  const player = {
    character: "voltkit" as const,
    raidLook: { frame: "conqueror" },
    championLooks: { voltkit: { skin: "voltkit-midnight", stage: 1 } },
  };
  const plain = portraitAvatar(player, "plain");
  const framed = framedAvatar(player, "framed");
  expect(plain).toContain("voltkit-midnight");
  expect(plain).not.toContain("data-portrait-frame");
  expect(framed).toContain("voltkit-midnight");
  expect(framed.match(/data-portrait-frame=/g)).toHaveLength(1);
});
it("shows friends as their avatars, in their saved frames", () => {
  const html = friendsMarkup(friendsView(), {
    list: {
      code: "ABCDEF12",
      friends: [
        { id: "offline", name: "Mia", online: false, frame: "conqueror" },
        {
          id: "online",
          name: "Nova",
          online: true,
          fighter: "auralynx",
          frame: "galaxy-frame",
          avatar: "ea-avatar-030",
        },
      ],
      incoming: [],
      outgoing: [],
    },
    recent: null,
    party: { size: 1, ids: [], leader: true },
  });
  expect(html).toContain('data-portrait-frame="conqueror"');
  expect(html).toContain('data-portrait-frame="galaxy-frame"');
  expect(html).toContain("Mia");
  // Who they are, not what they last played (docs/hidden-picks.md).
  expect(html).toContain("/assets/avatars/ea-avatar-030.webp");
  // No avatar chosen yet: the default one.
  expect(html).toContain("/assets/avatars/ea-avatar-001.webp");
  expect(html).not.toContain('data-fighter="auralynx"');
});

it("draws a portrait the same with a saved Colors (retired, owner 16 Dec 2026) as without", () => {
  const player = { character: "terradon" as const };
  const plain = framedAvatar(player, "left");
  expect(
    framedAvatar({ ...player, raidLook: { skin: "candy-colours" } }, "left"),
  ).toBe(plain);
  expect(plain).toContain('class="portrait-disc"');
  expect(plain).not.toContain("preview-palette");
});
it("uses earned frame stars from the same saved clear counts everywhere and bounds malformed values", () => {
  const player = {
    character: "tidefin" as const,
    raidLook: { frame: "conqueror" as const },
    raidClears: { grumblecrag: 53 },
  };
  expect(framedAvatar(player, "party")).toContain('data-frame-stars="5"');
  // The art shows them; no row counts them on a worn frame (owner, 23 Dec).
  for (const worn of [
    framedAvatar(player, "party"),
    identityPortrait({ avatar: null, ...player }),
  ])
    expect(worn).not.toMatch(/[★☆]|class="frame-stars|frame stars/);
  for (const invalid of [NaN, Infinity, -5])
    expect(framePortrait("art", "conqueror", invalid)).toContain(
      'data-frame-stars="0"',
    );
  expect(framePortrait("art", "conqueror", 8.5)).toContain(
    'data-frame-stars="5"',
  );
});
it("counts a frame's stars where it is an item: in a raid reward's preview", () => {
  expect(frameItemPortrait("art", "conqueror", 3)).toContain("★★★☆☆");
  expect(frameItemPortrait("art", "conqueror", 0)).not.toContain("☆");
  const preview = itemPreviewMarkup({
    art: { cosmetic: "conqueror", champion: "voltkit", stars: 4 },
    kicker: "",
    name: "Conqueror",
    kind: "",
    facts: [],
  });
  expect(preview).toContain("★★★★☆");
});
it("shows an offline friend's avatar in their evolved frame, never their fighter's skin", () => {
  const html = friendsMarkup(friendsView(), {
    recent: null,
    party: { size: 1, ids: [], leader: true },
    list: {
      code: "ABCDEF12",
      friends: [
        {
          id: "friend",
          name: "Pal",
          online: false,
          fighter: "tidefin",
          frame: "conqueror",
          look: { frame: "conqueror", skin: "candy-colours" },
          championLooks: { tidefin: { skin: "tidefin-moontide", stage: 3 } },
          raidClears: { grumblecrag: 40 },
        },
      ],
      incoming: [],
      outgoing: [],
    },
  });
  expect(html).not.toContain("tidefin-moontide");
  expect(html).toContain("/assets/avatars/ea-avatar-001.webp");
  expect(html).toContain('data-frame-stars="4"');
  expect(html).not.toContain("★");
});

it("reads a friend wearing their own picture (a 42-letter avatar)", async () => {
  const { friendsSchema } = await import("../../packages/shared/src/accounts");
  const avatar = "photo:11111111-2222-4333-8444-555555555555";
  const list = friendsSchema.parse({
    code: "ABCDEF12",
    friends: [{ id: "a", name: "Mia", avatar }],
    incoming: [],
    outgoing: [],
  });
  expect(list.friends[0].avatar).toBe(avatar);
});
