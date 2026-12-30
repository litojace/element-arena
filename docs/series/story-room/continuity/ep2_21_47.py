# Episode 2, shots 21 to 47. Every shot starts where the last one ended; `end` names what changes and how one sees it.
st={
'Cindrake':dict(x=6.7,y=-.6,on='bench',face='door',pose="kneels at the box's oven end",paws='right: spoon in its fist, resting on the end; left: flat on the end',eyes='shut',mood='joy'),
'Mossloth':dict(x=8.2,y=-1.3,on='floor',face='door',pose="sits, back against the box's door end",paws='both hang to the floor',eyes='half open, ahead',mood='calm'),
'Voltkit':dict(x=9.7,y=-1.4,on='floor',face='oven',pose='stands',paws='both hang, empty',eyes='on Cindrake',mood='pleased'),
'Pyranda':dict(x=10.6,y=-2.2,on='floor',face='oven',pose='stands',paws='left: round the bag; right: on the bag',eyes='on the oven',mood='uneasy, brows up in the middle'),
'box':dict(x=7.5,y=-.6,on='bench',face='number to the sacks side',pose='still, 9, lid shut'),
'bag':dict(x=10.6,y=-2.2,on="Pyranda's left arm",face='',pose='full of nuts'),
'nut A':dict(x=10.6,y=-2.2,on='bag',face='',pose='not seen yet (the one that is stolen)'),
'nut B':dict(x=10.6,y=-2.2,on='bag',face='',pose='not seen yet (the one that is thrown)'),
'spoon':dict(x=6.7,y=-.6,on="Cindrake's right fist",face='',pose='whole'),
'flour sack':dict(x=3.5,y=.4,on='bench',face='',pose='full, tied, ear of wheat on it'),
'oven':dict(x=0,y=0,on='wall',face='door',pose='door open, fire high'),
'floor':dict(x='',y='',on='',face='',pose='bare wood, clean'),
'light':dict(x='',y='',on='',face='',pose='lamps warm; fire from the oven'),
}
A='A: from the sacks side, looks to the cupboards. Oven = picture left, door = right'
B='B: from the door side, looks to the oven. Sacks = picture left, cupboards = right'
S=[]
def shot(n,cam,seen,why,stranger,end=None): S.append(dict(n=n,cam=cam,seen=seen,why=why,stranger=stranger,end=end or {}))
# end: {who:{changes}} or {who:(how one sees it, {changes})}
shot('21',A+', level, near','Cindrake, box, Mossloth','It hears something in the box and bends down to it.','"Something is in there."',
 end={'Cindrake':dict(pose="kneels, leans over the box's end, one ear low",eyes='open, on the box',mood='listening, brows level'),'Mossloth':dict(eyes='wide open, ahead',mood='listening')})
shot('22',A+', the same, drawn back a little','Cindrake, box, Mossloth; Voltkit at the right edge (ear, one mitt)','It knocks. Everybody freezes.','"It answers! And nobody dares to move."',
 end={'Voltkit':dict(pose='stands stock still, one foot forward',paws='right: half raised; left: hangs',eyes='on the box',mood='frozen'),'Pyranda':dict(eyes='on the box',mood='afraid, brows up in the middle')})
shot('23','MEND: the same picture as 22 goes on, no cut nearer','Cindrake, box, Mossloth; Voltkit at the right edge (ear, one mitt), not a hair moves','It has its own explanation.','"It thinks the box is butter. Wrong!"',
 end={'Cindrake':dict(pose="leans over the box, nose a finger from the 9",eyes='on the 9',mood='stern, brows down'),'Mossloth':dict(eyes='half open, ahead',mood='calm')})
