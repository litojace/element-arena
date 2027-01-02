# The loading painting before the Spire

`startup-art-calm-spire-road.webp`, the 14th loading painting (the owner,
1 Jan: "B cũng đẹp nha, cần áp dụng vô màn hình loading hiện tại luôn"). It is
the story comic's view toward the Spire (`spire_view`), its tower, road, fence
and light, in a 3 to 2 frame with room for the game's name over it and the
loading bar under it. Nothing of the comic's is copied: change the tower or
the land there, then make this one again.

What is its own: the frame (`views.py`), three clouds of fog (`clouds_low.py`),
and a pine, sheep and flowers the wide panel has no need of (`mid.py`).

It is no place of the comic (no `pictures.py`), so `ship.py` and
`painted/modeled.json` leave it out. From `scripts/comic-blender`:

```bash
for layer in clouds_low far mid; do
  python render.py <work> spire_loading $layer --window 1620,2970,0,900 --scale 1.2
done
python paint_scene.py <work> spire_loading --layers far,mid
python spire_loading/to_png.py <work> <out>
python ../import-loading-art.py <out>
```

About ten minutes on four CPUs (`--scale 0.6 --samples 12` for a look: three).
Look at it behind the real loading screen: put `calm-spire-road` in
`localStorage["ea-next-art"]` and reload.
