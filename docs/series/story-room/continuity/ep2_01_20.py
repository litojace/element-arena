# Episode 2, shots 1 to 20. Every shot starts where the last one ended; `end` names what changes and how one sees it.
st={
'Cindrake':dict(x=1.9,y=-.6,on='bench',face='oven',pose="pushes at the box's door end; only two orange forearms in the picture",paws='both on the end',eyes='not seen',mood='not seen'),
'Mossloth':dict(x=8.5,y=-1.6,on='floor',face='sacks',pose='not in the picture, not mentioned',paws='both hang',eyes='not seen',mood='not seen'),
'Voltkit':dict(x=.9,y=-.6,on='bench',face='door',pose="white with flour, leans against the box's oven end, slides backward",paws='both flat on the end',eyes='on the two paws',mood='panic, brows up'),
'Pyranda':dict(x=11.5,y=-2.6,on='floor',face='oven',pose='not in the picture, not mentioned',paws='both at its chest',eyes='not seen',mood='not seen'),
'box':dict(x=1.6,y=-.6,on='bench',face='number to the sacks side',pose='sliding toward the oven, 9, lid shut'),
'bag':dict(x=9.3,y=-.1,on='bench',face='',pose='not in the picture'),
'spoon':dict(x=2.0,y=-.6,on='bench',face='',pose='not in the picture (it would give Cindrake away)'),
'oven':dict(x=0,y=0,on='wall',face='door',pose='door open, fire high'),
'floor':dict(x='',y='',on='',face='',pose='white with flour'),
'light':dict(x='',y='',on='',face='',pose='red glow from the oven, white haze'),
}
A='A: from the sacks side, looks to the cupboards. Oven = picture left, door = right'
S=[]
def shot(n,cam,seen,why,stranger,end=None): S.append(dict(n=n,cam=cam,seen=seen,why=why,stranger=stranger,end=end or {}))
O=dict(x='',y='')
J='NAMED JUMP, on the card: back to the beginning of the evening. '
shot('1',A+', low over the flour, moves left with them','oven, Voltkit, box, two orange paws at the right edge','It is being pushed into a fire.','"Who is pushing? Not into the fire!"',
 {'Voltkit':dict(x=.3,pose="heels on the oven's iron edge, leans against the box"),'box':dict(x=1.1),'Cindrake':dict(x=1.9)})
shot('2','the card','words only','Everybody takes a breath.','"What is this about?"',
 {'Voltkit':(J,dict(**O,on='street, before the shop door, first',face='shop door',pose='stands, yellow, the box on its head',paws='both hang, empty',eyes='on the door',mood='cheerful')),
 'Pyranda':(J,dict(**O,on='street, second, at Voltkit\'s right',face='shop door',pose='stands close',paws='both round the bag',eyes='on the door',mood='uneasy, brows up in the middle')),
 'Mossloth':(J,dict(**O,on='street, last, at the right',face='shop door',pose='stands',eyes='half open, ahead',mood='calm')),
 'Cindrake':(J,dict(x=4.6,y=1.2,on='bench, behind the big cake',face='cupboards',pose='chops; nobody knows of it yet',paws='right: spoon; left: on the bench',eyes='on its dough',mood='cross')),
 'box':(J,dict(**O,on="Voltkit's head",face='number to us',pose='9, lid shut')),'bag':(J,dict(**O,on="Pyranda's paws",pose='full of nuts')),'spoon':(J,dict(x=4.6,y=1.2,on="Cindrake's right fist",pose='whole')),
 'floor':(J,dict(pose='bare wood, clean')),'light':(J,dict(pose='evening outside, one street lamp; lamps warm inside'))})
shot('3','outside, the shop front, wide','Voltkit with the box, Pyranda, Mossloth; the door left','CLOSED, and the door opens all the same.','"Nobody opened it. Don\'t go in!"',
 {'Voltkit':('door opens by itself 1.3, bell 1.5; SMALL NAMED JUMP: they have come in through that door',dict(x=9.6,y=-2,on='floor',face='oven',pose='on tiptoe, one foot up')),
 'Pyranda':('the same',dict(x=10.6,y=-2.1,on='floor',face='oven',pose='on tiptoe behind Voltkit',eyes='all round')),
 'Mossloth':('the same',dict(x=11.6,y=-2,on='floor',face='oven',pose='walks')),'box':('on its head',dict(x=9.6,y=-2)),'bag':('in its paws',dict(x=10.6,y=-2.1))})
shot('4',A+', wide, the whole room','all three, small; bench, cakes, door at the right','They look for somebody.','"Nobody here. And so many cupboards."',
 {'Voltkit':('tiptoes to 1.6, stops',dict(x=8.0,pose='stands')),'box':dict(x=8.0),'Pyranda':('tiptoes to 1.6',dict(x=9.0,pose='stands close to Voltkit',eyes='on Voltkit')),'bag':dict(x=9.0),'Mossloth':('walks, last',dict(x=10.6,pose='stands'))})
