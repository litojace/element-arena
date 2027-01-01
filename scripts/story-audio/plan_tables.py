"""Check the plan of every comic's sound against the comics as they are, and
write it out for people (docs/story-audio/sounds.md).

    python3 scripts/story-audio/plan_tables.py <timeline.json>

plan/sounds.tsv: the short sounds the direction keeps, what the script means
each to be, and whether today's recording is that (judged from its source and
from what else it is used for: nobody listened). A " *" marks chapter 1's ten
that matter most.
"""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
DOCS = HERE.parents[1] / "docs/story-audio"
WORDS = {"ok": "", "off": "**Misses:** ", "unsure": "Unsure: "}


def rows(name):
    return list(csv.DictReader(open(HERE / "plan" / name), delimiter="\t", quoting=csv.QUOTE_NONE))


def chapter(comic):
    n = comic.split(".")[0]
    return "Finale" if n == "c8" else f"Chapter {n[2:]}"


def main(timeline):
    comics = {c["id"]: c for c in json.load(open(timeline))}
    page = lambda key: key.split("/")[0]
    sounds = rows("sounds.tsv")
    for s in sounds:
        assert page(s["page"]) in {page(p["key"]) for p in comics[s["comic"]]["panels"]}, f"no page: {s}"
        assert s["fit"] in WORDS, f"no such verdict: {s}"
        cue = s["cue"].split("@")[0]
        # (A reply not taken in the timeline has its page there, not its cues.)
        assert cue in {x["cue"] for c in comics.values() for x in c["sounds"]}, f"no cue: {s}"
    lines = ["# The short sounds the direction keeps", "",
             f"{len(sounds)} sounds in {len({s['comic'] for s in sounds})} comics, where the game played "
             "2,563 before. Each has what the script means it to be. "
             "**Nobody listened:** a recording misses when its source is another thing, or when the same file already "
             "is something else ([CREDITS.md](../../apps/client/src/sounds/CREDITS.md)). ★ marks the ten of chapter 1 "
             "that matter most. Written by `scripts/story-audio/plan_tables.py`.", ""]
    misses = Counter(s["cue"].split("@")[0] for s in sounds if s["fit"] == "off")
    lines += [f"By that measure {sum(s['fit'] == 'off' for s in sounds)} miss, from {len(misses)} cues, and "
              f"{sum(s['fit'] == 'unsure' for s in sounds)} are unsure: "
              + ", ".join(f"`{k}` ×{n}" if n > 1 else f"`{k}`" for k, n in misses.most_common()) + ".", ""]
    for name in dict.fromkeys(chapter(s["comic"]) for s in sounds):
        lines += [f"## {name}", "", "| Comic, page | Sound | What it is meant to be | Today's recording, by its source |", "| --- | --- | --- | --- |"]
        for s in sounds:
            if chapter(s["comic"]) == name:
                star = "★ " if s["meaning"].endswith("*") else ""
                lines.append(f"| `{s['comic']}` {s['page']} | {star}{s['cue'].split('@')[0]} | {s['meaning'].rstrip(' *')} | "
                             f"{WORDS[s['fit']]}{s['why'] or ('its source fits' if s['fit'] == 'ok' else '')} |")
        lines.append("")
    (DOCS / "sounds.md").write_text("\n".join(lines))


if __name__ == "__main__":
    main(*sys.argv[1:])
