# Episode 4, all shots. Every shot starts where the last one ended; `end` names what changes and how one sees it.
# Places are in the units of the film's own lake/map.ts: x to the right from the shore, y toward us, 1 = a champion's height.
O=dict(x='',y='')
st={
'Voltkit':dict(x=10.2,y=0,on='ice',face='right',pose='not in the picture, ahead',paws="both on the box's left end",eyes='ahead',mood='cheerful'),
'Pyranda':dict(x=8.1,y=1,on='black ice',face='us',pose='stands',paws='right: at its side; left: round the bag',eyes='on the ice',mood='uneasy, brows up in the middle'),
'Mossloth':dict(x=6.6,y=.6,on='ice',face='right',pose='not in the picture, behind',paws='both hang',eyes='shut',mood='calm'),
'Glacelle':dict(x=14,y=-1.9,on='behind its door',face='us',pose='not in the picture, not mentioned',paws='fins down',eyes='open',mood='smiles'),
'box':dict(x=11,y=0,on='ice',face='7 to us',pose='not in the picture'),
'bag':dict(x=8.1,y=1,on="Pyranda's left arm",face='',pose='full'),
'birthday hat':dict(**O,on="Voltkit's head",face='',pose='on the crown'),
'bobble hat':dict(**O,on="Pyranda's head",face='',pose='pulled down'),
'block of ice':dict(x=14.6,y=-2.2,on='behind the door',face='',pose='not seen yet'),
'door':dict(x=14,y=-1.6,on='ice',face='us',pose='shut'),
'arms below':dict(x=8.1,y=1,on='under the ice',face='',pose='closed round the reflection'),
'moss':dict(**O,on="Mossloth's back",face='',pose='green, two leaves, snail, no dust'),
'light':dict(**O,on='',face='',pose='blue dusk, shore lamps warm at the far left'),
}
S=[]
def shot(n,cam,seen,why,stranger,end=None): S.append(dict(n=n,cam=cam,seen=seen,why=why,stranger=stranger,end=end or {}))
P='In front, their height: shore = picture left, dark middle = right'
J='NAMED JUMP, on the card: back to the evening before. '
shot('1','in front, 15 degrees down on black ice','Pyranda, its reflection, eight arms','It greets its reflection, to be brave.','"A reflection with eight arms?!"',
 {'Pyranda':('one mitt up 0.3 to 0.9',dict(paws='right: up; left: round the bag')),'arms below':('open 1.0 to 2.4',dict(pose='open, eight to count'))})
shot('2','the card','words only','Everybody takes a breath.','"What is under there?"',
 {'Voltkit':(J,dict(x=-2,y=.3,on='snow, off left',face='right',pose='marches',paws='both under the rim of the box, before it',eyes='stars, ahead')),
 'Pyranda':(J,dict(x=-3,y=.3,on='snow, off left',face='right',pose='walks last',paws='left: round the bag; right: hangs',eyes='on the lake')),
 'Mossloth':(J,dict(x=4.6,y=-1.5,on='ice, already',face='right',pose='stands, small; nobody saw it go',eyes='half open')),
 'box':(J,dict(x=-1.5,y=.3,on="Voltkit's paws",pose='7, lid shut, rope trailing')),'bag':(J,dict(x=-3,y=.3)),'arms below':(J,dict(x=8,y=1,pose='not there'))})
shot('3',P+', wide','the shore, snowman, lamps, the door far off; nobody','A lake, a door on it, and no house.','"A door? Out there?"')
shot('4',P+', wide','Voltkit, box; Mossloth small, far back','It sees the last door and is as good as there.','"It is going to slip. Ha!"',
 {'Voltkit':('in from the left, slips 0.6, one spin to 1.4, box down 1.8; it slides off a hand, one mitt stops it',dict(x=1.2,y=0,on='ice',face='us',pose="stands at the box's left end",paws='left: on the box; right: hangs',eyes='stars, to us',mood='proud')),
 'box':('set down in sight',dict(x=2,y=0,on='ice',pose='still, 7, lid shut, rope trailing'))})
