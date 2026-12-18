# Lobby pet shadow: before and after (PR claude/lobby-pet-shadow, 1e8a3a8)

All cut from the real Lobby in the visual harness (Poster), the same framing
before and after. Before = main b57d2bf; after = branch claude/lobby-pet-shadow.

- `lobby-before-top-after-bottom-844x390.png`: the five side by side, before
  on top, after below (Shellkin Classic, Captain, Nebula Shell; Sproutling;
  Quillpup).
- `before/` and `after/`: `lobby-<skin>-844x390-front-2x.png` (each),
  `lobby-shellkin-classic-844x390-context.png` (with the fighter),
  `lobby-shellkin-classic-667x375-front-2x.png` and `-full.png`.
- `after/zoom-shadow-ends-and-feet-4x.png`: rule 11, shadow ends and feet at 4×
  (rows: Shellkin Classic, Captain, Quillpup, Sproutling).

Measured (art units, shadow-only pixel diff): Shellkin 51.5 × 12.6 → 90.8 ×
22.8 (target 90 × 22.5), front edge 1.0 → 6.4 past its feet; Quillpup 29.8 →
48.6 (48); Sproutling, hovering at shade 0.49, 10.3 → 23.2 (48 × 0.49).
The small cream dot near the feet is the Lobby's own drifting light (it stays
with the pet and fighter hidden), not the pet.