shot('5',A+', near','Voltkit, Pyranda','It explains the job, because Pyranda asks with its face.','"Easy? I don\'t believe it."',
 {'Voltkit':('turns to us 0 to 0.1; arm out on "Count the doors", down by the end',dict(face='sacks',eyes='shut, smiling',mood='sure of itself')),'box':dict(pose='9, lid shut, tilted a little')})
shot('6',A+', wider, to the door','Voltkit, Pyranda, Mossloth at the right edge; two lamps','Two lamps go out behind them, and only Pyranda notices.','"Somebody else is in here."',
 {'Voltkit':('walks on',dict(x=7.6,face='oven',pose='walks')),'box':dict(x=7.6),'Pyranda':('ears drop, head turns 0.9; one step after Voltkit, backward',dict(x=8.5,face='door',pose='stands, ears down',eyes='on the dark lamps',mood='afraid, brows up in the middle')),'bag':dict(x=8.5),
 'light':('lamps out 0.3 to 0.8 and 1.1 to 1.5',dict(pose='two lamps by the door dark, the rest warm'))})
shot('7',A+", near, on Pyranda's face",'Pyranda, the tip of Voltkit\'s tail','It holds on to its friend, and asks what it has long wanted to know.','"Good question!"',
 {'Pyranda':('head comes back, one paw closes on the tail 0 to 0.3',dict(face='oven',paws="left: round Voltkit's tail; right: round the bag",eyes='on Voltkit')),'Voltkit':('its tail is held: it stops',dict(pose='stands, one foot forward'))})
shot('8','from above, over the floor before the bench; oven = left, cupboards = up','Voltkit, box, Pyranda','It has an answer to everything, only not to this.','"It didn\'t think about that!"',
 {'Voltkit':('walks through; the tail slips out of the paw 1.4',dict(x=7.0,pose='walks, one foot in the air',eyes='open, ahead')),'box':dict(x=7.0),'Pyranda':('stops dead in the pause 1.4, ears down',dict(face='sacks',pose='stands',paws='both round the bag',eyes='on Voltkit\'s back')),
 'Mossloth':('NEW, heard: two slow steps, off right',dict(x=9.8))})
shot('9',A+', near','Voltkit, box','It has no answer. So it takes one.','"It has no idea!"',
 {'Voltkit':('turned to us; stars out 0.2, three dots, back on "Yes"; foot in the air until then, then down',dict(face='sacks',pose='stands',eyes='to us, stars back',mood='big grin'))})
shot('10',A+', wide','all three; behind them, on the cupboards, the shadow','Something chops. They dare not look round.','"BEHIND you! Turn round!"',
 {'Voltkit':('grin to 0.2, then freezes',dict(pose='stands stiff',eyes='straight ahead, wide; NOT on the shadow, it is behind them',mood='frozen')),
 'Pyranda':('puts the bag down on the floor 0.3, takes tail and paw 0.6',dict(x=8.0,y=-1.9,pose='pressed between the two',paws="left: Voltkit's tail; right: Mossloth's left paw",eyes='straight ahead, wide')),
 'Mossloth':('is pulled in by the paw, 0.4 to 0.7',dict(x=8.9,y=-1.8,face='sacks',pose='stands',paws="left: in Pyranda's; right: hangs",eyes='half open, ahead')),
 'bag':('put down in sight',dict(x=7.5,y=-2.5,on='floor',pose='stands, full')),
 'light':('the shadow grows by a third with each chop, 0.3, 1.4, 2.5',dict(pose="two lamps dark; Cindrake's light from behind the cake; on the cupboards behind them a huge shadow, arm up"))})
shot('11',A+', from above','all three, bag','It has heard enough to be sure.','"It didn\'t even look properly!"',
 {'Voltkit':('NEW: eyes slide back over its shoulder for 0.2, then ahead again; whisper; knees knock',dict(eyes='from the corner toward the wall, then ahead',mood='sure, and scared'))})
shot('12',A+", near",'Mossloth; Pyranda\'s ear and tail at the left edge','The only one that looks properly.','"A spoon?!"',
 {'Mossloth':('NEW: turns its head to the wall 0 to 0.35, squints, says it',dict(face='cupboards',eyes='squinting, on the shadow'))})