shot('5','the same','Pyranda on the snow, Voltkit, box; Mossloth far back','It tries the ice with one toe, and the whole lake answers.','"I would go home."',
 {'Pyranda':('comes in from the left, toe down 0.2, back at the groan',dict(x=-.6,y=.2,pose='stands, one toe out',eyes='along the groan, left to right, then on Voltkit',mood='afraid, brows up in the middle')),'bag':dict(x=-.6,y=.2),
 'Voltkit':('turns to it',dict(face='left',eyes='on Pyranda',mood='grin, a little wider than before'))})
shot('6',P+', near','Mossloth','It is asked, so it thinks about it.','"That is a very honest no."',
 {'Mossloth':('turns to us; eyes on the ice 0.2, up 0.6',dict(face='us',eyes='half open, on Pyranda, left',mood='calm')),
 'Pyranda':('NEW, heard under it: three small careful steps on ice; they set off',dict(x=6,y=1,on='ice',face='right',pose='walks',paws='both round the bag',eyes='down on the ice')),'bag':dict(x=6,y=1,on="Pyranda's paws"),
 'Voltkit':('heard: the box glides, all walk',dict(x=7.4,y=1,face='right',pose='pushes, walks',paws="both on the box's left end",eyes='stars, ahead',mood='cheerful')),'box':dict(x=8.3,y=1,pose='gliding, 7')})
shot('7','from above, along the ice; heads at the upper edge','Mossloth, Pyranda, Voltkit, box edge; the shape below','They go, it goes. They stop, it stops.','"It is following them!"',
 {'Mossloth':('walks in the row, last',dict(x=5.8,y=1,face='right',pose='walks',eyes='shut')),'Pyranda':('stops 1.2, goes 2.1',dict(x=7.2)),'bag':dict(x=7.2),'Voltkit':('the same',dict(x=8.6)),'box':dict(x=9.5),
 'arms below':('goes with them, stops 1.5, a little late',dict(x=7.6,y=1.8,pose='one wide shape, as fast as they are'))})
shot('8',P+', near','Mossloth, Pyranda, the tip of Voltkit\'s tail','It is the only one that looks down, so it must be the one to say it.','"Why does nobody else look?"',
 {'Pyranda':dict(x=7.8),'bag':dict(x=7.8),'Mossloth':dict(x=6.4),'Voltkit':dict(x=9.4),'box':dict(x=10.3)})
shot('9',P+', near','Voltkit, box','It has an answer before it has looked.','"It didn\'t even turn round!"',
 {'Voltkit':dict(x=10),'box':dict(x=10.9),'arms below':('off',dict(x=8.1,y=1,pose='closed round the reflection'))})
shot('10','the same as 1','Pyranda, reflection, arms','It wants to believe Voltkit, and tests it.','"Oh no. It was not a reflection."',
 {'Pyranda':('has stopped and turned to the ice; mitt up 0.1, down 2.2',dict(x=8.1,face='us',pose='stands, stiff',paws='right: down again; left: round the bag',eyes='on the ice',mood='frozen')),'bag':dict(x=8.1,on="Pyranda's left arm"),
 'arms below':('open 0.5 to 1.7, close one by one 2.4 to 3.6',dict(pose='closed'))})
shot('11',P+', near, to its face','Pyranda; Mossloth goes by behind it','It has counted.','"And Mossloth is ASLEEP?"',
 {'Pyranda':('ears sink 0.1 to 0.4',dict(paws='both round the bag at its chest',eyes='on the ice, then on Voltkit, right',mood='afraid, brows up in the middle')),'bag':dict(on="Pyranda's paws"),
 'Mossloth':('walks through behind it, left to right, all through',dict(x=9.6,y=.2)),'arms below':('gone when nobody looks',dict(pose='not there'))})
shot('12',P,'Voltkit, box at the right edge, Mossloth behind it','It looks, so that Pyranda is quiet.','"Of course there is nothing NOW."',
 {'Voltkit':('comes back from the right 0, looks 0.7, shrugs 1.4, turns 2.2',dict(x=9.3,y=.9,face='right',pose='turned to go',paws='both empty, out of the shrug',eyes='ahead',mood='unworried')),
 'box':('stands where it let go of it',dict(x=10.2,y=.9,pose='still, alone, 7')),'Mossloth':('goes on behind the box',dict(x=10.6,y=.2))})
