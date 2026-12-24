(() => {
const D = window.AKKIRA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, cel = () => innerWidth <= 800;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const dpr = () => Math.min(devicePixelRatio || 1, 1.75);
const toca = v => { const p = v.play(); p && p.catch(() => {}); };
const visiveis = new Set(), io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)), { rootMargin: "8% 0px" });
const prog = el => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };

/* ───────── letras com peso que muda ───────── */
const titulos = [];
function letras(el, forca = 1) {
  const txt = el.textContent; el.textContent = "";
  if (el.matches("h1,h2")) el.setAttribute("aria-label", txt);
  const cx = document.createElement("span"); cx.setAttribute("aria-hidden", "true"); el.append(cx);
  const ls = [];
  txt.split(" ").forEach((p, i) => { if (i) cx.append(" "); const s = document.createElement("span"); s.className = "p";
    [...p].forEach(c => { const l = document.createElement("span"); l.className = "l"; l.textContent = c; s.append(l); ls.push({ l, w: -1 }); }); cx.append(s); });
  return ls;
}
$$(".t").forEach((el, k) => { titulos.push({ el, ls: letras(el), k }); io.observe(el); });
const frase = $(".frase"), fraseLs = $$(".frase-txt>span").map(s => letras(s)).flat(); io.observe(frase);
const pesar = (o, f) => { const m = cel() ? 260 : 120, w = Math.round((m + (900 - m) * f) / 15) * 15; if (w !== o.w) { o.w = w; o.l.style.fontWeight = w; } };
const curva = x => { const s = .5 + .5 * Math.sin(x); return s * s * (3 - 2 * s); };
const irreg = i => Math.sin(i * 2.4) * .9 + i * .55;

/* ───────── WebGL ───────── */
const VERT = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const BASE = `precision highp float;varying vec2 v;uniform vec2 R;uniform float T,K,P;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
#define b4(a) (b2(.5*(a))*.25+b2(a))
#define b8(a) (b4(.5*(a))*.25+b2(a))
`;
function gl(cv, frag, nTex = 0) {
  const g = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!g) return null;
  let pr, u, tx, vivo = false; const loc = n => u[n] ??= g.getUniformLocation(pr, n);
  function monta() {
  u = {}; tx = []; pr = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, BASE + frag]]) { const sh = g.createShader(t); g.shaderSource(sh, s); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(sh)); return false; } g.attachShader(pr, sh); }
  g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(pr, "a"), 2, g.FLOAT, false, 0, 0);
  for (let i = 0; i < nTex; i++) { tx[i] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array([12, 31, 55])); g.uniform1i(loc("t" + i), i); }
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); return vivo = true;
  }
  if (!monta()) return null;
  // se o aparelho derrubar o WebGL, some o quadro (fica o fundo) e remonta quando ele voltar
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); vivo = false; cv.style.visibility = "hidden"; });
  cv.addEventListener("webglcontextrestored", () => { if (monta()) { cv.style.visibility = ""; cv === tresCv && desenhaTres(); } });
  return { cv, tex(i, src) { if (!vivo) return; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); } catch {} },
    pinta(vals) { if (!vivo) return; const d = dpr(), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h); g.uniform2f(loc("R"), w, h); g.uniform1f(loc("K"), d); for (const n in vals) { const x = vals[n]; Array.isArray(x) ? g["uniform" + x.length + "f"](loc(n), ...x) : g.uniform1f(loc(n), x); } g.drawArrays(g.TRIANGLES, 0, 3); } };
}
/* feixes de luz + spray, em pontos finos */
const ABSTRATO = `uniform float M;
void main(){vec2 p=v;float ar=R.x/R.y,t=T*.6;vec2 q=vec2(p.x*ar,p.y);
 float eixo=mix(.82,.70,M)+.07*sin(p.y*5.+t*.35)+.05*sin(p.y*13.-t*.2);
 float dx=(p.x-eixo)*mix(1.,ar,.5);
 float nuv=fb(vec2(q.x*2.2+t*.05,q.y*7.-t*.06));
 float l=exp(-dx*dx*26.)*smoothstep(.34,.86,nuv+.16*sin(p.y*22.+t*.4))*.86;
 for(int i=0;i<20;i++){float f=float(i),y=fract(h1(f+1.)+t*.006*(h1(f+7.)-.5)),c=eixo+(h1(f+3.)-.5)*.34+.05*sin(t*.25+f),lg=.12+.42*h1(f+11.);
  float d=abs(p.y-y);l+=(.0011/(d+.0011)+.18*exp(-d*170.))*smoothstep(lg,0.,abs(p.x-c))*(.25+.75*h1(f+5.))*(.75+.25*sin(t*.9+f*2.));}
 for(int i=0;i<4;i++){float f=float(i),x=mix(.78,.66,M)+(h1(f+21.)-.5)*.46,d=abs(p.x-x)*ar,y0=h1(f+31.);l+=.0011/(d+.0011)*smoothstep(.38,0.,abs(p.y-y0))*.7;vec2 e=vec2((p.x-x)*ar,p.y-y0);l+=.35*exp(-dot(e,e)*900.);}
 float sp=fb(q*1.7+vec2(t*.05,-t*.04));l+=smoothstep(.42,.85,sp)*mix(.22,.42,M);
 l=clamp(l,0.,1.);
 vec2 c=floor(gl_FragCoord.xy/(1.6*K));float li=b8(c)*.8+h2(c+floor(T*8.))*.2;
 float pt=step(li,l*.92);float s=mix(l*.72,pt*(.35+.65*l),.62);
 vec3 a=mix(vec3(.047,.122,.216),vec3(.082,.196,.333),M),b=mix(vec3(.45,.64,.79),vec3(.95,.975,.98),l);
 gl_FragColor=vec4(mix(a,b,s*mix(.92,.62,M)),1.);}`;
