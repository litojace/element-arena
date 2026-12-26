/**
 * Direction B, "Where a champion hides coins": a stuffed sock, a boba cup, a
 * piggy bank, a mine cart and a bank vault. Sillier than a row of bags, and
 * no two share a silhouette.
 */
import {
  coinFace,
  coinFlat,
  coinStack,
  fill,
  glint,
  GOLD,
  heap,
  INK,
  IRON,
  light,
  line,
  shade,
  shadow,
  solid,
  type Material,
} from "./kit";

/** A knitted sock, striped, bulging with coins to its cuff. */
const sock = () => {
  const wool = "#6f8fd8",
    dark = "#4662ad",
    cream = "#fbeed3";
  const leg =
    "M38 34C38 48 40 54 34 62C26 70 20 74 20 81C20 88 26 90 34 90H72C84 90 86 82 84 74C82 64 82 50 82 34Z";
  return (
    shadow(54, 42) +
    coinFace(48, 20, 9.4, -16) +
    coinFace(71, 19, 9.6, 14) +
    coinFace(60, 14, 10, 4) +
    solid(
      "pack-sock-leg",
      leg,
      wool,
      // Its stripes go round it, its toe and heel in cream.
      fill("M34 46Q60 53 88 46V54Q60 61 34 54Z", cream) +
        fill("M34 62Q60 71 90 60V68Q60 78 30 70Z", cream) +
        fill("M14 96V66Q34 70 36 94Z", "#f2a65a") +
        fill("M90 96V70Q70 70 68 94Z", "#f2a65a") +
        line("M35 93Q33 72 17 68M69 93Q71 73 88 71", 1.2, INK, 0.7) +
        line(
          "M46 36v8M56 37v9M66 37v9M76 36v8M44 58l2 5M56 60v6M68 60v5M79 58v4M46 76l2 8M57 79v8",
          1.2,
          dark,
          0.75,
        ) +
        // The coins inside push the wool out.
        `<g fill="#fff" fill-opacity=".14"><ellipse cx="53" cy="73" rx="7" ry="6"/><ellipse cx="66" cy="57" rx="6.4" ry="6"/><ellipse cx="48" cy="50" rx="5.4" ry="5"/></g>` +
        shade("M74 30H92V94H70C82 80 74 50 74 30Z", 0.24) +
        light(
          "M40 34H45C45 50 45 56 38 64C32 70 26 74 25 80H22C20 72 40 62 40 34Z",
          0.26,
        ),
    ) +
    solid(
      "pack-sock-cuff",
      "M34 24Q60 32 86 24Q89 24 89 28L88 38Q60 46 32 38L31 28Q31 24 34 24Z",
      cream,
      line(
        "M38 24V42M44 26V43M50 27V44M56 28V45M62 28V45M68 28V44M74 27V43M80 25V42",
        1.5,
        "#cdb48c",
      ) + shade("M74 20H92V46H72Z", 0.2),
    ) +
    coinFlat(96, 86, 9, 5) +
    coinFace(101, 77, 8, 14) +
    glint(39, 60, 4)
  );
};