shot('13','low, the fishing hole in front','hole, flag, reeds; Pyranda runs off','It doesn\'t want to be the last one.','"Something took the flag!"',
 {'Pyranda':('runs off to the right 0 to 0.7',dict(x=10,y=1,face='right',pose='runs close up to Voltkit',eyes='on Voltkit\'s back')),'bag':dict(x=10,y=1),'Voltkit':('pushes the box again, at the right edge',dict(x=10.8,paws="both on the box's left end",pose='pushes, walks')),'box':dict(x=11.7,pose='gliding, 7'),'Mossloth':dict(x=12.2)})
JN='NAMED JUMP, with the scenery shot: night has come, they have arrived. '
shot('14',P,'the door, the bell at its left, the bow of the boat; nobody','There is the last door.','"A door without a house!"',
 {'light':('night, the fog opens 0 to 0.7',dict(pose='night, fog; NO stars and no peaks yet (in 15, 18, 20 and 31 there are some)')),
 'Voltkit':(JN,dict(x=13,y=-1.3,face='us',pose='stands behind the box, on its far side',paws="left: on the lid's back half; right: at the bell's cord",eyes='stars, on the door',mood='eager')),'box':(JN,dict(x=13,y=-.8,pose='still, 7, lid shut')),
 'Pyranda':(JN,dict(x=11.25,y=-.8,pose='stands',eyes='on the door')),'bag':(JN,dict(x=11.25,y=-.8)),'Mossloth':(JN,dict(x=10.4,y=-.8,pose='stands, last again',eyes='half open'))})
shot('15',P+', wide','Mossloth, Pyranda, Voltkit behind the box, door, Glacelle','You ring, even here.','"Who LIVES there?"',
 {'Voltkit':('rings 0.3',dict(paws="both on the lid's back edge")),'door':('latch 0.8, opens 0.9 to 1.5',dict(pose='open; behind it only lake')),'Glacelle':('floats in the doorway',dict(y=-1.6,on='air, in the doorway',face='left',pose='floats',eyes='on Voltkit'))})
shot('16',P+', near','Voltkit behind the box, Glacelle','It is delivering to a house, and looks for the house.','"Right! Where IS it?"',
 {'Voltkit':('head turns; between the two halves its eyes go past Glacelle',dict(face='right',eyes='past Glacelle, on the lake',mood='puzzled'))})
shot('17',P+', near','Glacelle','For it that is long ago and not bad.','"How can it smile at that?"')
shot('18',P+', wide','Pyranda, Voltkit, Glacelle','They understand what "sank" means, for them.','"They are standing on it!"',
 {'Voltkit':("heads down 0.2; one careful step to the box's left end 0.6 to 1.0",dict(x=12.5,y=-.8,pose="stands at the box's left end, stiff",paws='both off the ice, out for balance',eyes='on its feet',mood='afraid of moving')),
 'Pyranda':('looks at its feet 0.2',dict(eyes='on its feet')),'Mossloth':('looks at its feet, last',dict(eyes='half open, on its feet'))})
shot('19',P+', near','Voltkit, box, Glacelle','That is why they are here: somebody must stop the number.','"Not so hard, the ice!"',
 {'Voltkit':('under the rim, up a hand 0 to 0.4, bumps it down on "STOP"',dict(pose="stands at the box's left end",paws='both just off the rim',eyes='stars, on Glacelle',mood='desperate'))})
shot('20',P+', near','Voltkit, box, Glacelle','The box is pretty, the number is untidy.','"It doesn\'t find it scary at all."',
 {'Voltkit':('one step back, so that nobody stands in the way of 27',dict(x=12.1,pose='stands, a step from the box',paws='both hang, empty')),'Glacelle':('half a circle 0 to 1.2, before the box and back',dict(x=14,y=-1.3,on='air, before the doorway',eyes='on the 7, then on Voltkit',mood='kind, sure'))})
shot('21',P+', near','box, Glacelle, block of ice','It shows its proof.','"NINE winters? Ew. Cool."',
 {'block of ice':('slides out 0 to 0.5; NEW: under "Still perfect" it is pushed back into the doorway, very carefully, and STAYS to be seen there in 25, 27 and 28',dict(x=14.1,y=-1.6,on='ice, in the doorway',pose='sandwich in it, one bite missing')),'Glacelle':('one fin on it, _ting_ 1.2',dict(x=14.4,y=-1.2,mood='proud'))})
