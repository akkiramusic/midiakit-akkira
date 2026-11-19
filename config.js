/* Mídia kit AKKIRA · dados (fonte: Entrada/Midiakit atual PDF + Entrada/) */
window.SITE = {
  nome: "AKKIRA",

  whatsapp: {
    numero: "5543984133160",
    mensagem: "Olá! Quero consultar uma data com AKKIRA.",
  },

  contato: {
    email: "akkiramusic@gmail.com",
    web3formsChave: "",
    assunto: "Pedido de booking · AKKIRA",
  },

  frames: { total: 160, desktop: "assets/frames/desktop/f_{n}.webp", mobile: "assets/frames/mobile/f_{n}.webp" },

  numeros: [
    { prefixo: "#", valor: 3, rotulo: "Hype Mainstage", detalhe: "“Overdrive” com Lmore · Beatport 2026" },
    { prefixo: "#", valor: 8, rotulo: "Hype Indie Dance", detalhe: "“Your Heart” com Benicci · Beatport nov 2025" },
    { prefixo: "#", valor: 35, rotulo: "Indie Dance geral", detalhe: "“Your Heart” · Beatport" },
    { prefixo: "+", valor: 10, sufixo: "K", rotulo: "Seguidores em 1 ano", detalhe: "Crescimento desde o início do projeto" },
    { prefixo: "+", valor: 3.5, decimais: 1, sufixo: "K", rotulo: "Inscritos no YouTube", detalhe: "@AKKIRADJ" },
  ],

  lancamentos: [
    { lado: "A1", faixa: "Overdrive", artistas: "Akkira & Lmore", selo: "Digital Empire Records", ano: 2026, destaque: "#3 Hype Mainstage",
      capa: "assets/capas/overdrive.webp", spotify: "https://open.spotify.com/track/4nSN87Bw4MWiKiAowWKdCw" },
    { lado: "A2", faixa: "Your Heart", artistas: "Akkira & Benicci", selo: "Black Roulette Records", ano: 2025, destaque: "#8 Hype Indie Dance",
      capa: "assets/capas/your-heart.webp", spotify: "https://open.spotify.com/track/427Rb5n7geRYzLPpMdxieV" },
  ],
  ouvirTudo: { rotulo: "Ouvir no Spotify", url: "https://open.spotify.com/intl-pt/artist/4gQBckYwxhmQ08gbOsOpoN" },

  videos: [
    { titulo: "Set 01", duracao: "0:24", grupo: "Ao vivo", src: "assets/videos/set-01.mp4", previa: "assets/videos/set-01-previa.mp4", poster: "assets/videos/set-01.jpg" },
    { titulo: "Set 02", duracao: "0:42", grupo: "Ao vivo", src: "assets/videos/set-02.mp4", previa: "assets/videos/set-02-previa.mp4", poster: "assets/videos/set-02.jpg" },
    { titulo: "Aftermovie 01", duracao: "0:48", grupo: "Aftermovie", formato: "h", src: "assets/videos/aftermovie-01.mp4", previa: "assets/videos/aftermovie-01-previa.mp4", poster: "assets/videos/aftermovie-01.jpg" },
    { titulo: "Aftermovie 02", duracao: "0:25", grupo: "Aftermovie", formato: "h", src: "assets/videos/aftermovie-02.mp4", previa: "assets/videos/aftermovie-02-previa.mp4", poster: "assets/videos/aftermovie-02.jpg" },
    { titulo: "Aftermovie 03", duracao: "0:24", grupo: "Aftermovie", formato: "h", src: "assets/videos/aftermovie-03.mp4", previa: "assets/videos/aftermovie-03-previa.mp4", poster: "assets/videos/aftermovie-03.jpg" },
  ],

  palcos: {
    dividiuLine: ["Mila Journée", "Sterium", "Victor Lou", "Fatsync", "LouLou Players", "Zac", "Juicce", "Viot"],
    residencias: [{ casa: "2800 Music Club", cidade: "Londrina, PR" }],
    eventos: [
      { nome: "Zac", papel: "warmup" },
      { nome: "Mila Journée", papel: "warmup" },
      { nome: "Victor Lou", papel: "warmup" },
    ],
  },

  rider: [],

  redes: [
    { rede: "instagram", rotulo: "@akkiramusic", url: "https://www.instagram.com/akkiramusic/" },
    { rede: "spotify", rotulo: "Akkira", url: "https://open.spotify.com/intl-pt/artist/4gQBckYwxhmQ08gbOsOpoN" },
    { rede: "soundcloud", rotulo: "akkira-music", url: "https://soundcloud.com/akkira-music-704408255" },
    { rede: "youtube", rotulo: "@AKKIRADJ", url: "https://www.youtube.com/@AKKIRADJ" },
  ],

  downloads: { pdf: "", fotos: "" },

  /* Filme de fotos do release (sem filtro) */
  pelicula: ["rel-01", "rel-02", "rel-03", "rel-04", "rel-05", "rel-06", "rel-07", "rel-08"].map((n) => `assets/fotos/${n}.webp`),
};
