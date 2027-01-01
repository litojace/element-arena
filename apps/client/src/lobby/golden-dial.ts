/**
 * Golden Hour's picture: a brass wall clock with its evening hours lit, on a
 * heap of coins. The hours come from the shared rules; its hands stand at the
 * start. Light from above. `on`: the lit hours at full strength.
 */
import { GOLDEN_HOUR } from "../../../../packages/shared/src/golden-hour";

const C = { x: 100, y: 84 };
/** A point at an hour of the dial, `r` from its middle. */
const at = (hour: number, r: number) => {
  const a = (hour / 12) * Math.PI * 2;
  return `${(C.x + Math.sin(a) * r).toFixed(1)} ${(C.y - Math.cos(a) * r).toFixed(1)}`;
};
const line = (hour: number, from: number, to: number, w: number, c: string) =>
  `<path d="M${at(hour, from)}L${at(hour, to)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

const INK = "#17120c";
/** A coin lying flat: its edge, its ridges, its face, the light on it. */
const coin = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M-23 0v8a23 9 0 0 0 46 0V0z" fill="#b9791a" stroke="${INK}" stroke-width="2.4"/><path d="M-14 8.2v6M-5 9.8v6M5 9.8v6M14 8.2v6" stroke="#7d4d0c" stroke-width="1.6"/><ellipse rx="23" ry="9" fill="#ffd25a" stroke="${INK}" stroke-width="2.4"/><ellipse rx="15.5" ry="5.4" fill="#f0ad2c" stroke="#b9791a" stroke-width="1.4"/><path d="M-17-3.6A19 6.6 0 0 1 3-6.6" fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/></g>`;

export function goldenDial(on: boolean) {
  const { start, end } = GOLDEN_HOUR;
  const ticks = Array.from({ length: 12 }, (_, i) =>
    line(i, i % 3 ? 45 : 41, 49, i % 3 ? 2.4 : 4, INK),
  ).join("");
  return `<svg class="golden-dial" viewBox="0 0 200 200" fill="none" aria-hidden="true"><defs><linearGradient id="gd-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe596"/><stop offset=".5" stop-color="#eea62a"/><stop offset="1" stop-color="#a3640f"/></linearGradient><linearGradient id="gd-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7df"/><stop offset="1" stop-color="#ecd6a4"/></linearGradient><linearGradient id="gd-lit" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f28a2e"/><stop offset="1" stop-color="#ffcf4d"/></linearGradient></defs>
<ellipse cx="100" cy="178" rx="78" ry="11" fill="#000" opacity=".35"/>
${coin(58, 158)}${coin(142, 158)}${coin(100, 164)}
<path d="M88 17a12 10 0 0 1 24 0v8H88z" fill="url(#gd-rim)" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="15" r="4" fill="${INK}"/>
<circle cx="100" cy="84" r="66" fill="url(#gd-rim)" stroke="${INK}" stroke-width="3.4"/>
<path d="M50 53a59 59 0 0 1 71-23.5" stroke="#fffbe6" stroke-width="4" stroke-linecap="round" opacity=".85"/>
<circle cx="100" cy="84" r="54" fill="url(#gd-face)" stroke="${INK}" stroke-width="2.6"/>
<path d="M100 84L${at(start, 51.5)}A51.5 51.5 0 0 1 ${at(end, 51.5)}Z" fill="url(#gd-lit)"${on ? "" : ' opacity=".45"'}/>
<path d="M49 78a51.5 51.5 0 0 1 102 0a53 47 0 0 0-102 0z" fill="#7a4a12" opacity=".22"/>
${ticks}${line(start, 0, 29, 7, INK)}${line(12, 0, 40, 5, INK)}
<circle cx="100" cy="84" r="7" fill="url(#gd-rim)" stroke="${INK}" stroke-width="2.6"/>
</svg>`;
}
