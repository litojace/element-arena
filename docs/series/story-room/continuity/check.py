"""Compares every shot's end with the next shot's start, and asks how each change is seen.
Also holds the wants beside the table (<episode>-wants.tsv) to its shots, figures and seconds,
and asks for every tail in the picture what it does (<episode>-tails.tsv).

Run: python3 check.py <table.tsv>   (exit code 1 when something doesn't match)
"""
import csv
import os
import sys

PLACE_AND_POSE = ['x', 'y', 'on', 'face', 'pose', 'paws', 'eyes', 'mood']


def read(path):
    head, *lines = [l.rstrip('\n').split('\t') for l in open(path)]
    rows, order = {}, []
    for n, l in enumerate(lines, 2):
        if len(l) != len(head):
            sys.exit(f'{path}:{n}: {len(l)} cells, expected {len(head)}')
        d = dict(zip(head, l))
        rows.setdefault((d['shot'], d['at']), {})[d['who']] = d
        if d['shot'] not in order:
            order.append(d['shot'])
    return rows, order


def differing(a, b):
    return [k for k in PLACE_AND_POSE if a[k] != b[k]]


# Half a body, in the table's units.
NEAR = 0.5
FIGURES = ['Voltkit', 'Pyranda', 'Mossloth', 'Cindrake', 'Glacelle', 'Coilemur', 'Shadopus']


def same_spot(rows, order, near):
    """Two figures nearer to each other than a body is wide: meant (a hug, back to back), or a slip."""
    notes = []
    for s in order:
        there = [d for w, d in rows[s, 'end'].items() if w in FIGURES and d['x'] and d['y']]
        for i, a in enumerate(there):
            for b in there[i + 1:]:
                if abs(float(a['x']) - float(b['x'])) < near and abs(float(a['y']) - float(b['y'])) < near / 2:
                    notes.append(f'{s}: {a["who"]} and {b["who"]} in one spot: {a["x"]}, {a["y"]} and {b["x"]}, {b["y"]}')
    return notes


# Mossloth, Glacelle and Shadopus have none.
TAILED = ['Voltkit', 'Pyranda', 'Coilemur', 'Cindrake']


def lines(path):
    with open(path, newline='') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))


def tail_faults(path):
    """A tail in the picture nobody has told what to do, or a row for a shot that isn't there."""
    base = path.removesuffix('.tsv')
    if not os.path.exists(base + '-tails.tsv'):
        return []
    shots, rows = lines(base + '-shots.tsv'), lines(base + '-tails.tsv')
    told, known = {(r['shot'], r['who']) for r in rows}, {s['shot'] for s in shots}
    faults = [f"{s['shot']}, {who}: in the picture, and no word on its tail" for s in shots for who in TAILED
              if who in s['in_picture'] and (s['shot'], who) not in told]
    faults += [f"{r['shot']}, {r['who']}: a tail told twice" for i, r in enumerate(rows)
               if (r['shot'], r['who']) in {(q['shot'], q['who']) for q in rows[:i]}]
    return faults + [f"{base}-tails.tsv, shot {r['shot']}, {r['who']}: no such shot or figure, or nothing said" for r in rows
                     if r['shot'] not in known or r['who'] not in TAILED or not (r['where'] and r['tail'] and r['shows'])]


def wants_faults(path, rows):
    """An act whose shot or figure isn't in the table, that starts after its shot, or that says nothing."""
    base = path.removesuffix('.tsv')
    if not os.path.exists(base + '-wants.tsv'):
        return [f'{base}-wants.tsv is missing: what does each one want?']

    long = {s['shot']: float(s['long']) for s in lines(base + '-shots.tsv')}
    faults = []
    for n, act in enumerate(lines(base + '-wants.tsv'), 2):
        where = f"{base}-wants.tsv:{n}, shot {act['shot']}, {act['who']}"
        if act['who'] not in rows.get((act['shot'], 'start'), {}):
            faults.append(f'{where}: not in the table')
        elif float(act['from']) >= long[act['shot']]:
            faults.append(f"{where}: starts at {act['from']}, the shot has {long[act['shot']]} s")
        if not all(act[k] for k in ('wants', 'face', 'body')):
            faults.append(f'{where}: wants, face or body is empty')
    return faults


def main(path):
    rows, order = read(path)
    faults = wants_faults(path, rows) + tail_faults(path)
    for a, b in zip(order, order[1:]):
        for who, end in rows[a, 'end'].items():
            start = rows[b, 'start'].get(who)
            if start:
                faults += [f'{a} -> {b}, {who}, {k}: ends "{end[k]}", starts "{start[k]}"' for k in differing(end, start)]
    for s in order:
        for who, end in rows[s, 'end'].items():
            if differing(rows[s, 'start'][who], end) and not end['how_seen']:
                faults.append(f'{s}, {who}: changes, but nobody says how one sees it')
    notes = same_spot(rows, order, NEAR)
    print('\n'.join(faults + ['Look: ' + n for n in notes] + [f'{len(order)} shots, {len(faults)} faults']))
    return 1 if faults else 0


sys.exit(main(sys.argv[1]))
