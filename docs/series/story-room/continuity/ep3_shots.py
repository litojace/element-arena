# Episode 3, all shots. Every shot starts where the last one ended; `end` names what changes and how one sees it.
# Places are in the units of the film's own roof-map.ts: x along the roof to the right, y toward us, 1 = a champion's height.
O=dict(x='',y='')
H=-.9
CAMP=0 # y of the row round the flame, 37 to 54, as the film has it
st={
'Voltkit':dict(x=-3.4,y=.4,on='air, on the blue wire',face='to us',pose='hugs the box, pulled backward to the right',paws='both round the box',eyes='wide',mood='mouth wide open'),
'Pyranda':dict(x=2.9,y=1.2,on='floor',face='left',pose='not in the picture',paws='both free',eyes='on Voltkit',mood='worried'),
'Mossloth':dict(x=2.3,y=1.1,on='floor',face='left',pose='not in the picture',paws='both hang',eyes='half open',mood='calm'),
'Coilemur':dict(x=.62,y=.4,on='floor',face='left',pose='stands before the tank',paws='both open',eyes='on Voltkit',mood='beams'),
'Shadopus':dict(x='',y='',on='',face='',pose='not there, not mentioned',paws='',eyes='',mood=''),
'box':dict(x=-3.4,y=.4,on="Voltkit's arms",face='8 to us',pose='8, lid shut'),
'bag':dict(x=-5.5,y=-1.2,on='floor by the stairs',face='',pose='not in the picture'),
'on the tail':dict(**O,on='',face='',pose='bucket, umbrella, spoon, bell'),
'wire':dict(**O,on="Coilemur's tail to Voltkit's back",face='',pose='tight, blue'),
'birthday hat':dict(**O,on='',face='',pose='not there yet'),
'leaves':dict(**O,on="Mossloth's back",face='',pose='two, in the moss'),
'light':dict(**O,on='',face='',pose='night, neon, rain'),
}
S=[]
def shot(n,cam,seen,why,stranger,end=None): S.append(dict(n=n,cam=cam,seen=seen,why=why,stranger=stranger,end=end or {}))
F='F: from the front. Stairs and elevator = picture left, iron door = right'
L='L: from the right end along the roof. Our side = picture left, parapet = right, elevator far back'
B='back to that evening'
shot('1',F+', near','Voltkit, box, wire, Coilemur; the cat above','A look ahead: this is 27, a minute later in the story.','"What is it stuck to?!"',
 {'Voltkit':('flies to the right, THUNK 1.1',dict(x=-.2,on='the tail',pose='sticks to the tail',mood='flat')),'box':dict(x=-.8)})
JC='NAMED JUMP, on the card: '+B+'. '
shot('2','the card','words only','Everybody takes a breath.','"Do not open what?"',
 {'Voltkit':(JC,dict(x=-5,y=-3,on='stairs, below',face='right',pose='climbs',paws='both on the rail',eyes='stars, ahead',mood='tired')),'box':(JC,dict(x=-5,y=-3,on="Voltkit's head")),
 'Pyranda':(JC,dict(x=-5,y=-3.2,on='stairs, below, behind',face='right',pose='crawls',paws='one drags the bag',eyes='on the steps',mood='worn out')),'bag':(JC,dict(x=-5,y=-3.2,on="Pyranda's paw",pose='full')),
 'Mossloth':(JC,dict(x=-8.7,y=-.6,on='elevator, below',face='right',pose='not mentioned')),'Coilemur':(JC,dict(x=9,y=-2.6,on='behind the iron door',face='left',pose='not there yet')),
 'on the tail':(JC,dict(pose='nothing')),'wire':(JC,dict(on='',pose='none'))})
shot('2b','outside, up along the stairwell','Voltkit and the box in the lit windows; Pyranda isn\'t missed, it is far behind','Forty floors, and it carries the box.','"There is an elevator, I bet."',
 {'Voltkit':('climbs, turns to the window on the third landing, breathes out; then on up',dict(face='us',pose='leans on the sill',paws='both on the sill',eyes='shut',mood='exhausted'))})
shot('3',F+', wide','stairs, door, cat, tank; Voltkit','There is only one door left up here.','"Pretty! And so high."',
 {'Voltkit':('door bangs open 0.4, hops out',dict(x=-4.75,y=-1.75,on='air, a hop',face='us',pose='hops',paws='both out',eyes='stars',mood='cheerful again'))  ,'box':dict(x=-4.75,y=-1.75)})