shot('24',A+', wider','Cindrake, box, Mossloth; Voltkit from the right edge','Angry butter belongs in the oven, at once.','"Oh no, the oven! Stop it!"',
 end={'Cindrake':("NEW, in the picture: leaps over the lid 0 to 0.35, lands behind the box at its door end, off 0.4. (Today it changes ends unseen between 23 and 24.)",dict(x=7.0,face='oven',pose="runs, bent, behind the box's door end",paws='both on the end, spoon in the left fist, the one toward us: it changes over in the leap',eyes='on the oven',mood='set on it, brows down')),
 'box':('pushed, slides on the bench',dict(x=6.2,pose='sliding toward the oven, 9, lid shut')),
 'spoon':('changes over in the leap',dict(x=7.0,on="Cindrake's left fist")),
 'Voltkit':('springs in from the right edge, passes before Mossloth',dict(x=7.8,y=-2.0,pose='runs',paws='both forward, empty',eyes='on the box',mood='alarmed, brows up')),
 'Mossloth':('the box is pulled away behind its back: it rocks back a finger',dict(pose='sits, nothing behind its back',eyes='one wider than the other, ahead',mood='puzzled'))})
shot('25',A+', runs along','box (left edge), Cindrake, Voltkit','It must reach the box before the fire does.','"Voltkit is right, but too slow."',
 end={'box':dict(x=5.3),'Cindrake':dict(x=6.1),'spoon':dict(x=6.1),'Voltkit':("lunges, peak 0.9, lands with nothing",dict(x=6.6,y=-1.5,pose='on all fours, just landed',paws='both out, empty',eyes='on the box',mood='alarmed'))})
shot('25b',A+', near, runs along','box, Cindrake','It heard a voice and believes it came out of the box.','"It is talking to the box, not to Voltkit!"',
 end={'box':dict(x=4.8),'spoon':dict(x=5.6),'Cindrake':('raps the lid once with the spoon at the very end',dict(x=5.6,paws='right: on the end; left: spoon, just off the lid',eyes='on the lid',mood='stern, brows down'))})
shot('26',A+', from above, over the bench end','Mossloth, Pyranda, bag','Pyranda is afraid of ovens: it backs away. The nut in its paw is a comfort, not yet a plan.','"Poor thing, it is scared. Oh, a nut rolls off."',
 end={'Pyranda':('in the picture: face first 0 to 0.3, then steps backward, face to the chase',dict(x=9.9,y=-2.1,pose='backs away, last step',paws='both hold nut B to its chest',eyes='on the box, far left',mood='afraid, brows up in the middle')),
 'bag':('is slipping from its arm at the cut, on the bench 0.2',dict(x=9.3,y=-.1,on='bench',pose='stands open, two nuts gone')),
 'nut A':('falls out 0.3, rolls past before Mossloth, lies still 0.9',dict(x=7.3,y=-3.0,on='floor',pose='lies still, two steps from Mossloth\'s foot')),
 'nut B':('Pyranda clutches it as the bag slips',dict(x=9.9,y=-2.1,on="Pyranda's paws",pose='whole, cold')),
 'box':('heard: wood grinding on marble, off left',dict(x=4.7)),'Cindrake':('heard, off left',dict(x=5.5,paws='both on the end, spoon in the left fist',eyes='on the oven',mood='set on it, brows down')),'spoon':dict(x=5.5),
 'Voltkit':('heard: quick feet, off left',dict(x=6.0,y=-1.6,pose='runs',paws='both forward, empty'))})
shot('27',A+', level, all in one picture','flour sack, box, Cindrake, Voltkit','It can no longer reach the box, so it tries its spark.','"It wants to hit the box. Missed! Oh no, the sack..."',
 end={'Voltkit':('plants its feet 0 to 0.2; charge to 1.1',dict(pose='stands, feet planted, tail over its head, orb out',paws='right: points where the bolt went; left: hangs',eyes='on the sack',mood='oh no: eyes round, inner brows up, mouth small')),
 'Cindrake':('eyes shut from 0.6; the burst 2.2 tips it off the bench, toward us',dict(x=5.2,y=-1.8,on='floor',face='sacks',pose='falls, on its back in the white',paws='left: spoon in its fist; right: open',eyes='shut',mood='surprised')),
 'box':('catches on a joint; the burst pushes it a little',dict(x=4.5,pose='still, 9, lid shut')),'spoon':dict(x=5.2,y=-1.8),
 'flour sack':('hit 1.5, swells, bursts 2.2',dict(pose='burst: two flaps and a heap')),
 'floor':('the white comes out of the sack at us',dict(pose='flour rushing over it, from left to right'))})