shot('22',P+', near','Voltkit, box','It hasn\'t thought for a second.','"Wait, what?"',
 {'Voltkit':dict(paws='both point at the box',eyes='stars, from the block to the box',mood='thrilled')})
shot('23',P+', close','box, breath from the right','Glacelle does it at once, it is only being nice.','"Is somebody in there? It will freeze!"',
 {'box':('frost climbs from the far end, corner, plank, plank; the 7 stays free',dict(pose='still, 7, frost on the left half'))})
shot('24',P+', near','Pyranda; the bag','It is cold itself, and thinks of the box.','"It shivers for the box."',
 {'Pyranda':('shivers 0.2; bag down 0.4; off to the RIGHT 1.1, past Voltkit',dict(pose='leaps off',paws='both empty, out',eyes='on the box',mood='decided, brows still up')),'bag':('put down in sight',dict(on='ice',pose='stands, full'))})
shot('25',P+', wide','Voltkit, box, Pyranda, Glacelle; Mossloth at the right edge','It has jumped before it has thought.','"It is protecting it!"',
 {'Pyranda':("NEW: comes over the lid from the left, lands at the box's right end 0.2",dict(x=13.7,y=-.8,face='left',pose='stands, back to the frost',paws="both flat on the box's right end",eyes='on the box, then on us, surprised',mood='brave by accident')),
 'Mossloth':('stands there already, eyes shut: nobody saw it go (the joke)',dict(x=15.8,y=-.8,eyes='shut')),'Voltkit':dict(paws='both sink',eyes='stars, on Pyranda',mood='baffled')})
shot('26',P+', near','Glacelle','Nobody has ever asked it that.','"For YOU, yes."',
 {'Glacelle':('head tilts 0.1',dict(eyes='on Pyranda',mood='kind, a little unsure'))})
shot('27',P+', wide','box, Voltkit, Pyranda, Glacelle, Mossloth; the block in the doorway','It presses harder, on ice.','"Oh no! Hahaha!"',
 {'Pyranda':('presses 0.1, feet go right 0.5, falls flat',dict(x=13.4,pose='lies flat on its belly',paws='both out toward where the box was',eyes='after the box, left',mood='horrified')),
 'box':('shoots off LEFT 0.6; in the fog 1.1',dict(x=2,y=0,pose='gliding away left, turning')),
 'Voltkit':('hops up, the box goes through under it 0.7',dict(face='left',pose='lands again, turned after the box',eyes='stars, after the box',mood='thrilled'))})
shot('28',P,'Pyranda, Glacelle, Mossloth, door with the block','It wants to go left, and the ice doesn\'t let it.','"Run! You are not moving!"',
 {'Voltkit':('NEW: shoots off left at the cut, only its tail and sparks at the left edge, 0 to 0.2',dict(x=3.5,y=0,pose='glides',paws='both out, empty',eyes='stars, on the box',mood='sure of itself')),'Pyranda':('scrabbles on all fours; at the _pof_ its ears go up',dict(pose='scrabbles, going nowhere',eyes='left, into the fog')),
 'Mossloth':('one step to the right',dict(x=16.4)),'box':('heard: _pof_, the snowbank throws it back',dict(x=0,pose='gliding right, slower'))})
shot('29',P+', runs along','box, Voltkit','It is faster than the box, and that is the trouble.','"Soap!"',
 {'box':('squirts out between the mitts 1.2, on to the right, twice as fast',dict(x=8,y=0)),'Voltkit':('goes straight on to the left, into the snowbank 1.9',dict(x=-1.9,y=-1.6,on='in the snowbank',pose='only a hole in the snow',paws='in the snow',eyes='not seen',mood='not seen'))})
shot('30','the shore','snowman, Voltkit\'s head','Somebody has to pay for it: the hat.','"The snowman has the hat!"',
 {'birthday hat':('lands on the top hat 0.1',dict(x=-2.65,y=-1.7,on='the snowman')),'Voltkit':('head out 0.4, carrot on its nose; NEW: out of the snow and off to the RIGHT with sparks, 1.0 to 1.2',dict(x=0,y=0,on='ice',face='right',pose='glides, carrot on its nose',paws='both out, empty',eyes='stars, after the box',mood='now more than ever'))})
