Data only, never merged (PR #1395, freeze fix). 3x crops, left to right:
page canvas | worker, hard clips (OffscreenCanvas) | worker, soft clips (soft-clip.ts) | diff mask hard vs page | diff mask soft vs page.
Mask: white = a channel off by more than 8 (of 255), grey = off by 1 to 8.
