# Founder pack rewards: design review (15 Dec 2026)

> **Picked (owner, 15 Dec): A + A + "Founder"**: the Keystone frame, the
> Keystone aura and the title "Founder" (Thành Viên Sáng Lập, Miembro
> Fundador, 创始元老, 創設メンバー, 창립 멤버). Built as:
>
> - the frame: `scripts/founder-frame-art.mjs` (still, no effect: owner,
>   15 Dec), named in `collection-frames.css`;
> - the aura: since 2.0 the **keystone arcade** (owner, 24 Dec), a ring of
>   little stone arches with lamplight strolling through, under the same id
>   ([docs/shop-auras.md](../shop-auras.md), "The Founder pack's"). Until then
>   (1.x) it was **round two's "B · Gem crown"** (owner, 15 Dec: livelier, more detailed, a smaller
>   keystone; the first aura's keystone was "hơi to"): eight small gems,
>   keystones and platinum brilliants in turn, circling like a turning
>   crown over a ring of crown points; on High and Medium each gem draws a
>   comet of light and a gold glint rises now and then. Under Galaxy's
>   143 drawing calls a frame. Round two's concepts, clips and comparison:
>   [round2/](round2/);
> - the title: the "supporter" look (`titleLook`, `title-supporter.css`,
>   the Plaza's `plaza-title-art.ts`): the Founder colour, a drawn heart at
>   each end, its glint three times then still;
> - the colour: `--founder` `#8c9bff` with `--founder-deep` `#2b3480`
>   (`themes/poster/tokens.css`, docs/ui-themes.md).
>
> The final sheets of what shipped are in [final/](final/). What follows is
> the review as the owner saw it, with the three candidates.

The Founder supporter pack ($9.99, once per account: 10,000 coins plus a
frame, a title and an aura; owner-approved 15 Dec). These sheets show the
candidates for the owner to pick from **before** they are built into the
game. Each frame, title colour and aura comes as a family (A, B or C), but
any frame can go with any aura.

Ids agreed with the purchase session: `founder-frame`, `founder-aura`, and
the title named in `packages/shared/src/founder-pack.ts` (its PR).

## The sheets

| Sheet                                                                                                        | What it shows                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [frames.png](frames.png)                                                                                     | The three frames: a close-up, the player card at 667×375 and 1440×900, the Lobby's corner at both. Still, no animation (owner, 15 Dec).                                                        |
| [titles.png](titles.png)                                                                                     | Three English names, each in the six languages, on the player card at 667×375.                                                                                                                 |
| [title-motion.png](title-motion.png)                                                                         | The title's shimmer frame by frame, in English and Vietnamese (plays 3× as it shows, then rests).                                                                                              |
| [aura-keystone.png](aura-keystone.png), [aura-heart.png](aura-heart.png), [aura-sprout.png](aura-sprout.png) | Each aura on four champions (a cat, a tortoise, a bird, a floating octopus) from the front, the side and behind at about 3×; one 9-second turn in eight steps; Low graphics and Reduce motion. |
| [battle-auras.png](battle-auras.png)                                                                         | Each aura worn in a real duel at battle size, zoomed and whole screen, next to the shipped Solar aura (Lv 80) for scale.                                                                       |

## The candidates

|                                                      | A · Keystone                                                                                                                                      | B · Winged heart                                                                    | C · First sprout                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Frame                                                | Midnight indigo band, platinum pinstripes and studs; a cut keystone gem holding a platinum heart, filigree wings; a heart and scrolls at the foot | Rose band strung with ivory pearls; a winged heart on top; a bow at the foot        | Jade band with a gold leaf vine; a gold seedling with a star on top        |
| Aura                                                 | Platinum ring; four keystone gems with a heart orbit at knee height                                                                               | A ring that beats once a second; hearts rise from it and fade                       | Leaves spiral up round you; a gold seed circles low                        |
| Colour (new token `--founder`)                       | `#8c9bff` indigo, deep `#2b3480`, platinum `#eef2fb`                                                                                              | `#ff7aa6` rose, deep `#a3265c`, ivory `#fff3e6`                                     | `#3fd6a4` jade, deep `#13704f`, gold `#ffd65b`                             |
| Nearest colours already taken                        | Rare blue `#4fa8ff` and Spire violet `#a98bf0`, either side; the dark band and platinum set it apart                                              | Mythical pink `#ff9be0` and Free-for-all pink `#f58ae0`: **could read as Mythical** | Room teal `#5eead4` and online green `#3ee07a`: **could read as "online"** |
| Title contrast on the lightest panel ink (`--ink-3`) | 5.6:1                                                                                                                                             | 5.8:1                                                                               | 7.7:1                                                                      |

No thing in the game has a Founder colour yet, so the pick defines one new
token, `--founder` (and `--founder-deep`), used by the frame, the title and
the aura alike.

**Every aura** draws in the game's one aura renderer
(`skins/collection-fx.ts`, as every Shop, Journey and raid aura does) at the
game-wide aura size. On High and Medium it adds layers (owner, 15 Dec: paid
rewards look richer): a light running round the ring, motes rising, a thin
pulse ring every 3 s and, for A, dashes turning the other way. Low graphics
and Reduce motion keep the ring and its items, calm (Reduce motion: still).
Rings and items have a dark edge so they read on light courts too.
Lines and small shapes only, no filled disc, so skill warnings on the
floor stay readable.

**The title** is a "supporter" title: its colour with a pale light, a sweep
of light three times as it shows, then still, and a drawn heart at each
end (a shape, not a font character, so no font falls back).

### Title names

|     | en           | vi                  | es                     | zh-Hans  | ja                   | ko            |
| --- | ------------ | ------------------- | ---------------------- | -------- | -------------------- | ------------- |
| 1   | Founder      | Thành Viên Sáng Lập | Miembro Fundador       | 创始元老 | 創設メンバー         | 창립 멤버     |
| 2   | Day One      | Fan Từ Ngày Đầu     | Desde el Día Uno       | 首日元老 | 初日からの仲間       | 첫날부터 함께 |
| 3   | Founding Fan | Fan Cứng Đời Đầu    | Fan de la Primera Hora | 创始粉丝 | はじまりのサポーター | 원조 서포터   |

## Recommendation

**Frame A + aura A (Keystone, indigo and platinum) and title 1 ("Founder").**
Indigo with platinum is the one family no rarity, mode or state already
owns, so it reads as "Founder" and nothing else; B's pink could pass for
Mythical, C's green for "online". The keystone (the stone that holds an
arch up) with a heart says "you helped build this". "Founder" matches the
pack's name in the Shop.

## Not in these sheets

- The Lobby corner shortens the name ("TES…") at 667×375 when **any** frame
  is worn (checked with the shipped Winter frame): not a Founder problem,
  queued as its own fix.
- Plaza and Shop previews of the aura: they use the same renderer as the
  battle, so they follow once it is built; they are shot in the build's PR.

The candidates' sheets were drawn by prototypes since removed; the final
sheets are drawn from the game's own code by `scripts/founder/`
(`sheets.spec.ts`, `compose.py`).
