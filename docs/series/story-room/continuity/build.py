"""Builds an episode's table for programs, its map from above and its page for people from its sources.

What each figure wants, and the face and body that show it, stands in <episode>-wants.tsv;
where its tail is and what it does, shot by shot, in <episode>-tails.tsv.

Run: python3 build.py ep2 && python3 check.py ep2.tsv
"""
import copy
import csv
import os
import re
import sys

from episodes import EPISODES

HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
FIELDS = ['x', 'y', 'on', 'face', 'pose', 'paws', 'eyes', 'mood']
PANEL = 300
WIDE = 980


def num(v):
    return '' if v == '' else '%g' % v


def cap(t):
    return t[:1].upper() + t[1:]


def load(name):
    scope = {}
    exec(open(HERE + name).read(), scope)
    return scope


def read_times(path):
    times = {}
    for l in open(HERE + path):
        m = re.match(r'\|\s*(\w+)\s*\|\s*(\d+:\d\d\.\d)\s*\|\s*([\d.]+)', l)
        if m:
            times[m[1]] = (m[2], m[3])
    return times


def read_wants(path):
    """{shot: [one act each: from, who, wants, face, body]}"""
    wants = {}
    with open(HERE + path, newline='') as f:
        for act in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
            wants.setdefault(act['shot'], []).append(act)
    return wants


def read_tails(path):
    """{(shot, who): where its tail is, what it does, and what that shows}; an episode finished before the rule has none."""
    if not os.path.exists(HERE + path):
        return {}
    with open(HERE + path, newline='') as f:
        return {(r['shot'], r['who']): f"**{cap(r['where'])}.** {cap(r['tail'])}. _{cap(r['shows'])}_"
                for r in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE)}


def apply_end(shot, cur):
    """Moves `cur` on to the shot's end; returns {who: (how seen, {changed fields})}."""
    changes = {}
    for who, v in shot['end'].items():
        how, new = v if isinstance(v, tuple) else ('in the picture', v)
        assert who in cur, f"shot {shot['n']}: {who} is not in the scene's start"
        assert set(new) <= set(FIELDS), f"shot {shot['n']}, {who}: unknown field in {set(new)}"
        changes[who] = (how, {k: x for k, x in new.items() if cur[who].get(k) != x})
        cur[who].update(new)
    return changes


def row(shot, at, who, d, changed='', how=''):
    return [shot, at, who, num(d.get('x', '')), num(d.get('y', '')), *[d.get(k, '') for k in FIELDS[2:]], changed, how]


def describe(who, d, figures):
    place = d['on'] if d['x'] == '' else f"({num(d['x'])}, {num(d['y'])}) {d['on']}"
    if who not in figures:
        return '; '.join(x for x in [place, d['face'], d['pose']] if x)
    return f"{place}, faces {d['face']}. {cap(d['pose'])}. Paws: {d['paws']}. Eyes {d['eyes']}. _{cap(d['mood'])}_"


def describe_change(how, new, now):
    parts = [f"**to** ({num(now['x'])}, {num(now['y'])})."] if ('x' in new or 'y' in new) and now['x'] != '' else []
    parts += [f"**{k}:** {x}." for k, x in new.items() if k not in 'xy' and x]
    seen = '' if how == 'in the picture' else cap(how).rstrip('. ') + ('' if how.endswith(')') else '.') + ' '
    return seen + ' '.join(parts)


def describe_wants(acts):
    return [f"- **{a['who']}**, from {a['from']} s, wants {a['wants']}. **Face:** {a['face']}. **Body:** {a['body']}." for a in acts]


def page(shot, start, cur, changes, time, figures, acts, tails):
    head = ['Who', 'Start', 'End, and how one sees the change', *(['Tail'] if tails else [])]

    def line(who, end):
        tail = [tails.get((shot['n'], who), '')] if tails else []
        return '| ' + ' | '.join([who, describe(who, start[who], figures), end, *tail]) + ' |'

    out = [f"### {shot['n']} · {time[0]} · {time[1]} s", '',
           f"**Camera** {shot['cam']}. **In the picture:** {shot['seen']}.  ",
           f"**Why now:** {shot['why']} **A stranger thinks:** {shot['stranger']}", '',
           *['| ' + ' | '.join(cells) + ' |' for cells in (head, ['---'] * len(head))]]
    unchanged = []
    for who in cur:
        how, new = changes.get(who, ('', {}))
        if new or (how and how != 'in the picture'):
            out.append(line(who, describe_change(how, new, cur[who])))
        elif who in figures or who == 'box':
            out.append(line(who, 'same'))
        else:
            unchanged.append(who)
    out += ['', f"Unchanged: {', '.join(unchanged) or 'nothing'}.", '']
    return out + [*describe_wants(acts), ''] if acts else out


