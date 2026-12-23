"""Shows the lines a branch still has to change to match the agreed words.

    python3 docs/story/read-through/diff.py chapter-3 origin/claude/story-chapter-3
    python3 docs/story/read-through/diff.py finale origin/claude/story-finale
"""

import sys

from words import HERE, LANGS, lines_today, read_words


def plain(text):
    """A non-breaking space is the branch's own layout, not another word."""
    return text.replace("\\u00a0", " ").replace("\u00a0", " ")


def changes(pages, today):
    """(key, language, today's line, the agreed line), in reading order."""
    for _, lines in pages:
        for line in lines:
            for lang in LANGS:
                now, agreed = today[lang].get(line["key"]), line[lang]
                if now is None or plain(now) != agreed:
                    yield line["key"], lang, now, agreed


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    name, ref = sys.argv[1:]
    pages = read_words(HERE / f"{name}-words.txt")
    keys = {line["key"] for _, lines in pages for line in lines}
    found = list(changes(pages, lines_today(ref, keys)))
    for key, lang, now, agreed in found:
        print(f"{key} {lang}\n  now: {now or '(not on the branch)'}\n  new: {agreed}")
    print(f"{len(found)} lines differ from {ref}")


main()
