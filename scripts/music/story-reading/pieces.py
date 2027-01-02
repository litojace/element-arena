"""The reading music of chapters 2 to 7 and the finale, as scores.
Each is at home on its own Keeper's note (RE, MI, FA ... DO), all in the
scale of C, so every Keeper's note fits every piece. beats: a bar's;
bpm: beats a minute; order: sections of 8 bars; `tune`: note/beats."""
P={}
P['c2']=dict(name='Tide\'s Out',beats=6,bpm=150,order='AABACABC',inst=dict(arp=46,bass=32,pad=89,lead=24,lead2=73),
 arp=[(0,0,50),(1,1,36),(2,2,40),(3,3,46),(4,2,36),(5,1,34)],bassat=[(0,5.5)],swing=0,
 A=('Dm7 G Dm7 G Fmaj7 C Em7 Am7','D4/3 F4/2 A4/1 | B4/4 A4/2 | A4/3 F4/2 E4/1 | D4/6 | F4/3 A4/2 C5/1 | G4/4 E4/2 | G4/3 F4/2 E4/1 | E4/6'),
 B=('Fmaj7 G Am7 Em7 Fmaj7 C G Dm7','r/1 A4/2 C5/3 | B4/4 G4/2 | r/1 C5/2 B4/3 | G4/6 | r/1 A4/2 G4/3 | E4/4 G4/2 | F4/2 E4/2 D4/2 | D4/6'),
 C=('Dm7 Am7 Fmaj7 G Dm7 Am7 Fmaj7 G','F4/6 | E4/6 | A4/4 G4/2 | D4/6 | F4/4 A4/2 | C5/6 | A4/3 F4/3 | G4/6'))
P['c3']=dict(name='Inkwell Gardens',beats=4,bpm=76,order='ABACBA',inst=dict(arp=45,bass=32,pad=89,lead=71,lead2=24),
 arp=[(0,0,50),(1,2,38),(1.5,1,34),(2,3,44),(3,2,38),(3.5,1,32)],bassat=[(0,1.2),(2.5,.8)],swing=.06,
 A=('Am7 Em7 Fmaj7 Em7 Am7 Dm7 Em7 Em7','r/1 A4/.5 C5/.5 B4/1 A4/1 | G4/1.5 E4/2.5 | r/1 F4/.5 A4/.5 G4/1 F4/1 | E4/4 | r/1 A4/.5 C5/.5 B4/1 A4/1 | F4/1.5 D4/2.5 | r/1 E4/1 G4/1 F4/1 | E4/4'),
 B=('Fmaj7 G Am7 Am7 Fmaj7 G Em7 Em7','A4/2 C5/1 A4/1 | B4/2 G4/2 | r/1 C5/1 B4/1 A4/1 | E4/4 | A4/2 C5/1 A4/1 | B4/1 A4/1 G4/2 | r/1 G4/1 F4/1 D4/1 | E4/4'),
 C=('Am7 Em7 Fmaj7 C Dm7 Am7 Em7 Em7','E4/4 | r/2 G4/2 | A4/3 G4/1 | E4/4 | r/2 F4/2 | E4/4 | r/2 D4/2 | E4/4'))
P['c4']=dict(name='The Drowsy Heights',beats=3,bpm=66,order='ABACABC',inst=dict(arp=46,bass=32,pad=89,lead=4,lead2=0),
 arp=[(0,0,42),(.5,1,32),(1,2,36),(1.5,3,38),(2,2,32)],bassat=[(0,2.8)],swing=0,
 A=('Fmaj7 G Fmaj7 Em7 Fmaj7 G Am7 C','A4/2 C5/1 | B4/3 | A4/2 E4/1 | G4/3 | F4/2 A4/1 | B4/2 D5/1 | C5/3 | G4/3'),
 B=('Dm7 Em7 Fmaj7 C Dm7 Em7 Fmaj7 Fmaj7','r/1 F4/1 A4/1 | G4/3 | r/1 A4/1 C5/1 | G4/3 | r/1 F4/1 E4/1 | D4/2 E4/1 | A4/3 | r/3'),
 C=('Am7 G Fmaj7 Fmaj7 Am7 G Fmaj7 G','E4/3 | D4/3 | C4/3 | r/3 | E4/3 | G4/3 | A4/3 | B4/3'))