const abs = $$(".abstrato").map(cv => { io.observe(cv); return { cv, g: gl(cv, ABSTRATO), m: +cv.dataset.modo }; });

/* #3 em pontos e spray */
const TRES = `uniform sampler2D t0;
void main(){float t=T;vec4 m=texture2D(t0,v);vec2 q=v*vec2(R.x/R.y,1.);
 float f=fb(q*2.6+vec2(t*.09,-t*.06)),dens=m.r*(.34+1.05*smoothstep(.25,.72,f));
 float halo=m.g*(1.-m.r)*smoothstep(.3,.75,fb(q*3.+vec2(-t*.07,t*.1)))*.55;
 vec2 c=floor(gl_FragCoord.xy/(1.7*K));float li=b8(c)*.72+h2(c)*.28;
 float on=step(li,(dens+halo)*P*1.02-.004);
 gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.09,.216,.361),vec3(.32,.48,.58),halo*1.3),on),1.);}`;
const tresCv = $(".num-tres canvas"), tres = gl(tresCv, TRES, 1); let tresP = 0; io.observe(tresCv);
function desenhaTres() { const w = tresCv.clientWidth, h = tresCv.clientHeight; if (!w || !tres) return; const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  const s = Math.min(h * 1.16, w * .74); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
  const y = h / 2 + s * .36, X = w / 2; x.font = `800 ${s}px "Inter Tight",Helvetica,sans-serif`; try { x.letterSpacing = `${-s * .05}px`; } catch {}
  x.shadowColor = "#0f0"; x.shadowBlur = s * .1; x.fillStyle = "#0f0"; x.fillText("#3", X, y); x.fillText("#3", X, y); x.shadowBlur = 0; x.fillStyle = "#ff0"; x.fillText("#3", X, y); tres.tex(0, c); }

