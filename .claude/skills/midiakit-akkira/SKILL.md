---
name: midiakit-akkira
description: Contexto completo do mídia kit (landing page) do DJ AKKIRA, de Londrina, no ar em www.akkiramusic.com.br. Use sempre que ele pedir para mudar, ajustar, corrigir ou atualizar qualquer coisa do mídia kit ou do site, como textos do release, números e posições no Beatport, lançamentos, vídeos de Na pista, sets do YouTube, nomes com quem dividiu palco, fotos, presskit, redes, booking, WhatsApp, cores, layout no celular ou publicar a nova versão. Também quando ele disser "midiakit", "mídia kit", "media kit", "press kit", "presskit", "meu site" ou "akkiramusic".
---

# Mídia kit AKKIRA · como trabalhar neste site

Você está ajudando o **AKKIRA** a ajustar o próprio mídia kit. Ele é DJ, não é programador: explique em português simples, faça você mesmo as mudanças no código e mostre o resultado antes de publicar.

É um site estático (HTML + CSS + JS puro, sem framework, sem build e sem bibliotecas). Tudo fica na raiz deste repositório:

- `index.html`: todo o conteúdo, seção por seção.
- `config.js`: WhatsApp, mensagem pronta, e-mail e a lista de vídeos de "Na pista".
- `estilo.css`: o visual. As cores ficam nas variáveis da linha `:root`, no topo.
- `app.js`: animações, fundos em shader, vídeos, slider, player.
- `leitura.js`: arquivo gerado, não edite (ver "Não mexer").
- `assets/`: `fotos`, `capas`, `drops` (vídeos de Na pista), `sets` (miniaturas do YouTube), `video` (abertura, fundos e encontros), `presskit-akkira.zip`, `og.jpg` (imagem da prévia do link).

**Antes de editar, leia `references/mapa-do-site.md`**: diz o que há em cada seção e onde mudar. Para foto ou vídeo novo, siga `references/fotos-e-videos.md`.

## Identidade (não quebrar)

- **Azul e branco**, só os tons das variáveis do `:root`. Nada de cor nova sem ele pedir. As exceções são as capas, as fotos e os vídeos.
- O mesmo azul também está escrito nos shaders do `app.js`, nos filtros do `index.html`, no ícone, na logo e nas imagens `-p.png`. Trocar só o CSS deixa o site com dois azuis: se ele quiser mudar a cor, avise que é uma mudança grande e troque em todos esses lugares.
- Fontes: **Inter Tight** nos títulos (letras que vão do fino ao grosso, com spray), **Courier Prime** nos textos pequenos, **Zen Kaku Gothic New** no japonês.
- **Japonês discreto**, sempre com palavras de música, nunca o nome dele. A fonte japonesa carrega só os caracteres já usados: ao pôr um caractere novo, acrescente-o no `&text=` do link da fonte, no topo do `index.html`.
- **Cantos retos** em tudo: botões, fotos, cards.
- **Elegante, nunca infantil.** Movimento sóbrio, grão e blur sutis.
- **Nunca cortar o rosto** dele em foto ou vídeo. Ajuste o enquadramento (`object-position`, `--pos`) e confira no computador e no celular.
- **Fotos sem legenda.** Só o slider de "Dividiu palco com" leva nome.
- **Efeito nunca passa por cima** de texto, foto ou vídeo.
- **Sem flash branco** na galeria de fotos: ele pediu para tirar. O glitch rápido na troca fica.
- Grafia: **AKKIRA**, **Lmore** (na capa, LMØRE), **Benicci**, **Fatsync**, **LouLou Players**, **Mila Journée**, **Victor Lou**, **Sterium**, **Juicce**, **Viot**, **2800 Music Club** ("residente **da** 2800").

## Pedidos mais comuns