shot('31',P+', runs along','boat, box, Voltkit, the door; Pyranda and Glacelle leaving','Faster still.','"Right through the door! And it rings."',
 {'Pyranda':('NEW: at the right edge its tail flame and Glacelle\'s fin leave to the right, 0 to 0.3: they run ahead of the box',dict(x=19.5,y=0,face='right',pose='runs',paws='both forward, empty',eyes='back, on the box',mood='desperate')),'Glacelle':('the same',dict(x=20.2,y=-.4,on='air',face='right',pose='floats quickly',eyes='on the box',mood='busy')),
 'Mossloth':('off, further on already: nobody saw it go',dict(x=22,y=.3)),
 'box':('foot catches it 1.1; on to the right',dict(x=17.5,y=0,pose='gliding right, fast')),'Voltkit':('in at the door 1.6',dict(x=14,y=-1.9,on='behind the door',pose='not seen')),'door':('shut 1.8, bell 2.2',dict(pose='shut'))})
shot('32','straight down','box, the shape under it','It is alone out there. Not quite.','"It is following the BOX."',
 {'box':('slides, slower and slower',dict(x=19)),'arms below':('a hand behind it, all through',dict(x=18.7,y=0,pose='eight arms, sliding with the box'))})
shot('33',P,'box, Glacelle, Mossloth, Voltkit','Three helpers, and one that happens to stand there.','"Not Mossloth!"',
 {'Glacelle':('lays the Black Ice 0 to 0.6',dict(face='right',eyes='on the ice before it')),'Voltkit':('comes from the left, doormat on its head; past the box, shoulder on Mossloth 1.4; out right; _pof_ 2.3 and NEW: a rustle of reeds, far right',dict(x=30,y=0,on='far off right, in the reeds of the other shore',pose='not seen',paws='not seen',eyes='not seen',mood='not seen')),
 'Pyranda':('off right: it has run on ahead, past Mossloth; heard, its feet on the ice',dict(x=23.8,y=-1.9)),'box':dict(x=19.8,pose='gliding right, slow'),'Mossloth':('was turned to what is coming; grazed',dict(face='left',pose='stands stock still, begins to turn',eyes='half open, ahead'))})
shot('34',P+', stands still','box, Mossloth, Glacelle, Pyranda','It does nothing. That is why it works.','"The slowest one gets it!"',
 {'Mossloth':('turns one and a half times, past Glacelle 1.2, past Pyranda 2.2, stops 3.9',dict(x=25,y=0,on='rough ice',face='right',pose="sits, back against the back half of the box's right end",paws='both hang')),
 'box':('comes after it, bump 3.3, stops 3.9',dict(x=24.3,y=0,on='rough ice',pose='still, 7')),'Pyranda':('runs hard toward the box, and its feet carry it backward, out to the left',dict(x=22.6,y=-1)),'Glacelle':('stays',dict(x=21.8)),'arms below':('off',dict(pose='not there'))})
shot('35',P,'box, Mossloth, Voltkit','It has lost to somebody who did nothing.','"Reeds in its ears!"',
 {'Voltkit':('walks in from the right 0 to 0.8, stops',dict(x=26,y=0,on='rough ice',face='left',pose='stands, reeds in its ears, no doormat',paws='both hang',eyes='stars, on Mossloth',mood='out of breath, baffled'))})
shot('36',P+', near','box, Mossloth','That is its whole secret.','"I want to be like that."',
 {'Mossloth':('eyes to Voltkit 0.3; shut 0.2 after the line; one claw hooks into the rope',dict(paws="left: claw in the box's rope; right: hangs",eyes='shut',mood='asleep'))})
shot('37',P,'box, Mossloth, Voltkit','It pulls the box against the one that leans on it.','"It is pulling at the wrong end."',
 {'Voltkit':('feet on the belly 0.2; pulls 0.5, 1.1, 1.6',dict(x=25.6,pose="hangs on the rope, both feet against Mossloth's belly",paws='both on the rope',eyes='stars, on the box',mood='straining'))})