/* vídeo: ajuste cover dentro do shader */
const COVER = `vec2 cv(vec2 u,float a,float fx){float r=R.x/R.y;if(r>a)u.y=(u.y-.5)*a/r+.5;else u.x=(u.x-.5)*r/a+fx;return u;}`;
const RODA = COVER + `uniform sampler2D t0;uniform float A,Z,Y;
void main(){vec2 u;float b=1.;if(Z>0.){float r=R.x/R.y;u=vec2((v.x-.5)/Z+.5,(v.y-Y)*A/(r*Z)+.5);b=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*smoothstep(0.,.2,u.y)*smoothstep(1.,.96,u.y);}else u=cv(v,A,.5);
 float l=dot(texture2D(t0,u).rgb,vec3(.3,.59,.11));l=smoothstep(.2,.66,l);
 l=clamp(l+(fb(v*vec2(3.,5.)+T*.06)-.5)*.42,0.,1.);l=mix(1.,l,b);
 float ti=Z>0.?smoothstep(.70,.80,v.y):smoothstep(.70,.80,v.y)*smoothstep(.66,.50,v.x);l=mix(l,1.,ti);
 vec2 c=floor(gl_FragCoord.xy/(1.7*K));float on=step(b8(c)*.9+h2(c)*.1,l*1.02+.02);
 gl_FragColor=vec4(mix(mix(vec3(.09,.216,.361),vec3(.32,.48,.58),smoothstep(.35,.9,l)),vec3(1.),on),1.);}`;
const PISTA = COVER + `uniform sampler2D t0,t1;uniform float A0,A1,X;
vec3 le(sampler2D s,vec2 u){vec2 e=vec2(.9/960.,.9/540.);vec3 c=texture2D(s,u).rgb*.4+(texture2D(s,u+e).rgb+texture2D(s,u-e).rgb+texture2D(s,u+e*vec2(1,-1)).rgb+texture2D(s,u+e*vec2(-1,1)).rgb)*.15;c.r=mix(c.r,texture2D(s,u+vec2(.0016,0)).r,.6);c.b=mix(c.b,texture2D(s,u-vec2(.0016,0)).b,.6);return c;}
void main(){vec3 a=le(t0,cv(v,A0,.5)),b=le(t1,cv(v,A1,.5));
 vec2 c=floor(gl_FragCoord.xy/(2.*K));float on=step(b8(c)*.75+fb(v*vec2(4.,3.))*.25+.001,X);
 vec3 o=mix(a,b,on);float l=dot(o,vec3(.3,.55,.15));
 vec3 d=mix(vec3(.03,.075,.14),vec3(.40,.60,.78),smoothstep(0.,.5,l));d=mix(d,vec3(.97,.985,.99),smoothstep(.48,.95,l));
 o=mix(o,d,.74);o+=(h2(floor(gl_FragCoord.xy/(1.2*K))+floor(T*14.)*3.1)-.5)*.085*(1.-.5*l);
 o*=1.-.35*pow(length(v-.5)*1.25,2.6);gl_FragColor=vec4(o,1.);}`;