/** A big boba to go: coins for pearls, a striped straw. */
const boba = () => {
  const cup = "M36 34H84L79 86Q78.6 90 74 90H46Q41.4 90 41 86Z";
  const straw = "M63 32L71 0.8L79 2.8L71 34Z";
  return (
    shadow(60, 36) +
    // The straw goes through the dome.
    solid(
      "pack-boba-straw",
      straw,
      "#fdf3dc",
      fill("M66 6L82 14V21L62 11ZM62 20L78 28V35L58 25Z", "#ef6f8f") +
        shade("M74 0H82L74 36H68Z", 0.2),
      2.2,
    ) +
    `<clipPath id="pack-boba-in"><path d="${cup}"/></clipPath>` +
    fill(cup, "#f0c79a") +
    `<g clip-path="url(#pack-boba-in)">${fill("M34 30H86V44Q72 50 60 45T34 46Z", "#fbe6c6")}${fill("M36 58Q48 52 60 58T86 56V92H36Z", "#d99a63")}${heap({ cx: 60, y: 94, half: 27, tall: 30, r: 7.4 })}${coinFace(50, 73, 7.4, -14)}${coinFace(69, 71, 7.6, 12)}${coinFace(60, 82, 7.8, 4)}${coinFace(54, 54, 5.6, 18)}${shade("M76 30H90V94H70Z", 0.2)}</g>` +
    fill("M41 38H46L49 84H45.4Z", "#fff", ' fill-opacity=".62"') +
    line(cup) +
    line(cup, 2.6) +
    // A sleeve with a paw on it would hide the coins: a sticker instead.
    `<g transform="rotate(6 72 50)"><circle cx="71" cy="51" r="8.6" fill="#8f78e0" stroke="${INK}" stroke-width="1.8"/><g fill="#fdf3dc"><ellipse cx="71" cy="53.6" rx="3.7" ry="3"/><circle cx="66.6" cy="50" r="1.6"/><circle cx="69.4" cy="47.4" r="1.6"/><circle cx="72.8" cy="47.4" r="1.6"/><circle cx="75.4" cy="50" r="1.6"/></g></g>` +
    // The dome and its lip, over the straw's foot.
    `<path d="M37 31Q38 13 60 13Q82 13 83 31Z" fill="#dff2f7" fill-opacity=".42" stroke="${INK}" stroke-width="2.4"/>` +
    line("M43 27Q45 18 56 16.6", 2.2, "#fff", 0.85) +
    solid(
      "pack-boba-lip",
      "M35 29H85Q88 29 88 32.4T85 36H35Q32 36 32 32.4T35 29Z",
      "#e9f6fa",
      fill("M72 26H92V40H68Z", "#a9c7d4") + light("M34 30H72V32H34Z", 0.9),
      2.2,
    ) +
    coinFlat(24, 86, 8.6, -5) +
    coinFlat(97, 86, 8.6, 5) +
    coinFlat(97.6, 81.6, 8.6, -4) +
    glint(43, 50, 3.8)
  );
};

