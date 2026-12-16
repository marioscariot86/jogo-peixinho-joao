"""Recria as duas páginas independentes usando apenas a biblioteca padrão."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
ASSETS = ROOT / 'assets'

def read(path):
    return path.read_text(encoding='utf-8')

def encode(path):
    return base64.b64encode((ASSETS / path).read_bytes()).decode('ascii')

def uri(path):
    mime = {'webp':'image/webp','png':'image/png','jpg':'image/jpeg','woff2':'font/woff2'}[path.split('.')[-1]]
    return 'data:' + mime + ';base64,' + encode(path)

def js(obj):
    return json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')

def render(page, destination):
    fish = json.loads(read(SRC / 'especies.json'))
    atlas = json.loads(read(SRC / 'pranchas.json'))
    bounds = {}
    for i, f in enumerate(fish):
        if f['id'] != i:
            raise ValueError('A ordem dos identificadores é permanente.')
        if page == 'revisao':
            f['photo'] = uri(f['photo'])
        else:
            if not f['done']:
                raise ValueError(f"Falta aprovar a ilustração de {f['name']}.")
            # As fotografias e os dados de revisão ficam só na página de comparação.
            fish[i] = {k: f[k] for k in ('id', 'name', 'zone', 'lure')}
        key, *box = f['art']
        width, height, _ = atlas[key]
        for x, y, w, h in [box, *f.get('extras', [])]:
            if not (0 <= x < x+w <= width and 0 <= y < y+h <= height):
                raise ValueError(f"Recorte inválido para {f['name']}.")
        bounds[i] = [key, box, *f.get('extras', [])]
    sheets = {}
    for key in dict.fromkeys(b[0] for b in bounds.values()):
        w,h,filename = atlas[key]
        sheets[key] = [w,h,uri(filename)]
    variables = dict(guide=js(fish),sheets=js(sheets),artBounds=js(bounds))
    if page == 'jogo':
        variables.update(font=uri('Baloo2.woff2'),reelSrc=js(uri('cenas/molinete.webp')),
                         backgrounds=js([uri('cenas/'+n+'.webp') for n in ('rio','mar','deque','areia','ocas','floresta','proa','jacare')]))
        for key, prefix in [('spoken','captura'),('namesOnly','nome')]:
            variables[key]=js([encode(f'sons/{prefix}-{i:02d}.mp3') for i in range(len(fish))])
    scripts = ['arte', 'barco', 'jogo'] if page == 'jogo' else ['arte', 'revisao']
    script = '\n'.join(read(SRC / (name+'.js')) for name in scripts)
    template = read(SRC / (page+'.html')).replace('__PACK_script__',script)
    html = re.sub(r'__PACK_(\w+?)__',lambda m:variables[m[1]],template)
    out = ROOT / destination
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(html,encoding='utf-8')
    print(destination,len(fish),'espécies,',len(bounds),'ilustrações')

if __name__ == '__main__':
    render('jogo','game/index.html')
    render('revisao','game/revisao/index.html')
