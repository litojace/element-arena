# Episode 2, shots 48 to 64. The start is the end of 47 (ep2_21_47.py); the check compares the two files.
st={
'Cindrake':dict(x=10.8,y=1.6,on='floor',face='sacks',pose='stands',paws='right: spoon; left: hangs',eyes='on Voltkit',mood='open'),
'Mossloth':dict(x=10.6,y=-1.3,on='floor',face='cupboards',pose='stands',paws='both hang',eyes='half open, on Cindrake',mood='calm'),
'Voltkit':dict(x=10.5,y=.5,on='floor',face='cupboards',pose='stands, yellow again but for its ears',paws='left: at its chest; right: open',eyes='on Cindrake',mood='hopeful, brows up'),
'Pyranda':dict(x=11.5,y=-2.6,on='floor',face='cupboards',pose='stands',paws='both under the box',eyes='on Cindrake',mood='afraid, brows up in the middle'),
'box':dict(x=11.5,y=-2.9,on="Pyranda's paws",face='number to the door side',pose='upright, 9, lid shut'),
'bag':dict(x=9.3,y=-.1,on='bench',face='',pose='stands open, three nuts gone'),
'spoon':dict(x=10.8,y=1.6,on="Cindrake's right fist",face='',pose='whole'),
'small cake':dict(x=9.6,y=.4,on='bench',face='',pose='whole, a piece of nut on it'),
'oven':dict(x=0,y=0,on='wall',face='door',pose='door shut, dark window'),
'floor':dict(x='',y='',on='',face='',pose='smooth white, no prints, no dent, no skid'),
'ink':dict(x='',y='',on='wall',face='',pose='one thin line on the wall over the cupboards, nobody has seen it'),
'light':dict(x='',y='',on='',face='',pose='lamps only, soft; one thin dark line runs down the wall behind, from 0.8'),
}
A='A: from the sacks side, looks to the cupboards. Oven = picture left, door = right'
B='B: from the door side, looks to the oven. Sacks = picture left, cupboards = right'
S=[]
def shot(n,cam,seen,why,stranger,end=None): S.append(dict(n=n,cam=cam,seen=seen,why=why,stranger=stranger,end=end or {}))
shot('48',B+', near, turned to the cupboards','Cindrake; the bench end at the left edge; the ink line behind it','That box is not what it paid for.','"Then who ate its butter?"',
 {'Cindrake':('spoon up on "MONTH"',dict(paws='right: spoon, up; left: fist',mood='offended, brows down')),'ink':('a third of the way down the wall, nobody looks',dict(pose='one line, down to the counter'))})
shot('49',B+', near','Voltkit; bag and small cake behind it','A month ago... it has a suspicion.','"Pyranda, was it you?"',
 {'Voltkit':('eyes first 0.2, head follows 0.4 to 1.2, to the left',dict(face='sacks',paws='both hang, empty',eyes='on Pyranda',mood='suspecting, one brow up'))})
shot('50',B+', near','Pyranda, box','Caught. And its paws are full, so it hides behind them.','"It DID eat it!"',
 {'Pyranda':('box up 0.1 to 0.5, down to the ears 1.9',dict(face='door',pose='stands, face behind the box, only ears out',paws='both under the box',eyes='behind the lid, on Voltkit',mood='caught')),'box':dict(pose='held up before its face, 9, lid shut')})