shot('38',P,'Glacelle, box, Mossloth, Voltkit','At last something that holds still.','"Not now! Somebody stop it!"',
 {'Glacelle':('floats in from the left',dict(x=23,y=0,face='right',eyes='on the box',mood='busy, kind')),'box':('breath 0.2, first frost flower 1.7',dict(pose='still, 7, one frost flower at the left end')),'Pyranda':('NEW, heard from 1.5: quick feet from the left',dict(x=22,y=.5,pose='runs, nearly there'))})
shot('39',P,'Glacelle, embers, Pyranda, box, Mossloth, Voltkit on the rope','It is afraid, and does it anyway.','"YES! Go, Pyranda!"',
 {'Pyranda':('past Glacelle on our side, embers up 0 to 0.6, it stands behind them; they sink from 1.9',dict(x=23.6,y=0,on='ice',face='left',pose='stands, legs shaking',paws='both out, empty',eyes='open, on Glacelle',mood='afraid and firm: inner brows up, mouth firm')),
 'Glacelle':('breath cut off, blinks',dict(x=22.4,eyes='on Pyranda',mood='astonished')),'Voltkit':('still hangs there, stock still, rope tight (in the still it is missing)',dict(eyes='stars, on Pyranda',mood='mouth open'))})
shot('40',P+', near','Voltkit','It has never heard that word from it.','"True. It never does."',
 {'Voltkit':('lets the rope go 0.1, stands',dict(x=25.9,pose='stands, reeds in its ears',paws='both hang, empty',mood='quiet, touched'))})
shot('41',P+', near','Pyranda, embers low, the box edge','Now that it is over, its knees notice.','"Same."',
 {'Pyranda':('eyes from Glacelle to Voltkit; mitts to its belly on "sick"',dict(face='right',paws='both on its belly',eyes='on Voltkit',mood='very small, brows up in the middle'))})
shot('42',P,'Voltkit, Pyranda, box, Mossloth','It doesn\'t know what to say, so it sits down with it.','"That is a real friend."',
 {'Pyranda':('has sat down at the cut; the knees',dict(x=23.5,pose='sits')),'Voltkit':('goes over before the box 0.3, sits 1.2, pulls the reeds out and lays them down',dict(x=23,y=0,on='ice',face='left',pose='sits, back to back with Pyranda, nothing on its head',paws='both in its lap',eyes='stars, on Glacelle',mood='proud again')),
 'Glacelle':('makes room, floats back 1.0 to 1.4',dict(x=21.8)),'light':('the fog lifts behind them, the first stars',dict(pose='night, clear, stars, no moon'))})
shot('43',P+', near','Glacelle','It is only being exact.','"BURN."',
 {'Glacelle':('one fin points left 0.4',dict(face='right',paws='one fin out to the left',eyes='on Voltkit',mood='kind, honest'))})
JL='NAMED JUMP, with the very wide shot: late at night. '
shot('44','very wide, a little from above','one small light: bag, block, Pyranda, box, Voltkit behind it, Mossloth','Everybody sleeps but one.','"Who is still awake?"',
 {'Pyranda':(JL,dict(x=23.6,face='right',pose="sits at the box's left end, tail out to the left",paws='both in its lap',eyes='on the dark',mood='uneasy, brows up in the middle')),
 'Voltkit':(JL,dict(x=24.3,y=-.6,on='rough ice',face='us',pose='sits asleep behind the box, ears over the lid',paws='on the lid\'s back edge',eyes='shut',mood='asleep')),
 'Glacelle':(JL,dict(x=24.8,y=-1.6,on='air, high above, out of the picture',pose='floats',paws='fins down',eyes='on the ice',mood='watchful')),
 'bag':(JL+'Pyranda has fetched it',dict(x=22.3,y=0,on='ice, by the flame')),'block of ice':(JL+'Glacelle has brought it',dict(x=22.7,y=0,on='ice, by the flame',pose='sandwich in it, one wet edge shining')),
 'box':(JL,dict(pose='still, 7, last frost melting')),'light':(JL,dict(pose="night, stars; Pyranda's flame, small and clear"))})
shot('45',P+', near','bag, block, Pyranda, box, Voltkit, Mossloth','It can say it, because nobody hears it.','"I am too, a bit."',
 {'Pyranda':('eyes: the dark, the box, then down',dict(eyes='on the ice'))})