shot('28',A+", near, on Voltkit's face",'Voltkit, then only its two eyes','It knows whose fault this is.','"It did that itself!"',
 end={'Voltkit':("NEW sign: the wave takes it along. In the white the two eyes, shut, slide a little to the right, with one long skid (0.45 to 0.9). (Today it stands two box lengths further right in 29, unseen.)",dict(x=6.9,y=-1.5,face='sacks',pose='stands, white all over',paws='both hang, empty',eyes='open, to us',mood='dazed')),
 'Cindrake':('hidden by the white: the wave takes it along too, half a step',dict(x=5.7)),'spoon':('with it',dict(x=5.7)),
 'Mossloth':('hidden by the white',dict(pose='sits, white all over',eyes='half open, ahead',mood='calm')),
 'bag':('hidden by the white',dict(pose='stands open, two nuts gone, a little flour')),
 'nut A':('heard under the white: quick tiny steps; it is taken',dict(x=8.2,y=-1.3,on="Mossloth's moss",pose='not seen (for the film makers only)')),
 'floor':('hidden by the white',dict(pose="white. A dent where nut A lay (7.3, -3.0); one line of tiny prints from it to Mossloth's heel (8.2, -1.6), none back; Voltkit's skid from the left, ends under its feet"))})
shot('29',A+', down on the floor','Voltkit, Mossloth, the prints','Flour in its nose. And nobody looks down.','"Whose tiny feet are those?"',
 end={'light':('the white thins, 0 to 0.5',dict(pose='lamps, soft white haze; fire from the left')),
 'Voltkit':('sneezes 2.1, flour off its nose',dict(pose='stands, white but for its nose',mood='relieved'))})
shot('29b',A+', low, on the floor before the bench','Cindrake, box above it','Its kitchen is white, and it knows who did it: the butter.','"Still butter? Oh dear."',
 end={'Cindrake':('head comes up out of the flour 0.05 to 0.2',dict(pose='sits up in the flour, white, only eyes and flame in color',paws='left: spoon in its fist; right: on the floor',eyes='on the box',mood='set on it, brows down'))})
shot('30',A+', near','box, Cindrake','Now all the more: into the oven.','"It does not give up."',
 end={'Cindrake':('leaps 0, the flour flies off it, lands 0.45',dict(x=4.7,y=-.6,on='bench',face='oven',pose="bent, pushes behind the box's door end",paws='both fists on the end, spoon in the left',eyes='squeezed shut',mood='strain')),'box':dict(x=3.9,pose='sliding toward the oven, 9, lid shut'),'spoon':dict(x=4.7,y=-.6)})
shot('31',A,'Voltkit, box, Cindrake','It gets before the box and pushes back. It needs one more: Mossloth.','"It holds! Quick, Mossloth!"',
 end={'Voltkit':('Static Glide from the right edge along the bench, past Cindrake, up on the bench, 0 to 0.6',dict(x=2.3,y=-.6,on='bench',face='door',pose="feet planted, leans against the box's oven end",paws='both flat on the end',eyes='on Mossloth, off right',mood='pleading, brows up')),
 'box':dict(x=3.0),'Cindrake':('one eye open, scowls at the lid, shut again',dict(x=3.7)),'spoon':dict(x=3.7)})