shot('4',F+', near','Pyranda, bag, Voltkit, box','It has crawled forty floors with a bag of chestnuts.','"Poor thing. And it is hopping!"',
 {'Pyranda':('crawls out 0 to 1.5, four pulls',dict(x=-4.75,y=-1.2,on='floor',pose='flat on its belly',paws='one still on the bag')),'bag':('dragged in sight, let go at the end',dict(x=-5.5,y=-1.2,on='floor by the stairs')),
 'Voltkit':('hops aside to the right',dict(x=-3.6,y=-1.3,face='left',eyes='stars, on Pyranda'))})
shot('5','near, turned a little to the stairwell','Pyranda from behind, black doorway, bag','It hasn\'t forgotten the eye in the oven.','"The monster! It followed them!"',
 {'Pyranda':('sits up at the cut, looks past its shoulder into the dark; turns its face back',dict(pose='sits',paws='both on its knees',eyes='on Voltkit',mood='afraid, brows up in the middle')),'Voltkit':dict(on='floor',pose='stands')})
shot('6',F+', near','Pyranda, Voltkit, box, bag','It doesn\'t even look.','"It should look."',
 {'Voltkit':dict(face='us',paws='one up, one on its hip',eyes='stars, to us',mood='sure'),'Pyranda':dict(face='right')})
shot('7',F+', near','Pyranda, black doorway, bag','It has counted: they climbed them.','"HA. True."',
 {'Pyranda':('eyes: stairs, Voltkit, legs, us; MEND: last 0.4: hops up and to the right, before Voltkit: they change places in the picture',dict(x=-3.92,y=-1.3,face='left',pose='sits, out of the doorway',mood='worried')),'Voltkit':('MEND: last 0.4: comes in from the right and goes behind Pyranda into the doorway',dict(x=-4.82,y=-2.05))})
shot('8',F+', near','Voltkit, box, door, Pyranda, bag','It isn\'t so sure any more.','"Now it is scared too!"',
 {'Voltkit':('hip shuts the door 0.5; NEW, last 0.2: both look to the right, to where the last door is',dict(x=-4.82,y=-2.05,paws='on hip and belly',eyes='stars, to the right',mood='grin held too long')),'Pyranda':dict(face='right',eyes='to the right')})
shot('9',F+', near','iron door, Voltkit, box; Pyranda, whole, at the left','The last door in the building.','"What is in there?"',
 {'Voltkit':('across the roof during the cut: their look at the end of 8 leads there; wet steps heard over the cut',dict(x=8.4,y=-1.35,face='left',pose='leans to the keyhole',paws='both on the door',eyes='one star at the keyhole',mood='curious')),'box':dict(x=8.4,y=-1.35),
 'Pyranda':('the same steps',dict(x=6.95,y=-1.3,face='us',pose='stands',paws='both at its chest',eyes='on Voltkit'))})
shot('10',L+', the friends big at the lower edge','elevator, Mossloth; Voltkit and Pyranda from behind','Ding: and there is one that did not climb.','"I KNEW it. An elevator!"',
 {'Voltkit':('MEND: jumps where it stands, at the iron door, so in front of us and big, only head and box; turns',dict(x=8.24,face='left, to the elevator',pose='stands',paws='both up',eyes='stars, on Mossloth',mood='startled')),'Pyranda':('the same, at the right edge',dict(x=7.3,face='left, to the elevator',paws='both up',eyes='on Mossloth',mood='startled')),
 'Mossloth':('doors open 0.6, one slow step 1.2',dict(x=-7.9,on='floor, before the elevator',pose='one step, bone-dry',eyes='half open'))})
shot('11',F+', near','Pyranda, Voltkit, box','Forty floors. On its belly.','"I would scream too."',{'Pyranda':dict(face='us, turned left',mood='outraged')})
shot('12',L+', near','Mossloth, elevator','Nobody did ask.','"That is so mean and so true."',{'Mossloth':('blinks once 0.5',dict(x=-7.3,y=-.5))})
shot('13',F,'Mossloth, Pyranda, Voltkit, box, iron door; then Coilemur','Somebody must live here.','"How cute is THAT?"',
 {'Mossloth':('stands there already: nobody saw it come (the joke of the slowest one)',dict(x=5.6,y=-1.2)),'Voltkit':('rings 0.3; hops back with the box as Coilemur bounces out 1.4',dict(x=7.5,y=H,face='right',paws='one from the bell',eyes='stars, on Coilemur',mood='happy')),'box':dict(x=7.5,y=H),'Pyranda':('stands further back than at the scream: room for the door; it was out of the picture in 12',dict(x=6.45,y=-.8,face='right',paws='both at its chest',eyes='on Coilemur',mood='polite')),
 'Coilemur':('door open 1.1, bounces out 1.4; it stays open',dict(x=8.86,y=H,on='floor, in the doorway',face='us',pose='bounces'))})
