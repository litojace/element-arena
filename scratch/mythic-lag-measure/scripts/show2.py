import sys,json
for f in sys.argv[1:]:
    d=json.load(open(f))
    print(f"== {d['scene']} {d['vp']} {'GPU(SwiftShader Vulkan)' if d['gpu'] else 'software raster'} skin={d['skin']} st{d['stage']} pet={d['pet']} den={d['den']} frames={d['frames']}x{d['cycles']} canvases={d['info']['canvases']}")
    t=d['msPerFrame']; base=t['(all on)']
    print(f"{'off':40} {'wall':>7} {'script':>7} {'commit':>7} {'paint':>6} {'rendCPU':>8} {'gpuCPU':>7} | saves: script commit rendCPU gpuCPU")
    for v,r in t.items():
        print(f"{v[:40]:40} {r['wall']:7.2f} {r['script']:7.2f} {r['commit']:7.2f} {r['paint']:6.2f} {r['rendererCpu']:8.2f} {r['gpuCpu']:7.2f} | {base['script']-r['script']:6.2f} {base['commit']-r['commit']:6.2f} {base['rendererCpu']-r['rendererCpu']:6.2f} {base['gpuCpu']-r['gpuCpu']:6.2f}")