/* ───────── abertura: a câmera lendo ───────── */
const abV = $(".ab-video"), abC = $(".ab-leitura"), abX = abC.getContext("2d"), L = window.LEITURA, abB = $(".ab-base"); io.observe(abV);
const FAM = '"Courier Prime",monospace', JA = '"Zen Kaku Gothic New",sans-serif';
const amostra = (arr, t) => arr[Math.min(arr.length - 1, Math.floor(t * L.fps + .5))];
let foco = .5;
const estrela = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .2 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
function tela(cv, x) { const d = dpr(), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d)) cv.width = Math.round(w * d); if (cv.height !== Math.round(h * d)) cv.height = Math.round(h * d); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [w, h]; }
function rotulo(x, txt, px, py, cheio, ja) { x.font = `700 13px ${FAM}`; const w = x.measureText(txt).width + (ja ? 36 : 0); if (cheio) { x.fillRect(px, py - 14, w + 12, 20); x.save(); x.fillStyle = "#17375c"; } else x.save(); x.fillText(txt, px + 6, py); if (ja) { x.font = `500 12px ${JA}`; x.fillText(ja, px + 12 + x.measureText("").width + w - 34, py); } x.restore(); }
function leAbertura() {
  const [w, h] = tela(abC, abX), t = abV.currentTime, vr = 16 / 9, r = w / h, x = abX;
  const len = amostra(L.lente, t), vis = amostra(L.visor, t), ros = amostra(L.rosto, t), olh = amostra(L.olho, t);
  // no celular o quadro acompanha quem está sendo lido
  let fx = .5; if (r < vr) { const alvo = (ros ? (ros[0] + (vis ? vis[2] : ros[2])) / 2 : olh ? (olh[0] + olh[2]) / 2 : 200) / 400; foco = mix(foco, alvo, .06); const v = r / vr; fx = lim((foco - v / 2) / (1 - v)); }
  abV.style.objectPosition = `${fx * 100}% 50%`;
  const W = r < vr ? h * vr : w, H = r < vr ? h : w / vr, ox = (w - W) * fx, oy = (h - H) / 2, X = a => ox + a / 400 * W, Y = a => oy + a / 225 * H, E = W / 400;
  x.save(); x.beginPath(); x.rect(0, 0, w, abB.offsetTop - 14); x.clip(); // nunca por cima do texto
  x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 1.5;
  const pisca = Math.floor(t * 9) % 11 !== 0, alvo = len || olh;
  if (ros && pisca) { const [a, b, c, d] = [X(ros[0]), Y(ros[1]), X(ros[2]), Y(ros[3])]; x.strokeRect(a, b, c - a, d - b); rotulo(x, "groove", a, b - 6 < 80 ? b + 16 : b - 6, true, "拍"); x.font = `400 12px ${FAM}`; x.fillText(`${ros[0].toFixed(1)} ${ros[1].toFixed(1)}`, a, Math.min(d + 15, h)); }
  if (vis) { const [a, b, c, d] = [X(vis[0]), Y(vis[1]), X(vis[2]), Y(vis[3])]; x.globalAlpha = .9; x.setLineDash([5, 4]); x.strokeRect(a - 5, b - 5, c - a + 10, d - b + 10); x.setLineDash([]); x.globalAlpha = 1; rotulo(x, "gravando", a - 5, d + 24, false, "録音"); }
  if (alvo) { const cx = X((alvo[0] + alvo[2]) / 2), cy = Y((alvo[1] + alvo[3]) / 2), R = (alvo[2] - alvo[0]) / 2 * E * 1.12; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); if (len) estrela(x, cx, cy, R * .42);
    // linhas que saem da lente até as palavras
    const pts = cel() ? [[.06, .16, "emoção"], [.62, .11, "intensidade"]] : [[.5, .15, "emoção"], [.80, .13, "intensidade"], [.90, .55, "som"]];
    x.lineWidth = 1; pts.forEach(([px, py, s], i) => { const a = px * w, b = py * h, an = Math.atan2(b - cy, a - cx), viv = Math.sin(t * 1.6 + i * 2.1) > -.72; if (!viv || Math.hypot(a - cx, b - cy) < R * 1.25) return; x.beginPath(); x.moveTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); x.lineTo(a, b); x.stroke(); x.fillRect(a - 4, b - 4, 8, 8); rotulo(x, s, a + (px > .85 ? -44 : 4), b - 10, false); });
    if (olh && !len) rotulo(x, "ouvindo", cx + R * .72, cy - R * .78, true, "聴く"); }
  x.restore();
}

