(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...filhos) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "texto") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const f of filhos.flat()) if (f != null && f !== "") el.append(f);
    return el;
  };
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1.5v13L14 8z"/></svg>';
  const SPOTIFY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm4.8 15.2a.65.65 0 0 1-.9.2c-2.5-1.5-5.6-1.9-9.3-1a.65.65 0 1 1-.3-1.3c4-.9 7.5-.5 10.3 1.2.3.2.4.6.2.9Zm1.3-2.9a.8.8 0 0 1-1.1.3c-2.8-1.7-7.2-2.2-10.5-1.2a.8.8 0 1 1-.5-1.6c3.8-1.1 8.6-.6 11.8 1.4.4.2.5.7.3 1.1Zm.1-3c-3.4-2-9-2.2-12.2-1.2a1 1 0 1 1-.6-1.9c3.7-1.1 9.9-.9 13.8 1.4a1 1 0 0 1-1 1.7Z"/></svg>';
  const vazio = (v) => !v || (Array.isArray(v) && v.length === 0);
  const aviso = (() => {
    const el = h("div", { class: "aviso", role: "status" });
    document.body.append(el);
    let t;
    return (txt) => { el.textContent = txt; el.classList.add("mostrar"); clearTimeout(t); t = setTimeout(() => el.classList.remove("mostrar"), 2200); };
  })();
  const copiar = async (txt, msg) => { try { await navigator.clipboard.writeText(txt); aviso(msg); } catch { prompt("Copie:", txt); } };

  /* ── Cassetes (a de origem e a do rodapé) ─────────────────────────────── */
  let nCas = 0;
  const cassete = (etiqueta, lado) => {
    const id = `c${++nCas}`;
    const carretel = (cx, r, cls) => `
      <g class="carretel ${cls}" style="transform-origin:${cx}px 214px">
        <circle cx="${cx}" cy="214" r="${r}" fill="#3a2a22" class="bobina"/>
        <circle cx="${cx}" cy="214" r="16" fill="#f4efe5"/>
        <g fill="#14101a"><rect x="${cx - 3}" y="200" width="6" height="9" rx="1"/><rect x="${cx - 3}" y="219" width="6" height="9" rx="1"/><rect x="${cx - 14}" y="211" width="9" height="6" rx="1"/><rect x="${cx + 5}" y="211" width="9" height="6" rx="1"/></g>
      </g>`;
    return `<svg viewBox="0 0 640 400" role="img" aria-label="Fita cassete AKKIRA">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2335"/><stop offset="1" stop-color="#15111b"/></linearGradient>
        <linearGradient id="${id}j" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>
      </defs>
      <rect x="6" y="6" width="628" height="388" rx="26" fill="url(#${id}g)"/>
      <rect x="6" y="6" width="628" height="388" rx="26" fill="none" stroke="#3a3346" stroke-width="2"/>
      <rect x="44" y="36" width="552" height="236" rx="10" fill="#f4efe5"/>
      <rect x="44" y="62" width="552" height="16" fill="#4b2a78"/><rect x="44" y="78" width="552" height="16" fill="#1d3f8a"/><rect x="44" y="94" width="552" height="16" fill="#8b2e5b"/>
      <text x="64" y="54" class="cassete-txt">${etiqueta}</text>
      <text x="576" y="54" text-anchor="end" class="cassete-txt">${lado}</text>
      <image href="assets/logo-escura.png" x="222" y="122" width="196" height="34"/>
      <rect x="150" y="172" width="340" height="84" rx="42" fill="#14101a"/>
      ${carretel(212, 34, "carretel--e")}${carretel(428, 20, "carretel--d")}
      <rect x="280" y="190" width="80" height="48" rx="4" fill="#0d0a11" stroke="#2b2335"/>
      <rect x="150" y="172" width="340" height="84" rx="42" fill="url(#${id}j)"/>
      <path d="M150 394 L176 316 H464 L490 394 Z" fill="#221c2a" stroke="#3a3346" stroke-width="2"/>
      <circle cx="232" cy="356" r="9" fill="#0d0a11"/><circle cx="408" cy="356" r="9" fill="#0d0a11"/><rect x="300" y="346" width="40" height="20" rx="4" fill="#0d0a11"/>
      <circle cx="40" cy="40" r="7" fill="#0d0a11"/><circle cx="600" cy="40" r="7" fill="#0d0a11"/><circle cx="40" cy="360" r="7" fill="#0d0a11"/><circle cx="600" cy="360" r="7" fill="#0d0a11"/>
    </svg>`;
  };
  $$("[data-cassete]").forEach((el) => (el.innerHTML = cassete(el.dataset.etiqueta || "", el.dataset.lado || "")));

  /* ── Abertura: o aftermovie passa na TV conforme a rolagem ────────────── */
  const cine = $(".cine");
  const canvas = cine && $(".cine-canvas", cine);
  const tela = cine && $(".tv-tela", cine);
  const tv = cine && $(".tv", cine);
  const osdTempo = $("[data-osd-tempo]"), osdCanal = $("[data-canal]"), dial = $("[data-dial]");
  if (tela) { tela.classList.add("ligando"); }
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = S.frames.desktop; // a tela da TV é pequena: o mesmo quadro serve no celular
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = $$(".momento", cine);
    let alvo = 0, atual = 0, desenhado = -1, canalAtual = 0;
    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image(); img.decoding = "async"; img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };
    carregar(0);
    if (!reduzir) {
      const fila = [];
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!fila.includes(i)) fila.push(i);
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      lote();
    }
    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => { for (let d = 0; d < total; d++) { if (pronto(i - d)) return i - d; if (pronto(i + d)) return i + d; } return -1; };
    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1; desenhar(Math.round(atual), true);
    };
    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j], cw = canvas.width, ch = canvas.height;
      const e = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * e, hh = img.naturalHeight * e;
      ctx.drawImage(img, (cw - w) / 2, (ch - hh) / 2, w, hh);
      desenhado = j;
    }
    const progresso = () => { const r = cine.getBoundingClientRect(); const curso = cine.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / (curso || 1))); };
    const cortes = [0.297, 0.6]; // onde entram os planos 2 e 3 da montagem
    const atualizar = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
      const canal = p < cortes[0] ? 1 : p < cortes[1] ? 2 : 3;
      if (canal !== canalAtual) {
        canalAtual = canal;
        if (osdCanal) osdCanal.textContent = `CH 0${canal}`;
        if (dial) dial.style.setProperty("--dial", `${(canal - 1) * 60}deg`);
      }
      if (osdTempo) { const s = p * 8.9; osdTempo.textContent = `0:00:${String(Math.floor(s)).padStart(2, "0")}.${String(Math.floor((s % 1) * 100)).padStart(2, "0")}`; }
      if (tv && !reduzir) { tv.style.setProperty("--tv-giro", `${(1.5 - p * 2.5).toFixed(2)}deg`); tv.style.setProperty("--tv-escala", (1 + p * 0.04).toFixed(3)); }
    };
    const quadro = () => {
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18;
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizar(atual / (total - 1));
      requestAnimationFrame(quadro);
    };
    addEventListener("resize", ajustar);
    ajustar();
    if (reduzir) atualizar(0); else requestAnimationFrame(quadro);
  }

  /* ── Some com o que não tem dado ──────────────────────────────────────── */
  const P = S.palcos || {};
  for (const [id, dados] of Object.entries({ numeros: S.numeros, musica: S.lancamentos, "ao-vivo": S.videos })) {
    if (vazio(dados)) { document.getElementById(id)?.setAttribute("hidden", ""); $$(`a[href="#${id}"]`).forEach((a) => (a.closest("li") || a).setAttribute("hidden", "")); }
  }
  if (vazio(P.dividiuLine) && vazio(P.residencias) && vazio(P.eventos)) document.getElementById("palcos")?.setAttribute("hidden", "");
  if (vazio(P.residencias)) $("[data-bloco=residencias]")?.setAttribute("hidden", "");
  if (vazio(P.eventos)) $("[data-bloco=eventos]")?.setAttribute("hidden", "");

  /* ── A1 · Filme de fotos passando ─────────────────────────────────────── */
  const rolo = $("[data-pelicula]");
  if (rolo && !vazio(S.pelicula)) {
    const quadroFilme = (src, k, dup) => h("figure", { class: "quadro-filme", "aria-hidden": dup ? "true" : null },
      h("img", { src, alt: dup ? "" : "AKKIRA", loading: "lazy", "data-moldura": true }),
      h("figcaption", {}, h("span", { texto: "AKKIRA 400" }), h("span", { texto: `▸ ${10 + k}A` })));
    for (const dup of [false, true]) S.pelicula.forEach((src, k) => rolo.append(quadroFilme(src, k, dup)));
    rolo.style.setProperty("--duracao", `${S.pelicula.length * 5}s`);
  }

  /* ── A2 · Contador de fita ────────────────────────────────────────────── */
  const listaNum = $("[data-lista=numeros]");
  if (listaNum && !vazio(S.numeros)) {
    const fmt = (n, dec) => Number(n).toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    for (const n of S.numeros) {
      const texto = fmt(n.valor, n.decimais ?? 0);
      const cont = h("span", { class: "contador", role: "img", "aria-label": `${n.prefixo || ""}${texto}${n.sufixo || ""}` });
      if (n.prefixo) cont.append(h("span", { class: "sinal", texto: n.prefixo }));
      for (const c of texto) {
        if (/\d/.test(c)) { const r = h("span", { "data-alvo": c }); for (let d = 0; d <= 9; d++) r.append(h("i", { texto: String(d) })); cont.append(h("span", { class: "digito" }, r)); }
        else cont.append(h("span", { class: "sinal", texto: c }));
      }
      if (n.sufixo) cont.append(h("span", { class: "sinal", texto: n.sufixo }));
      listaNum.append(h("article", { class: "numero revelar" }, cont, h("strong", { texto: n.rotulo }), h("span", { texto: n.detalhe || "" })));
    }
    const girar = (el) => $$(".digito span", el).forEach((r, k) => { r.style.transitionDelay = `${k * 0.12}s`; r.style.transform = `translateY(-${Number(r.dataset.alvo) * 1.2}em)`; });
    if (reduzir) $$(".contador", listaNum).forEach(girar);
    else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { girar(e.target); io.unobserve(e.target); } }), { threshold: 0.6 }); $$(".contador", listaNum).forEach((el) => io.observe(el)); }
  }

  /* ── Player ───────────────────────────────────────────────────────────── */
  const embed = (url = "") => {
    let m;
    if ((m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode)\/([A-Za-z0-9]+)/))) return { tipo: "inline", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0` };
    if (/soundcloud\.com\//.test(url)) return { tipo: "inline", src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=false` };
    if ((m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) return { tipo: "tela", largo: !/shorts\//.test(url), src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0` };
    return { tipo: "fora", src: url };
  };
  const dlg = $(".tela"), dlgConteudo = dlg && $(".tela-conteudo", dlg);
  const abrirTela = (c, largo) => { if (!dlg) return; dlgConteudo.replaceChildren(c); dlgConteudo.classList.toggle("largo", !!largo); dlg.showModal(); };
  if (dlg) {
    $(".tela-fechar", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => dlgConteudo.replaceChildren());
  }
  const iframe = (src) => h("iframe", { src, allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture", allowfullscreen: true, loading: "lazy", title: "Player" });

  /* ── A3 · Lançamentos com capa ────────────────────────────────────────── */
  const listaFaixas = $("[data-lista=lancamentos]");
  if (listaFaixas && !vazio(S.lancamentos)) {
    for (const f of S.lancamentos) {
      const item = h("article", { class: "faixa" });
      const player = h("div", { class: "faixa-player" });
      const ouvirAqui = h("button", { class: "botao", type: "button", html: `${PLAY}<span>Ouvir aqui</span>`, "aria-expanded": "false" });
      const linkSpotify = f.spotify ? h("a", { class: "botao botao-spotify", href: f.spotify, target: "_blank", rel: "noopener", html: `${SPOTIFY}<span>Spotify</span>` }) : null;
      ouvirAqui.addEventListener("click", () => {
        const e = embed(f.spotify || f.link || "");
        if (e.tipo !== "inline") return e.src && window.open(e.src, "_blank", "noopener");
        const aberta = item.classList.toggle("aberta");
        ouvirAqui.setAttribute("aria-expanded", aberta);
        ouvirAqui.querySelector("span").textContent = aberta ? "Fechar" : "Ouvir aqui";
        if (aberta && !player.firstChild) player.append(iframe(e.src));
        if (!aberta) setTimeout(() => player.replaceChildren(), 500);
      });
      item.append(
        h("div", { class: "faixa-linha" },
          h("div", { class: "faixa-capa" }, f.capa ? h("img", { src: f.capa, alt: `Capa de ${f.faixa}`, loading: "lazy", "data-moldura": true }) : null, h("span", { texto: f.lado || "" })),
          h("div", { class: "faixa-titulo" },
            h("h3", { class: "faixa-nome", texto: f.faixa }),
            h("span", { class: "faixa-meta", texto: [f.artistas, f.selo, f.ano].filter(Boolean).join(" · ") }),
            f.destaque ? h("span", { class: "faixa-chart", texto: f.destaque }) : null),
          h("div", { class: "faixa-botoes" }, ouvirAqui, linkSpotify)),
        player);
      listaFaixas.append(item);
    }
  }
  const ouvir = $("[data-ouvir-tudo]");
  if (ouvir && S.ouvirTudo && S.ouvirTudo.url) { ouvir.href = S.ouvirTudo.url; ouvir.textContent = `Perfil completo no Spotify ↗`; ouvir.hidden = false; }

  /* ── A4 · Vídeos ──────────────────────────────────────────────────────── */
  const trilho = $("[data-lista=videos]");
  if (trilho && !vazio(S.videos)) {
    const grupos = [...new Set(S.videos.map((v) => v.grupo).filter(Boolean))];
    for (const v of S.videos) {
      const horiz = v.formato === "h";
      const q = h("span", { class: "video-quadro" });
      if (v.poster) q.append(h("img", { src: v.poster, alt: "", loading: "lazy" }));
      if (v.previa && !reduzir) { const pv = h("video", { muted: true, loop: true, playsinline: true, preload: "none", "aria-hidden": "true" }); pv.muted = true; pv.src = v.previa; q.append(pv); }
      q.append(h("span", { class: "video-rec", texto: "REC" }), h("span", { class: "video-play", html: PLAY }), h("span", { class: "video-carimbo", texto: v.duracao ? `▶ ${v.duracao}` : "" }));
      const btn = h("button", { class: `video${horiz ? " video--h" : ""}`, type: "button", "data-grupo": v.grupo || "", "aria-label": `Assistir ${v.titulo} com som` },
        q, h("span", { class: "video-legenda" }, h("span", { texto: v.titulo }), h("span", { texto: v.grupo || "" })));
      btn.addEventListener("click", () => {
        if (v.src) return abrirTela(h("video", { src: v.src, controls: true, autoplay: true, playsinline: true, poster: v.poster || null }), horiz);
        const e = embed(v.url || "");
        if (e.tipo === "tela") return abrirTela(iframe(e.src), e.largo);
        if (e.src) window.open(e.src, "_blank", "noopener");
      });
      trilho.append(btn);
    }
    const previas = $$(".video-quadro video", trilho);
    if (celular) { const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.7 }); previas.forEach((p) => io.observe(p)); }
    else previas.forEach((p) => { const c = p.closest(".video"); c.addEventListener("mouseenter", () => p.play().catch(() => {})); c.addEventListener("mouseleave", () => p.pause()); });
    const abas = $("[data-abas]");
    if (abas && grupos.length > 1) {
      const filtrar = (g) => { $$(".aba", abas).forEach((a) => a.setAttribute("aria-selected", a.dataset.g === g)); $$(".video", trilho).forEach((v) => (v.hidden = g !== "*" && v.dataset.grupo !== g)); trilho.scrollTo({ left: 0, behavior: "smooth" }); };
      for (const g of ["*", ...grupos]) abas.append(h("button", { class: "aba", type: "button", role: "tab", "data-g": g, texto: g === "*" ? "Todos" : g, onclick: () => filtrar(g) }));
      filtrar("*");
    }
  }

  /* ── A5 · Palcos ──────────────────────────────────────────────────────── */
  const letreiro = $("[data-lista=dividiuLine]");
  if (letreiro && !vazio(P.dividiuLine)) {
    const faixa = h("div", { class: "letreiro-faixa" });
    faixa.style.setProperty("--duracao", `${Math.max(24, P.dividiuLine.length * 5)}s`);
    for (const r of [0, 1]) for (const nome of P.dividiuLine) faixa.append(h("span", { class: r ? "dup" : null, "aria-hidden": r ? "true" : null, texto: nome }));
    letreiro.before(h("span", { class: "letreiro-titulo", texto: "Dividiu line com" }));
    letreiro.append(faixa);
  }
  const ul = (sel, itens, fn) => { const el = $(sel); if (el && !vazio(itens)) itens.forEach((i) => el.append(fn(i))); };
  ul("[data-lista=residencias]", P.residencias, (r) => h("li", {}, h("span", { texto: r.casa }), h("small", { texto: r.cidade || "" })));
  ul("[data-lista=eventos]", P.eventos, (e) => h("li", {}, h("span", { texto: e.nome }), h("small", { texto: [e.papel, e.cidade, e.ano].filter(Boolean).join(" · ") })));
  const nomesRede = { instagram: "Instagram", spotify: "Spotify", soundcloud: "SoundCloud", youtube: "YouTube", beatport: "Beatport", tiktok: "TikTok", site: "Site" };
  ul("[data-lista=redes]", S.redes, (r) => h("li", {}, h("a", { href: r.url, target: "_blank", rel: "noopener" }, h("span", { texto: nomesRede[r.rede] || r.rede }), h("span", { texto: `${r.rotulo || ""} ↗` }))));

  /* ── A fita solta: sai da cassete, passeia pela tela e enche a outra ──── */
  const fita = $(".fita");
  const fitaLinha = fita && $(".fita-linha", fita), fitaSombra = fita && $(".fita-sombra", fita), fitaBrilho = fita && $(".fita-brilho", fita);
  const casFonte = $("[data-cassete=fonte] svg"), casDestino = $("[data-cassete=destino] svg");
  let fitaTotal = 0, amostras = [];
  const pontoReel = (svg, cx) => { const r = svg.getBoundingClientRect(); return { x: r.left + (cx / 640) * r.width, y: r.top + scrollY + (214 / 400) * r.height, w: r.width }; };
  const montarFita = () => {
    if (!fita || !casFonte || !casDestino) return;
    const W = document.documentElement.clientWidth;
    const docH = document.documentElement.scrollHeight;
    fita.style.height = `${docH}px`;
    const ref = $("#bio .secao-grade") || $("main .secao");
    const margem = ref ? ref.getBoundingClientRect().left : 40;   // espaço livre entre a borda e o conteúdo
    const xL = margem > 60 ? margem * 0.45 : 7, xR = W - xL;
    const amp = margem > 60 ? Math.min(28, margem * 0.25) : 2;
    const raio = celular ? 18 : 34;
    const ini = pontoReel(casFonte, 212), fim = pontoReel(casDestino, 212);
    const secoes = ["bio", "numeros", "musica", "ao-vivo", "palcos", "booking"].map((id) => document.getElementById(id)).filter((s) => s && !s.hidden)
      .map((s) => { const r = s.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; });
    if (!secoes.length) return;
    const lado = (i) => (i % 2 === 0 ? xL : xR);
    let d = `M ${ini.x} ${ini.y}`;
    let y0 = secoes[0].top + 140;
    d += ` C ${ini.x} ${ini.y + 260}, ${lado(0)} ${secoes[0].top - 160}, ${lado(0)} ${y0}`;
    secoes.forEach((s, i) => {
      const x = lado(i);
      const y3 = s.bottom - 150;
      if (y3 > y0) d += ` C ${x + amp} ${y0 + (y3 - y0) * 0.33}, ${x - amp} ${y0 + (y3 - y0) * 0.66}, ${x} ${y3}`;
      if (i < secoes.length - 1) {
        const nx = lado(i + 1), dir = Math.sign(nx - x) || 1;
        const cy = s.bottom, cx = W / 2 + (i % 2 ? -1 : 1) * W * 0.12;
        const puxa = Math.min(260, W * 0.2);
        d += ` C ${x} ${cy}, ${cx - dir * puxa} ${cy}, ${cx} ${cy}`;
        const sw = dir > 0 ? 0 : 1;
        d += ` a ${raio} ${raio} 0 1 ${sw} 0 ${-2 * raio} a ${raio} ${raio} 0 1 ${sw} 0 ${2 * raio}`;
        y0 = cy + 150;
        d += ` C ${cx + dir * puxa} ${cy}, ${nx} ${cy}, ${nx} ${y0}`;
      } else {
        d += ` C ${x} ${s.bottom + 140}, ${fim.x - fim.w * 0.25} ${fim.y - 220}, ${fim.x} ${fim.y}`;
      }
    });
    for (const p of [fitaLinha, fitaSombra, fitaBrilho]) p.setAttribute("d", d);
    fitaTotal = fitaLinha.getTotalLength();
    for (const p of [fitaLinha, fitaSombra, fitaBrilho]) p.style.strokeDasharray = `${fitaTotal} ${fitaTotal}`;
    amostras = [];
    let maxY = -Infinity;
    const N = 700;
    for (let k = 0; k <= N; k++) { const L = (fitaTotal * k) / N; const pt = fitaLinha.getPointAtLength(L); maxY = Math.max(maxY, pt.y); amostras.push([maxY, L]); }
    atualizarFita();
  };
  const carretel = (svg, sel) => svg && $(sel, svg);
  const cfE = carretel(casFonte, ".carretel--e"), cfD = carretel(casFonte, ".carretel--d"), cdE = carretel(casDestino, ".carretel--e"), cdD = carretel(casDestino, ".carretel--d");
  const bob = (g) => g && $(".bobina", g);
  if (cdE) bob(cdE).setAttribute("r", 18);
  const atualizarFita = () => {
    if (!fitaTotal) return;
    const alvo = scrollY + innerHeight * 0.72;
    let lo = 0, hi = amostras.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (amostras[m][0] <= alvo) { k = m; lo = m + 1; } else hi = m - 1; }
    const L = k < 0 ? 0 : amostras[k][1];
    const p = L / fitaTotal;
    for (const el of [fitaLinha, fitaSombra, fitaBrilho]) el.style.strokeDashoffset = fitaTotal - L;
    if (!reduzir) {
      const ang = scrollY * 0.5;
      for (const g of [cfE, cfD, cdE, cdD]) if (g) g.style.transform = `rotate(${ang}deg)`;
    }
    if (cfE) bob(cfE).setAttribute("r", (34 - 16 * p).toFixed(1));
    if (cfD) bob(cfD).setAttribute("r", (20 + 6 * p).toFixed(1));
    if (cdE) bob(cdE).setAttribute("r", (18 + 16 * p).toFixed(1));
  };
  if (fita) {
    addEventListener("load", montarFita);
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(montarFita, 150); });
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(montarFita, 150); }).observe(document.body);
    montarFita();
  }

  /* ── Topo, menu, revelar, WhatsApp ────────────────────────────────────── */
  const topo = $(".topo"), whats = $(".whats");
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 30);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.8);
    atualizarFita();
  };
  addEventListener("scroll", () => requestAnimationFrame(aoRolar), { passive: true });
  aoRolar();
  const links = $$(".menu a[href^='#']");
  const ioMenu = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("atual", a.getAttribute("href") === `#${e.target.id}`)); }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section[id]").forEach((s) => ioMenu.observe(s));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".revelar").forEach((el) => io.observe(el));
  $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  $$("[data-copiar]").forEach((b) => b.addEventListener("click", () => copiar(b.dataset.copiar, "E-mail copiado")));
  $("[data-copiar-release]")?.addEventListener("click", () => copiar($$(".release p").map((p) => p.textContent.trim()).join("\n\n"), "Release copiado"));

  const D = S.downloads || {};
  $("[data-pdf]")?.addEventListener("click", () => {
    if (D.pdf) return window.open(D.pdf, "_blank", "noopener");
    $$("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
    $$(".revelar").forEach((el) => el.classList.add("visto"));
    setTimeout(() => window.print(), 400);
  });
  addEventListener("beforeprint", () => $$(".revelar").forEach((el) => el.classList.add("visto")));

  const num = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const linkWhats = (txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt || "")}`;
  if (num) { if (whats) whats.href = linkWhats(S.whatsapp.mensagem); $$("[data-whats-link]").forEach((a) => (a.href = linkWhats(S.whatsapp.mensagem))); }
})();