/** A glazed china pig, a coin half in its slot. */
const pig = () => {
  const glaze = "#f59ab5",
    dark = "#cf6388",
    pale = "#ffd3df";
  const body =
    "M20 58C20 38 38 27 60 27C84 27 100 41 100 58C100 74 86 84 60 84C34 84 20 75 20 58Z";
  return (
    shadow(60, 44) +
    // A curl of a tail and its feet, the far pair darker.
    line("M99 52Q109 50 107 43Q104 38 101 43Q101 48 109 47", 5.4) +
    line("M99 52Q109 50 107 43Q104 38 101 43Q101 48 109 47", 2.4, dark) +
    solid(
      "pack-pig-far",
      "M43 78H55V90H45ZM74 78H86L84 90H74Z",
      dark,
      "",
      2.2,
    ) +
    solid(
      "pack-pig-near",
      "M27 76H41L39 90H30ZM61 80H75L73 90H63Z",
      glaze,
      shade("M35 74H42V92H35ZM69 74H76V92H69Z", 0.24) +
        fill("M26 86H76V92H26Z", dark),
      2.2,
    ) +
    coinFace(66, 20, 12, 10) +
    solid(
      "pack-pig-body",
      body,
      glaze,
      fill("M12 66Q40 86 104 62V96H12Z", dark, ' fill-opacity=".5"') +
        shade("M88 30C104 50 98 74 80 88H112V30Z", 0.2) +
        // Flowers in the glaze, as on a real one.
        [
          [84, 54, 5],
          [70, 70, 3.8],
        ]
          .map(
            ([x, y, r]) =>
              `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="${-r * 0.72}" r="${r * 0.52}" fill="#fdf3dc" transform="rotate(${a})"/>`).join("")}<circle r="${r * 0.42}" fill="#ffc940"/></g>`,
          )
          .join("") +
        fill(
          "M62 39Q76 34 88 45Q94 52 93 60Q86 48 77 44Q69 41 62 42Z",
          "#fff",
          ' fill-opacity=".6"',
        ),
    ) +
    // The slot, and the coin's lower half gone into it.
    line("M53 30.4Q66 27.6 80 31.6", 5.2) +
    line("M55 30.6Q66 28.2 78 31.4", 1.6, "#7a2c49") +
    // Its ears and face.
    solid(
      "pack-pig-ears",
      "M24 42Q19 27 22 21Q32 23 38 33ZM43 32Q46 21 54 18Q58 26 55 35Z",
      glaze,
      fill(
        "M27 38Q24 29 25 25Q31 28 34 33ZM47 32Q49 25 53 23Q54 29 52 34Z",
        dark,
      ),
      2.2,
    ) +
    solid(
      "pack-pig-snout",
      "M14 58C14 51 20 48 28 48C36 48 42 51 42 58C42 65 36 68.6 28 68.6C20 68.6 14 65 14 58Z",
      pale,
      shade("M34 46H46V72H30Q40 64 34 46Z", 0.14),
      2.2,
    ) +
    `<g fill="${INK}"><ellipse cx="23" cy="58" rx="2.2" ry="3.4"/><ellipse cx="33" cy="58" rx="2.2" ry="3.4"/><ellipse cx="29.6" cy="43" rx="3" ry="4"/><ellipse cx="48" cy="44" rx="3.3" ry="4.3"/></g><g fill="#fff"><circle cx="28.6" cy="41.4" r="1.3"/><circle cx="46.9" cy="42.2" r="1.4"/></g>` +
    fill(
      "M50 57Q54 52.6 58.4 57Q56 61 54 61T50 57Z",
      dark,
      ' fill-opacity=".6"',
    ) +
    line("M36 71Q40 74 45 71", 1.8) +
    coinStack(101, 86, 8.4, 3) +
    coinFlat(12, 87, 7.6, -5) +
    glint(86, 40, 4)
  );
};

/** A mine cart on its rail, heaped, fresh from the hill. */
const cart = () => {
  const wood = "#a5673a",
    dark = "#6d3f22",
    pale = "#d49a62";
  const wheel = (x: number) =>
    `<circle cx="${x}" cy="80" r="9.6" fill="${IRON.mid}" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 9.6} 80a9.6 9.6 0 0 0 19.2 0Z" fill="${IRON.lo}"/><circle cx="${x}" cy="80" r="9.6" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="80" r="5.8" fill="${IRON.lo}" stroke="${INK}" stroke-width="1.4"/>${line(`M${x - 5} 80H${x + 5}M${x} 75V85`, 1.8, IRON.hi)}<circle cx="${x}" cy="80" r="2.2" fill="${IRON.hi}" stroke="${INK}" stroke-width="1.2"/>`;
  return (
    shadow(60, 56) +
    // Two sleepers and the rail.
    solid(
      "pack-cart-ties",
      "M20 90H36V95H20ZM84 90H100V95H84Z",
      dark,
      "",
      1.8,
    ) +
    solid(
      "pack-cart-rail",
      "M4 88H116V91.6H4Z",
      IRON.mid,
      light("M4 88H116V89.2H4Z", 0.6),
      1.8,
    ) +
    heap({ cx: 60, y: 47, half: 38, tall: 33, r: 9.2 }) +
    coinFace(41, 31, 9.4, -16) +
    coinFace(79, 30, 9.6, 14) +
    coinFace(60, 18, 10, 4) +
    coinFace(61, 38, 9, -8) +
    solid(
      "pack-cart-body",
      "M12 42H108L98 76H22Z",
      wood,
      fill("M8 42H112V48H8Z", pale) +
        fill("M8 64H112V80H8Z", dark, ' fill-opacity=".6"') +
        line("M10 54H110M12 65H108", 1.5, dark) +
        line(
          "M46 49.6q6 2 12 0M70 60q6-2 12 .4M40 71q8 2 14 0",
          1.1,
          dark,
          0.8,
        ) +
        shade("M94 40H114V80H86Z", 0.26),
    ) +
    solid(
      "pack-cart-lip",
      "M9 39H111V46H9Z",
      IRON.mid,
      light("M9 39H111V41H9Z", 0.6) + fill("M88 38H114V48H86Z", IRON.lo),
      2.2,
    ) +
    solid(
      "pack-cart-irons",
      "M27 44H37L40 76H32ZM93 44H83L80 76H88Z",
      IRON.mid,
      fill("M27 44h3l5 32h-3Z", IRON.hi) + fill("M90 44h4l-6 34h-4Z", IRON.lo),
      1.8,
    ) +
    `<g fill="${IRON.hi}" stroke="${INK}" stroke-width=".9"><circle cx="33" cy="51" r="1.7"/><circle cx="36" cy="69" r="1.7"/><circle cx="87" cy="51" r="1.7"/><circle cx="84" cy="69" r="1.7"/></g>` +
    // A lantern's worth of sign: the coin, burned into a plate.
    solid(
      "pack-cart-plate",
      "M50 50H70V70H50Z",
      GOLD.mid,
      fill("M50 50H70V52.4H50Z", GOLD.hi) + fill("M66 50H72V72H64Z", GOLD.lo),
      1.8,
    ) +
    coinFace(60, 60.4, 7.4) +
    wheel(33) +
    wheel(87) +
    coinFlat(110, 84.6, 7, 6) +
    glint(30, 29, 4.6) +
    glint(90, 20, 3.6)
  );
};