/* ───────── na pista ───────── */
const pista = $(".pista"), piCv = $(".pi-canvas"), piLe = $(".pi-leitura"), piLx = piLe.getContext("2d"), piG = gl(piCv, PISTA, 2), N = D.drops.length; io.observe(pista);
const vids = {}; let piAtual = 0, piDe = 0, piX = 1, piPlano;
const pvid = i => vids[i] ??= (() => { const v = document.createElement("video"), p = cel() ? "m" : "p"; v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = `assets/drops/${p}${D.drops[i].n}.mp4`; return v; })();
if (!piG) { piPlano = document.createElement("video"); piPlano.className = "pi-plano"; piPlano.muted = piPlano.loop = piPlano.playsInline = true; piCv.replaceWith(piPlano); }
const doisD = n => String(n).padStart(2, "0");
D.drops.forEach((d, i) => { const li = document.createElement("li"), b = document.createElement("button"); b.textContent = doisD(d.n); b.setAttribute("aria-label", `Ir para o Drop ${doisD(d.n)}`); b.onclick = () => scrollTo({ top: pista.offsetTop + (pista.offsetHeight - innerHeight) * ((i + .5) / N), behavior: calmo ? "auto" : "smooth" }); li.append(b); $(".pi-lista").append(li); });
const piBt = $$(".pi-lista button");
function piTroca(i, ja) { if (!ja && i === piAtual) return; piDe = piAtual; piAtual = i; piX = ja ? 1 : 0; const d = D.drops[i]; const s = $$(".pi-atual span"); s[0].textContent = doisD(d.n); s[1].textContent = d.dur; $(".pi-abrir").setAttribute("aria-label", `Assistir ao Drop ${doisD(d.n)} com som`); $(".pi-tela").style.backgroundImage = `url(assets/drops/${cel() ? "m" : "p"}${d.n}.jpg)`; piBt.forEach((b, k) => b.classList.toggle("on", k === i)); if (piPlano) { piPlano.src = pvid(i).src; toca(piPlano); } }
piTroca(0, true);
function pistaQuadro(T, dt) {
  const i = Math.min(N - 1, Math.floor(prog(pista) * N)); piTroca(i); piX = lim(piX + dt * 1.25); if (piPlano) return;
  const a = pvid(piDe), b = pvid(piAtual); for (const k in vids) { const v = vids[k], usa = v === b || (v === a && piX < 1); if (usa && v.paused) toca(v); if (!usa && !v.paused) v.pause(); }
  if (piAtual + 1 < N) pvid(piAtual + 1);
  if (b.readyState < 2) piX = Math.min(piX, .001);
  if (a.readyState >= 2) piG.tex(0, a); if (b.readyState >= 2) piG.tex(1, b);
  const as = v => v.videoWidth ? v.videoWidth / v.videoHeight : cel() ? 9 / 16 : 16 / 9;
  piG.pinta({ T: T % 600, X: piX, A0: as(a), A1: as(b) });
  // leitura só no primeiro drop, enquanto o plano está parado
  const [w, h] = tela(piLe, piLx); const t = b.currentTime; if (piAtual !== 0 || piX < 1 || t > 3.4) return;
  const x = piLx, vr = as(b), r = w / h, W = r < vr ? h * vr : w, H = r < vr ? h : w / vr, m = cel(), PX = u => (w - W) / 2 + (m ? (u - .5) * 16 / 9 * 16 / 9 + .5 : u) * W, PY = u => (h - H) / 2 + u * H;
  x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 1.5; const n = Math.floor(t * 5);
  const cx = [[.435, .30, .635, .70, "AKKIRA", true], [.575, .17, .635, .32, "drop", false], [.84, .2, .905, .36, "pista", false], [.415, .21, .47, .35, "", false]];
  const c0 = [PX(.606), PY(.23)]; x.lineWidth = 1; [[.12, .42], [.24, .40], [.33, .43], [.745, .31], [.87, .27]].forEach(([a, b], k) => { if (k > n) return; x.beginPath(); x.moveTo(...c0); x.lineTo(PX(a), PY(b)); x.stroke(); x.fillRect(PX(a) - 4, PY(b) - 4, 8, 8); });
  x.lineWidth = 1.5; cx.forEach(([a, b, c, d, s, ch], k) => { if (k > n) return; x.strokeRect(PX(a), PY(b), PX(c) - PX(a), PY(d) - PY(b)); s && rotulo(x, s, ch ? PX(a) : PX(c) + 2, ch ? PY(d) + 14 : PY(b) + 12, ch, ch ? "演奏" : ""); });
}
const pl = $(".player"), plV = $("video", pl);
$(".pi-abrir").onclick = () => { plV.src = `assets/drops/c${D.drops[piAtual].n}.mp4`; for (const k in vids) vids[k].pause(); abV.pause(); roV.pause(); $$(".pa-col video").forEach(v => v.pause()); pl.showModal(); toca(plV); };
$(".pl-x").onclick = () => pl.close(); pl.addEventListener("close", () => { plV.pause(); plV.removeAttribute("src"); plV.load(); });