shot('14',F+', near','Coilemur, tail','Nobody ever stays.','"I would stay!"',{'Coilemur':dict(pose='stands',eyes='on the three')})
shot('15','from inside, over the shelf: sides are the other way round','what slides; Coilemur from behind; outside, left to right: Voltkit, Pyranda, Mossloth','Things come to it by themselves, and it doesn\'t notice.','"By ITSELF?"',{'on the tail':('they fly to it, three clinks',dict(pose='bucket, umbrella, spoon'))})
shot('16',F+', near','Mossloth, Pyranda, Voltkit, box, all whole','It is the only one that has seen it.','"Good question!"',{'Pyranda':('eyes from thing to thing 0, swallows 0.3',dict(face='us, turned right',mood='worried, brows up in the middle'))})
shot('17',F+', nearer and nearer','Coilemur','It really doesn\'t know.','"Don\'t go closer!"',{'Coilemur':('tilts its head; the tail begins to turn at the end',dict(mood='sweet, blank'))})
shot('18',F,'Mossloth, Pyranda, Voltkit, box, Coilemur','The nails in the box are iron.','"The box! No, IT!"',
 {'on the tail':('bell 0.3, then box and Voltkit',dict(pose='bucket, umbrella, spoon, bell, Voltkit')),'box':('off its head 0.5',dict(x=7.35,on="Voltkit's paw",pose='8, lid shut, hangs')),'Voltkit':('grabs it 0.6, sails, THUNK 1.4',dict(x=7.98,on='the tail',face='us',pose='sticks, feet off the ground',paws='right: on the box\'s rope; left: free',eyes='stars, on its goggles',mood='alarmed')),
 'Pyranda':dict(eyes='on Voltkit')})
shot('19',F+', near','Voltkit, box, tail with its load','It doesn\'t like it.','"It is STUCK."',{'Voltkit':dict(paws="right: on the box's rope; left: on its goggles",pose='sticks, feet kicking')})
shot('20',F+', near','box, Voltkit, Coilemur','It is holding nothing.','"But that is creepy!"',{'Coilemur':('mitts up 0.2',dict(paws='both up, empty',eyes='on Voltkit',mood='sweetest smile'))})
shot('21',F+', near','box with the tag, Voltkit, Coilemur','It can read, and it is the last door.','"Uh-oh, that is true."',{'Coilemur':('leans in to the tag 0.2',dict(face='left',paws='one at the tag',eyes='on the tag',mood='happy'))})
shot('22',F,'Mossloth, Pyranda, box, Voltkit, Coilemur','A rule is a rule.','"Yes! Tell it!"',{'Pyranda':('one step out to the front',dict(y=-.2,face='us',paws='both up',eyes='on Coilemur',mood='firm and polite')),'Coilemur':dict(face='us',paws='both hang',eyes='on Pyranda')})
shot('23',F+', near','Coilemur','It thinks it through, to the end.','"FOREVER?!"',{'Coilemur':('two beats; lights up 1.4',dict(paws='both out',mood='shining'))})
shot('24',F,'Pyranda, box, Voltkit, Coilemur','They have understood each other without a word.','"RUN!"',{'Pyranda':dict(y=H,face='right',paws='both hang',eyes='on Voltkit',mood='afraid'),'Voltkit':('mouths it 0.4',dict(eyes='stars, on Pyranda',mood='"Run."'))})
R='runs: heard, a cork\'s _pop_ exactly on the cut: it has come free. '
shot('25',F+', runs along to the left','Voltkit with the box, wire; Pyranda and Mossloth, passed','Everybody runs, each at its own speed.','"Go go go!"',
 {'Voltkit':(R,dict(x=-3.6,y=-1.2,on='floor, gliding',face='left',pose='runs',paws='both at the box on its head',eyes='stars, on the stairs\' door',mood='set on it')),'box':dict(x=-3.6,y=-1.2,on="Voltkit's head",pose='8, lid shut'),'on the tail':('NEW, the _pop_',dict(pose='bucket, umbrella, spoon, bell')),
 'wire':('snaps out by itself 0.2',dict(on="Coilemur's tail to Voltkit's back",pose='blue, pays out')),'Pyranda':('on its way to the stairs, passed: Mossloth at its left, as before',dict(x=2.9,y=1.2,face='left',pose='runs, waves "hurry"',eyes='on the stairs')),'Mossloth':dict(x=2.3,y=1.1,face='left',pose='inches along')})
