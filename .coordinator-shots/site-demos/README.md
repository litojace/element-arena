# Website design demos (18 Dec 2026)

Four home-page directions for apps/site, for the owner to pick from. Nothing
here is the live site, and apps/site is unchanged.

| Folder       | Direction                                                      |
| ------------ | -------------------------------------------------------------- |
| `cinematic/` | A. Full-bleed painted battles, scrolling chapters              |
| `sticker/`   | B. Sticker book: die-cut fighters on cream paper, comic panels |
| `roster/`    | C. Roster first: a character select screen is the hero         |
| `store/`     | D. App page: one button, one phone, three feature cards        |

`comparison.png` puts the first screen of the live site and each demo side by
side at 390×844, 844×390 and 1440×900 (`shots/`).

Every number and name the demos show is read from the code by
`tools/gen-facts.ts` (packages/shared and apps/site/data/champions.json).
Colours come only from the game's tokens (`shared/tokens.css`): gold is the
main action, cream is chosen, elements `--el-*`, modes `--mode-*`. Fonts are
Anton, Archivo and Oswald from Google Fonts, Vietnamese subsets included.

```bash
npx tsx .coordinator-shots/site-demos/tools/gen-facts.ts
bash .coordinator-shots/site-demos/tools/build.sh
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx tsx .coordinator-shots/site-demos/tools/shoot.ts
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx tsx .coordinator-shots/site-demos/tools/sheet.ts
```

`shoot.ts` also runs the repo's font-fallback check and fails on a fallback,
a sideways scroll or a script error. The demos are English only; the chosen
direction would go through the site's six languages when it is built.
