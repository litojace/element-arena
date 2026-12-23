"""hold.py <lines.tsv> <words.ts> [--write]: chapter 6's Vietnamese compounds that a bubble splits over two lines, held with \\u00a0."""
import re,sys
WORDS="""gan dạ|bốn mươi|đánh nhau|dập tắt|tàn lửa|Thú Giữ Nốt|tụi mình|hôm qua|nhảy múa|hồi hộp|lịch sự|Tiếng Ngân|chập chờn|vênh váo|lúc nào|khi nào|bắt đầu|lần nữa|điều ước|một m-mình|một mình|nhìn thấy|bạn ấy|bên dưới|ngôi làng|cầu thang|giao lưu|bầu trời|bóng tối|lễ hội|dũng cảm|thế giới|Xin lỗi|bao giờ|ngọn lửa|can đảm|núi lửa|lồng đèn|cây cầu|mặt trời|ánh sáng|một chút|người ta|ngày mai|hôm nay|đêm nay|cú bổ nhào|bổ nhào|lư lửa|nguội ngắt|đêm đó|bằng lòng|cả làng|lời chào|mọi người|chuyến đi|đi kiếm|ưu tiên|đầu tiên|cuối cùng|nướng bánh|canh chừng|trước hết""".split("|")
tsv,ts=sys.argv[1:3]; src=open(ts,encoding="utf-8").read()
entries=[(m[1],m[2],m.start(2),m.end(2)) for m in re.finditer(r'"(story\.[^"]+)":\s*"((?:[^"\\]|\\.)*)"',src)]
plain=lambda t:re.sub(r"\s+"," ",t.replace("\\u00a0"," ").replace("\u00a0"," ").replace('\\"','"')).strip()
edits={}
for l in open(tsv,encoding="utf-8"):
    text=l.rstrip("\n").split("\t")[3]
    if " / " not in text: continue
    for w in WORDS:
        syl=w.split(" ")
        pat=r"(?<!\w)"+r"( / | |\u00a0)".join(map(re.escape,syl))+r"(?!\w)"
        for m in re.finditer(pat,text,re.I):
            if " / " not in m.groups(): continue
            hit=[e for e in entries if plain(e[1])==plain(text.replace(" / "," "))]
            if not hit: print("NO KEY",w,text); continue
            for e in hit: edits.setdefault(e[0],set()).add(m[0].replace(" / "," ").replace("\u00a0"," "))
for k in sorted(edits): print(k,sorted(edits[k]))
if "--write" in sys.argv:
    for k,v,a,b in reversed(entries):
        for w in edits.get(k,()):
            v=re.sub(r"( |\\u00a0)".join(map(re.escape,w.split(" "))),lambda _:"\\u00a0".join(w.split(" ")),v)
        src=src[:a]+v+src[b:]
    open(ts,"w",encoding="utf-8").write(src)
