# Mapa do site · seção por seção (`index.html`)

Na ordem da página. Procure pelo `id` ou pela classe.

| Seção | Onde | O que tem | Como mudar |
|---|---|---|---|
| Entrada | `.entrada` | Filmadora 3D que abre, grava e vira a hero. Um toque pula | Desenhada em shader no `app.js`. Não precisa mexer |
| Topo | `.topo` | Logo, contador de gravação, menu com 10 links | Seção nova ou removida: ajuste também `<nav id="menu">` |
| Abertura | `#inicio` | Vídeo do elevador, logo, "Mídia kit 2027", estilos, residência | Textos em `.ab-base`. O ano também está no `<title>`, no `og:title` e no rodapé |
| Release | `#release` | Foto, texto, "Copiar release"; no celular aparece um parágrafo e "Ver mais" | Texto em `#rel-texto`. Foto: `assets/fotos/est3.webp` e `est3-p.png` |
| Frase | `.frase` | "Groove, emoção e intensidade" | Cada `<span>` é uma linha. Mude também o `aria-label`. Não ponha rótulo acima |
| Números | `#numeros` | #3 grande em pontos e película com #8, #35, +10K e +3K | Película: `<div class="qd">`, com `data-conta`, foto em `--img` e enquadramento em `--pos`. O #3 grande é escrito no `app.js`: procure `fillText("#3"` (3 vezes) e mude também o `aria-label` |
| Lançamentos | `#lancamentos` | Overdrive (#3) e Your Heart (#8 e #35) com capa, selo, ano e player | `data-ouvir` é o código da faixa no Spotify: em `open.spotify.com/track/XXXX`, o `XXXX`. Capa: `assets/capas/nome.webp` e `nome-p.png`, com o nome em `data-foto` |
| Na pista | `#pista` | 9 vídeos em tela cheia e índice de 01 a 09 | Lista `drops` no `config.js`. O índice se monta sozinho |
| Flexibilidade | `#flexibilidade` | Peak time e warm-up, sonoridades, 3 sets do YouTube | Se mudar a quantidade de sonoridades, ajuste no `app.js` a lista `ONDA` (uma onda para cada) e o `% 3` do `poseSom` |
| Dividiu palco com | `#palcos` | Residência, warm-ups, nomes e slider com Fatsync e LouLou Players. Vídeos do dia a dia passam atrás | Ver a tabela do `SKILL.md` |
| Parceria | `#parceria` | 4 cards com desenhos de pontos | Só o texto do `<p>`. Desenhos em `FORMA`, no `app.js` |
| Fotos | `#fotos` | Galeria de 8 fotos que trocam com a rolagem e "Baixar presskit" | Um `<figure class="ft v|h">` por foto. Alterne estúdio e palco e evite poses parecidas em seguida |
| Redes | `#redes` | Instagram, Spotify, YouTube, SoundCloud e TikTok ligados à roda-gigante | Troque o `href` e o @ visível |
| Booking | `#booking` | WhatsApp, e-mail e rodapé | O link sai do `config.js`; o número e o e-mail visíveis estão no `index.html` |

## Contatos e links oficiais

- WhatsApp: (43) 98413-3160 · E-mail: akkiramusic@gmail.com
- Instagram: https://www.instagram.com/akkiramusic/
- Spotify: https://open.spotify.com/intl-pt/artist/4gQBckYwxhmQ08gbOsOpoN
- YouTube: https://www.youtube.com/@AKKIRADJ
- SoundCloud: https://soundcloud.com/akkira-music-704408255
- TikTok: https://www.tiktok.com/@akkiramusic

## Dados do artista (dezembro de 2026)

- Indie Tech, Tech House, Indie Dance. Londrina, PR. Residente da 2800 Music Club.
- "Overdrive", com Lmore (Digital Empire Records, 2026): #3 Hype Mainstage no Beatport.
- "Your Heart", com Benicci (Black Roulette Records, 2025): #8 Hype Indie Dance e #35 Indie Dance geral no Beatport.
- Mais de 10 mil seguidores novos no Instagram em um ano e mais de 3 mil inscritos no YouTube.

## Japonês usado

録音 gravação · 音楽 música · 低音 graves · 音量 volume · 新曲 música nova · 曲 música · 再生 tocar · 音色 timbre · 演奏 apresentação · 合奏 tocar em conjunto · 余韻 ressonância · 聴く ouvir · 次の曲 próxima música · 拍 batida

## Detalhes que costumam pegar

- Títulos com a classe `t` são quebrados letra por letra pelo `app.js`. Escreva texto simples dentro deles, sem outras tags.
- `data-tom="claro"` ou `"escuro"` diz ao menu do topo qual cor usar sobre aquela seção.
- Os sets abrem no YouTube porque o player embutido foi recusado nos testes.
- `og:image`, `og:url` e `canonical` apontam para www.akkiramusic.com.br.