/* ───────── palcos: vídeos do dia a dia passando atrás ───────── */
const palcos = $(".palcos"), cols = $$(".pa-col"); io.observe(palcos);
[[1, 5, 2, 4], [3, 7, 8, 6]].forEach((c, k) => [...c, ...c].forEach(n => { const d = document.createElement("div"); d.innerHTML = `<video muted loop playsinline preload="none" poster="assets/video/f${n}.jpg" data-src="assets/video/f${n}.mp4"></video>`; cols[k].append(d); }));
const pv = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on) { if (!v.src) v.src = v.dataset.src; toca(v); } else v.pause(); }), { rootMargin: "10%" }); $$(".pa-col video").forEach(v => pv.observe(v));

/* ───────── redes ───────── */
const redes = $(".redes"), roCv = $(".re-roda"), roG = gl(roCv, RODA, 1), roV = document.createElement("video"), linhas = $(".re-linhas"); io.observe(redes);
roV.muted = roV.loop = roV.playsInline = true; roV.preload = "none"; roV.src = "assets/video/roda.mp4";
const nos = $$(".no"); linhas.innerHTML = nos.map(() => "<line/>").join("") + '<circle r="9" fill="#fff" stroke="#17375c"/><circle r="3" fill="#17375c"/>';
function redesQuadro(T) {
  if (roV.paused) toca(roV); if (roG) { if (roV.readyState >= 2) roG.tex(0, roV); roG.pinta({ T: T % 600, A: 16 / 9, Z: cel() ? 2 : 0, Y: .43 }); }
  const w = redes.clientWidth, h = redes.clientHeight, r = w / h, vr = 16 / 9, W = cel() ? w * 2 : r < vr ? h * vr : w, H = W / vr;
  const E = L.eixo, d = roV.duration || 8, m = d / 2, e = E[Math.round(lim(1 - Math.abs(roV.currentTime - m) / m) * (E.length - 1))];
  const x = (w - W) / 2 + e[0] * W, y = (cel() ? h * .57 : h / 2) - H / 2 + e[1] * H;
  const R0 = redes.getBoundingClientRect(); $$("line", linhas).forEach((l, j) => { const q = nos[j].getBoundingClientRect(); l.setAttribute("x1", x); l.setAttribute("y1", y); l.setAttribute("x2", q.left - R0.left + q.width / 2); l.setAttribute("y2", q.top - R0.top + q.height / 2); });
  $$("circle", linhas).forEach(c => { c.setAttribute("cx", x); c.setAttribute("cy", y); });
}

/* ───────── fotos em pontos ───────── */
const fo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; fo.unobserve(e.target); const i = $("img", e.target), on = () => e.target.classList.add("on"); i.complete ? on() : i.addEventListener("load", on, { once: true }); }), { threshold: .3 });
$$("[data-foto]").forEach(f => { f.style.backgroundImage = `url(assets/${f.dataset.pasta || "fotos"}/${f.dataset.foto}-p.png)`; f.style.backgroundPosition = $("img", f).style.objectPosition || "50% 50%"; fo.observe(f); });