shot('26',F+', near','stairs\' door, Voltkit, box, wire','A hair\'s breadth.','"Reach! REACH!"',
 {'Voltkit':dict(x=-4.62,y=-1.75,pose='runs on the spot',paws='one toward the handle, a hair short',mood='straining'),'box':dict(x=-4.62,y=-1.75),'wire':dict(pose='tight, sings'),
 'Coilemur':('NEW, heard from 0.6 on: small quick feet, far right, nearer: it runs after it with a towel',dict(x=.62,y=.4,on='floor, before the tank',face='left',pose='has just arrived',paws='both on a towel',eyes='on Voltkit',mood='thrilled'))})
shot('27',F+', near','cat; box, Voltkit, Coilemur, towel','It has come BACK, so it wants to stay.','"That is the beginning! Now I get it."',
 {'Voltkit':('TWANG 0, backward to the right, THUNK 0.55',dict(x=-.2,y=.4,on='the tail',face='us',pose='sticks, feet off the ground',paws="right: on the box's rope; left: hangs",eyes='stars, to us',mood='flat')),'box':dict(x=-.9,y=.4,on="Voltkit's paw"),'wire':dict(on='',pose='none'),'Coilemur':('pats its head dry 0.8',dict(eyes='on Voltkit'))})
shot('28',F+', low, runs along','tank, pipe, washing; Voltkit, box, wire','The other way, then!','"Round the back, clever."',
 {'Voltkit':('free with the same _pop_ on the cut; round the tank and under the washing to 1.0',dict(x=-1.25,y=-1.75,on='floor, gliding',face='left',pose='runs',paws='both at the box on its head',eyes='stars, ahead',mood='set on it')),'box':dict(x=-1.25,y=-1.75,on="Voltkit's head"),'wire':('snaps out again',dict(on="Coilemur's tail to Voltkit's back",pose='tight, blue')),
 'Coilemur':('NEW, at the right edge 0 to 0.3: it trots off to its door, humming: cocoa! The wire goes along with it',dict(x=7.72,y=H,on='floor, before its door',face='us',paws='both round a mug',eyes='to the left'))})
shot('29',F+', near','Voltkit as a ghost, cocoa, Coilemur, box','A guest who comes back twice gets cocoa.','"A GHOST. With cocoa!"',
 {'Voltkit':('back in the sheet 0 to 0.4',dict(x=6.86,y=H,on='floor',face='us',pose='stands under a wet sheet',paws='one out of the sheet, on the mug',eyes='not seen',mood='two round holes')),'wire':dict(pose='slack'),'box':('NEW: comes sliding over the floor past Coilemur\'s feet 0.1 to 0.4, stops with a soft bump at the door post',dict(x=8.4,y=-.8,on='floor by the door',pose='8, lid shut')),'Coilemur':('cocoa into the mitt 0.8',dict(paws='both out',eyes='on the ghost',mood='touched'))})
shot('30',F+', near','ghost, wire, Coilemur, coals, Pyranda, box behind it','It helps as well as it can.','"It LIKES it!"',
 {'Pyranda':('NEW: comes running from the front left, past them, 0 to 0.35, and strews the coals out of the run: that is where it was, on its way to the stairs',dict(x=7.92,y=-.2,face='left',pose='stands',paws='both out, empty',eyes='on the coals',mood='desperate')),'Coilemur':('hops from foot to foot',dict(x=7.12,y=-.4,on='air, hopping',eyes='shut',mood='tears of joy')),
 'Voltkit':('NEW, last 0.3, after the last "Ow!": the sheet flies up, the mug clinks down, it is off to the left; its paw takes the box along',dict(x=5,y=-1.4,on='floor, gliding',face='left',pose='runs',paws='both at the box on its head',eyes='stars, ahead',mood='has had enough')),'box':('with it',dict(x=5,y=-1.4,on="Voltkit's head")),'wire':dict(pose='blue, pays out')})
