import type { Page } from "@playwright/test";

/**
 * The looks of the closed language field shown to the owner (2 Jan 2027,
 * after "ô ngôn ngữ có box đen thì nhìn ko đẹp mắt lắm"), put on the real
 * screens by looks.spec.ts. A proposal's drawings: only the chosen one
 * goes into the game.
 */
export const LOOKS = ["today", "bare", "sign", "tag", "inline"] as const;
export type Look = (typeof LOOKS)[number];

const ROOT = ':root[data-ui="poster"] .welcome-gate .gate-language';
/** MENU's own recipe: cream with the ink edge and its shadow. */
const BARE = `
${ROOT} {
  min-inline-size: 0; gap: 8px; padding: 0 5px 0 0;
  background: none; box-shadow: none;
  color: var(--bare-ink); font-size: 17px; letter-spacing: 0.07em;
  text-shadow: var(--bare-word-edge);
}
${ROOT} .menu-option-icon {
  inline-size: 28px; block-size: 28px; filter: var(--bare-icon-edge);
}
${ROOT} .gate-language-arrow {
  inline-size: 13px; block-size: 9px; stroke-width: 2.4; overflow: visible;
  filter: var(--bare-icon-edge);
}`;

const CSS: Record<Look, string> = {
  today: "", // The black box.
  bare: BARE,
  sign: `
${ROOT} {
  inline-size: 146px; right: calc(max(14px, var(--safe-right, 0px)) - 11px);
  top: calc(max(12px, var(--safe-top, 0px)) + 50px);
  padding: 2px 0 0; gap: 7px; background: none; box-shadow: none;
  color: #fff0cf; text-shadow: 0 -1px 0 #2c1510, 0 1px 0 #2c1510, 1px 0 0 #2c1510, -1px 0 0 #2c1510, 0 2px 1px #2c1510b0;
}
${ROOT} > * { position: relative; z-index: 1; }
${ROOT} :is(.menu-option-icon, .gate-language-arrow) { filter: drop-shadow(0 1px 0 #2c1510) drop-shadow(0 -1px 0 #2c1510) drop-shadow(1px 0 0 #2c1510) drop-shadow(-1px 0 0 #2c1510); overflow: visible; }
${ROOT} > .look-art { position: absolute; z-index: 0; inset: 0; inline-size: 146px; block-size: 44px; overflow: visible; filter: drop-shadow(0 3px 3px #4a203c66); }`,
  tag: `
${ROOT} {
  inline-size: 152px; padding: 0 6px 0 20px; gap: 7px;
  background: none; box-shadow: none; color: #2a1a1c;
}
${ROOT} > * { position: relative; z-index: 1; }
${ROOT} > .look-art { position: absolute; z-index: 0; inset: 0; inline-size: 152px; block-size: 44px; overflow: visible; filter: drop-shadow(0 2px 2px #4a203c59); }`,
  inline: `${BARE}
${ROOT} {
  top: calc(max(12px, var(--safe-top, 0px)) + 2px);
  right: calc(max(14px, var(--safe-right, 0px)) + 100px);
  gap: 6px; font-size: 15px; letter-spacing: 0.06em;
}
${ROOT} .menu-option-icon { inline-size: 26px; block-size: 26px; }
${ROOT}[data-short] .gate-language-name { display: none; }`,
};

