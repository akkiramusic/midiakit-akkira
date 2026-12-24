"""Prepara uma foto para o site: nome.webp e nome-p.png (versao em pontos, no azul do site).
Uso: python foto.py "C:/caminho/foto.jpg" nome [--capa]"""
import re, sys
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parents[4]
BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,
         3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21]

def pontos(im, w):
    cor = re.search(r'--azul:#([0-9a-fA-F]{6})', (RAIZ/'estilo.css').read_text(encoding='utf8'))[1]
    azul = [int(cor[i:i+2], 16) for i in (0, 2, 4)]
    c = ImageOps.autocontrast(im.convert('L').resize((w, round(im.height*w/im.width)), Image.LANCZOS), cutoff=1)
    p, o = c.load(), Image.new('P', c.size)
    o.putpalette(azul + [246, 248, 250]); q = o.load()
    for y in range(c.height):
        for x in range(c.width):
            q[x, y] = 1 if p[x, y]/255 > BAYER[(y % 8)*8 + x % 8]/64*.96 + .02 else 0
    return o

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--capa']; capa = '--capa' in sys.argv
    if len(a) != 2 or not re.fullmatch(r'[a-z0-9-]+', a[1]): sys.exit(__doc__ + '\nO nome so pode ter letras minusculas sem acento, numeros e hifen.')
    im = ImageOps.exif_transpose(Image.open(a[0])).convert('RGB'); pasta = RAIZ/'assets'/('capas' if capa else 'fotos')
    if (pasta/f'{a[1]}.webp').exists(): print('Aviso: substituindo', a[1], '(a anterior continua no historico do git)')
    if capa and im.width != im.height: im = ImageOps.fit(im, (min(im.size),)*2, Image.LANCZOS); print('Aviso: a capa nao era quadrada e foi cortada no centro. Confira.')
    lado = 900 if capa else 1300 if im.height > im.width else 1700
    m = im if im.width <= lado else im.resize((lado, round(im.height*lado/im.width)), Image.LANCZOS)
    m.save(pasta/f'{a[1]}.webp', quality=82); pontos(im, 480 if capa else 640).save(pasta/f'{a[1]}-p.png', optimize=True)
    print('Criados:', pasta/f'{a[1]}.webp', 'e', f'{a[1]}-p.png', m.size)