shot('46',P+', nearer','Pyranda, box, Voltkit','It asks the box as one asks a friend.','"Awww. ...Will it answer?"',
 {'Pyranda':('eyes up to the box 0.2',dict(eyes='on the box',mood='gentle, brows up in the middle'))})
shot('47',"camera A: 40 degrees round to the box's front right corner, 8 down",'Pyranda, box with 7 and plank, Voltkit\'s ears, Mossloth\'s back','It gets an answer, and is not alone any more.','"It KNOCKED! And it isn\'t even scared."',
 {'Pyranda':("knock 1.6; it doesn't jump; up 1.9, one step, both mitts on the lid 2.7",dict(x=23.7,pose="stands at the box's left end",paws='both on the lid',mood='brave, soft')),
 'box':("only the plank on Mossloth's side: 1.6, then 6.0 and 6.3",dict(pose='still, 7, wet planks'))})
shot('48',P+', near','Pyranda, box, Voltkit\'s ears, Mossloth','It is cold in there. It has a hat.','"The box has a HAT."',
 {'bobble hat':('off 0 to 0.4, on the lid 1.2, pulled straight 1.6',dict(x=24.3,y=-.2,on='the lid, at the back',pose='sits straight')),'Pyranda':('cheek down 2.1',dict(pose="stands, cheek on the lid",paws='both round the box',eyes='half shut',mood='at peace'))})
shot('49',P,'bag, block, Pyranda, box, Voltkit\'s ears, Mossloth; the window grows','The warmth that helps the box melts the floor.','"The ice! THE ICE!"',
 {'Pyranda':('stops breathing 1.8',dict(eyes='wide, on the crack',mood='terrified')),'box':('one corner sinks 2.0',dict(pose='7, front left corner a mitt deep')),'light':('the flame grows warm; clear window under it',dict(pose="night, stars; the flame wide and warm, clear window in the ice"))})
shot('50',P+', near','Pyranda, box, Voltkit\'s ears, Mossloth','Somebody is looking after them.','"Phew. Who did that?"',
 {'box':('lifted by new ice 1.2',dict(pose='still, 7, wet planks')),'Voltkit':('at the crack its mitts clap on nothing; sleeps on',dict()),'Pyranda':dict(eyes='on the closed crack',mood='breathes again')})
shot('51',P,'Pyranda, box, Glacelle over it, Mossloth','It has understood what Pyranda is doing, and does its share.','"So it was Glacelle. Nice one."',
 {'Glacelle':('down 0 to 0.8, over the box, behind it; head and fins stay above the lid',dict(x=24.7,y=-.9,on='air, over the lid, behind the box',face='left',eyes='on Pyranda',mood='warm')),'Pyranda':('sits down against the box 1.8 to 2.8',dict(x=23.6,pose="sits, cheek against the box's left end",paws='one flat on the ice, one on the box',eyes='shut',mood='at peace')),
 'Mossloth':("sinks forward along the box, very slowly, all through",dict(x=24.95,y=.2,pose="asleep, sunk forward; its moss hangs round the box's front right corner, on the number's side"))})
shot('52','from below, our side at the top of the picture','the window; box, four sleepers as shadows; arms, one eye','Now they are all asleep, and it has waited for that.','"They are all asleep. WAKE UP!"',
 {'arms below':('from every side to 2.6; stop; the eye opens 3.2',dict(x=24.2,y=.5,pose='eight arms round the window, one pink eye, looking up')),'Glacelle':('has turned away with the wind, to the right, behind Mossloth, asleep; so no fin is near the 6 in 53',dict(x=25.2,y=-1,face='right',eyes='shut',mood='asleep')),'light':dict(pose='the flame low and red')})
shot('53','camera A, very close','box, hat, moss at the right corner, Voltkit\'s ears; the chalk','Somebody keeps count.','"There is no hand! WHO is doing that?"',
 {'box':('chalk 0.8, rub 1.3 to 1.8, the 6 in 2.0 to 3.1',dict(face='6 to us',pose='still, 6, wet planks')),'moss':('dust sinks on it, in the red light, nobody points at it',dict(pose='two leaves, snail, fine white dust'))})
