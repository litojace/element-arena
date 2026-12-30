"""Builds episode 2's table for programs, its map from above and its page for people from the ep2_*.py sources.

Run: python3 build.py && python3 check.py ep2.tsv
"""
import copy
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
PARTS = ['ep2_01_20.py', 'ep2_21_47.py', 'ep2_48_64.py']
FIGURES = ['Cindrake', 'Mossloth', 'Voltkit', 'Pyranda']
FIELDS = ['x', 'y', 'on', 'face', 'pose', 'paws', 'eyes', 'mood']
COLORS = {'Cindrake': '#e8501e', 'Mossloth': '#7a8a4e', 'Voltkit': '#e0a800', 'Pyranda': '#a03a1c',
          'box': '#6b4423', 'spoon': '#b07a3a', 'nut A': '#3a1c10'}
LABEL_DY = {'box': -12, 'spoon': -24, 'nut A': 20, 'Mossloth': 22, 'Pyranda': 22, 'Voltkit': 22, 'Cindrake': -12}
PANEL = 300


def num(v):
    return '' if v == '' else '%g' % v


def cap(t):
    return t[:1].upper() + t[1:]


def load(name):
    scope = {}
    exec(open(HERE + name).read(), scope)
    return scope


def read_times():
    times = {}
    for l in open(HERE + '../episode-2-timing.md'):
        m = re.match(r'\|\s*(\w+)\s*\|\s*(\d+:\d\d\.\d)\s*\|\s*([\d.]+)', l)
        if m:
            times[m[1]] = (m[2], m[3])
    return times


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


def describe(who, d):
    place = d['on'] if d['x'] == '' else f"({num(d['x'])}, {num(d['y'])}) {d['on']}"
    if who not in FIGURES:
        return '; '.join(x for x in [place, d['face'], d['pose']] if x)
    return f"{place}, faces {d['face']}. {cap(d['pose'])}. Paws: {d['paws']}. Eyes {d['eyes']}. _{cap(d['mood'])}_"


def describe_change(how, new, now):
    parts = [f"**to** ({num(now['x'])}, {num(now['y'])})."] if ('x' in new or 'y' in new) and now['x'] != '' else []
    parts += [f"**{k}:** {x}." for k, x in new.items() if k not in 'xy' and x]
    seen = '' if how == 'in the picture' else cap(how).rstrip('. ') + ('' if how.endswith(')') else '.') + ' '
    return seen + ' '.join(parts)


def page(shot, start, cur, changes, time):
    out = [f"### {shot['n']} · {time[0]} · {time[1]} s", '',
           f"**Camera** {shot['cam']}. **In the picture:** {shot['seen']}.  ",
           f"**Why now:** {shot['why']} **A stranger thinks:** {shot['stranger']}", '',
           '| Who | Start | End, and how one sees the change |', '| --- | --- | --- |']
    unchanged = []
    for who in cur:
        how, new = changes.get(who, ('', {}))
        if new or (how and how != 'in the picture'):
            out.append(f"| {who} | {describe(who, start[who])} | {describe_change(how, new, cur[who])} |")
        elif who in FIGURES or who == 'box':
            out.append(f"| {who} | {describe(who, start[who])} | same |")
        else:
            unchanged.append(who)
    return out + ['', f"Unchanged: {', '.join(unchanged) or 'nothing'}.", '']


def way(rows, shots, who):
    """The places of `who` through these shots, each once in a row."""
    pts = []
    for r in rows:
        if r[0] in shots and r[2] == who and r[3] != '':
            if who in ('spoon', 'nut A') and r[5] not in ('bench', 'floor', 'ceiling', 'air'):
                continue
            p = (90 + float(r[3]) * 62, 155 - float(r[4]) * 34)
            if not pts or pts[-1] != p:
                pts.append(p)
    return pts


def panel(i, name, shots, rows):
    out = [f'<g transform="translate(0,{i * PANEL})"><text x="12" y="20" font-size="17" font-weight="bold">{name}</text>'
           '<text x="380" y="20" fill="#c0508a">cupboards (+y)</text>'
           '<text x="380" y="292" fill="#777">sacks side (-y): camera A stands here</text>'
           '<text x="880" y="150" fill="#777">camera B</text><rect x="20" y="115" width="60" height="80" fill="#444"/>'
           '<text x="30" y="160" fill="#fff">oven</text>'
           '<rect x="90" y="121" width="620" height="68" fill="#f4ecdf" stroke="#b9a88e"/>'
           f'<rect y="{PANEL - 1}" width="980" height="1" fill="#ddd"/>']
    out += [f'<text x="{87 + x * 62}" y="276" font-size="10" fill="#aaa">{x}</text>' for x in range(13)]
    for who, color in reversed(COLORS.items()):
        pts = way(rows, shots, who)
        if not pts:
            continue
        dash = '0' if who in FIGURES else '4 3'
        line = ' '.join(f'{x:g},{y:g}' for x, y in pts)
        out.append(f'<polyline points="{line}" fill="none" stroke="{color}" stroke-width="2" stroke-dasharray="{dash}" opacity=".8"/>')
        for x, y in pts[:-1]:
            out.append(f'<circle cx="{x:g}" cy="{y:g}" r="4" fill="#fff" stroke="{color}" stroke-width="2"/>')
        x, y = pts[-1]
        out.append(f'<circle cx="{x:g}" cy="{y:g}" r="7" fill="{color}"/>'
                   f'<text x="{x - 22:g}" y="{y + LABEL_DY[who]:g}" fill="{color}" font-weight="bold">{who}</text>')
    return out + ['</g>']


def write_table(name, head, rows):
    with open(HERE + name, 'w') as f:
        f.write('\n'.join('\t'.join(r) for r in [head, *rows]) + '\n')


def main():
    times, rows, shots, body, maps = read_times(), [], [], [], []
    for part in map(load, PARTS):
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
            body += page(s, start, cur, changes, times[s['n']])
    write_table('ep2.tsv', ['shot', 'at', 'who', *FIELDS, 'changed', 'how_seen'], rows)
    write_table('ep2-shots.tsv', ['shot', 'starts', 'long', 'camera', 'in_picture', 'why', 'stranger_thinks'], shots)
    height = PANEL * len(maps)
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 {height}" font-family="Arial, sans-serif" font-size="13">'
           f'<rect width="980" height="{height}" fill="#fff"/>']
    for i, (name, group) in enumerate(maps):
        svg += panel(i, name, group, rows)
    open(HERE + 'ep2-map.svg', 'w').write('\n'.join(svg) + '</svg>\n')
    open(HERE + '../episode-2-picture-by-picture.md', 'w').write(open(HERE + 'ep2-head.md').read() + '\n' + '\n'.join(body))


main()