| Pedido | Onde |
|---|---|
| WhatsApp, mensagem pronta ou e-mail | `config.js`, e também o texto visível em `#booking` no `index.html` |
| Release | `#rel-texto` no `index.html`. O botão "Copiar release" copia dali. Depois rode `python .claude/skills/midiakit-akkira/scripts/presskit.py release` para atualizar o texto dentro do presskit |
| Seguidores, inscritos, posições | `#numeros`: mude o número **duas vezes**, em `data-conta="10"` e entre as tags. As posições se repetem em `#lancamentos` e no release |
| Novo lançamento | Copie um `<article class="faixa">` em `#lancamentos`. Alterne: um com `data-tom="claro"`, outro com a classe `inv` e `data-tom="escuro"` |
| Vídeo novo em Na pista | `scripts/drop.py`, ver `references/fotos-e-videos.md` |
| Set novo do YouTube | Copie um `<a class="set">` em `#flexibilidade`, troque link, nome, estilo e duração, e salve a miniatura em `assets/sets/` |
| Nome novo em "Dividiu palco com" | Um `<li>` na lista de `#palcos` |
| Vídeo novo com um artista | Um `<figure class="pa-v">` e um `<button>` em `.pa-nav`, na mesma ordem; no nome da lista, `data-v` com a posição (0, 1, 2...) |
| Foto da galeria | `#fotos`: `class="ft v"` para foto em pé e `class="ft h"` para deitada |
| Redes | `#redes`, links com classe `no` |

## Não mexer sem necessidade

- **`leitura.js`, `assets/video/abertura.mp4` e `roda.mp4`**: as marcações da abertura ("groove", "emoção") e as linhas das redes seguem posições medidas quadro a quadro nesses dois vídeos. Trocar um deles deixa as marcações fora do lugar. Se ele quiser outro vídeo de abertura, explique isso e sugira falar com a Lili.
- **O motor WebGL do `app.js`** (`gl()` e o contexto único `M`): todos os fundos usam um só contexto 3D. Não crie outro `getContext("webgl")`.
- **Todo `<video>` visível precisa de um `filter` no CSS** (pode ser `saturate(.99)`). Sem isso, alguns computadores com Chrome perdem os fundos animados.
- **O intervalo mínimo de 0,42 s** entre as trocas de foto evita efeito de estrobo.

## Conferir antes de publicar

1. Rode `python .claude/skills/midiakit-akkira/scripts/servidor.py` e abra http://localhost:4194. Use este e não o `http.server`, que não deixa avançar os vídeos. No Mac, o comando é `python3`.
2. Veja a seção alterada no computador (1440 px) e no celular (390 e 360 px). Nada pode ficar cortado na direita.
3. Confira se o console do navegador está sem erros.
4. Se mexeu em vídeo, abra com som. Se mexeu no release, teste "Copiar release" e, no celular, "Ver mais".
5. Mostre como ficou e **só publique depois do ok dele**.

## Publicar

A Vercel publica sozinha a cada envio para a branch `main` deste repositório:

```bash
git pull
git add -A
git commit -m "Descrição curta do que mudou"
git push
```

Em 1 a 2 minutos está em https://www.akkiramusic.com.br. Confira abrindo o endereço. Se saiu algo errado, no vercel.com, em Deployments, escolha a versão anterior e use **Instant Rollback**.

Não vão para o site: `.claude/` e `CLAUDE.md` (estão no `.vercelignore`). Este repositório pode ser público: nunca salve senha, contrato ou cachê nele.

## Jeito de trabalhar com ele

- Uma mudança por vez. Se o pedido for vago ("deixa mais vivo"), diga o que entendeu antes de fazer.
- Ele costuma mandar prints: ache a seção pelo título e corrija só aquilo.
- Nunca invente número, posição em chart, data ou nome. Se faltar, pergunte.
- Nunca apague seção, foto ou vídeo sem ele confirmar.
- Ao terminar, diga em uma ou duas frases o que mudou e se já está no ar.
