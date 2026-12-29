/**
 * Coilemur's birthday hat, in a champion's own art units: a striped paper
 * cone with a pompom. Its brim's middle is at (0, 0).
 */
const INK = "#4a2c10",
  WIDE = 17,
  TALL = 37;
const STRIPES = ["#ff6b8a", "#fff3da", "#4cc3c9", "#fff3da", "#ffc83d"];

/** `turned`: how far it leans, in degrees. */
export function partyHat({
  x,
  y,
  turned,
}: {
  x: number;
  y: number;
  turned: number;
}) {
  const cone = `M${-WIDE} 0L-1.6 ${-TALL}Q0 ${-TALL - 1.4} 1.6 ${-TALL}L${WIDE} 0Q0 7.5 ${-WIDE} 0Z`;
  const bands = STRIPES.map((color, i) => {
    const up = (k: number) => 9 - (k * (TALL + 12)) / STRIPES.length,
      [low, high] = [up(i), up(i + 1)];
    return `<path d="M-22 ${low + 5}L22 ${low - 6}V${high - 6.6}L-22 ${high + 4.4}Z" fill="${color}"/>`;
  }).join("");
  const ball = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return `<circle cx="${(Math.cos(a) * 3.6).toFixed(2)}" cy="${(-TALL - 3 + Math.sin(a) * 3.6).toFixed(2)}" r="2.9"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) rotate(${turned})">
    <defs>
      <clipPath id="party-cone"><path d="${cone}"/></clipPath>
      <linearGradient id="party-shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1430" stop-opacity=".45"/></linearGradient>
    </defs>
    <g clip-path="url(#party-cone)">${bands}<rect x="-22" y="${-TALL - 4}" width="44" height="${TALL + 14}" fill="url(#party-shade)"/></g>
    <path d="${cone}" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <g fill="#ffc83d" stroke="${INK}" stroke-width="2.6">${ball}</g>
    <g fill="#ffd866">${ball}<circle cx="0" cy="${-TALL - 3}" r="3"/></g>
    <circle cx="-1.4" cy="${-TALL - 5}" r="2" fill="#fff3c4"/>
  </g>`;
}
