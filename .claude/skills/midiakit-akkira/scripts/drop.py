"""Prepara um video de Na pista: completo com som, previa e previa do celular.
Uso: python drop.py "C:/caminho/video.mp4" 30 --inicio 12 --centro 0.4 [--inicio-cel 5]"""
import argparse, shutil, subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]; D = RAIZ/'assets/drops'
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('video'); p.add_argument('numero', type=int); p.add_argument('--inicio', type=float, default=5)
p.add_argument('--centro', type=float, default=.5); p.add_argument('--inicio-cel', type=float); p.add_argument('--trocar', action='store_true', help='substitui um numero que ja existe')
a = p.parse_args()
if not shutil.which('ffmpeg'): sys.exit('Falta o ffmpeg. Windows: winget install Gyan.FFmpeg | Mac: brew install ffmpeg')
if not Path(a.video).is_file(): sys.exit('Video nao encontrado: ' + a.video)
if not 0 <= a.centro <= 1: sys.exit('--centro vai de 0 a 1')
if (D/f'c{a.numero}.mp4').exists() and not a.trocar: sys.exit(f'O numero {a.numero} ja existe em assets/drops. Escolha outro ou use --trocar.')
X = ['-c:v', 'libx264', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', '24']
def ff(*x): subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, x)], check=True)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]))
c, pr, m = (D/f'{k}{a.numero}.mp4' for k in 'cpm')
print('Convertendo o completo (pode levar um ou dois minutos)...')
ff('-i', a.video, '-map', '0:v:0', '-map', '0:a:0?', '-vf', "scale='if(gt(iw,ih),1280,-2)':'if(gt(iw,ih),-2,1280)'", *X, '-crf', 26, '-maxrate', '1900k', '-bufsize', '3800k', '-c:a', 'aac', '-b:a', '128k', c)
t = dur(c); ini = [min(x, max(0, t-6)) for x in (a.inicio, a.inicio if a.inicio_cel is None else a.inicio_cel)]
ff('-ss', ini[0], '-t', 6, '-i', c, '-an', *X, '-crf', 24, pr)
ff('-ss', ini[1], '-t', 6, '-i', c, '-an', '-vf', f"crop='min(iw,ih*9/16)':ih:'max(0,min(iw-ow,iw*{a.centro}-ow/2))':0,scale=540:960:force_original_aspect_ratio=increase,crop=540:960", *X, '-crf', 26, m)
for f in (pr, m): ff('-ss', 1, '-i', f, '-frames:v', 1, '-q:v', 4, f.with_suffix('.jpg'))
print(f'Pronto: c{a.numero}, p{a.numero} e m{a.numero} em assets/drops ({c.stat().st_size/1e6:.1f} MB o completo).')
print(f'Ponha em drops, no config.js:  {{ n: {a.numero}, dur: "{int(t)//60}:{int(t)%60:02d}" }}')