shot('32',A+', near','Mossloth; behind it bag and cake box; on the floor the prints','It is asked to hurry. It thinks.','"There is ONLY one box!"',
 end={'Mossloth':('comes down from one step and turns to us, 0 to 0.35; eyes left 0.4, right 0.75, back 1.1',dict(x=8.5,y=-1.6,face='sacks',pose='stands, white',paws='both hang',eyes='half open, to the left, where the call came from',mood='wondering')),
 'floor':('in the picture',dict(pose="white. The dent and the line of tiny prints stay, ending where Mossloth's heel was (8.2, -1.6); its own two big prints lead on from there; Voltkit's skid")),
 'box':('heard: grinding, off left',dict(x=2.0)),'Voltkit':dict(x=1.3),'Cindrake':dict(x=2.8),'spoon':dict(x=2.8)})
shot('33',A+', at the oven','oven mouth, Voltkit, box, Cindrake','Its heels are on the iron.','"It is nearly in the fire!"',
 end={'Voltkit':('two shoves, 0.9 and 1.75',dict(x=.3,pose="heels on the oven's iron edge, leans against the box",eyes='on Mossloth, off right',mood='panic, brows up')),'box':dict(x=1.1),'Cindrake':dict(x=1.9),'spoon':dict(x=1.9),
 'Mossloth':('off right, its slow step heard under the shriek',dict(x=9.0,y=-1.5,face='oven',pose='stands, one foot forward'))})
shot('34',A+', near','Mossloth, bag','It has understood. In its own time.','"Too late, too slow, how sweet."',
 end={'Mossloth':dict(paws='right: a hand high, still rising; left: hangs',eyes='on the box',mood='calm')})
shot('35',A+', past the end of the bench','Pyranda, the end of the bench','Its friend is nearly in the fire, and it holds a nut. It is afraid, and does it all the same.','"It is terrified, and it throws!"',
 end={'Pyranda':('has backed off one more step; looks at the nut 0 to 0.4, at the oven 0.7, eyes shut 0.8; throws on the last word',dict(x=10.8,y=-2.2,face='oven',pose='stands, bent forward after the throw',paws='right: out, empty; left: at its chest',eyes='shut',mood='afraid, brows up in the middle')),
 'nut B':('lit by its tail on the first "sorry", thrown on the last',dict(x=10.8,y=-2.0,on='air',pose='burning, flies toward the oven'))})
shot('36',"B, near, along the bench to the oven mouth. Sacks = picture left, cupboards = right",'oven mouth, Voltkit, box, Cindrake; the nut','They see it coming and cannot leave.','"It flies between its ears, into the fire!"',
 end={'nut B':('one unbroken arc over all three',dict(x=.1,y=-.6,pose="burning, between Voltkit's ears, still flying")),'Voltkit':dict(eyes='on the nut',mood='mouth open'),'Mossloth':('off, behind the camera',dict(paws='both hang'))})
shot('37','the same as 36','oven mouth, Voltkit, box, Cindrake, spoon','The nut bursts in the fire, and the fire throws them all out.','"Boom! And where is its spoon?"',
 end={'nut B':('bursts on the first frame',dict(x=0,y=-.6,on='oven',pose='gone')),
 'Voltkit':('thrown high to the right, out of the picture',dict(x=6,y=1.5,on='air',face='door',pose='flies on its back',paws='both open',eyes='wide',mood='astonished')),
 'box':('thrown high to the left, turning, lid shut',dict(x=6,y=-2.5,on='air',pose='flies, turning, lid shut')),
 'Cindrake':('thrown backward off the bench, lands on its seat 1.0 (3.1, -2.7) and slides on it to the sacks till 1.3; looks at its paw 1.2, up 1.45',dict(x=3.1,y=-3.5,on='floor',face='door',pose='sits, legs out',paws='left: open, empty, before its face; right: on the floor',eyes='on the ceiling, where the spoon went',mood='baffled')),
 'spoon':('flies up out of the picture',dict(x=9,y=-.5,on='air',pose='spins upward')),
 'oven':('door slams 1.0',dict(pose='door shut, dark window')),'light':('the fire is shut in',dict(pose='lamps only, soft')),
 'floor':('the blast blows over it, out of the picture toward us',dict(pose='flour rolling over it toward the door side'))})
