"""Checks a chapter's words and prints them as tables.

One source, `chapter-N-words.txt`, holds every line in six languages. Today's
lines are read from a branch's i18n files, never typed twice.

    python3 docs/story/read-through/words.py chapter-1 origin/claude/story-chapter-2
    python3 docs/story/read-through/words.py chapter-1 --play vi   # one language alone
"""

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
LANGS = {"en": "en", "vi": "vi", "es": "es", "zh": "zh-Hans", "ja": "ja", "ko": "ko"}
WIDE = {"zh", "ja", "ko"}  # a character counts two, as quipWidth() does
NAMES = {"en": "English", "vi": "Tiếng Việt", "es": "Español", "zh": "简体中文", "ja": "日本語", "ko": "한국어"}
# The tables it writes, `chapter-N-<name>.md`: the owner reads the first one.
SHEETS = {"vi": ["vi"], "en": ["en"], "es-zh": ["es", "zh"], "ja-ko": ["ja", "ko"]}
INTRO = """# {langs}: today's words and the new ones

In reading order. `(new)` is a line the chapter doesn't have today. `same`
stays as it is. Written by `words.py`: change the `-words.txt` file instead.
"""
MAX = 80  # COMIC_LINE_MAX
# A Keeper stage's goal has a row of its own in the briefing, wider than a bubble.
MAX_GOAL = 90
I18N = "apps/client/src/i18n/areas"
LINE = re.compile(r'"([\w.-]+)":\s*(?:"((?:[^"\\]|\\.)*)"|\'((?:[^\'\\]|\\.)*)\')')


def read_words(path):
    """The source file as pages: [(page, [line])]; a line is a dict by language."""
    pages = []
    for number, raw in enumerate(path.read_text().splitlines(), 1):
        if not raw.strip() or raw.startswith("#"):
            continue
        if raw.startswith("== "):
            pages.append((raw[3:], []))
        elif raw.startswith("= "):
            key, who = raw[2:].split(" | ")
            pages[-1][1].append(
                {"key": key.lstrip("+"), "new": key.startswith("+"), "who": who}
            )
        else:
            lang, found, text = raw.partition(": ")
            if not found or lang not in LANGS:
                raise SystemExit(f"{path.name}:{number}: not a line of words: {raw}")
            pages[-1][1][-1][lang] = text
    return pages


def width(text, lang):
    return sum(2 if lang in WIDE and ord(c) >= 0x80 else 1 for c in text)


def problems(pages, today):
    for page, lines in pages:
        for line in lines:
            where = f"{page} · {line['key']}"
            # A new line can have its English in the game before the other five.
            waiting = any(today[l] and line["key"] not in today[l] for l in LANGS)
            if waiting != line["new"]:
                yield f"{where}: marked {'new' if line['new'] else 'old'}, wrongly"
            for lang in LANGS:
                text = line.get(lang)
                if not text:
                    yield f"{where}: no {lang}"
                    continue
                most = MAX_GOAL if line["key"].startswith("story.win.") else MAX
                if width(text, lang) > most:
                    yield f"{where} {lang}: {width(text, lang)} wide: {text}"
                if re.search(r'[<>"&]', text):
                    yield f"{where} {lang}: a character the game can't show: {text}"
                if re.findall(r"{\w+}", text) != re.findall(r"{\w+}", line["en"]):
                    yield f"{where} {lang}: its {{names}} differ from the English"


def lines_today(ref, keys):
    """Today's words by language and key, from the i18n files on `ref`."""
    files = subprocess.check_output(
        ["git", "ls-tree", "-r", "--name-only", ref, I18N], text=True
    ).split()
    today = {lang: {} for lang in LANGS}
    for lang, code in LANGS.items():
        for name in files:
            if not re.search(rf"/(story|storymap|quips|server)/(\w+-)?{code}\.ts$", name):
                continue
            source = subprocess.check_output(["git", "show", f"{ref}:{name}"], text=True)
            for key, double, single in LINE.findall(source):
                if key in keys:
                    today[lang][key] = double or single
    return today


def table(rows):
    head, *body = [[cell.replace("|", "\\|") for cell in row] for row in rows]
    out = ["| " + " | ".join(head) + " |", "| " + " | ".join("---" for _ in head) + " |"]
    return "\n".join(out + ["| " + " | ".join(row) + " |" for row in body])


def now(today, line, lang):
    """Today's line, "(new)" where there is none, "same" where it stays."""
    old = today[lang].get(line["key"])
    if old is None:
        return "_(new)_"
    return "_same_" if old == line[lang] else old


def tables(pages, today, langs):
    for page, lines in pages:
        rows = [["Who"] + [f"{NAMES[l]}{w}" for l in langs for w in (", today", ", new")]]
        for line in lines:
            rows.append(
                [line["who"]] + [c for l in langs for c in (now(today, line, l), line[l])]
            )
        yield f"### {page}\n\n{table(rows)}\n"


def main():
    chapter, ref = sys.argv[1:3]
    pages = read_words(HERE / f"{chapter}-words.txt")
    if ref == "--play":
        for page, lines in pages:
            print(f"\n[{page.split(' (')[0]}]" if sys.argv[3] == "en" else "\n---")
            for line in lines:
                print(f"{line['who']}: {line[sys.argv[3]]}")
        return
    today = lines_today(ref, {l["key"] for _, lines in pages for l in lines})
    found = list(problems(pages, today))
    for problem in found:
        print(problem, file=sys.stderr)
    for name, langs in SHEETS.items():
        intro = INTRO.format(langs=", ".join(NAMES[l] for l in langs))
        body = "\n".join(tables(pages, today, langs))
        (HERE / f"{chapter}-{name}.md").write_text(f"{intro}\n{body}")
    total = sum(len(lines) for _, lines in pages)
    fresh = sum(l["new"] for _, lines in pages for l in lines)
    print(f"{total} lines, {fresh} of them new, {len(found)} problems")
    sys.exit(bool(found))


if __name__ == "__main__":
    main()
