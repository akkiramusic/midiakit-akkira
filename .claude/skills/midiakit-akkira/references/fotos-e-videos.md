# Fotos e vídeos novos

Os scripts ficam em `.claude/skills/midiakit-akkira/scripts/` e rodam na raiz do repositório. Precisam de Python; os de imagem, também do Pillow (`python -m pip install pillow`); os de vídeo, do ffmpeg (Windows: `winget install Gyan.FFmpeg`; Mac: `brew install ffmpeg`). Se faltar algum, instale com a permissão dele. No Mac, use `python3`.

Guarde os originais fora do repositório. O GitHub recusa arquivos acima de 100 MB.

## Foto

```bash
python .claude/skills/midiakit-akkira/scripts/foto.py "C:/caminho/foto.jpg" est4
```

Cria `assets/fotos/est4.webp` e `est4-p.png`, a versão em pontos que aparece antes da foto no release. Para capa de lançamento (quadrada), acrescente `--capa`: vai para `assets/capas/`.

- Se a foto tiver marca do fotógrafo, enquadre sem ela no site e confirme com ele se pode usar.
- Escreva um `alt` descrevendo a foto.
- Para a foto entrar também no download: `python .claude/skills/midiakit-akkira/scripts/presskit.py foto "C:/caminho/foto.jpg" akkira-est4`.

## Vídeo de Na pista

```bash
python .claude/skills/midiakit-akkira/scripts/drop.py "C:/caminho/video.mp4" 30 --inicio 12 --centro 0.4
```

- `30`: número do arquivo. Use um que ainda não exista em `assets/drops/`. Não é o número que aparece no site.
- `--inicio`: segundo em que começa a prévia de 6 s.
- `--centro`: onde ele está na largura do quadro, de 0 (esquerda) a 1 (direita). É o recorte do celular.
- `--inicio-cel`: opcional, quando o celular precisa de outro trecho.

O script cria o completo com som (`c30`), a prévia (`p30`) e a do celular (`m30`) e imprime a linha para pôr em `drops`, no `config.js`. A ordem da lista é a ordem no site. **Olhe os dois `.jpg` criados e veja a prévia do celular inteira**: ele se mexe e o rosto pode sair do quadro.

Ao tirar um vídeo da lista, os arquivos continuam em `assets/drops/`. Só apague com o ok dele.

## Vídeo com outro artista (Dividiu palco com)

Corte curto, de 5 a 8 s, sem som:

```bash
ffmpeg -i entrada.mp4 -an -vf "scale=-2:960" -c:v libx264 -crf 25 -pix_fmt yuv420p -movflags +faststart assets/video/nome.mp4
ffmpeg -ss 1 -i assets/video/nome.mp4 -frames:v 1 -q:v 4 assets/video/nome.jpg
```

O espaço é quase quadrado no computador e deitado no celular: deixe os rostos no meio do quadro.

## Miniatura de set do YouTube

Baixe `https://i.ytimg.com/vi/CODIGO/maxresdefault.jpg` para `assets/sets/CODIGO.jpg`. O código vem depois de `v=` no link.