shot('38','up at the ceiling','spoon','There it is.','"Stuck in the ceiling!"',
 end={'spoon':('comes in 0.15, sticks 0.2',dict(x=10.8,y=-.5,on='ceiling',pose='stuck in a beam, trembles'))})
shot('39',B+', wide','all: Cindrake (left, far), Pyranda, Mossloth, Voltkit; ceiling with the spoon','Everybody comes down. Pyranda catches what it was afraid of.','"It caught it with its eyes shut!"',
 end={'floor':('the flour rolls over it 0 to 0.5 and lies down',dict(pose='smooth white, no prints, no dent, no skid')),
 'Voltkit':('falls in from above, lands 0.5, a puff',dict(x=11,y=.7,on='floor',face='door',pose='sits, white all over',paws='both on the floor',eyes='wide, to us',mood='dazed')),
 'box':('falls into its arms 1.2',dict(x=10.8,y=-2.9,on="Pyranda's paws",face='number to the door side',pose='tilted, 9, lid shut')),
 'Pyranda':dict(face='sacks',pose='stands, leans back under the box',paws='both under the box'),
 'Mossloth':('still walking, one slow step',dict(x=9.4,y=-1.3,face='door',pose='walks',eyes='half open, on Pyranda'))})
shot('40',B+', near','Cindrake (far left, by the sacks), box, Pyranda, Mossloth','It dares to look: first one eye, then the other.','"Yes you were! Oh, how sweet."',
 end={'Pyranda':('one eye 0.3, the other 0.7',dict(eyes='open, on Mossloth',mood='hopeful, brows up in the middle'))})
shot('41','the same as 40, a little wider','Cindrake (far left), box, Pyranda, Mossloth','It arrives at last, and says the kindest thing.','"Aww."',
 end={'Mossloth':('last step 0.1 to 0.4; nods 1.7',dict(x=9.8,y=-1.3,face='sacks',pose='stands',eyes='on Pyranda, smiling',mood='kind')),'Cindrake':dict(eyes='on the spoon in the ceiling, head back',mood='longing')})
shot('42','up at the ceiling','spoon','It comes loose.','"It is going to fall on them!"',
 end={'spoon':('rocks 0.1 and 0.35, slides out 0.6',dict(on='air',pose='falls'))})
shot('42b',B+', wide','all four, left to right: Cindrake (far), Pyranda with the box, Mossloth, Voltkit','It lifts a paw, as slowly as ever, and is just in time.','"Finally it is fast enough: with magic!"',
 end={'Mossloth':('turns its face to us, paw out',dict(face='door',paws='right: out; left: hangs',eyes='half open, ahead',mood='calm')),'spoon':('MEND: goes on falling at the speed 42 ended with, faster in every picture, until the bubble closes round it at about 0.45; only from then on slow',dict(on='air, in the bubble',pose='nearly still')),
 'Pyranda':dict(eyes='on the spoon'),'Voltkit':dict(eyes='on the spoon',mood='amazed')})
shot('43','the same as 42b','all four, the same places','Everybody waits for the clonk.','"Clonk. Hee hee. Now the owner of the spoon gets up."',
 end={'spoon':('sinks to 1.8; bubble gone, clonk 2.0',dict(on='floor',pose='lies still')),
 'Cindrake':('still to 2.4, then gets up and sets off toward the spoon',dict(x=3.6,y=-3.2,pose='first step',paws='both hang, empty',eyes='on the spoon',mood='cross, brows down')),
 'Voltkit':('NEW: at 2.4 it sees Cindrake come and begins to scoot out of its way, to the left',dict(face='sacks',pose='first step, tiptoe',paws='both at its chest',eyes='on Cindrake',mood='guilty, brows up')),
 'Mossloth':dict(paws='both hang')})