shot('51',B+', a little wider','Pyranda from behind, Mossloth, box, bag','Its arms are tired. The box goes back to the one that leans on it.','"Still 9."',
 {'Pyranda':('carries it two steps to the bench end, sets it down 0.6; takes the bag right beside it 1.3; MEND: never goes past the box to the right, whole all the time; two steps back to the left by 1.9',dict(x=11.2,y=-2.4,face='sacks',pose='stands',paws='both round the bag',eyes='on the bag',mood='relieved')),
 'box':('set down on the bench end in sight, 9 to us from 0.8',dict(x=9.6,y=-.3,on='bench',face='number to the door side',pose='still, 9, lid shut')),
 'bag':('taken from the bench in sight 1.3',dict(x=11.2,y=-2.4,on="Pyranda's paws")),
 'Mossloth':("steps up to it 0.2 to 0.6 and stands with its back against it, as always",dict(x=10.2,y=-.9,face='door',pose="stands, back against the box's sacks side corner",eyes='half open, ahead')),
 'small cake':('NEW, heard at the end, off right: a spoon goes into cream',dict(pose='a hole in it')),'spoon':('NEW, heard',dict(pose='with a scoop of cream'))})
shot('52',B+', near, turned to the cupboards','Cindrake with cream on its spoon','It is chewing, so it is at peace, and something comes to its mind.','"Uh-oh. It says that so easily."',
 {'Cindrake':("NEW: the spoon comes in from the bench side at the cut, a thread of cream still hanging 0 to 0.15; bite 0.2",dict(paws='right: spoon with cream; left: at its hip',eyes='on Pyranda',mood='easy'))})
shot('53','from above, on the white floor','Pyranda, bag','It has only one friend with too many arms in mind, and hopes not.','"It knows who."',
 {'Pyranda':('looks up from the bag, ears down on the pause',dict(face='cupboards',eyes='wide, on Cindrake',mood='afraid, brows up in the middle'))})
shot('54',B+', nearer','Cindrake','It liked him, he was polite.','"TOO MANY ARMS?!"',
 {'Cindrake':('after the line the last bite 3.1; chews slower and slower; its eyes climb to the upper right 3.8; it stops 4.35, cheek full; head follows, flame sinks',dict(face='cupboards',paws='right: spoon, sinking; left: at its hip',eyes='on the wall, up',mood='it has seen something, brows up')),'spoon':('licked empty in sight 3.1 to 3.45',dict(pose='empty'))})
shot('55',B+', wide','all, left to right: Pyranda, Mossloth, box, Voltkit, Cindrake','They read it in its face.','"They are looking at something. What?"',
 {'Cindrake':('head a quarter turned, spoon down; swallows 1.6',dict(x=11.8,y=1.7,face='cupboards',paws='right: spoon, hanging; left: hangs',eyes='on the wall',mood='it dawns on it')),'spoon':dict(x=11.8,y=1.7),
 'Pyranda':('sees Voltkit turn, turns 0.65 to 1.0',dict(eyes='on the wall')),'Mossloth':('head turns, last, 1.05 to 1.55',dict(face='cupboards',eyes='half open, on the wall')),'Voltkit':('looks at Cindrake, follows its eyes 0.25 to 0.6',dict(face='cupboards',eyes='on the wall',mood='afraid, brows up'))})
shot('56',A+', wide, from behind them','from left to right: box on the bench end, Mossloth right against it, Pyranda, Voltkit, Cindrake furthest right, a step between them, nobody behind anybody; wall and ceiling full of ink','They see it now: too many trails for one.','"How many arms does it HAVE?"',
 {'ink':('one trail still runs, to 2.2, and its tip points at the bench',dict(on='ceiling, wall, cupboards',pose='many trails from a hole in the beam; the longest ends a hand above the bench')),
 'Mossloth':("must stand AT the box here (in the cut it stands two steps off, right of Pyranda: 51 and 60 show it against the box)",dict()),
 'Cindrake':('MEND: goes on toward the trail, two steps to the right, 0 to 0.5',dict(x=13.2)),'spoon':dict(x=13.2),
 'Voltkit':('MEND: follows it, 0.1 to 0.6, and stands clear of Pyranda',dict(x=12.2))})
