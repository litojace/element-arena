from PIL import Image,ImageDraw,ImageFilter
D='apps/client/src/story/comic/scenery/painted/'
im=Image.open(D+'heights-deck.webp').convert('RGBA'); X,Y=1180,520; K=5
# the near turn's inner edge, left to right, then the coil's outline back (5x, from X,Y)
inner=[(432,128),(470,139),(540,153),(620,165),(700,173),(800,179),(900,181),(1000,181),(1120,180),(1220,176),(1310,169),(1390,159),(1450,147),(1500,134),(1516,122)]
outer=[(1560,112),(1604,130),(1612,200),(1605,300),(1560,352),(1420,405),(1250,445),(1050,470),(850,476),(650,463),(500,432),(390,385),(352,340),(350,210),(358,128),(385,112)]
m=Image.new('L',(1700,500),0); ImageDraw.Draw(m).polygon(inner+outer,fill=255); m=m.filter(ImageFilter.GaussianBlur(2.2)).resize((340,100),Image.LANCZOS)
c=im.crop((X,Y,X+340,Y+100)); c.putalpha(m); b=c.getbbox(); c=c.crop(b); print('box',X+b[0],Y+b[1],X+b[2],Y+b[3])
x0,y0,x1,y1=X+b[0],Y+b[1],X+b[2],Y+b[3]; print('x',(x0+x1)/2/28.8,'bottom',(720-y1)/7.2,'height',(y1-y0)/7.2)
c.save(D+'heights-coil-rim.webp',quality=90)
