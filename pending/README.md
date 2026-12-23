Waiting for the merge that brings claude/story-kit-2 into claude/story-finale-prizes:

- `story-finale-prizes.spec.ts` goes to `tests/visual/`. It needs the kit's
  `story-four-prizes.ts` and `harness/story-stage-stand-in.ts` (972892822).
- `story-results.ts` payParts meets there: keep the kit's
  `.story-pay-title` and `.story-pay-items`, with `itemPicture(id, "story-paid")`
  inside in place of `cosmeticPicture(id)` (a pet has no cosmetic picture).
