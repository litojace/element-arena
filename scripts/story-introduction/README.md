# Telling players about the story: the demo

Pictures and a short film for the owner to choose from, taken in the real
Lobby and screens of the visual harness. Nothing here ships: the client never
imports this folder, and the story's switches stay as they are.

| File                                       | Its job                                             |
| ------------------------------------------ | --------------------------------------------------- |
| `words.ts`                                 | The demo's new lines (en, vi, es)                   |
| `story-moments.ts`                         | Before the start, under way, between, done          |
| `scene.ts`                                 | A chapter's picture: its backdrop and two leads     |
| `lobby-designs.ts`, `.css`                 | Design A (a comic card) and B (PLAY's second half)  |
| `picker.ts`, `.css`                        | PLAY's mode screen with the story first             |
| `signs.ts`                                 | The Lobby line and the results line                 |
| `premiere-comic.ts`, `premiere.ts`, `.css` | The film, as comic data, and its title              |
| `page-side.ts`, `on-page.ts`               | What the page runs, and how a spec calls it         |
| `lobby.spec.ts`, `screens.spec.ts`         | The pictures                                        |
| `premiere.spec.ts`                         | The film, on a stepped clock, with its sounds       |
| `checks.spec.ts`                           | Clear of neighbors, tap size, whole words, fonts    |
| `sheets.py`                                | The labeled sheets in `docs/art/story-introduction` |

```bash
OUT=<folder> SCALE=2 npx playwright test \
  --config scripts/story-introduction/playwright.config.ts lobby --trace off
python3 scripts/story-introduction/sheets.py <folder> docs/art/story-introduction
```
