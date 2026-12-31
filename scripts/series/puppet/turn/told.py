"""The table people read, from turn.json: one row an angle, a block a thing."""

from collections.abc import Callable

#: What is told: its heading, and its places or parts by the solid's names.
POINTS = {
    "Nose tip": ["nose tip"],
    "Left ear, root and tip": ["earL root", "earL tip"],
    "Right ear, root and tip": ["earR root", "earR tip"],
    "Scarf's hanging tip": ["scarfEnd tip"],
    "Shoulders, left and right": ["shoulderL", "shoulderR"],
    "Hips, left and right": ["hipL", "hipR"],
    "Paws, left and right": ["pawL", "pawR"],
    "Wing tips, left and right": ["wingL tip", "wingR tip"],
    "Tail: root, a third along, tip": ["tail root", "tail third", "tail tip"],
    "Box's top: front left, front right": ["box top frontL", "box top frontR"],
    "Box's top: back left, back right": ["box top backL", "box top backR"],
}
WIDTHS = {
    "Eyes, left and right": ["eyeL", "eyeR"],
    "Lenses with their rims, left and right": ["lensL", "lensR"],
    "Head, with its muzzle": ["skull"],
    "Muzzle": ["muzzle"],
    "Mouth": ["mouth"],
    "Ears, left and right": ["earL", "earR"],
    "Belly mark": ["belly"],
    "Body": ["torso"],
    "Wings, left and right": ["wingL", "wingR"],
    "Arms, left and right": ["armL", "armR"],
    "Legs, left and right": ["legL", "legR"],
    "Tail": ["tail"],
    "Box's front, its label": ["box body front"],
    "Box's sides, left and right": ["box body left", "box body right"],
}


def _block(
    title: str, heads: list[str], table: dict, cell: Callable[[dict, str], str]
) -> list[str]:
    rows = [
        f"| {int(angle)}° | " + " | ".join(cell(at, n) for n in heads) + " |"
        for angle, at in table.items()
    ]
    line = "| angle | " + " | ".join(f"`{name}`" for name in heads) + " |"
    return [f"### {title}", "", line, "| --: |" + " --- |" * len(heads), *rows, ""]


def _place(at: dict, name: str) -> str:
    it = at["places"][name]
    return f"{it['x']:g}, {it['up']:g}"


def _width(at: dict, name: str) -> str:
    it = at["parts"][name]
    behind = ", ".join(f"`{other}`" for other in it.get("behind", []))
    if "seen" not in it:
        return f"hidden by {behind}" if behind else "edge on"
    (left, right), (low, high) = it["seen"]["x"], it["seen"]["up"]
    told = f"{left:g} … {right:g} ({right - left:.1f} by {high - low:.1f})"
    if it["shown"] < 0.98:
        told += f", {it['shown']:.0%}"
    return told + (f", rest behind {behind}" if behind else "")


def as_text(who: str, table: dict) -> str:
    """Every asked place and part of it at every angle."""
    out = [
        f"# {who.capitalize()} turning, in numbers",
        "",
        "Written by `turn_round.py`; the same and more in `turn.json`. Art units, from the",
        "middle between the feet: x to the picture's right, then up. 0° looks to the",
        "picture's left, 90° at us, 180° to its right. Left and right (`L`, `R`) are the",
        "viewer's as the figure faces us, as in the game's `armL` and `armR`.",
        "",
        "## Places",
        "",
        "Told also where something hides them.",
        "",
    ]
    first = next(iter(table.values()))
    for title, names in POINTS.items():
        there = [name for name in names if name in first["places"]]
        out += _block(title, there, table, _place) if there else []
    out += [
        "## From where to where each part is seen",
        "",
        "From its left to its right end as seen (width by height), then how much of it is",
        "seen of what would be if nothing stood before it, and what hides the rest, the most first.",
        "",
    ]
    for title, names in WIDTHS.items():
        there = [name for name in names if name in first["parts"]]
        out += _block(title, there, table, _width) if there else []
    return "\n".join(out)
