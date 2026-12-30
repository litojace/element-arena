"""What build.py has to know about each episode: its sources, its figures and what stands on its floor."""

EPISODES = {
    'ep1': {
        'parts': ['ep1_shots.py'],
        'timing': 'ep1-times.md',
        'page': '../episode-1-picture-by-picture.md',
        'figures': ['Voltkit', 'Pyranda', 'Mossloth', 'Shadopus'],
        'map': {
            'span': (-2, 48), 'middle': 165, 'down': 70,
            'far_side': 'far side (-y)', 'near_side': 'our side (+y): the camera stands here',
            'marks': [('table', -.55, -.3, .85, .25, '#d9c2a5'), ('threshold', 5.3, -.75, 6.9, -.4, '#6b7688'), ('root', 22.2, -.3, 22.7, .4, '#a98a68'), ('stump', 47.2, -.7, 47.7, -.35, '#a98a68')],
            'who': {'Voltkit': ('#e0a800', -12), 'Pyranda': ('#a03a1c', 22), 'Mossloth': ('#7a8a4e', 22), 'Shadopus': ('#3a2a78', 22), 'box': ('#6b4423', 34), 'bag': ('#c08a4a', 34), 'letters': ('#8a8f9c', -24)},
            'loose': ['bag', 'letters'],
        },
    },
    'ep2': {
        'parts': ['ep2_01_20.py', 'ep2_21_47.py', 'ep2_48_64.py'],
        'timing': '../episode-2-timing.md',
        'page': '../episode-2-picture-by-picture.md',
        'figures': ['Cindrake', 'Mossloth', 'Voltkit', 'Pyranda'],
        'map': {
            'span': (-1, 13), 'middle': 155, 'down': -34,
            'far_side': 'cupboards (+y)', 'near_side': 'sacks side (-y): camera A stands here',
            # label, from x, y, to x, y, color
            'marks': [('oven', -1, 1.2, -.1, -1.2, '#c9c4bd'), ('bench', 0, 1, 10, -1, '#f4ecdf'), ('camera B', 12.2, .4, 13, -.4, '#eee')],
            # name: color, label's distance below the dot
            'who': {'Cindrake': ('#e8501e', -12), 'Mossloth': ('#7a8a4e', 22), 'Voltkit': ('#e0a800', 22), 'Pyranda': ('#a03a1c', 22),
                    'box': ('#6b4423', -12), 'spoon': ('#b07a3a', -24), 'nut A': ('#3a1c10', 20)},
            'loose': ['spoon', 'nut A'],
        },
    },
    'ep3': {
        'parts': ['ep3_shots.py'],
        'timing': 'ep3-times.md',
        'page': '../episode-3-picture-by-picture.md',
        'figures': ['Voltkit', 'Pyranda', 'Mossloth', 'Coilemur', 'Shadopus'],
        'map': {
            'span': (-9.5, 10), 'middle': 195, 'down': 42,
            'far_side': 'parapet (-y)', 'near_side': 'our side (+y): camera F stands here',
            'marks': [('elevator', -9.3, -1.2, -8.05, .15, '#cfe3f2'), ('stairs', -5.9, -3.7, -4.1, -2.3, '#e3cfc4'), ("Coilemur's house", 3.3, -3.7, 9.7, -1.7, '#e3cfc4'),
                      ('iron door', 8.2, -1.75, 9.3, -1.6, '#6b7688'), ('tank', .75, -1.85, 2.45, -.15, '#d9c2a5'), ('pipe', 2.46, -.69, 2.84, -.31, '#99a'), ('rail', -3.2, -3.2, 2.4, -3, '#e8d25a')],
            'who': {'Voltkit': ('#e0a800', 22), 'Pyranda': ('#a03a1c', 22), 'Mossloth': ('#7a8a4e', 34), 'Coilemur': ('#7d74a8', -12), 'Shadopus': ('#3a2a78', 22),
                    'box': ('#6b4423', -12), 'bag': ('#c08a4a', 34)},
            'loose': ['bag'],
        },
    },
    'ep4': {
        'parts': ['ep4_shots.py'],
        'timing': '../episode-4-timing.md',
        'page': '../episode-4-picture-by-picture.md',
        'figures': ['Voltkit', 'Pyranda', 'Mossloth', 'Glacelle'],
        'map': {
            'span': (-4, 31), 'middle': 165, 'down': 45,
            'far_side': 'far side (-y)', 'near_side': 'our side (+y): the camera stands here',
            'marks': [('snow', -4, -2.6, -.28, 2, '#eef1f7'), ('black ice', 5.9, -1.5, 11.3, 2, '#d5deef'), ('dark middle', 16.5, -2.6, 25, 2, '#d5deef'),
                      ('rough ice', 25, -2.6, 31, 2, '#eef1f7'), ('hole', 5.2, -1, 5.45, -.8, '#8899bb'), ('door', 13.55, -1.7, 14.45, -1.5, '#4d74c9'),
                      ('snowman', -2.85, -1.8, -2.45, -1.6, '#c33')],
            'who': {'Voltkit': ('#e0a800', 22), 'Pyranda': ('#a03a1c', 22), 'Mossloth': ('#7a8a4e', 34), 'Glacelle': ('#3f8fc9', -12),
                    'box': ('#6b4423', -12), 'bag': ('#c08a4a', 34), 'block of ice': ('#7fb6d8', -24)},
            'loose': ['bag', 'block of ice'],
        },
    },
}