shot('57','the same as 56','the same','Somebody puts the lights out, one after the other, toward them.','"Not the last one. Please."',
 {'light':('lamps 0.3, 0.95, 1.35, the last dips twice from 1.95 and is out 2.6',dict(pose="dark; only Pyranda's tail and Cindrake's flame glow, very low")),'Cindrake':('one small step to the others 1.5; its flame shrinks with the last lamp',dict(x=12.8,pose='stands, flame low',eyes='on the last lamp',mood='afraid, brows up in the middle')),
 'ink':('NEW, heard as the last lamp goes: something wet slides over marble, and stops',dict(on='ceiling, wall, cupboards, bench',pose='many trails; one now lies along the bench from the oven to the box')),
 'spoon':dict(x=12.8),'Pyranda':dict(eyes='on the last lamp'),'Voltkit':('one small step to Pyranda 1.5',dict(x=12.0,eyes='on the last lamp')),'Mossloth':dict(eyes='half open, on the last lamp')})
shot('58',B+', dark','only eyes, left to right: Pyranda, Mossloth, Voltkit, Cindrake','They huddle and turn their backs to the bench.','"Of course not, Mossloth!"',
 {'Pyranda':('NEW, heard 0 to 0.2: small feet turn round in the dark; eyes open 0.6',dict(face='door',eyes='open, to us, wide')),'Mossloth':('its eyes were never shut',dict(face='door',eyes='half open, ahead')),'Voltkit':('MEND, heard: back to the others in the dark, 0 to 0.2; eyes open 0.35',dict(x=10.5,face='door',eyes='open, to us, wide')),'spoon':dict(x=11.8),'Cindrake':('MEND, heard: the same; eyes open 0.15',dict(x=11.8,face='door',paws='right: spoon, hanging; left: hangs',eyes='open, to us, wide'))})
shot('59','the same as 58','only eyes; the place of the box, between Mossloth and Voltkit, is black','Somebody writes, right between them.','"Who is that? They are all looking!"',
 {'box':('heard: chalk 0.45 to 1.25 and 1.65 to 2.45, from its place',dict(pose='still, 8, lid shut')),'Pyranda':('eyes slide 0.7; at 2.6 they look at each other',dict(eyes='on Voltkit')),'Voltkit':('the same',dict(eyes='on Pyranda')),'Cindrake':('the same',dict(eyes='on Voltkit'))})
shot('60',B+', near','Mossloth, box, the ink on the bench','A little light, and one new thing.','"EIGHT!"',
 {'light':('flames 0.2, one lamp 0.7 to 1.0',dict(pose='one lamp and two small flames, blue dark'))})
shot('61',B+', a little wider','Pyranda (left), Mossloth, box','It reads it aloud, because somebody has to.','"It counted down. By itself."',
 {'Pyranda':('ears sink on "eight"; the BAG stays in its paws (in the cut it is gone)',dict(face='box',eyes='on the 8'))})
shot('62',B+', near, turned to the cupboards','Cindrake','It takes its order back.','"Ha! Smart."',
 {'Cindrake':('flame dips on "butter"; the SPOON hangs in its right paw (in the cut it is gone); NEW: after the line its head turns to the box',dict(face='box',eyes='on the 8, then on Pyranda, then on the box',mood='very small, brows up in the middle')),
 'Voltkit':('NEW, heard under it: a few small steps, all turn to the box',dict(face='box',eyes='on the box'))})
shot('63',B+', wide, goes slowly nearer to the oven window','all four from behind, box, bench, oven','It is over. It is not over.','"There is an EYE in the oven!"',
 {'Mossloth':('last of all it finishes its turn, 0 to 0.6, slowly',dict(face='oven',eyes='half open, on the oven')),
 'light':('lamps come back to 2.4',dict(pose='lamps low, blue dark')),'oven':('eye opens in the window 2.9; still from 4.0',dict(pose='door shut, a violet eye in the window'))})
shot('64','the same picture as the end of 63','the same; words','The question to the viewer.','"I have to see that again."')
NAME='ep2-48-64'
MAPS=[('48 to 55',['48','49','50','51','52','53','54','55']),('56 to 64',['56','57','58','59','60','61','62','63','64'])]