shot('43b','outside, the shop','nobody','A breath. The scene\'s one jump in time: about three seconds pass inside.','"Phew."',
 end={'Cindrake':('JUMP in time; it set off in 43',dict(x=11.4,y=-.1,face='door',pose='stands where the spoon fell',paws='right: spoon, upright; left: fist',eyes='on the three',mood='angry, brows down')),'spoon':('JUMP in time; Cindrake was going to it',dict(x=11.4,y=-.1,on="Cindrake's right fist",pose='whole')),
 'Voltkit':('JUMP in time; it set off in 43',dict(x=11.8,y=-1.8,face='cupboards',pose='stands beside Mossloth, white',paws='both at its chest',eyes='on Cindrake',mood='guilty, brows up')),
 'Mossloth':('JUMP in time',dict(x=10.6,face='cupboards',eyes='half open, on Cindrake')),'Pyranda':('JUMP in time',dict(x=11.5,y=-2.6,face='cupboards',pose='stands',eyes='on Cindrake',mood='afraid, brows up in the middle')),'box':('JUMP in time; Pyranda still holds it',dict(x=11.5,y=-2.9,pose='upright, 9, lid shut'))})
shot('44',B+', near','Cindrake; bench end behind it. (Mossloth is just outside the left edge, or a sliver of it is seen)','Its oven! But then it smells chestnuts.','"Uh-oh, it is furious. ...no, it is hungry!"',
 end={'Cindrake':('flame up on "OVEN"; sniffs 2.7; nose pulls it to the right from 4.1',dict(face='cupboards',pose='first step toward the bench end',paws='right: spoon, hanging; left: open',eyes='on the bag',mood='curious, brows up'))})
shot('45',B+', turned a little to the cupboards','Cindrake on the bench end, bag, small cake','It must taste that.','"It likes it!"',
 end={'Cindrake':('NEW: comes up onto the bench end 0 to 0.2, the step it began in 44; lays the spoon down 0.3, nibbles 0.4; stars 1.0; a piece on the cake 1.7',dict(x=9.8,y=.7,on='bench',face='sacks',pose='stands at the bag and the cake',paws='both empty, just off the cake',eyes='smiling',mood='bliss')),'spoon':("laid down in sight, between the cake and its feet, not beyond the bag (it takes it along in 47)",dict(x=9.9,y=.1,on='bench',pose='lies')),'bag':dict(pose='stands open, three nuts gone')})
shot('46','the same as 45, wider','Cindrake, bag, cake, the wall behind; at the end Voltkit at the left edge','A cake maker has found what was missing. Behind it something runs down the wall, and nobody looks.','"What is that line?"',
 end={'Cindrake':dict(face='door',paws='both open, out to the sides'),'light':dict(pose='lamps only, soft; one thin dark line runs down the wall behind, from 0.8'),
 'Voltkit':('NEW: from 1.6 its ear and one mitt come in at the left edge: it wants to ask something',dict(x=11.4,y=-1.2,pose='comes, half white',paws='right: half raised, asking; left: hangs',mood='shy, brows up'))})
shot('47',B+', near','Voltkit; bag behind it; Cindrake at the right edge','Now, carefully, the question it came for.','"Right, the box! Whose is it then?"',
 end={'Voltkit':('walks in on "So..."; pats its chest 1.3 and 1.95',dict(x=10.5,y=.5,face='cupboards',pose='stands, yellow again but for its ears',paws='left: at its chest; right: open',eyes='on Cindrake',mood='hopeful, brows up')),
 'Cindrake':('takes the spoon 1.1, hops down to the right 1.3, at the right edge',dict(x=10.8,y=1.6,on='floor',face='sacks',pose='stands',paws='right: spoon; left: hangs',eyes='on Voltkit',mood='open')),'spoon':dict(x=10.8,y=1.6,on="Cindrake's right fist",pose='whole')})
NAME='ep2-21-47'
MAPS=[('21 to 26',['21','22','23','24','25','25b','26']),('27 to 34',['27','28','29','29b','30','31','32','33','34']),('35 to 43',['35','36','37','38','39','40','41','42','42b','43']),('44 to 47',['43b','44','45','46','47'])]