shot('13',A+', the bench, the big cake','the shadow, then Cindrake','It heard whispering and comes to see.','"It is tiny!"',
 {'light':('the shadow shrinks 0 to 0.8; NEW: the two dark lamps come back with a small _tink_ 0.9, all seems well',dict(pose='lamps warm; fire from the oven')),'Cindrake':('steps out from behind the cake 0.9, stops 1.5',dict(x=5.7,y=-.6,on='bench',face='door',pose='stands',paws='right: spoon, forward; left: hangs',eyes='on the three',mood='cross, brows down')),'spoon':dict(x=5.7,y=-.6),
 'Voltkit':('heard as it steps out, 1.0: one small step back, away from it',dict(x=7.4)),'box':dict(x=7.4)})
shot('14',A+', near','Cindrake','It has waited a month for its butter.','"It is the baker!"',
 {'Cindrake':('turns to us; spoon stabs at "LATE", then points at the box',dict(face='sacks',paws='right: spoon, pointing at the box; left: at its hip',eyes='on the box'))})
shot('15',A+', near','Voltkit, box','Work! It knows this one.','"They talk past each other."',
 {'Voltkit':('chest out on "Delivery"',dict(face='oven',pose='stands, chest out',paws='both open',eyes='stars, on Cindrake, up left',mood='proud')),
 'Pyranda':("lets go of the tail at the cut; NEW: at the right edge a brown paw takes the bag off the floor, 1.0 to 1.5",dict(x=8.8,pose='stands',paws='both round the bag',eyes='on Cindrake',mood='a little calmer')),'bag':dict(x=8.8,y=-1.9,on="Pyranda's paws",pose='full of nuts'),
 'Mossloth':("its paw is free again",dict(x=9.6,paws='both hang to the floor',face='oven',eyes='half open, on Cindrake'))})
shot('16',A+', near','Cindrake, big cake','It wants its butter and says anything to get it.','"It didn\'t even listen."',
 {'Cindrake':('spoon out to the oven 0.2, stays; eyes never go there',dict(paws='right: spoon, out to the left, to the oven; left: at its hip',eyes='on the box',mood='greedy')),
 'Voltkit':('NEW, heard under "Gimme!": quick feet and a hop onto wood',dict(x=6.7,y=-.6,on='bench',face='door',pose="kneels behind the box's oven end",paws='one at each end of the box, on its head',eyes='on the box',mood='eager')),'box':dict(x=6.7,y=-.6)})
shot('17',A+', near','Voltkit, box, Mossloth','Heavy thing, down with it. And Mossloth needs something to lean on.','"That box is just right for a nap."',
 {'box':('down on the bench in sight 0.4',dict(x=7.5,on='bench',face='number to the sacks side',pose='still, 9, lid shut')),'Voltkit':dict(paws='both flat on the box',eyes='shut, smiling'),
 'Mossloth':("walks in from the right, turns, sits down 1.0",dict(x=8.2,y=-1.3,face='door',pose="sits, back against the box's door end",eyes='half open, ahead'))})
shot('18','B: from the door side, looks to the oven. Sacks = picture left, cupboards = right','Pyranda from behind, Mossloth, box, two yellow ears over the lid, a bit of flame by the cake, the oven','It counts, as it was told to.','"The last one is... the oven!"',
 {'Pyranda':('counts 0.3, 0.7, 1.1, 1.5',dict(x=9.6,y=-2.0,face='oven',paws='left: round the bag; right: pointing at the oven',eyes='on the oven',mood='it dawns on it, brows up')),'bag':dict(x=9.6,y=-2.0,on="Pyranda's left arm")})
shot('19',A+', near','Pyranda, before the bench; behind it Voltkit passes','Somebody has to say it.','"Poor thing. It is right!"',
 {'Pyranda':('turns to us; the counting paw sinks on "Um"; NEW: takes a small step back at the end',dict(x=10.6,y=-2.2,face='sacks',paws='left: round the bag; right: on the bag',eyes='to us, then on the oven',mood='uneasy, brows up in the middle')),'bag':dict(x=10.6,y=-2.2),
 'Voltkit':("NEW: hops down and trots past behind Pyranda from left to right, only ears and goggles, 1.2 to 2.2: it makes room for the baker",dict(x=9.7,y=-1.4,on='floor',face='oven',pose='stands',paws='both hang, empty',eyes='on Cindrake',mood='pleased'))})
shot('20',A+', near','Cindrake','For it the case is clear.','"It wants to BAKE the box!"',
 {'Cindrake':("eyes on Pyranda, then shut; spoon wide on \"BAKING\"; NEW: in the last 0.3 it goes down on its knees toward the box, out of the picture to the right",dict(x=6.7,face='door',pose="kneels at the box's oven end",paws='right: spoon in its fist, resting on the end; left: flat on the end',eyes='shut',mood='joy')),'spoon':dict(x=6.7),
 'Pyranda':('off',dict(face='oven',eyes='on the oven'))})
NAME='ep2-01-20'
MAPS=[('3 to 9',['3','4','5','6','7','8','9']),('10 to 20',['10','11','12','13','14','15','16','17','18','19','20'])]
