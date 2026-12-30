/** What stands and hangs about the kitchen, drawn in cm from its foot's
 *  middle (or, for what hangs, from its hook). */
const PEN = "#0d0d0f";
const ink = (w: number) =>
  `stroke="${PEN}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/** The red wheat on a sack of flour, its middle `y` over the foot. */
const wheatSign = (y: number) =>
  `<g transform="translate(0 ${y})"><circle r="17" fill="none" stroke="#a2503a" stroke-width="2.6" opacity=".85"/><path d="M0 13V-11" stroke="#a2503a" stroke-width="2.2"/><g fill="#a2503a">${[
    -9, -3, 3,
  ]
    .map(
      (y) =>
        `<path d="M0 ${y + 4}Q-8 ${y + 1} -7 ${y - 5}Q-1 ${y - 4} 0 ${y + 4}ZM0 ${y + 4}Q8 ${y + 1} 7 ${y - 5}Q1 ${y - 4} 0 ${y + 4}Z"/>`,
    )
    .join("")}<path d="M0 -8Q-4 -12 0 -16Q4 -12 0 -8Z"/></g></g>`;
/** Burlap, open at the top, rolled down over the flour: 80 by 110. */
export const flourSack = () => `
<path d="M-37 -2C-43 -28 -38 -62 -34 -88C-20 -96 20 -96 34 -88C38 -62 43 -28 37 -2C20 3 -20 3 -37 -2Z" fill="#d9bd8c" ${ink(1.8)}/>
<path d="M-37 -2C-43 -28 -38 -62 -34 -88C-30 -60 -33 -24 -26 -.5Z" fill="#f4deb4" opacity=".7"/>
<path d="M37 -2C43 -28 38 -62 34 -88C27 -58 34 -26 22 0Z" fill="#8a6238" opacity=".4"/>
<g fill="none" stroke="#8f6a3e" stroke-width="1" opacity=".55"><path d="M-24 -4C-28 -30 -23 -60 -22 -84M-9 -1C-11 -34 -8 -60 -9 -88M8 -1C10 -30 7 -62 9 -88M23 -4C27 -34 22 -60 22 -84"/><path d="M-39 -20C-20 -15 20 -15 40 -20M-38 -40C-20 -35 20 -35 39 -40M-37 -62C-20 -57 20 -57 37 -62"/></g>
<path d="M-30 -7C-24 -14 -26 -22 -31 -27M30 -8C23 -15 25 -24 31 -30" fill="none" ${ink(1.2)} opacity=".6"/>
${wheatSign(-44)}
<path d="M-32 -92C-28 -107 -12 -106 -4 -109C6 -112 24 -107 32 -92C20 -86 -20 -86 -32 -92Z" fill="#fffaf0" ${ink(1.4)}/>
<path d="M-14 -96C-6 -102 8 -101 16 -95" fill="none" stroke="#dccdb8" stroke-width="1.6"/>
<path d="M-38 -86C-41 -93 -37 -99 -31 -97C-16 -88 16 -88 31 -97C37 -99 41 -93 38 -86C22 -76 -22 -76 -38 -86Z" fill="#e8cf9f" ${ink(1.6)}/>
<path d="M-34 -91C-18 -82 18 -82 34 -91" fill="none" stroke="#9c7647" stroke-width="1.1"/>
<g transform="translate(24 -16) rotate(8)"><path d="M-7 -7H7V6H-7Z" fill="#c79a62" ${ink(1.1)}/><path d="M-9 -4H-5M-9 1H-5M5 -4H9M5 1H9M-3 -9V-5M3 -9V-5M-3 4V8M3 4V8" ${ink(0.9)}/></g>`;

/** The same one when it has burst: two flaps of its cloth, fallen open, and the
 *  heap of flour that was in it. (Low: standing, its rags looked like the ears of
 *  whoever was before it.) */
export const burstSack = () => `
<path d="M-62 0C-54 -12 -40 -21 -24 -26C-8 -33 10 -33 25 -25C42 -19 54 -10 62 0Z" fill="#fbfaf6" ${ink(1.3)}/>
<path d="M-24 -24C-14 -28 2 -30 14 -27M20 -20C28 -18 36 -13 42 -8" fill="none" stroke="#e2dbe6" stroke-width="1.4" stroke-linecap="round"/>
<path d="M-52 0C-60 -9 -58 -22 -48 -27C-44 -35 -36 -33 -32 -27C-26 -31 -21 -25 -22 -19C-15 -13 -14 -5 -18 0C-29 3 -41 3 -52 0Z" fill="#d9bd8c" ${ink(1.8)}/>
<path d="M-48 -27C-44 -35 -36 -33 -32 -27C-26 -31 -21 -25 -22 -19C-29 -22 -39 -23 -48 -27Z" fill="#6f4d2c" ${ink(1.2)}/>
<path d="M-52 0C-60 -9 -58 -22 -48 -27C-50 -17 -49 -8 -42 1Z" fill="#f4deb4" opacity=".7"/>
<path d="M-38 -17C-41 -11 -40 -5 -36 -1M-29 -15C-28 -9 -30 -5 -27 -1" fill="none" ${ink(1)} opacity=".5"/>
<path d="M20 0C15 -7 17 -16 25 -18C28 -25 36 -24 39 -19C46 -21 52 -15 50 -9C54 -6 54 -2 52 0C42 3 30 3 20 0Z" fill="#d9bd8c" ${ink(1.8)}/>
<path d="M25 -18C28 -25 36 -24 39 -19C46 -21 52 -15 50 -9C42 -13 33 -15 25 -18Z" fill="#6f4d2c" ${ink(1.2)}/>
<path d="M52 0C54 -2 54 -6 50 -9C46 -5 44 -2 38 1.500Z" fill="#8a6238" opacity=".4"/>
<path d="M-60 -1C-46 -8 -32 -4 -20 -5C-6 -10 8 -9 20 -5C34 -4 50 -6 62 -1L58 3H-56Z" fill="#fbfaf6"/>`;

/** One of the bench's feet: a square post under a collar, on a block. Whatever
 *  part of it shows past somebody still reads as furniture. */
export const benchFoot = (tall: number, color: string) => `
<path d="M-6 ${-tall}H6V-5H-6Z" fill="${color}" ${ink(1.4)}/>
<path d="M2.400 ${-tall}H5.300V-5H2.400Z" fill="#3c1420" fill-opacity=".26"/>
<path d="M-4 ${-tall + 6}V-7" stroke="#fff" stroke-opacity=".4" stroke-width="1.200" stroke-linecap="round"/>
<path d="M-8.500 ${-tall}H8.500V${-tall + 4}H-8.500Z" fill="${color}" ${ink(1.4)}/>
<path d="M-8.500 ${-tall}H8.500V${-tall + 2.4}H-8.500Z" fill="#3c1420" fill-opacity=".4"/>
<path d="M-8 -5.500H8V0H-8Z" fill="${color}" ${ink(1.4)}/>
<path d="M3 -4.800H7.300V-.7H3Z" fill="#3c1420" fill-opacity=".26"/>`;
/** A lamp's cord, up to its hook: it doesn't shine. */
export const cord = (tall: number) =>
  `<path d="M0 -${tall}V-22" ${ink(1.8)}/><path d="M-4 -${tall}H4L3 -${tall - 5}H-3Z" fill="#7b4a2c" ${ink(1.2)}/>`;
/** Its enamel shade. */
export const pendant = (shade: string, bulb: string) => `
<path d="M-4 -24H4L5 -16H-5Z" fill="#c99a45" ${ink(1.3)}/>
<path d="M-24 2C-22 -10 -12 -17 0 -17C12 -17 22 -10 24 2Q0 7 -24 2Z" fill="${shade}" ${ink(1.7)}/>
<path d="M-18 -2C-16 -9 -10 -13 -4 -14C-10 -8 -13 -4 -14 0Z" fill="#fff" opacity=".5"/>
<ellipse cy="2.4" rx="23" ry="3.4" fill="#fff8dc" ${ink(1.1)}/>
<path d="M-6 3A6 6.6 0 0 0 6 3Q0 5 -6 3Z" fill="${bulb}" ${ink(0.9)}/>`;

/** The little lamp behind the cake. */
export const workLamp = () => `
<path d="M-10 0H10Q9 -5 4 -6H-4Q-9 -5 -10 0Z" fill="#c99a45" ${ink(1.3)}/><path d="M0 -6V-17" ${ink(3.4)}/><path d="M0 -6V-17" stroke="#e8c26a" stroke-width="2.2"/>
<path d="M-7 -17H7V-19H-7Z" fill="#a87a30" ${ink(1)}/><path d="M-6 -19C-10 -26 -6 -32 -4 -38H4C6 -32 10 -26 6 -19Z" fill="#fff3cf" ${ink(1.2)}/><path d="M0 -20C-4 -24 -1 -28 0 -32C2 -28 4 -24 0 -20Z" fill="#ff9a2e"/><path d="M-4 -22C-7 -26 -4 -31 -3 -35" stroke="#fff" stroke-width="1.2" fill="none"/>`;

const jar = (x: number, w: number, h: number, fill: string, lid: string) =>
  `<g transform="translate(${x} 0)"><path d="M${-w / 2} 0Q${-w / 2 - 1} ${-h * 0.8} ${-w * 0.36} ${-h}H${w * 0.36}Q${w / 2 + 1} ${-h * 0.8} ${w / 2} 0Q0 2 ${-w / 2} 0Z" fill="#e3f0ea" ${ink(1.4)}/><path d="M${-w / 2 + 1.4} -1Q${-w / 2 + 0.8} ${-h * 0.5} ${-w / 2 + 1.6} ${-h * 0.66}Q0 ${-h * 0.72} ${w / 2 - 1.6} ${-h * 0.66}Q${w / 2 - 0.8} ${-h * 0.5} ${w / 2 - 1.4} -1Q0 .6 ${-w / 2 + 1.4} -1Z" fill="${fill}"/><path d="M${-w * 0.32} ${-h * 0.2}V${-h * 0.8}" stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"/><path d="M${-w * 0.42} ${-h}H${w * 0.42}V${-h - 5}H${-w * 0.42}Z" fill="${lid}" ${ink(1.3)}/></g>`;
