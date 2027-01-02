/**
 * What heels throw up as they skid over wet ground (ComicPuff, `spray`): a
 * thin sheet of water that leans the way they go, drops flung off its rim,
 * and the wet line they leave. Drawn skidding to the left.
 */

/** A drop in flight: round below, drawn out to where it came from. */
const drop = (x: number, y: number, r: number, turned: number) =>
  `<path transform="translate(${x} ${y}) rotate(${turned})" d="M0 ${-2.5 * r}C${0.5 * r} ${-1.2 * r} ${r} ${-0.6 * r} ${r} 0A${r} ${r} 0 0 1 ${-r} 0C${-r} ${-0.6 * r} ${-0.5 * r} ${-1.2 * r} 0 ${-2.5 * r}Z"/><circle cx="${x - 0.3 * r}" cy="${y - 0.1 * r}" r="${0.34 * r}" fill="#fff" stroke="none"/>`;

/** Each drop: where it is, how big, and how far it is turned. */
const DROPS = [
  [14, 24, 2.3, 128],
  [25, 9, 2.8, 146],
  [39, 15, 1.9, 158],
  [47, 4, 2.2, 172],
  [61, 12, 2.6, 196],
  [70, 26, 1.8, 222],
] as const;

export const SPRAY = `<svg viewBox="0 0 100 50" aria-hidden="true">
<path d="M28 46.5C50 44.5 74 44.5 97 46.5C74 49 50 49 28 46.5Z" fill="#cfe9f7" opacity=".55"/>
<g stroke="#4d7ea3" stroke-width="1.1" stroke-linejoin="round" fill="#bfe3f5">
<path d="M57 46C45 44 33 37 23 25C30 29 33 28 35 20C38 28 42 29 46 17C48 27 52 29 58 21C58 31 63 32 69 31C65 36 62 42 62 46Z"/>
${DROPS.map(([x, y, r, turned]) => drop(x, y, r, turned)).join("")}
</g>
<path d="M54 43C46 41 38 36 32 30M57 42C53 37 49 32 47 26M59 42C59 37 59 33 58 28" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
</svg>`;