shot('54','from below, very close','the eye','It has seen it, and it wasn\'t him.','"It wasn\'t the monster!!"',
 {'arms below':('eye very wide 0.2',dict(pose='eight arms, the eye very wide'))})
shot('55',P+', near, half under the ice','Pyranda asleep, one arm below its mitt; the box\'s left end with the hat, Voltkit\'s ears','It is alone down there.','"Wait. Is it... sad?"',
 {'arms below':("one rises 0 to 1.1, lies flat 1.4 exactly under the mitt",dict(x=23.4,y=.3,pose="one arm flat against the ice under Pyranda's mitt")),'light':('fades to the flame',dict(pose='only the flame'))})
JM='NAMED JUMP, with the scenery shot: morning. '
shot('56',P,'the door; nobody','It is over, nobody sank.','"Are they still there?"',
 {'light':(JM,dict(pose='white, bright morning')),'arms below':(JM,dict(pose='gone; its print is frozen in the ice, from the lower left to the mitt')),
 'block of ice':(JM,dict(on='ice, a puddle',pose='melted: a puddle, the sandwich in it, one bite missing')),
 'Glacelle':(JM,dict(x=22.4,y=-.3,on='air, before the puddle',face='right',pose='floats',eyes='on the puddle',mood='lost for words'))})
shot('57','camera A','Pyranda, box with 6, hat, Voltkit\'s ears, Mossloth with the dust','It could scream. It lets the box sleep.','"It has got used to it. ...6!"',
 {'Pyranda':('eyes open 0.3; breath in and up 1.5, out 2.0; pats the hat 2.3, 2.6; pulls it on during the line',dict(x=23.7,pose="stands at the box's left end",paws='both hang, empty',eyes='on the box',mood='brave, a little proud')),'bobble hat':('taken in sight',dict(**O,on="Pyranda's head",pose='pulled down')),
 'Voltkit':('ears up at the breath 1.5; NEW: during the line it gets up and comes out behind Pyranda, to the left',dict(x=23.1,y=-.5,on='ice',face='us',pose='stands, stretching',paws='both up in a stretch',eyes='shut',mood='sleepy'))})
shot('58',P+', near','Glacelle, puddle, sandwich, Voltkit; Pyranda at the right edge','Nine winters, and it never knew what it tasted like.','"It never tried it warm!"',
 {'Glacelle':('bite 1.0, eyes enormous 1.4, heart lights up',dict(paws='both fins at the sandwich',eyes='enormous, on the sandwich',mood='a whole new world')),'block of ice':('a second bite',dict(on="Glacelle's fins",pose='only a puddle left; the sandwich, two bites missing')),
 'Voltkit':('stretch ends, one eye open',dict(paws='both sink',eyes='stars, on Glacelle',mood='pleased')),'Pyranda':('turns its head',dict(face='left',eyes='on Glacelle',mood='smiles'))})
shot('59',P+', near','box, Mossloth; the dust','It has slept through everything. Really?','"Why is its back white?"',
 {'Mossloth':('sits up and stretches 0 to 1.3; the line; NEW: 0.3 after it the eyes are shut again',dict(x=25,y=0,face='right, a little away from us',pose="sits, back to the box's right end, the moss half to us",paws='both hang',eyes='shut',mood='asleep again'))})
shot('60','a little from above, wide','left to right: Glacelle with the sandwich, Voltkit, Pyranda, box with its 6, Mossloth with its back half to us; the print from the lower left to beside Pyranda','They laugh at the sandwich, and see nothing.','"Not the arm? Then... the BACK!"',
 {'Voltkit':('freeze: all stay exactly where 58 and 59 left them',dict(mood='laughs')),'Pyranda':dict(mood='laughs')})
MAPS=[('4 to 13: the shore to the black ice',[str(i) for i in range(4,14)],(-4,13)),('15 to 26: the door',[str(i) for i in range(15,27)],(10,17)),
('27 to 31: the race',[str(i) for i in range(27,32)],(-4,24)),('32 to 43: the dark middle',[str(i) for i in range(32,44)],(18,31)),
('45 to 55: the night',[str(i) for i in range(45,56)],(21.5,26.5)),('57 to 60: the morning',['57','58','59','60'],(21.5,26.5))]
