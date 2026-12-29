# Rites 2.0: the sample

Today's screens beside two directions for the new skill tiles and rites, on
the game's own screens in the visual harness:

```bash
LOOK=today,a,b OUT=/tmp/rites npx playwright test --config scripts/rites-2-0/playwright.config.ts --trace off
```

- `WORDS` sets the language (default `vi`), `WIDTH` and `HEIGHT` the screen
  (default 667×375).
- **a**: the thing alone on a calm dark tile. **b**: the thing in its
  element's lit scene.
- The looks are put on over the open screen (`sample.ts`); the game does not
  draw them yet. The drawings are in `apps/client/src/skill-things/`, the card
  in `apps/client/src/ui/choice-card.ts`.

The pictures sent for the choice are in `docs/rites-2-0/sample/`.