shot('31',F,'cat, rail, Voltkit, box, WIRE','The last way: along the parapet.','"Not the blue one!"',
 {'Voltkit':('comes from the right 0, skids 0.6, looks down 0.9',dict(x=-.6,y=-3.1,on='the power rail',pose='stands, feet planted',paws='both up',eyes='stars, on its feet',mood='uh-oh')),'box':dict(x=-.6,y=-3.1),'wire':('MEND: in the picture, from its back to the right edge',dict(pose='blue')),'Coilemur':dict(x=7.86,y=H,on='floor',face='us',eyes='to the left',mood='beams',paws='both behind its back')})
shot('32',F+', near','Voltkit, box, WIRE','Well, it is electric.','"POOF!"',{'Voltkit':('round 0.4',dict(on='air, over the rail',face='us',pose='a round ball of fur',eyes='stars, huge',mood='mouth small')),'box':('off its head 0.5, out to the right',dict(x=.24,y=-2.2,on='air',pose='8, lid shut, turning')),'wire':('MEND: tight at the end, that is what pulls it back',dict(pose='tight, sings'))})
shot('33',F+', near','Voltkit, box, Coilemur, hat','Three times! That is a birthday.','"The hat!!"',
 {'box':('clunk 0.2',dict(x=7.2,y=H,on='the tail',pose='8, lid shut, leans in the tail')),'Voltkit':('TWANG 0.4',dict(x=6.62,y=H,on='air, just off the floor',paws='both out')),'wire':dict(pose='slack'),'on the tail':dict(pose='bucket, umbrella, spoon, bell, box'),
 'birthday hat':('from behind its back, on 1.0',dict(on="Voltkit's head",pose='upright')),'Coilemur':dict(paws='both out',eyes='shut, smiling'),'Pyranda':('off to the right edge, behind the door: its coals are out, a little steam on the floor',dict(x=8.9,y=-.6,eyes='on Voltkit'))})
shot('34',F+', wide','cat, tank, pipe; Voltkit, box, Coilemur, arc','Cut the wire, that must work.','"NOT electricity!"',
 {'Voltkit':('aims at the wire 0.2, fires 0.4',dict(on='floor',face='us, turned right',paws='one at the wire',eyes='stars, on the wire',mood='furious')),'wire':('burns off: arc into the cat 0.5 to 1.1',dict(on='',pose='gone')),'Coilemur':dict(eyes='on the arc')})
shot('35',F+', wide; the camera is dead still','cat, signs, lamps, city. NOBODY: only at the right edge a dim blue and a small warm shimmer on the wet floor','The whole city, because of one wire.','"The WHOLE city?!"',
 {'light':('cat, RAMEN, OPEN, lamps, house, row after row',dict(pose='night, everything dark, rain')),'Voltkit':dict(eyes='stars, on the city',mood='mouth small'),'Pyranda':('its flame shrinks to a bead: seen as the shimmer',dict(eyes='on the city',mood='very quiet'))})
shot('36',F+', near','Voltkit, hat, Coilemur, box','That was it.','"Oops, it says!"',{'Voltkit':('the line; the fur goes down at the end, _pff_',dict(pose='stands, smooth again',face='us',paws='both hang',mood='very small')),'birthday hat':('slips',dict(pose='askew')),'on the tail':dict(pose='bucket, umbrella, spoon, bell'),'box':('let go of, set down in the dark: heard, a soft _tock_',dict(x=7.2,y=-.6,on='floor'))})
JD='NAMED JUMP, out of the dark: some minutes later, as the flame grows. '
shot('37',F,'Mossloth, Voltkit, Coilemur, box, Pyranda','It is dark, so they sit down round the only light.','"Cozy. Wait, where are its leaves?" (few will ask)',
 {'light':('0 to 0.8',dict(pose="dark, rain; Pyranda's flame, warm")),'Mossloth':(JD,dict(x=4.95,y=-0.4,face='right',pose='stands behind, back half to us',eyes='half open')),'leaves':(JD+'Nobody mentions it',dict(on='',pose='not there: only moss, flowers, snail')),'Voltkit':(JD,dict(x=5.62,y=CAMP,pose='sits',paws='both in its lap',eyes='stars, on the flame',mood='sorry')),
 'Coilemur':(JD,dict(x=6.42,y=CAMP,on='the folded quilt',face='us',pose='sits, chin on the lid',paws='both on the box',eyes='on the box',mood='sad')),'box':(JD,dict(x=6.42,y=0.4)),'Pyranda':(JD,dict(x=7.5,y=0.15,face='right',pose='sits, tail to the middle',paws='both in its lap',eyes='on the flame',mood='quiet')),'on the tail':dict(on='floor',pose='bucket, umbrella, spoon, bell, limp')})
