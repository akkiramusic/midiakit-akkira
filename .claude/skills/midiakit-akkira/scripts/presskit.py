"""Atualiza o presskit que o site oferece para baixar.
Uso: python presskit.py release                       (copia o release do site para dentro do zip)
     python presskit.py foto "C:/caminho/foto.jpg" akkira-est4
     python presskit.py lista"""
import html, io, os, re, sys, zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]; Z = RAIZ/'assets/presskit-akkira.zip'
def grava(nome, dados):
    tmp = Z.with_suffix('.tmp')
    with zipfile.ZipFile(Z) as a, zipfile.ZipFile(tmp, 'w') as b:
        for i in a.infolist():
            if i.filename != nome: b.writestr(i, a.read(i.filename))
        b.writestr(nome, dados)
    os.replace(tmp, Z); print('Atualizado no presskit:', nome)
o = sys.argv[1] if len(sys.argv) > 1 else ''
if o == 'release':
    s = (RAIZ/'index.html').read_text(encoding='utf8'); d = re.search(r'id="rel-texto">(.*?)</div>', s, re.S)[1]
    t = [html.unescape(re.sub(r'<[^>]+>', '', x)).strip() for x in re.findall(r'<p[^>]*>(.*?)</p>', d, re.S)]
    if not t: sys.exit('Nao achei o texto do release no index.html')
    grava('AKKIRA/release.txt', '\n\n'.join(t).encode('utf-8-sig'))
elif o == 'foto' and len(sys.argv) == 4 and re.fullmatch(r'[a-z0-9-]+', sys.argv[3]):
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(sys.argv[2])).convert('RGB'); im.thumbnail((3000, 3000), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=90); grava(f'AKKIRA/fotos/{sys.argv[3]}.jpg', b.getvalue())
elif o == 'lista':
    with zipfile.ZipFile(Z) as a:
        for i in a.infolist(): print(i.filename, f'{i.file_size/1e3:.0f} KB')
else: sys.exit(__doc__)