/** Two planks with their grain, two iron-ringed holes for the ropes. */
const SIGN = `<svg class="look-art" viewBox="0 0 146 44" aria-hidden="true">
<defs>
<linearGradient id="lw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a5c"/><stop offset=".2" stop-color="#ad6c48"/><stop offset="1" stop-color="#8f523c"/></linearGradient>
<linearGradient id="lw2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a96746"/><stop offset=".65" stop-color="#884b39"/><stop offset="1" stop-color="#5f3030"/></linearGradient>
<filter id="lgrain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".018 .55" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .22  0 0 0 0 .09  0 0 0 0 .08  0 0 0 2.6 -1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>
<g stroke="#3a1d1a" stroke-width="1.3" stroke-linejoin="round">
<path id="lp2" d="M4.5 22.5 142 21.8l1.8 4-.9 5 1.3 4.6-1.5 7L98 43l-3-1-4 1.2L3.6 42.6l-1.3-4.5 1.2-4.2-1.4-5.8z" fill="url(#lw2)"/>
<path id="lp1" d="M3.2 1.6 60 .8l3 .9 3.4-1L143 1.4l1 5-1.3 4.5 1.5 5-.9 6L4 22.6l-2-5 1.2-4.6L1.8 7z" fill="url(#lw1)"/>
</g>
<path d="M4.5 22.5 142 21.8l1.8 4-.9 5 1.3 4.6-1.5 7L98 43l-3-1-4 1.2L3.6 42.6l-1.3-4.5 1.2-4.2-1.4-5.8z M3.2 1.6 60 .8l3 .9 3.4-1L143 1.4l1 5-1.3 4.5 1.5 5-.9 6L4 22.6l-2-5 1.2-4.6L1.8 7z" filter="url(#lgrain)" opacity=".55"/>
<path d="M4.4 2.9 59.6 2l3.3.9 3.6-1L142 2.6" fill="none" stroke="#f2c08a" stroke-width="1" opacity=".85"/>
<path d="M5 24.3 141.6 23.5" fill="none" stroke="#d0895f" stroke-width=".8" opacity=".7"/>
<g fill="none" stroke="#4c241f" stroke-width=".8" stroke-linecap="round" opacity=".75"><path d="M20 6.5q14-2 26 .4M96 5q16 2 34 .3M14 17.5q20 2 34 .2M104 18q12-2.4 26-.5M18 38.5q18 1.6 30-.4M92 38q20 2.4 38-.2"/><ellipse cx="127" cy="32.5" rx="4.6" ry="1.9"/><ellipse cx="127" cy="32.5" rx="2" ry=".8"/></g>
<path d="m3 30 7 .6M143 17l-6 .8" stroke="#3a1d1a" stroke-width="1" stroke-linecap="round"/>
${[6.5, 139.5]
  .map(
    (
      x,
    ) => `<circle cx="${x}" cy="8.4" r="3.7" fill="#6a5a66" stroke="#2c1a22" stroke-width="1"/><path d="M${x - 2.6} 7.2a3 3 0 0 1 5.2 0" fill="none" stroke="#d9cbd0" stroke-width=".9"/><circle cx="${x}" cy="8.4" r="1.9" fill="#2a1216"/>
<circle cx="${x}" cy="33.5" r="1.7" fill="#5b4d5a" stroke="#2c1a22" stroke-width=".8"/><circle cx="${x - 0.5}" cy="33" r=".5" fill="#e6dadd"/>`,
  )
  .join("")}
</svg>`;

/** A cream label with two cut corners and a ringed hole at its left. */
const TAG = `<svg class="look-art" viewBox="0 0 152 44" aria-hidden="true">
<defs>
<linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e6"/><stop offset=".7" stop-color="#f6e6c6"/><stop offset="1" stop-color="#e5cca2"/></linearGradient>
<filter id="lpaper" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .2  0 0 0 .7 -.3"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>
<path d="M14 2h135.5v40H14L2 31V13z" fill="url(#lt)" stroke="#3a1d1a" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M14 2h135.5v40H14L2 31V13z" filter="url(#lpaper)" opacity=".55"/>
<path d="M15.4 4.6H147v34.8H15.4L4.6 29.8V14.2z" fill="none" stroke="#a8674a" stroke-width=".8" stroke-dasharray="3 2" opacity=".85"/>
<circle cx="13" cy="22" r="5" fill="#c98549" stroke="#3a1d1a" stroke-width="1"/>
<path d="M9.6 20.2a4 4 0 0 1 6.8 0" fill="none" stroke="#ffe2ae" stroke-width="1"/>
<circle cx="13" cy="22" r="2.4" fill="#5a3026"/>
</svg>`;