shot('38','the wall alone','five shadows: Mossloth, Voltkit, Coilemur, Pyranda; one more, high at the left','One doesn\'t sway.','"One, two, three, four... FIVE?"')
shot('39',F,'the four, box, rain pipe, drop','Something is up there.','"The monster! That was its shadow!"',{'Shadopus':('only heard: slides along the pipe 0 to 0.9; one drop 1.3',dict(x=5.3,y=-1.66,on='the roof edge, over the pipe',pose='never seen')),'Mossloth':dict(eyes='up, half open'),'Voltkit':('looks up 1.4',dict(eyes='stars, up, to and fro',mood='uneasy')),'Pyranda':('looks up 1.4, turns to us',dict(face='us',eyes='up, to and fro',mood='afraid'))})
shot('40',F+', near, from a little above','Coilemur, box, Pyranda, whole','That is what it is really afraid of.','"Oh no. Nobody ever stays."')
shot('41',F+', near',"Mossloth, Voltkit, one of Coilemur's ears at the right edge",'There is no good answer.','"Say something!"',{'Voltkit':('scratches under the hat 0.2 to 0.8',dict(paws='right: at the hat; left: in its lap',eyes='stars, away',mood='awkward')),'Mossloth':('at the end it begins to move',dict(eyes='half open, on Coilemur')),'Pyranda':dict(face='left',eyes='on Coilemur',mood='sorry')})
shot('42',F,'Voltkit, Mossloth, box, Coilemur, Pyranda','It has no words either. So it sits down there.','"Its leaves are... were they there before?"',
 {'Coilemur':('pushes the box a little to the left 0 to 0.4: room',dict(x=6.62,pose='sits',eyes='on Mossloth')),'box':('pushed in sight',dict(x=6.02,y=0.3)),'Mossloth':('walks past before Voltkit, back to us 0.5 to 1.7, sits down',dict(x=5.42,y=CAMP,face='us',pose="sits, against the box's left end",paws='both in its lap',eyes='half open')),'leaves':('there again, nobody says so',dict(on="Mossloth's back",pose='two, in the moss')),
 'Voltkit':('makes room: stands up, one step to the left',dict(x=4.7,y=-0.2,pose='stands',paws='both hang'))})
shot('43',F+', near','Mossloth, box, Coilemur','It answers whoever is alone.','"It KNOCKED!"',{'box':("only the plank on Mossloth's side: 0.5, then 1.0 and 1.2",dict())})
shot('44','the same as 43','Mossloth, box, Coilemur','It has a guest who stays.','"It is happy. I am not crying."',{'Coilemur':('leans in',dict(eyes='on the box, then on Mossloth',mood='in awe')),'Mossloth':('eyes shrug 2.6',dict(eyes='half open, on Coilemur'))})
shot('45',F+', near','box, Coilemur, Pyranda','It gives away the best it has.','"The BIGGEST one!"',{'Pyranda':('looks at the box 0 to 0.3, scoots up, NEW: out of its COAT POCKET a chestnut 0.6, long look, holds it out 1.6',dict(x=7.3,y=CAMP,pose='sits close to Coilemur',paws='both under the chestnut',eyes='on Coilemur',mood='gentle')),'Coilemur':dict(eyes='on the chestnut')})
shot('46',F,'Voltkit, Mossloth, box, Coilemur, Pyranda','Three are sitting.','"Sit DOWN already."',{'Voltkit':('foot taps 0; eyes: stairs, three, stairs; sigh 1.2',dict(eyes='stars, on the three',mood='gives in'))})
JS='NAMED JUMP, the smash cut: deep in the night. '
shot('47',F,'Mossloth, box, Coilemur, Voltkit, Pyranda, quilt','Five minutes.','"FIVE minutes, sure!"',
 {'light':(JS,dict(pose='dark, no rain, drips; the flame')),'Voltkit':(JS,dict(x=6.75,y=0,pose='asleep, hugs the tail',paws='both round the tail',eyes='shut',mood='snores')),'Coilemur':(JS,dict(x=6.2,on='floor, under the quilt',pose='asleep',paws='under the quilt',eyes='shut',mood='smiles')),
 'Mossloth':(JS,dict(x=5.5,pose="asleep behind the box's left end",eyes='shut')),'Pyranda':(JS,dict(x=7.5,y=0,face='us',pose='sits bolt upright',paws='both on its knees',eyes='shut',mood='on guard')),'box':(JS,dict(x=5.66,y=1.55,on='floor before them, near us'))})
