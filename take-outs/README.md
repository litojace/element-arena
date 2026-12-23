# Taking a sound out of PR #1595

One patch for each sound of clip 36, by its number there. Apply on `claude/for-1-1-sounds` with
`git am <patch>`. Each applies alone, except 7 (Crackle gets up): it needs 6 first. To take out 7 and keep 6, use `alone/0007`.

- 1, 2, 3 and 11 go back to what `main` plays; 4, 5, 6, 7 and 10 go back to silence, as on `main`.
- 8 and 9 use the long warning the owner approved, sped up at most 1.25 times: it runs about 0.3 s past the blow.

With all 11 on: typecheck and the 117 sound unit tests pass. Not tested one by one.
