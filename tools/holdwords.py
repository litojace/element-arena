"""holdwords.py: hold two-syllable words together in chapter 5's Vietnamese lines."""
import re
P='wt-comic/apps/client/src/i18n/areas/story/c5-vi.ts'
HOLD=[('dojo.flyWithMe','tỏa sáng'),('atrium.imFocusing','ĐANG tập trung|tập trung'),('atrium.imFocusing','ánh sáng'),
('pond.hiding','ánh sáng'),('atrium.halt','ánh sáng'),('dojo.soPretty','ánh sáng'),
('opening.stillSkipping','phun nước'),('opening.stillSkipping','canh chừng'),('photo.autograph','đánh thức'),
('night.leavesOne','giao lưu'),('doorstep.thatsMine','thấu kính'),('dojo.nightLight','đèn ngủ'),
('shade.polishedDaily','pha lê'),('shade.wholeShell','đánh bóng'),('opening.astrabun','bữa sáng'),
('night.yourFace','gương mặt'),('dojo.wakeItUp','gọi dậy'),('shade.scaredOfASmudge','người ta'),
('opening.ourKeeper','mặt trời'),('shade.scaredOfASmudge','mức đó'),('night.leavesOne','một đứa'),('dojo.soPretty','ĐẸP ơi là đẹp'),
('window.shine','người ta'),('atrium.aLittle','một chút'),('opening.ourKeeper','Thú Giữ Nốt')]
s=open(P,encoding='utf-8').read()
for key,word in HOLD:
    word=word.split('|')[-1]
    m=re.search(r'"story\.ch5\.'+re.escape(key)+r'":\s*"((?:[^"\\]|\\.)*)"',s); assert m,key
    old=m[1]; new=old.replace(word,word.replace(' ','\\u00a0'))
    if new==old: assert word.replace(' ','\\u00a0') in old,(key,word); continue
    s=s[:m.start(1)]+new+s[m.end(1):]
open(P,'w',encoding='utf-8').write(s)
