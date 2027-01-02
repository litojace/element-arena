"""What each place's pictures were modeled from: a note beside the game's
pictures (painted/modeled.json) with the place's scripts, one hash over them
and the pictures' names. tests/unit/story-scenery-modeled.test.ts fails when
a script has changed since, so the comic never ships an older model.

A place's scripts are its own folder's and the other places' it borrows from.
The kit they share (this folder's own files, scripts/trail-blender) is left
out: its options have defaults that never change, so one chapter's new option
never asks every other place to render again (docs/story-scenery.md). What a
place shows of another model in the game (the Spire's, a court's) it names in
its pictures.py as READS, and that counts: when the model changes, so does the
comic.

ship.py writes the note. By hand, only after a change that draws the same (a
name, a comment):  python made_from.py <place> ...
"""
import ast
import hashlib
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GAME = os.path.join(ROOT, "apps/client/src/story/comic/scenery/painted")
NOTE = "modeled.json"


def folder(place):
    return os.path.join(HERE, place)


def is_place(name):
    return os.path.exists(os.path.join(folder(name), "pictures.py"))


def borrowed(file, place):
    """The other places' scripts a script imports."""
    with open(file, encoding="utf8") as f:
        tree = ast.parse(f.read(), file)
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            modules = [name.name for name in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            modules = [node.module] + [f"{node.module}.{name.name}" for name in node.names]
        else:
            continue
        lent = getattr(node, "module", None) or ""
        if "." in lent and is_place(lent.split(".")[0]) and not os.path.exists(os.path.join(HERE, *lent.split(".")) + ".py"):
            raise SystemExit(f"{os.path.relpath(file, ROOT)} borrows {lent}, which is gone")
        for module in modules:
            path = os.path.join(HERE, *module.split(".")) + ".py"
            other = module.split(".")[0]
            if other != place and is_place(other) and os.path.exists(path):
                yield other, path


def scripts(place):
    """A place's scripts, relative to the repository, sorted."""
    waiting = [(place, os.path.join(folder(place), f)) for f in os.listdir(folder(place)) if f.endswith(".py")]
    seen = set()
    while waiting:
        owner, file = waiting.pop()
        if file in seen:
            continue
        seen.add(file)
        waiting += borrowed(file, owner)
        # (Its own folder's other scripts, `from . import x`, are in already;
        # a borrowed one's are not, and count as well.)
        if owner != place:
            waiting += [(owner, os.path.join(folder(owner), f)) for f in beside(file)]
    return sorted(os.path.relpath(f, ROOT).replace(os.sep, "/") for f in seen)


def beside(file):
    """The scripts of its own folder a script imports."""
    with open(file, encoding="utf8") as f:
        tree = ast.parse(f.read(), file)
    names = [n for node in ast.walk(tree) if isinstance(node, ast.ImportFrom) and node.level == 1
             for n in ([node.module] if node.module else [name.name for name in node.names])]
    return [n + ".py" for n in names if os.path.exists(os.path.join(os.path.dirname(file), n + ".py"))]


def hash_of(files):
    """As scripts/paint-inputs.mjs hashes a painter's files."""
    whole = hashlib.sha256()
    for file in files:
        with open(os.path.join(ROOT, file), encoding="utf8", newline="") as f:
            whole.update(f"{file}\0{f.read()}\0".replace("\r\n", "\n").encode())
    return whole.hexdigest()


def note(place, out=GAME):
    """Notes what this place's pictures in `out` were made from."""
    pictures = importlib.import_module(place + ".pictures")
    files = sorted({*scripts(place), *getattr(pictures, "READS", ())})
    path = os.path.join(out, NOTE)
    notes = {}
    if os.path.exists(path):
        with open(path, encoding="utf8") as f:
            notes = json.load(f)
    notes[place] = {
        "inputs": hash_of(files),
        "scripts": files,
        "pictures": sorted(n for n in {*pictures.PICTURES, *getattr(pictures, "SOFT", {}), *getattr(pictures, "TRACED", {})} if os.path.exists(os.path.join(out, n + ".webp"))),
    }
    with open(path, "w", encoding="utf8") as f:
        json.dump(dict(sorted(notes.items())), f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    for name in sys.argv[1:]:
        note(name)
        print(f"{name}: noted")