shot('47b','up past the dark cat','nobody','The night goes by.','"The moon!"',{'light':('clouds drift off',dict(pose='dark, moon'))})
shot('48',F+', wide','sleepers small at the right, city','Morning.','"It is all still there."',{'light':('row by row',dict(pose='pale dawn, city lights on')),'box':('nobody saw it happen',dict(face='7 to us',pose='7, lid shut'))})
shot('49',F+', near','box, Mossloth, Coilemur, Voltkit asleep; then Pyranda','It has kept watch, it thinks.','"SEVEN!"',{'Pyranda':('bubble pops 0.2; comes in from the right behind the lid 0.5',dict(x=5.9,y=0.6,pose='bends over the box',paws='both on the floor',eyes='wide, on the 7',mood='horrified'))})
shot('50',F+', near','Mossloth, box, Coilemur, Voltkit asleep behind, Pyranda','One blink.','"You SLEPT!"',{'Pyranda':('one step back to the right',dict(x=6.46,y=0.9,pose='stands',paws='both on its cheeks',eyes='on Mossloth')),'Mossloth':('one eye 3.9, shut again 6.2',dict(eyes='one open a slit',mood='knows'))})
JM='NAMED JUMP, small: heard over the cut, the quilt is shaken out, _fwup_; everybody has got up. '
shot('51',F,'left to right: Mossloth, Voltkit, box, Coilemur, Pyranda, quilt','It lets go of everything by itself.','"Finally! ...oh, it is letting them go."',
 {'Voltkit':(JM,dict(x=5.85,y=-0.1,face='right',pose='stands',paws='both hang',eyes='stars, on Coilemur',mood='happy')),'box':(JM+'MEND: it stands between Voltkit and Coilemur',dict(x=6.45,y=0.1,on='floor')),'Coilemur':(JM+'shakes the tail 0.3',dict(x=7.1,on='floor',face='us',pose='stands',paws='both out',eyes='shut',mood='brave')),
 'Pyranda':(JM,dict(x=8.02,y=-0.1,face='left',pose='pats the folded quilt',paws='both on the quilt',eyes='on Coilemur',mood='gentle')),'Mossloth':(JM,dict(x=5,y=-0.5,pose='sits')),'birthday hat':('fell off as it jumped up',dict(x=6.1,y=0.5,on='floor',pose='crumpled')),'on the tail':('tumble down 0.5 to 1.0',dict(on='floor behind Coilemur',pose='nothing: all four on the floor'))})
shot('52',F+', near','Voltkit, hat, box, Coilemur','It asks this time. It doesn\'t hold on.','"Say YES."',{'Coilemur':('has lifted the box from between them',dict(face='left',paws='both under the box, holding it out',eyes='wet, on Voltkit',mood='smiles')),'box':dict(on="Coilemur's paws"),'Voltkit':('its paws come under it',dict(paws='both under the box'))})
shot('53',F+', near','Voltkit, hat, box at its right in the picture, Coilemur','It could leave the hat.','"It put it back ON!"',{'box':("MEND: Voltkit has set it down on the side where Coilemur stands, picture right",dict(x=6.45,on='floor')),'birthday hat':('up 0.2, on 0.7',dict(**O,on="Voltkit's head",pose='crumpled')),'Voltkit':dict(face='us',paws='both hang',eyes='stars, on Coilemur, right',mood='shy')})
shot('54',F+', near','Voltkit, whole, at the left; Coilemur, tail','It will come BACK.','"The tail says it all."',{'Coilemur':('tail shoots up 0.3',dict(face='us',paws='both up',eyes='wide, on Voltkit',mood='bursting')),'box':('NEW, last 0.2: the elevator\'s ding, before the cut',dict())})
JE='NAMED JUMP: the ding, heard before the cut; goodbye at the elevator. '
shot('55',L,'left to right in the cab: Pyranda with the BAG, Voltkit behind the box, Mossloth; Coilemur from behind','Off to the next door.','"Bye! ...and it is alone again."',
 {'Voltkit':(JE,dict(x=-8.6,y=-.53,on='elevator',face='right, to us',pose='stands behind the box',paws='both round the box',eyes='stars, on Coilemur',mood='happy')),'box':(JE,dict(x=-8.3,y=-.53,on="Voltkit's arms",face='7 to us')),'Mossloth':(JE,dict(x=-8.95,y=-.9,on='elevator',face='right, to us',pose='stands, waves',paws='one up',eyes='half open',mood='happy')),
 'Pyranda':(JE,dict(x=-8.85,y=-.15,on='elevator',face='right, to us',pose='stands, waves',paws='one up; the other round the bag',eyes='on Coilemur',mood='happy')),'bag':(JE+'MEND: Pyranda has picked it up by the stairs, beside the elevator, where 8 left it',dict(x=-8.85,y=-.15,on="Pyranda's arm",pose='full')),'Coilemur':(JE,dict(x=-6.6,y=-1.35,face='left',pose='stands, waves',paws='one up',eyes='on the cab',mood='brave'))})