/** Flour, sugar and jam: 74 wide. */
export const jars = () =>
  jar(-26, 24, 34, "#fbf3e2", "#c99a45") +
  jar(2, 21, 27, "#d8434f", "#e9d7bd") +
  jar(25, 19, 31, "#9a5b34", "#c99a45");

const bowl = (y: number, w: number, h: number, color: string, band: string) =>
  `<path d="M${-w / 2} ${y - h}C${-w / 2} ${y - h * 0.3} ${-w * 0.26} ${y} ${-w * 0.2} ${y}H${w * 0.2}C${w * 0.26} ${y} ${w / 2} ${y - h * 0.3} ${w / 2} ${y - h}Z" fill="${color}" ${ink(1.5)}/><path d="M${-w * 0.47} ${y - h * 0.66}H${w * 0.47}" stroke="${band}" stroke-width="3"/><path d="M${-w * 0.36} ${y - h * 0.85}Q${-w * 0.34} ${y - h * 0.45} ${-w * 0.22} ${y - h * 0.2}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
/** Three mixing bowls in each other, a whisk in the last: 60 wide. */
export const bowls = () =>
  `<g transform="translate(9 -48) rotate(16)"><path d="M0 14V-14" ${ink(3.6)}/><path d="M0 14V-14" stroke="#c98d52" stroke-width="2.2"/><path d="M0 -14C-10 -22 -9 -38 0 -40C9 -38 10 -22 0 -14ZM0 -14C-4 -22 -4 -36 0 -40C4 -36 4 -22 0 -14Z" fill="none" stroke="#6d6a74" stroke-width="1.6"/></g>` +
  bowl(-24, 46, 20, "#f7ead2", "#d8434f") +
  bowl(-12, 53, 23, "#f3bccb", "#fff6ea") +
  bowl(0, 60, 26, "#a9dccd", "#fff6ea");

/** A loaf basket with a cloth: 66 wide. */
export const breadBasket = () => {
  const loaf = (x: number, turn: number) =>
    `<g transform="translate(${x} -26) rotate(${turn})"><path d="M-7 6C-10 -10 -6 -30 0 -32C6 -30 10 -10 7 6Z" fill="#cf8b45" ${ink(1.4)}/><path d="M-4 -6L4 -10M-4 -14L4 -18M-3 -22L3 -25" stroke="#f6d9a2" stroke-width="2.2" stroke-linecap="round"/></g>`;
  return `${loaf(-17, -22)}${loaf(-3, -7)}${loaf(11, 9)}${loaf(22, 27)}<path d="M-33 -24Q0 -18 33 -24L27 -1Q0 3 -27 -1Z" fill="#b98146" ${ink(1.6)}/><g fill="none" stroke="#7c4f26" stroke-width="1.2"><path d="M-31 -17Q0 -11 31 -17M-29.500 -10Q0 -4 29.500 -10M-28 -4Q0 1 28 -4"/><path d="M-20 -22L-17 0M-7 -20L-6 1M7 -20L6 1M20 -22L17 0"/></g><path d="M-30 -24Q-20 -14 -12 -21Q-4 -9 6 -20Q16 -12 30 -24Q0 -17 -30 -24Z" fill="#fff6ea" ${ink(1.2)}/>`;
};

/** Pans on a rail, hung by their handles: the rail is `wide` long. */
export function pans(wide: number) {
  const pan = (x: number, r: number, long: number) =>
    `<g transform="translate(${x} 0)"><path d="M0 -2C3 -1 3 3 0 4" fill="none" ${ink(1.6)}/><path d="M-1.600 4H1.600L2.200 ${long}H-2.200Z" fill="#7b4a2c" ${ink(1.2)}/><circle cy="${long + r - 1}" r="${r}" fill="#c9743f" ${ink(1.7)}/><circle cy="${long + r - 1}" r="${r * 0.78}" fill="#a95a2f"/><path d="M${-r * 0.62} ${long + r * 0.9}A${r * 0.68} ${r * 0.68} 0 0 1 ${r * 0.1} ${long + r * 0.33}" stroke="#ffd6a4" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  return `<path d="M${-wide / 2 + 5} -9V0M${wide / 2 - 5} -9V0" ${ink(2)}/><path d="M${-wide / 2} 0H${wide / 2}" ${ink(4)}/><path d="M${-wide / 2} 0H${wide / 2}" stroke="#d9ab55" stroke-width="2.6" stroke-linecap="round"/>${pan(-wide * 0.33, 13, 20)}${pan(-wide * 0.02, 16, 24)}${pan(wide * 0.32, 11, 17)}`;
}
/** A braid of garlic and a bunch of herbs, on two hooks. */
export const braids = () =>
  `<path d="M-14 -3V4M14 -3V4" ${ink(1.8)}/><path d="M-14 4V40" stroke="#c9ad74" stroke-width="4"/>${[
    10, 19, 28, 37, 46,
  ]
    .map((y, i) => {
      const x = -14 + (i === 4 ? 0 : i % 2 ? 5 : -5);
      return `<path d="M${x} ${y - 7}C${x + 7} ${y - 4} ${x + 7} ${y + 5} ${x} ${y + 6}C${x - 7} ${y + 5} ${x - 7} ${y - 4} ${x} ${y - 7}Z" fill="#f7ecdc" ${ink(1.2)}/><path d="M${x} ${y - 6}Q${x - 2} ${y} ${x} ${y + 5}" stroke="#c9a9a4" stroke-width=".9" fill="none"/>`;
    })
    .join(
      "",
    )}<path d="M14 4V14" ${ink(1.6)}/>${[-16, -8, 0, 8, 16].map((a) => `<path transform="translate(14 12) rotate(${a})" d="M0 0C-5 10 -5 24 0 34C5 24 5 10 0 0Z" fill="${a % 16 ? "#6f9a52" : "#5a8445"}" ${ink(1.1)}/>`).join("")}<path d="M10 14H18" stroke="#d8b46a" stroke-width="3"/>`;
/** The oven's pipe: `tall` up to the ceiling. */
export const pipe = (tall: number) =>
  `<path d="M-19 0V-${tall}H19V0Q0 4 -19 0Z" fill="#4a4852" ${ink(1.8)}/><path d="M-14 0V-${tall}H-7V0Z" fill="#9a9db0" opacity=".45"/><path d="M8 0V-${tall}H19V0Z" fill="#17141c" opacity=".45"/>${[14, tall * 0.5, tall - 8].map((y) => `<path d="M-21.500 -${y}H21.500V-${y + 7}H-21.500Z" fill="#c99a45" ${ink(1.4)}/><path d="M-18 -${y + 5}H-6" stroke="#fff0b8" stroke-width="1.400"/>`).join("")}`;
