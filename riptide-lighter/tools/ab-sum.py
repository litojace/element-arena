import json,sys
R=json.load(open(sys.argv[1]+'/ab.json')); n=len(R)
print(n,'cases; identical',sum(not r['any'] for r in R),'; worst differ',max(r['any'] for r in R),'px')
m=lambda f:sum(map(f,R))/n
print('paint ms over the empty court %.2f -> %.2f; js %.3f -> %.3f; area %.0f -> %.0f; vertices %.0f -> %.0f'%(m(lambda r:r['paint'][0]-r['paint'][2]),m(lambda r:r['paint'][1]-r['paint'][2]),m(lambda r:r['js'][0]),m(lambda r:r['js'][1]),m(lambda r:r['area'][0]),m(lambda r:r['area'][1]),m(lambda r:r['v'][0]),m(lambda r:r['v'][1])))
for r in sorted(R,key=lambda r:-r['over8'])[:int(sys.argv[2]) if len(sys.argv)>2 else 14]: print(r['name'],'differ',r['any'],'by more than 8:',r['over8'],'most',r['most'],'of',r['seen'])
