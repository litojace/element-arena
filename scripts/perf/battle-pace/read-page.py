import json,sys
R=[json.loads(l) for l in open(sys.argv[1])]
keys=['Commit','Paint','Layerize','UpdateLayer','RasterizerTaskImpl::RunOnWorkerThread','RasterTask','LocalFrameView::UpdateStyleAndLayout','UpdateLayoutTree','Layout','PrePaint','Display::DrawAndSwap','DirectRenderer::DrawFrame','SoftwareRenderer::DoDrawQuad','FunctionCall','GPUTask']
for r in sorted(R,key=lambda r:(r['mode'],r['court'],r['level'],r.get('far',''),r['tag'])):
    q=r['quads']; n=max(1,q['frames']); fr=dict((k,v) for k,v in r['raf']); T=r['trace']; f=T.get('Display::DrawAndSwap',[1,0])[0]; L=[x for x in r['layers'] if x['draws']]
    print(f"{r['tag']:4}{r['level']:7}{r['mode']:6}far={r.get('far',''):5} layers {len(L):3} area {sum(x['w']*x['h'] for x in L)/418810:5.2f} | tiles/frame {q['tiles']/n:5.1f} area {q['area']/n/418810:5.2f} scr mem {q['mem']/n/1e6:5.1f}MB anims {len(r['page']['anims'])} | game frames {max(fr.values())} swaps {f} |", ' '.join(f"{k.split('::')[-1][:14]}={T[k][0]}/{T[k][1]:.0f}ms" for k in keys if k in T))