/* ───────── contadores ───────── */
const co = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; co.unobserve(e.target); const n = +e.target.dataset.conta; if (calmo) return; const t0 = performance.now(); (function f(t) { const k = lim((t - t0) / 1300); e.target.textContent = Math.round(n * (1 - (1 - k) ** 3)); k < 1 && requestAnimationFrame(f); })(t0); }), { threshold: .6 });
$$("[data-conta]").forEach(e => co.observe(e));

/* ───────── ações ───────── */
const aviso = $(".aviso"); let av; const diz = s => { aviso.textContent = s; aviso.classList.add("on"); clearTimeout(av); av = setTimeout(() => aviso.classList.remove("on"), 2200); };
const copia = async (t, ok) => { try { await navigator.clipboard.writeText(t); diz(ok); } catch { prompt("Copie o texto:", t); } };
$("#copiar").onclick = () => copia($$("#rel-texto p").map(p => p.textContent.trim()).join("\n\n"), "Release copiado");
$("#mail").onclick = () => copia(D.email, "E-mail copiado");
$(".bo-zap").href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(D.mensagem)}`;
$("#ver-mais").onclick = e => { const a = $("#rel-texto").classList.toggle("aberto"); e.target.textContent = a ? "Ver menos" : "Ver mais"; e.target.setAttribute("aria-expanded", a); };
$$("[data-ouvir]").forEach(b => b.onclick = () => { const p = $(".fx-player", b.closest(".faixa")); if (p.firstChild) { p.textContent = ""; b.textContent = "Ouvir aqui"; return; } $$(".fx-player").forEach(x => x.textContent = ""); $$("[data-ouvir]").forEach(x => x.textContent = "Ouvir aqui"); const f = document.createElement("iframe"); f.src = `https://open.spotify.com/embed/track/${b.dataset.ouvir}?theme=0`; f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen"; f.title = "Player do Spotify"; p.append(f); b.textContent = "Fechar player"; });
const menu = $(".menu-btn"), abre = on => { document.body.classList.toggle("menu-aberto", on); menu.setAttribute("aria-expanded", on); menu.textContent = on ? "Fechar" : "Menu"; };
menu.onclick = () => abre(!document.body.classList.contains("menu-aberto")); $$(".topo nav a").forEach(a => a.addEventListener("click", () => abre(false))); addEventListener("keydown", e => e.key === "Escape" && abre(false));

/* ───────── entrada em pontos ───────── */
const ent = $(".entrada");
if (calmo || location.hash) ent.remove(); else {
  const c = $("canvas", ent), P = 3, w = c.width = Math.ceil(innerWidth / P), h = c.height = Math.ceil(innerHeight / P), x = c.getContext("2d"), im = x.createImageData(w, h), px = new Uint32Array(im.data.buffer), cor = 0xff5c3717, lm = new Float32Array(w * h);
  const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.hypot(i / w - .5, (j / h - .5) * .8) * 1.25 + .12 * Math.sin(i / w * 9 + j / h * 4); lm[j * w + i] = d * .62 + B[(j & 7) * 8 + (i & 7)] / 64 * .38; }
  px.fill(cor); x.putImageData(im, 0, 0); let ini;
  const vai = t => { ini ??= t; const k = (t - ini - 1050) / 1100; if (k > 0) { ent.classList.add("sai"); const q = k * 1.2 - .1; for (let i = 0; i < px.length; i++) px[i] = lm[i] > q ? cor : 0; x.putImageData(im, 0, 0); } k < 1 ? requestAnimationFrame(vai) : ent.remove(); }; requestAnimationFrame(vai); setTimeout(() => ent.remove(), 5000);
}