def way(rows, shots, who, plan, to_px):
    """The places of `who` through these shots, each once in a row."""
    pts = []
    for r in rows:
        if r[0] in shots and r[2] == who and r[3] != '':
            if who in plan['loose'] and r[5].split(',')[0] not in ('bench', 'floor', 'ceiling', 'air', 'ice'):
                continue
            p = to_px(float(r[3]), float(r[4]))
            if not pts or pts[-1] != p:
                pts.append(p)
    return pts


def panel(i, name, shots, span, rows, plan):
    x0, x1 = span or plan['span']
    scale = (WIDE - 100) / (x1 - x0)

    def to_px(x, y):
        return 50 + (x - x0) * scale, plan['middle'] + y * plan['down']

    out = [f'<g transform="translate(0,{i * PANEL})"><text x="12" y="20" font-size="17" font-weight="bold">{name}</text>'
           f'<text x="430" y="20" fill="#777">{plan["far_side"]}</text><text x="430" y="292" fill="#777">{plan["near_side"]}</text>'
           f'<rect y="{PANEL - 1}" width="{WIDE}" height="1" fill="#ddd"/>']
    for label, ax, ay, bx, by, color in plan['marks']:
        if bx < x0 or ax > x1:
            continue
        (px, py), (qx, qy) = to_px(max(ax, x0), ay), to_px(min(bx, x1), by)
        out.append(f'<rect x="{px:.0f}" y="{min(py, qy):.0f}" width="{qx - px:.0f}" height="{abs(qy - py):.0f}" fill="{color}"/>'
                   f'<text x="{px + 3:.0f}" y="{min(py, qy) + 13:.0f}" font-size="11" fill="#666">{label}</text>')
    out += [f'<text x="{to_px(x, 0)[0] - 3:.0f}" y="276" font-size="10" fill="#aaa">{x}</text>' for x in range(int(x0) + (x0 > int(x0)), int(x1) + 1)]
    for who, (color, dy) in reversed(plan['who'].items()):
        pts = way(rows, shots, who, plan, to_px)
        if not pts:
            continue
        dash = '0' if who[0].isupper() else '4 3'
        line = ' '.join(f'{x:.0f},{y:.0f}' for x, y in pts)
        out.append(f'<polyline points="{line}" fill="none" stroke="{color}" stroke-width="2" stroke-dasharray="{dash}" opacity=".8"/>')
        for x, y in pts[:-1]:
            out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4" fill="#fff" stroke="{color}" stroke-width="2"/>')
        x, y = pts[-1]
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="7" fill="{color}"/>'
                   f'<text x="{x - 22:.0f}" y="{y + dy:.0f}" fill="{color}" font-weight="bold">{who}</text>')
    return out + ['</g>']


def write_table(name, head, rows):
    with open(HERE + name, 'w') as f:
        f.write('\n'.join('\t'.join(r) for r in [head, *rows]) + '\n')


def main(key):
    episode = EPISODES[key]
    times, wants, tails = read_times(episode['timing']), read_wants(f'{key}-wants.tsv'), read_tails(f'{key}-tails.tsv')
    rows, shots, body, maps = [], [], [], []
    for part in map(load, episode['parts']):
        cur = copy.deepcopy(part['st'])
        maps += part['MAPS']
        for s in part['S']:
            start = copy.deepcopy(cur)
            changes = apply_end(s, cur)
            rows += [row(s['n'], 'start', w, start[w]) for w in cur]
            for w in cur:
                how, new = changes.get(w, ('', {}))
                rows.append(row(s['n'], 'end', w, cur[w], ','.join(new), how))
            shots.append([s['n'], *times[s['n']], s['cam'], s['seen'], s['why'], s['stranger']])
            body += page(s, start, cur, changes, times[s['n']], episode['figures'], wants.get(s['n'], []), tails)
    write_table(f'{key}.tsv', ['shot', 'at', 'who', *FIELDS, 'changed', 'how_seen'], rows)
    write_table(f'{key}-shots.tsv', ['shot', 'starts', 'long', 'camera', 'in_picture', 'why', 'stranger_thinks'], shots)
    height = PANEL * len(maps)
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDE} {height}" font-family="Arial, sans-serif" font-size="13">'
           f'<rect width="{WIDE}" height="{height}" fill="#fff"/>']
    for i, (name, group, *span) in enumerate(maps):
        svg += panel(i, name, group, span[0] if span else None, rows, episode['map'])
    open(HERE + f'{key}-map.svg', 'w').write('\n'.join(svg) + '</svg>\n')
    open(HERE + episode['page'], 'w').write(open(HERE + f'{key}-head.md').read() + '\n' + '\n'.join(body))


main(sys.argv[1])
