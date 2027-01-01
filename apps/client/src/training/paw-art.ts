/**
 * Pyranda's own paw, showing where the thumb goes: a soft mitt with two
 * short creases and no thumb, her dark fur with the light from above, the
 * cream cuff of her arm, and the shadow it lays on the button. It comes in
 * from the lower right; its finger end is at 27%, 25% of the picture.
 */
export const PAW_TIP = { x: 0.27, y: 0.25 };

export const pawArt = () => `<svg viewBox="0 0 96 96" aria-hidden="true">
<defs>
<linearGradient id="tg-fur" x1=".2" y1="0" x2=".75" y2="1"><stop stop-color="#8a3a22"/><stop offset=".45" stop-color="#5f2415"/><stop offset="1" stop-color="#3c140d"/></linearGradient>
<linearGradient id="tg-arm" x1=".1" y1="0" x2=".9" y2=".9"><stop stop-color="#e8703c"/><stop offset=".6" stop-color="#d9572b"/><stop offset="1" stop-color="#a83c1d"/></linearGradient>
</defs>
<path d="M22 32c5-9 18-13 29-8 9 4 15 11 18 20l27 27v27H74L44 68c-11 0-20-6-24-16-3-7-2-14 2-20Z" fill="#0d0d0f" opacity=".3" transform="translate(3 5)"/>
<path d="M57 42 96 79v17H73L43 63Z" fill="url(#tg-arm)" stroke="#1c0f0b" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M62 47 96 79v6L57 51Z" fill="#ffb27a" opacity=".45"/>
<path d="M60 38c4 2 9 7 11 11 1 3-1 6-3 8L52 72c-3 3-6 3-9 1-3-3-5-5-6-8Z" fill="#fbf3e6" stroke="#1c0f0b" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M65 52c-3 6-9 12-16 16" fill="none" stroke="#cdb9a0" stroke-width="2.6" stroke-linecap="round"/>
<path d="M21 26c5-9 18-12 29-7 11 5 18 15 16 26-2 12-13 20-25 19-11-1-20-7-23-17-2-8-1-15 3-21Z" fill="url(#tg-fur)" stroke="#1c0f0b" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M26 27c5-5 14-7 22-3 5 2 9 6 11 10" fill="none" stroke="#c46a45" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>
<path d="M22 37c3 1 6 3 8 6M30 28c3 2 6 5 7 8" fill="none" stroke="#1c0f0b" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;
