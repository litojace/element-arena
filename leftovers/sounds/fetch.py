import re,sys,subprocess,os,html,urllib.parse
D=sys.argv[1]
for slug in sys.argv[2:]:
    page=subprocess.run(["curl","-sL","--max-time","40",f"https://opengameart.org/content/{slug}"],capture_output=True,text=True).stdout
    t=re.search(r"<title>(.*?)</title>",page,re.S); 
    lic=re.findall(r"license-name'?\"?>\s*([^<]+)<",page)
    au=re.search(r"field-name-author-submitter.*?<a [^>]*>([^<]+)</a>",page,re.S)
    files=sorted(set(re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+\.(?:zip|ogg|wav|flac|mp3|7z|rar))"',page)))
    print(f"## {slug} | {html.unescape(t.group(1).strip()) if t else '??'} | LIC {lic} | BY {au.group(1) if au else '?'} | {len(files)} files")
    if [l.strip() for l in lic]!=["CC0"]: print("   SKIPPED: not CC0 alone"); continue
    os.makedirs(f"{D}/{slug}",exist_ok=True)
    for u in files:
        name=urllib.parse.unquote(u.split("/")[-1]).replace("/","_"); p=f"{D}/{slug}/{name}"
        if not os.path.exists(p): subprocess.run(["curl","-sL","--max-time","120","-o",p,u])
        print("  ",name,os.path.getsize(p) if os.path.exists(p) else "MISSING")
