/**
 * Pyranda's own paw, showing where the thumb goes, seen from above: three
 * soft toes with two short creases and no thumb, her dark fur going up her
 * arm into the orange in tufts, lit from above, and the shadow it lays on
 * the screen. It comes in from the lower right, its arm fading out; drawn pointing up, its
 * finger end at (0, 0), and turned.
 */
const SIZE = 96,
  TIP = 15;
/** The finger end, of the picture's width and height. */
export const PAW_TIP = { x: TIP / SIZE, y: TIP / SIZE };
/** How far the hand itself reaches from there, across or down. */
export const PAW_LENGTH = 36 / SIZE;
/** And the arm, as far as it is clear to see. */
export const ARM_LENGTH = 58 / SIZE;

const INK = "#2a0f0a";
/** Paw and arm in one piece: nothing is tied round the wrist. */
const LIMB =
  "M-7 3.6C-5-1.2 5-1.2 7 3.6C13 .8 20.5 6 21.6 14.5C23 25 21.5 32 18 38Q18.6 42 21.6 45Q18.4 45.6 17.4 48Q17.8 52 20.6 55Q18.4 55.6 18 58L20 112H-20L-18 58Q-18.4 55.6-20.6 55Q-17.8 52-17.4 48Q-18.4 45.6-21.6 45Q-18.6 42-18 38C-21.5 33-23 25-21.6 14.5C-20.5 6-13 .8-7 3.6Z";
/** Where the dark fur ends: tufts, over the orange. */
const DARK =
  "M-26-6H26V66L19 72L14 62L8 75L2 63L-4 76L-9 63L-14 73L-19 64L-26 70Z";

export const pawArt =
  () => `<svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true">
<defs>
<linearGradient id="tg-fur" gradientUnits="userSpaceOnUse" x1="17" y1="2" x2="-15" y2="40"><stop stop-color="#a9482a"/><stop offset=".45" stop-color="#82331d"/><stop offset="1" stop-color="#5a2013"/></linearGradient>
<linearGradient id="tg-arm" gradientUnits="userSpaceOnUse" x1="19" y1="60" x2="-19" y2="76"><stop stop-color="#f58a4d"/><stop offset=".5" stop-color="#e0652f"/><stop offset="1" stop-color="#b3421f"/></linearGradient>
<linearGradient id="tg-gone" gradientUnits="userSpaceOnUse" x1="0" y1="68" x2="0" y2="93"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="tg-arm-end" maskUnits="userSpaceOnUse" x="-40" y="-10" width="80" height="130"><rect x="-40" y="-10" width="80" height="130" fill="url(#tg-gone)"/></mask>
<clipPath id="tg-limb"><path d="${LIMB}"/></clipPath>
</defs>
<g transform="translate(${TIP + 2} ${TIP + 5}) rotate(-45)"><path d="${LIMB}" fill="#0d0d0f" opacity=".3" mask="url(#tg-arm-end)"/></g>
<g transform="translate(${TIP} ${TIP}) rotate(-45)" stroke-linecap="round" stroke-linejoin="round" mask="url(#tg-arm-end)">
<g clip-path="url(#tg-limb)">
<path d="${LIMB}" fill="url(#tg-arm)"/>
<path d="${DARK}" fill="url(#tg-fur)"/>
<path d="M-18 22C-15 33-7 38 4 38C-4 43-14 42-19 35Z" fill="#3d140c" opacity=".35"/>
<path d="M12 6.5C16.5 8 18.6 13 18.4 20" fill="none" stroke="#e58a60" stroke-width="3" opacity=".8"/>
<path d="M14.5 50V59" fill="none" stroke="#c4603c" stroke-width="3" opacity=".7"/>
</g>
<path d="${LIMB}" fill="none" stroke="${INK}" stroke-width="2.4"/>
<path d="M-7 3.6Q-6.4 9-7.4 13.5M7 3.6Q6.4 9 7.4 13.5" fill="none" stroke="${INK}" stroke-width="2.2"/>
<path d="M-5 47q1.5 3 1 6M4 50q1.5 3 1 6" fill="none" stroke="#3d140c" stroke-width="1.8" opacity=".6"/>
</g>
</svg>`;