P['c5']=dict(name='Prism Promenade',beats=4,bpm=96,order='AABACABC',inst=dict(arp=24,bass=32,pad=89,lead=26,lead2=73),
 arp=[(0,1,42),(0,2,40),(0,3,42),(1.5,1,34),(1.5,2,36),(1.5,3,38),(2.5,2,34),(2.5,3,36),(3.5,1,30),(3.5,3,32)],bassat=[(0,1.4),(2,1.8)],swing=0,
 A=('G Fmaj7 G Fmaj7 Am7 Dm7 C G','r/.5 D4/1 G4/1 A4/1.5 | C5/2.5 A4/1.5 | r/.5 B4/1 A4/1 G4/1.5 | F4/2.5 E4/1.5 | r/.5 E4/1 A4/1 B4/1.5 | C5/2.5 A4/1.5 | G4/1.5 E4/1.5 D4/1 | D4/4'),
 B=('Em7 Am7 Dm7 G Em7 Am7 Dm7 G','B4/3 G4/1 | C5/3 A4/1 | A4/1.5 F4/1.5 E4/1 | D4/4 | G4/1.5 A4/1.5 B4/1 | C5/3 B4/1 | A4/1.5 F4/2.5 | G4/4'),
 C=('Fmaj7 Fmaj7 C C Fmaj7 Fmaj7 Dm7 G','A4/4 | r/2 G4/2 | E4/4 | r/4 | A4/4 | r/2 C5/2 | A4/4 | B4/4'))
P['c6']=dict(name='Lumiwick\'s camp',beats=4,bpm=70,order='ABACBA',inst=dict(arp=25,bass=32,pad=89,lead=42,lead2=0),
 arp=[(0,0,46),(.5,2,34),(1,3,40),(1.5,1,32),(2,2,42),(2.5,3,36),(3,1,36),(3.5,2,30)],bassat=[(0,3.6)],swing=.04,
 A=('Am7 Fmaj7 C G Am7 Fmaj7 Em7 Am7','A3/1 C4/1 E4/2 | F4/1.5 E4/.5 C4/2 | G4/2 E4/2 | D4/4 | A3/1 C4/1 E4/2 | A4/1.5 G4/.5 F4/2 | E4/2 D4/2 | C4/1 B3/1 A3/2'),
 B=('Fmaj7 C G Am7 Fmaj7 C Dm7 Em7','A4/3 G4/1 | E4/4 | D4/2 G4/2 | E4/4 | A4/3 C5/1 | G4/4 | F4/2 A4/2 | G4/2 E4/2'),
 C=('Am7 Am7 Fmaj7 Fmaj7 C C G Em7','E4/4 | r/2 C4/2 | F4/4 | r/2 A4/2 | G4/4 | r/2 E4/2 | D4/4 | E4/4'))
P['c7']=dict(name='The Coilworks',beats=4,bpm=68,order='AABCAB',inst=dict(arp=4,bass=32,pad=89,lead=26,lead2=0),
 arp=[(0,0,40),(0,1,38),(0,2,38),(0,3,40),(1.5,2,30),(1.5,3,32),(2.5,1,34),(2.5,2,34),(2.5,3,36)],bassat=[(0,1.4),(2.5,1.3)],swing=.08,
 A=('Em7 Am7 Fmaj7 Em7 Em7 Am7 Fmaj7 G','r/1 B4/1.5 A4/.5 G4/1 | E4/4 | r/1 A4/1.5 C5/.5 A4/1 | B4/4 | r/1 B4/1.5 A4/.5 G4/1 | C5/2.5 A4/1.5 | A4/2 G4/1 E4/1 | D4/4'),
 B=('Am7 G Fmaj7 Em7 Am7 G Fmaj7 G','E4/1 A4/1 B4/2 | G4/4 | F4/1 A4/1 C5/2 | B4/4 | E4/1 A4/1 C5/2 | B4/2 G4/2 | A4/4 | B4/4'),
 C=('Em7 Fmaj7 Em7 Fmaj7 Am7 G Fmaj7 Fmaj7','G4/4 | r/2 A4/2 | B4/4 | r/4 | C5/4 | B4/4 | A4/4 | r/4'))
# The finale climbs the seven Keepers' notes, one a bar, and never sounds the eighth: the story tells that one itself.
P['finale']=dict(name='The Eighth Note',beats=4,bpm=66,order='ABACAB',inst=dict(arp=0,bass=32,pad=48,lead=24,lead2=73),
 arp=[(0,0,42),(.5,1,32),(1,2,36),(1.5,3,38),(2,2,36),(2.5,1,32),(3,3,36),(3.5,2,30)],bassat=[(0,3.8)],swing=0,
 A=('C G Am7 Fmaj7 C/E Fmaj7 G C','C4/3 E4/1 | D4/3 G4/1 | E4/3 A4/1 | F4/3 A4/1 | G4/3 E4/1 | A4/3 G4/1 | B4/2 A4/1 G4/1 | E4/4'),
 B=('Fmaj7 C Dm7 Am7 Fmaj7 C Dm7 G','A4/2 G4/2 | E4/4 | F4/2 E4/2 | C4/4 | A4/2 B4/2 | G4/2 E4/2 | F4/3 D4/1 | D4/4'),
 C=('Am7 Em7 Fmaj7 C Am7 Em7 Fmaj7 G','E4/4 | G4/4 | A4/3 G4/1 | E4/4 | C4/2 E4/2 | G4/4 | A4/4 | B4/4'))