const STEEL: Material = { lo: "#3f4a5c", mid: "#6f7f96", hi: "#c4d0de" };
/** The vault: a round steel door swung wide on walls of coin. */
const vault = () => {
  const bolts = (cx: number, cy: number, r: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.26;
      return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="1.7" fill="${GOLD.mid}" stroke="${INK}" stroke-width=".9"/>`;
    }).join("");
  return (
    shadow(60, 57) +
    // The wall it is set in, stepped at the corners.
    solid(
      "pack-vault-wall",
      "M4 14Q4 7 11 7H79Q86 7 86 14V90H4Z",
      STEEL.mid,
      light("M4 7H86V11H4Z", 0.4) +
        fill("M76 4H90V94H72Z", STEEL.lo, ' fill-opacity=".7"') +
        fill("M2 80H90V94H2Z", STEEL.lo),
    ) +
    `<circle cx="45" cy="48" r="37" fill="${STEEL.lo}" stroke="${INK}" stroke-width="2.6"/>` +
    bolts(45, 48, 33.8, 12) +
    `<clipPath id="pack-vault-in"><circle cx="45" cy="48" r="30"/></clipPath><circle cx="45" cy="48" r="30" fill="#2b1c3d"/>` +
    `<g clip-path="url(#pack-vault-in)">${fill("M10 14H80V40H10Z", "#ffb84a", ' fill-opacity=".28"')}<ellipse cx="45" cy="52" rx="28" ry="26" fill="#ffd56b" fill-opacity=".45"/>${coinStack(24, 60, 8.4, 6)}${coinStack(66, 60, 8.4, 7)}${coinStack(45, 58, 8.6, 9)}${coinStack(34, 66, 8.6, 6)}${coinStack(56, 66, 8.6, 5)}${heap({ cx: 45, y: 88, half: 40, tall: 24, r: 8.6 })}</g>` +
    `<circle cx="45" cy="48" r="30" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
    line("M20.6 34A28 28 0 0 1 40 20.4", 1.8, GOLD.hi, 0.9) +
    // The door, thick, open to the right on two hinges.
    solid(
      "pack-vault-hinge",
      "M82 26H94V35H82ZM82 61H94V70H82Z",
      STEEL.lo,
      light("M82 26H94V28H82ZM82 61H94V63H82Z", 0.4),
      1.8,
    ) +
    `<ellipse cx="98" cy="48" rx="16" ry="37" fill="${STEEL.lo}" stroke="${INK}" stroke-width="2.6"/>` +
    `<clipPath id="pack-vault-door"><ellipse cx="102" cy="48" rx="15" ry="36.6"/></clipPath><ellipse cx="102" cy="48" rx="15" ry="36.6" fill="${STEEL.mid}"/><g clip-path="url(#pack-vault-door)">${light("M86 8H100Q90 40 94 88H84Z", 0.35)}${shade("M108 8H122V92H104Q112 50 108 8Z", 0.3)}</g><ellipse cx="102" cy="48" rx="15" ry="36.6" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
    `<ellipse cx="102" cy="48" rx="10.6" ry="27" fill="none" stroke="${GOLD.mid}" stroke-width="2.4"/><ellipse cx="102" cy="48" rx="10.6" ry="27" fill="none" stroke="${INK}" stroke-width=".8"/>` +
    // Its wheel.
    line("M102 32V64M94 41L110 55M94 55L110 41", 4.6) +
    line("M102 32V64M94 41L110 55M94 55L110 41", 2.2, GOLD.mid) +
    `<ellipse cx="102" cy="48" rx="5" ry="8.4" fill="${GOLD.mid}" stroke="${INK}" stroke-width="1.8"/><ellipse cx="100.8" cy="45.6" rx="1.8" ry="3" fill="${GOLD.hi}"/>` +
    // What rolled out.
    coinStack(17, 86, 8, 3) +
    coinFlat(34, 88, 8, -4) +
    coinFace(51, 82.4, 8.6, -12) +
    coinStack(71, 87, 8, 4) +
    coinFlat(88, 88.6, 7.4, 5) +
    glint(31, 27, 5) +
    glint(60, 36, 4)
  );
};

export const STASHES = [sock, boba, pig, cart, vault];