/** Put a look on the screen that is open. */
export async function wear(page: Page, look: Look) {
  if (look === "today") return;
  await page.addStyleTag({ content: CSS[look] });
  await page.evaluate(
    async ({ look, art }) => {
      const field = document.querySelector<HTMLElement>("#gate-language")!;
      if (art) field.insertAdjacentHTML("afterbegin", art);
      const gate = field.closest<HTMLElement>(".welcome-gate")!;
      if (look === "inline") {
        // Where its name doesn't fit beside the form: the globe alone.
        const card = document.querySelector(".gate-card, #title-heading > img");
        const f = field.getBoundingClientRect();
        if (card && f.left < card.getBoundingClientRect().right + 8)
          field.dataset.short = "";
      }
      if (look !== "sign" && look !== "tag") return;
      // Where the balloon's cloth ends above a point, from its own picture.
      const balloon = document.querySelector<HTMLImageElement>(
        ".welcome-deck .deck-balloon",
      )!;
      await balloon.decode();
      const canvas = document.createElement("canvas");
      canvas.width = balloon.naturalWidth;
      canvas.height = balloon.naturalHeight;
      const ink = canvas.getContext("2d")!;
      ink.drawImage(balloon, 0, 0);
      const b = balloon.getBoundingClientRect();
      const edge = (x: number) => {
        const px = Math.round(((x - b.left) / b.width) * canvas.width);
        const column = ink.getImageData(px, 0, 1, canvas.height).data;
        let y = canvas.height - 1;
        while (y > 0 && column[y * 4 + 3]! < 128) y--;
        return b.top + (y / canvas.height) * b.height;
      };
      const f = field.getBoundingClientRect();
      const g = gate.getBoundingClientRect();
      /** A twisted rope: its dark edge, its light, its strands. */
      const rope = (d: string, w: number) =>
        `<path d="${d}" stroke="#3a1d1a" stroke-width="${w + 1.3}"/><path d="${d}" stroke="#c08a58" stroke-width="${w}"/><path d="${d}" stroke="#7c4a34" stroke-width="${w}" stroke-dasharray="1 2.2" stroke-linecap="butt"/><path d="${d}" stroke="#f0c890" stroke-width="${w * 0.3}" stroke-dasharray="1.6 1.6" stroke-linecap="butt"/>`;
      const knot = (x: number, y: number) =>
        `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.7" fill="#c08a58" stroke="#3a1d1a" stroke-width="1"/><path d="M${x - 2} ${y + 0.8}q2-2.4 4-1.4" stroke="#7c4a34" stroke-width=".9"/>`;
      let lines = "";
      if (look === "sign")
        for (const x of [f.left + 6.5, f.left + 139.5]) {
          const top = Math.max(-4, edge(x) - 1);
          lines += rope(`M${x} ${top}V${f.top + 8}`, 2.4);
          if (top > 3) lines += knot(x, top + 1.5);
        }
      else {
        // The rig's rope passes behind, 305 deck units from the middle: the
        // string is tied to it.
        const u = b.width / 1100;
        const x = b.left + b.width / 2 + 305 * u;
        const y = f.top - 4;
        const ex = f.left + 13;
        const ey = f.top + 22;
        for (const bend of [-5, 3])
          lines += `<path d="M${ex} ${ey}C${ex + bend} ${ey - 20} ${x - 12 + bend} ${y + 8} ${x} ${y}" stroke="#3a1d1a" stroke-width="2.2"/><path d="M${ex} ${ey}C${ex + bend} ${ey - 20} ${x - 12 + bend} ${y + 8} ${x} ${y}" stroke="#e8cfa0" stroke-width="1.1"/>`;
        lines += knot(x, y);
      }
      gate.insertAdjacentHTML(
        "beforeend",
        `<svg class="look-ropes" aria-hidden="true" style="position:absolute;left:0;top:0;width:${g.width}px;height:${g.height}px;z-index:4;pointer-events:none;overflow:visible" fill="none" stroke-linecap="round">${lines}</svg>`,
      );
    },
    { look, art: look === "sign" ? SIGN : look === "tag" ? TAG : "" },
  );
}
