import json,sys
d=json.load(open(sys.argv[1]))
for k,v in d.items():
  dr=[l for l in v if l[4]]; print(k,'layers',len(v),'drawn',len(dr),'Mpx@2.8',round(sum(l[2]*l[3] for l in dr)*2.8125**2/1e6,1))
key=lambda l:(l[1],l[2],l[3])
c={key(l) for l in d['countdown'] if l[4]}
print('--countdown'); [print('  ',l[1][:90],l[2],l[3],l[6]) for l in d['countdown'] if l[4]]
print('--new in playing'); [print('  ',l[1][:90],l[2],l[3],'paints',l[5],l[6]) for l in d['playing'] if l[4] and key(l) not in c]
