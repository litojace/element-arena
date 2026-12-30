"""Compares every shot's end with the next shot's start, and asks how each change is seen.

Run: python3 check.py <table.tsv>   (exit code 1 when something doesn't match)
"""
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


def main(path):
    rows, order = read(path)
    faults = []
    for a, b in zip(order, order[1:]):
        for who, end in rows[a, 'end'].items():
            start = rows[b, 'start'].get(who)
            if start:
                faults += [f'{a} -> {b}, {who}, {k}: ends "{end[k]}", starts "{start[k]}"' for k in differing(end, start)]
    for s in order:
        for who, end in rows[s, 'end'].items():
            if differing(rows[s, 'start'][who], end) and not end['how_seen']:
                faults.append(f'{s}, {who}: changes, but nobody says how one sees it')
    print('\n'.join(faults + [f'{len(order)} shots, {len(faults)} faults']))
    return 1 if faults else 0


sys.exit(main(sys.argv[1]))