shot('56',F+', very near','the tail\'s tip, the badge','It strolls home, and something sticks to it.','"That is HIS. The monster\'s!"',
 {'Coilemur':('NEW: it is walking: the blurred parapet slides by 0 to 0.5; at the clink it stops',dict(x=.9,y=-2.5,on='floor, between tank and parapet',face='right',pose='stops dead',paws='both hang',eyes='ahead',mood='still smiling')),'on the tail':('MEND: flies in from the RIGHT, from the tank, clink 0.5',dict(on='',pose='the staff badge')),
 'Voltkit':('the cab sinks on',dict(pose='rides down behind the box')),'Shadopus':('unseen',dict(x=1.8,y=-1.3,on='floor, in the black under the tank',pose='not seen yet'))})
shot('57',L+', from the floor','tank, ink, Coilemur','Whoever lost it is here.','"Behind you! BEHIND YOU!"',{'Coilemur':('turns 0.4',dict(face='to us, turned to the tank',eyes='on the ink',mood='surprised')),'Shadopus':('ink creeps out 0 to 1.5',dict(pose='ink, a dark heap'))})
shot('58',L+', from the floor','heap, eye, arm, Coilemur','It wants back what is its own, and asks for it.','"It is so POLITE. That is worse."',{'Shadopus':('eye 0.2, arm out 0.6 to 1.2, waits',dict(paws='one long arm out, palm up, before Coilemur',eyes='one, pink, on Coilemur',mood='calm, tired')),'Coilemur':('one small step back',dict(face='to us',eyes='on the arm'))})
shot('59',"MEND: L, 58's own camera, only nearer; not from the front",'Coilemur; the tip of the arm at the lower left','Somebody has come BY ITSELF. And asks.','"NO! Don\'t be nice to it!"',{'Coilemur':('looks: arm 0.2, eye 0.7, lights up 1.1; after the line it hops off past us, to the right front',dict(x=3.4,y=-1.6,pose='hops',paws='both up',eyes='on the eye',mood='the very same joy as in 14'))})
shot('60',L,'tank, pipe, Shadopus, Coilemur; the shaft EMPTY, only the cable runs','It only wants to be nice. And its tail pulls.','"HA! Now the MONSTER is stuck!"',
 {'Coilemur':('NEW: comes round the tank from the back right 0 to 0.3, tail spinning',dict(x=5,y=-.85,pose='stands',paws='both out',eyes='on the eye')),'on the tail':('0.4',dict(pose='the staff badge, keys pulling')),'Shadopus':('dragged out after its keys 0.4, eight arms round the pipe 0.9',dict(x=2.65,y=-.5,on='the vent pipe',pose='clings to it',paws='eight arms round the pipe',eyes='one, wide',mood='embarrassed'))})
shot('61',L+', very near, further down','the cab: Pyranda with the bag, Voltkit, box with its 7, Mossloth','They know nothing of it.','"Seven! And they don\'t KNOW."')
shot('62',L,'pipe, eight arms, eye, Coilemur; the shaft empty, only its light far down','Freeze.','"I have to count that shadow again."')
MAPS=[('3 to 8: the stairs',['3','4','5','6','7','8'],(-8,0)),('9 to 24: the iron door',['11','13','14','16','18','19','20','21','22','23','24'],(4,10)),
('25 to 33: the three runs',[str(i) for i in range(25,34)],(-6,10)),('34 to 47: the dark',[str(i) for i in range(36,48)],(4,10)),
('48 to 54: the morning',[str(i) for i in range(49,55)],(4,10)),('55 to 62: the second visitor',['55','56','57','58','59','60'],(-9.5,7))]