/* ───────── laço único ───────── */
const topo = $(".topo"), fita = $(".fita b"), tons = $$("main [data-tom]"), brancas = $$(".release,.numeros,.fotos,.redes"), logoT = $(".topo-logo"), fitaT = $(".fita"), navT = $(".topo nav"), menuT = $(".menu-btn"), navA = $$(".topo nav a"), alvos = navA.map(a => $(a.getAttribute("href")));
let ant = 0, rx = -9e3, ry = 0, ultY = -1; addEventListener("pointermove", e => { if (e.pointerType === "mouse") { rx = e.clientX; ry = e.clientY; } }, { passive: true });
function laco(ms) {
  requestAnimationFrame(laco); const T = ms / 1000, dt = Math.min(.05, T - ant); ant = T; if (pl.open) return; const y = scrollY, H = innerHeight;
  if (y !== ultY) { ultY = y; topo.classList.toggle("inicio", y < H * .7);
    const rs = tons.map(s => [s.getBoundingClientRect(), s.dataset.tom]), em = x => { let t = "claro"; rs.forEach(([r, d]) => { if (r.top <= 34 && r.bottom > 34 && r.left <= x && r.right >= x) t = d; }); return t; };
    const pr = palcos.getBoundingClientRect(), noPa = pr.top <= 34 && pr.bottom > 60; [logoT, fitaT, navT, menuT].forEach(n => { const r = n.getBoundingClientRect(); n.dataset.t = noPa ? "escuro" : em(lim(r.left + 20, 0, innerWidth)); });
    const c = brancas.some(s => { const r = s.getBoundingClientRect(); return r.top <= 10 && r.bottom > 60; }); topo.classList.toggle("chapa", c); if (c) [logoT, fitaT, navT, menuT].forEach(n => n.dataset.t = "claro");
    let q = -1; alvos.forEach((a, i) => { if (a.getBoundingClientRect().top < H * .5) q = i; }); navA.forEach((a, i) => a.classList.toggle("aqui", i === q));
    const s = y / 45; fita.textContent = [s / 3600, s / 60 % 60, s % 60].map(v => doisD(Math.floor(v))).join(":"); }
  titulos.forEach(({ el, ls, k }) => { if (!visiveis.has(el)) return; const r = el.getBoundingClientRect(), p = calmo ? .4 : 1 - r.top / H, perto = rx > r.left - 150 && rx < r.right + 150 && ry > r.top - 150 && ry < r.bottom + 150;
    ls.forEach((o, i) => { let f = curva(irreg(i) + k * 1.9 + p * 3.4) * .82; if (perto && !cel()) { const b = o.l.getBoundingClientRect(), d = Math.hypot(rx - b.left - b.width / 2, ry - b.top - b.height / 2); f = mix(f, 1, lim(1 - d / 190)); } pesar(o, f); }); });
  if (visiveis.has(frase)) { const p = calmo ? .5 : prog(frase); fraseLs.forEach((o, i) => pesar(o, curva(irreg(i) * 1.2 + p * 6.5))); }
  abs.forEach(a => a.g && visiveis.has(a.cv) && a.g.pinta({ T: calmo ? 12 : T % 900, M: a.m }));
  if (visiveis.has(tresCv) && tres) { tresP = calmo ? 1 : lim(tresP + (tresCv.getBoundingClientRect().top < H * .72 ? dt * .8 : 0)); tres.pinta({ T: calmo ? 9 : T % 900, P: tresP }); }
  if (visiveis.has(abV)) { if (abV.paused) toca(abV); leAbertura(); } else if (!abV.paused) abV.pause();
  if (visiveis.has(pista)) pistaQuadro(T, dt); else for (const k in vids) vids[k].paused || vids[k].pause();
  if (visiveis.has(palcos)) { const r = palcos.getBoundingClientRect(), p = (H - r.top) / (r.height + H); cols.forEach((c, k) => { const sobra = c.scrollHeight - r.height; c.style.transform = `translate3d(0,${-Math.max(0, sobra) * (k ? 1 - p : p) * .9}px,0)`; }); }
  if (visiveis.has(redes)) redesQuadro(T); else roV.paused || roV.pause();
}
document.fonts.ready.then(() => document.fonts.load('800 80px "Inter Tight"')).then(desenhaTres); addEventListener("resize", () => { desenhaTres(); ultY = -1; });
requestAnimationFrame(laco);
})();
