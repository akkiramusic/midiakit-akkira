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
    [...p].forEach(c => { const l = document.createElement("span"); l.className = "l"; l.dataset.c = c; l.style.setProperty("--a", [100, 160, 200, 20, 75, 250][(c.charCodeAt(0) + ls.length) % 6] + "deg"); l.textContent = c; s.append(l); ls.push({ l, w: -1 }); }); cx.append(s); });
  return ls;
}
$$(".t").forEach((el, k) => { titulos.push({ el, ls: letras(el), k }); io.observe(el); });
const frase = $(".frase"), fraseLs = $$(".frase-txt>span").map(s => letras(s)).flat(); io.observe(frase);
const pesar = (o, f, g = f) => { const m = cel() ? 230 : innerWidth < 1101 ? 210 : 165, w = Math.round((m + (600 - m) * f * f) / 15) * 15, k = Math.round(g * 34) * 5 - 36; if (w !== o.w) { o.w = w; o.l.style.fontWeight = w; o.l.style.setProperty("--sx", (.79 + .15 * w / 600).toFixed(3)); } if (k !== o.k) { o.k = k; o.l.style.setProperty("--k", k + "%"); } };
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
/* um contexto só para a página toda (o celular derruba quem abre vários): desenha fora da tela e copia para cada canvas */
const M = { cv: document.createElement("canvas"), pr: new Map(), v: 0, vivo: false };
M.g = M.cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
function motor() { const g = M.g; M.pr.clear(); M.v++; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); M.vivo = true; }
if (M.g) { motor(); M.cv.addEventListener("webglcontextlost", e => { e.preventDefault(); M.vivo = false; }); M.cv.addEventListener("webglcontextrestored", motor); }
function programa(frag) { let p = M.pr.get(frag); if (p) return p; const g = M.g, pr = g.createProgram();
  for (const [t, c] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, BASE + frag]]) { const sh = g.createShader(t); g.shaderSource(sh, c); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(sh)); g.attachShader(pr, sh); }
  g.bindAttribLocation(pr, 0, "a"); g.linkProgram(pr); const u = {}; p = { pr, loc: n => u[n] ??= g.getUniformLocation(pr, n) }; M.pr.set(frag, p); return p; }
function gl(cv, frag, nTex = 0, passo = 0) {
  const g = M.g; if (!g) return null; const x = cv.getContext("2d", { alpha: false }), fonte = []; let tx = [], v = -1;
  const envia = (i, src) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); } catch {} };
  const prepara = () => { if (v === M.v) return; v = M.v; tx = []; for (let i = 0; i < nTex; i++) { tx[i] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); for (const [k, y] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, y); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array([12, 31, 55])); if (fonte[i]) envia(i, fonte[i]); } };
  return { cv, compila() { M.vivo && programa(frag); },
    tex(i, src) { fonte[i] = src; if (!M.vivo) return; prepara(); envia(i, src); },
    pinta(vals) { if (!M.vivo) return; prepara(); const d = passo ? 1 / passo : dpr(), w = Math.max(1, Math.round(cv.clientWidth * d)), h = Math.max(1, Math.round(cv.clientHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (M.cv.width < w) M.cv.width = w; if (M.cv.height < h) M.cv.height = h;
      const p = programa(frag); g.useProgram(p.pr); g.viewport(0, 0, w, h); for (let i = 0; i < nTex; i++) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); g.uniform1i(p.loc("t" + i), i); }
      g.uniform2f(p.loc("R"), w, h); g.uniform1f(p.loc("K"), passo ? 1 : d); for (const n in vals) { const y = vals[n]; Array.isArray(y) ? g["uniform" + y.length + "f"](p.loc(n), ...y) : g.uniform1f(p.loc(n), y); } g.drawArrays(g.TRIANGLES, 0, 3);
      x.drawImage(M.cv, 0, M.cv.height - h, w, h, 0, 0, w, h); } };
}
/* feixes de luz + spray, em pontos finos */
const ABSTRATO = `uniform float M,W;
void main(){vec2 p=v;float ar=R.x/R.y,t=T*.6;vec2 q=vec2(p.x*ar,p.y);
 float eixo=mix(mix(.82,.70,M),.87,W)+.07*sin(p.y*5.+t*.35)+.05*sin(p.y*13.-t*.2);
 float dx=(p.x-eixo)*mix(1.,ar,.5);
 float nuv=fb(vec2(q.x*2.2+t*.05,q.y*7.-t*.06));
 float l=exp(-dx*dx*26.)*smoothstep(.34,.86,nuv+.16*sin(p.y*22.+t*.4))*.86;
 for(int i=0;i<20;i++){float f=float(i),y=fract(h1(f+1.)+t*.006*(h1(f+7.)-.5)),c=eixo+(h1(f+3.)-.5)*.34+.05*sin(t*.25+f),lg=.12+.42*h1(f+11.);
  float d=abs(p.y-y);l+=(.0011/(d+.0011)+.18*exp(-d*170.))*smoothstep(lg,0.,abs(p.x-c))*(.25+.75*h1(f+5.))*(.75+.25*sin(t*.9+f*2.));}
 for(int i=0;i<4;i++){float f=float(i),x=mix(.78,.66,M)+(h1(f+21.)-.5)*.46,d=abs(p.x-x)*ar,y0=h1(f+31.);l+=.0011/(d+.0011)*smoothstep(.38,0.,abs(p.y-y0))*.7;vec2 e=vec2((p.x-x)*ar,p.y-y0);l+=.35*exp(-dot(e,e)*900.);}
 float sp=fb(q*1.7+vec2(t*.05,-t*.04));l+=smoothstep(.42,.85,sp)*mix(.22,.42,M);
 l*=mix(1.,max(smoothstep(.40,.66,p.y),smoothstep(.90,.96,p.x)),W);l=clamp(l,0.,1.);
 vec2 c=floor(gl_FragCoord.xy/(1.6*K));float li=b8(c)*.8+h2(c+floor(T*8.))*.2;
 float pt=step(li,l*.92);float s=mix(l*.72,pt*(.35+.65*l),.62);
 vec3 a=mix(vec3(.039,.165,.243),vec3(.051,.271,.412),M),b=mix(vec3(.345,.698,.784),vec3(.953,.976,.984),l);
 vec3 esc=mix(a,b,s*mix(.92,.62,M)),cla=mix(vec3(1.),mix(vec3(.490,.765,.831),vec3(.055,.298,.455),l*l),s);
 gl_FragColor=vec4(mix(esc,cla,W),1.);}`;
/* líquido azul com grão */
const FLUIDO = `uniform float M;
void main(){vec2 q=v*vec2(R.x/R.y,1.)*1.15;float t=T*.10;vec2 w=vec2(fb(q*1.3+t),fb(q*1.3+vec2(5.2,1.3)-t));float n=fb(q*1.2+w*2.1+t*.5),m=fb(q*2.+w.yx*1.6-t*.7);
 vec2 c=floor(gl_FragCoord.xy/(1.7*K));float g=h2(c+floor(T*9.)),li=b8(c);
 vec3 e=mix(vec3(.063,.314,.463),vec3(.035,.149,.220),smoothstep(.36,.62,n));e=mix(e,vec3(.149,.471,.576),smoothstep(.46,.74,m)*.85);e+=step(li,smoothstep(.56,.86,m)*.55)*.09;
 vec3 b=mix(vec3(1.),vec3(.337,.690,.776),step(li+.02,smoothstep(.50,.84,m)*.55));
 vec3 o=mix(e,b,M);o+=(g-.5)*mix(.055,.02,M);gl_FragColor=vec4(o,1.);}`;
/* três ondas com separação de cor nas pontas; mudam com a sonoridade escolhida */
const ONDAS = `uniform float A,Q;
void main(){float x=(v.x-.5)*R.x/R.y,b=abs(v.x-.5)*2.;vec3 c=vec3(1.);
 for(int i=0;i<3;i++){float f=float(i),y=mix(.63,.80,v.x)+A*mix(.05,.11,v.x)*sin(x*Q+T*.55+f*(.10+.55*b*b))+A*.03*sin(x*Q*2.3-T*.4+f*.3),d=abs(v.y-y)*R.y/(K*900.);
  vec3 k=i==0?vec3(.055,.298,.455):i==1?vec3(.200,.537,.631):vec3(.608,.816,.867);float l=.0016/(d+.0016)*.85+.13*exp(-d*13.);
  float li=b8(floor(gl_FragCoord.xy/(1.7*K)));l=mix(l,step(li+.02,l),.5*step(l,.6));c-=(1.-k)*l*.66*mix(.3,1.,smoothstep(.1,.75,v.x));}
 gl_FragColor=vec4(max(c,vec3(.055,.298,.455)),1.);}`;
/* pontos redondos em ordem de Bayer; o disparo e o toque espalham uma onda */
const CAMPO = `uniform vec3 C;
void main(){float z=6.*K;vec2 id=floor(gl_FragCoord.xy/z),f=fract(gl_FragCoord.xy/z)-.5,u=floor(id/4.)*4.*z/R.y;
 float n=fb(u*2.6+vec2(T*.05,-T*.03))*1.05-.40;float d=distance(u,vec2(C.x*R.x/R.y,C.y)),a=exp(-pow((d-C.z*.75)/.09,2.))*exp(-C.z*1.5);n=max(n,a);
 float on=step(b8(id)+.02,n),p=smoothstep(.36,.28,length(f))*on;vec3 k=mix(vec3(.086,.353,.490),vec3(.592,.808,.863),clamp(a*1.3,0.,1.));
 gl_FragColor=vec4(mix(vec3(.039,.165,.243),k,p*.8),1.);}`;
const SH = { abstrato: ABSTRATO, fluido: FLUIDO, ondas: ONDAS, campo: CAMPO };
const fundos = $$(".fundo-gl").map(cv => { io.observe(cv); return { cv, k: cv.dataset.shader, g: gl(cv, SH[cv.dataset.shader]), m: +cv.dataset.modo || 0 }; });

/* #3 em pontos e spray */
const TRES = `uniform sampler2D t0;
void main(){float t=T;vec4 m=texture2D(t0,v);vec2 q=v*vec2(R.x/R.y,1.);
 float f=fb(q*2.6+vec2(t*.09,-t*.06)),dens=m.r*(.34+1.05*smoothstep(.25,.72,f));
 float halo=m.g*(1.-m.r)*smoothstep(.3,.75,fb(q*3.+vec2(-t*.07,t*.1)))*.55;
 vec2 c=floor(gl_FragCoord.xy/(1.7*K));float li=b8(c)*.72+h2(c)*.28;
 float on=step(li,(dens+halo)*P*1.02-.004);
 gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.055,.298,.455),vec3(.165,.498,.592),halo*1.3),on),1.);}`;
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
 float ti=Z>0.?smoothstep(.70,.80,v.y):smoothstep(.62,.74,v.y)*smoothstep(.72,.56,v.x);l=mix(l,1.,ti);
 vec2 c=floor(gl_FragCoord.xy/(1.7*K));float on=step(b8(c)*.9+h2(c)*.1,l*1.02+.02);
 gl_FragColor=vec4(mix(mix(vec3(.055,.298,.455),vec3(.165,.498,.592),smoothstep(.35,.9,l)),vec3(1.),on),1.);}`;
const PISTA = COVER + `uniform sampler2D t0,t1;uniform float A0,A1,X;
vec3 le(sampler2D s,vec2 u){vec2 e=vec2(.9/960.,.9/540.);vec3 c=texture2D(s,u).rgb*.4+(texture2D(s,u+e).rgb+texture2D(s,u-e).rgb+texture2D(s,u+e*vec2(1,-1)).rgb+texture2D(s,u+e*vec2(-1,1)).rgb)*.15;c.r=mix(c.r,texture2D(s,u+vec2(.0016,0)).r,.6);c.b=mix(c.b,texture2D(s,u-vec2(.0016,0)).b,.6);return c;}
void main(){float gz=sin(3.1416*clamp(X,0.,1.)),fx=floor(v.y*22.),gq=floor(T*13.);vec2 w=v;w.x+=step(.62,h1(fx+gq*3.7))*(h1(fx*2.3+gq)-.5)*.22*gz;vec3 a=le(t0,cv(w,A0,.5)),b=le(t1,cv(w,A1,.5));a.r=mix(a.r,texture2D(t0,cv(w+vec2(.02*gz,0.),A0,.5)).r,gz);b.b=mix(b.b,texture2D(t1,cv(w-vec2(.02*gz,0.),A1,.5)).b,gz);
 vec2 c=floor(gl_FragCoord.xy/(2.*K));float on=step(b8(c)*.75+fb(v*vec2(4.,3.))*.25+.001,X);
 vec3 o=mix(a,b,on);float l=dot(o,vec3(.3,.55,.15));
 vec3 d=mix(vec3(.024,.102,.153),vec3(.298,.647,.737),smoothstep(0.,.5,l));d=mix(d,vec3(.97,.985,.99),smoothstep(.48,.95,l));
 o=mix(o,d,.74);o+=(h2(floor(gl_FragCoord.xy/(1.2*K))+floor(T*14.)*3.1)-.5)*.085*(1.-.5*l);
 o*=1.-.35*pow(length(v-.5)*1.25,2.6);gl_FragColor=vec4(o,1.);}`;

/* ───────── abertura: a câmera lendo ───────── */
const abV = $(".ab-video"), abC = $(".ab-leitura"), abX = abC.getContext("2d"), L = window.LEITURA, abB = $(".ab-base"); io.observe(abV);
const FAM = '"Courier Prime",monospace', JA = '"Zen Kaku Gothic New",sans-serif';
const amostra = (arr, t) => arr[Math.min(arr.length - 1, Math.floor(t * L.fps + .5))];
let foco = .5;
const estrela = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .2 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
function tela(cv, x) { const d = dpr(), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d)) cv.width = Math.round(w * d); if (cv.height !== Math.round(h * d)) cv.height = Math.round(h * d); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [w, h]; }
function rotulo(x, txt, px, py, cheio, ja) { x.font = `700 13px ${FAM}`; const w = x.measureText(txt).width + (ja ? 36 : 0); if (cheio) { x.fillRect(px, py - 14, w + 12, 20); x.save(); x.fillStyle = "#0e4c74"; } else x.save(); x.fillText(txt, px + 6, py); if (ja) { x.font = `500 12px ${JA}`; x.fillText(ja, px + 12 + x.measureText("").width + w - 34, py); } x.restore(); }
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
const pista = $(".pista"), piCv = $(".pi-canvas"), piG = gl(piCv, PISTA, 2), N = D.drops.length; io.observe(pista);
const vids = {}; let piAtual = 0, piDe = 0, piX = 1, piPlano;
const pvid = i => vids[i] ??= (() => { const v = document.createElement("video"), p = cel() ? "m" : "p"; v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = `assets/drops/${p}${D.drops[i].n}.mp4`; return v; })();
if (!piG) { piPlano = document.createElement("video"); piPlano.className = "pi-plano"; piPlano.muted = piPlano.loop = piPlano.playsInline = true; piCv.replaceWith(piPlano); }
const doisD = n => String(n).padStart(2, "0");
D.drops.forEach((d, i) => { const li = document.createElement("li"), b = document.createElement("button"); b.textContent = doisD(i + 1); b.setAttribute("aria-label", `Ir para o Drop ${doisD(i + 1)}`); b.onclick = () => scrollTo({ top: pista.offsetTop + (pista.offsetHeight - innerHeight) * ((i + .5) / N), behavior: calmo ? "auto" : "smooth" }); li.append(b); $(".pi-lista").append(li); });
const capa = {}, pcapa = i => capa[i] ??= Object.assign(new Image(), { src: `assets/drops/${cel() ? "m" : "p"}${D.drops[i].n}.jpg` });
const piBt = $$(".pi-lista button");
function piTroca(i, ja) { if (!ja && i === piAtual) return; piDe = piAtual; piAtual = i; piX = ja ? 1 : 0; const d = D.drops[i]; const s = $$(".pi-atual span"); s[0].textContent = doisD(i + 1); s[1].textContent = d.dur; $(".pi-abrir").setAttribute("aria-label", `Assistir ao Drop ${doisD(i + 1)} com som`); $(".pi-tela").style.backgroundImage = `url(assets/drops/${cel() ? "m" : "p"}${d.n}.jpg)`; piBt.forEach((b, k) => b.classList.toggle("on", k === i)); if (piPlano) { piPlano.src = pvid(i).src; toca(piPlano); } }
piTroca(0, true);
function pistaQuadro(T, dt) {
  const i = Math.min(N - 1, Math.floor(prog(pista) * N)); piTroca(i); piX = lim(piX + dt * 1.25); if (piPlano) return;
  const a = pvid(piDe), b = pvid(piAtual); for (const k in vids) { const v = vids[k], usa = v === b || (v === a && piX < 1); if (usa && v.paused) toca(v); if (!usa && !v.paused) v.pause(); }
  D.drops.forEach((_, k) => pcapa(k)); if (piAtual + 1 < N) pvid(piAtual + 1);
  // enquanto o vídeo não chega, entra a capa dele: a troca nunca fica presa no drop anterior
  const poe = (t, k, v) => { const c = pcapa(k); if (v.readyState >= 2) { piG.tex(t, v); return v.videoWidth / v.videoHeight; } if (c.complete && c.naturalWidth) { piG.tex(t, c); return c.naturalWidth / c.naturalHeight; } return cel() ? 9 / 16 : 16 / 9; };
  const A0 = piX < 1 ? poe(0, piDe, a) : 1.78, A1 = poe(1, piAtual, b); piG.pinta({ T: T % 600, X: piX, A0, A1 });
}
const pl = $(".player"), plV = $("video", pl);
$(".pi-abrir").onclick = () => { plV.src = `assets/drops/c${D.drops[piAtual].n}.mp4`; for (const k in vids) vids[k].pause(); abV.pause(); roV.pause(); $$(".pa-col video,.pa-duo video").forEach(v => v.pause()); pl.showModal(); toca(plV); };
$(".pl-x").onclick = () => pl.close(); pl.addEventListener("close", () => { plV.pause(); plV.removeAttribute("src"); plV.load(); });

/* ───────── palcos: vídeos do dia a dia passando atrás ───────── */
const palcos = $(".palcos"), cols = $$(".pa-col"); io.observe(palcos);
[[1, 5, 2, 4], [3, 7, 8, 6]].forEach((c, k) => [...c, ...c].forEach(n => { const d = document.createElement("div"); d.innerHTML = `<video muted loop playsinline preload="none" poster="assets/video/f${n}.jpg" data-src="assets/video/f${n}.mp4"></video>`; cols[k].append(d); }));
const pv = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on) { if (!v.src) v.src = v.dataset.src; toca(v); } else v.pause(); }), { rootMargin: "10%" }); $$(".pa-col video").forEach(v => pv.observe(v));
// encontros: um vídeo por vez; quando acaba, entra o próximo
const duo = $(".pa-duo"), duV = $$(".pa-v"), duB = $$(".pa-nav button"); let duI = 0, duOn = false, duX = null;
const duToca = () => { const v = $("video", duV[duI]); if (!v.src) v.src = v.dataset.src; if (!calmo) toca(v); };
function duVai(k) { k = (k + duV.length) % duV.length; if (k === duI) return; const a = duI; duI = k; duV.forEach((f, i) => { f.classList.toggle("on", i === k); f.classList.toggle("sai", i === a); }); duo.classList.toggle("volta", k < a); duo.classList.remove("anda"); void duo.offsetWidth; duo.classList.add("anda"); const v = $("video", duV[k]); if (v.src) v.currentTime = 0; $("video", duV[a]).pause(); if (duOn) duToca(); }
duV.forEach((f, i) => $("video", f).addEventListener("ended", () => i === duI && duVai(i + 1))); duB.forEach((b, i) => b.onclick = () => duVai(i));
$$(".pa-line li[data-v]").forEach(l => { l.onclick = () => duVai(+l.dataset.v); l.onpointerenter = e => e.pointerType === "mouse" && duVai(+l.dataset.v); });
duo.addEventListener("pointerdown", e => duX = e.clientX); addEventListener("pointerup", e => { if (duX === null) return; const d = e.clientX - duX; duX = null; if (Math.abs(d) > 40) duVai(duI - Math.sign(d)); });
new IntersectionObserver(([e]) => { duOn = e.isIntersecting; duOn ? duToca() : $("video", duV[duI]).pause(); }, { rootMargin: "10%" }).observe(duo);

/* ───────── redes ───────── */
const redes = $(".re-palco"), roCv = $(".re-roda"), roG = gl(roCv, RODA, 1), roV = document.createElement("video"), linhas = $(".re-linhas"); io.observe(redes);
roV.muted = roV.loop = roV.playsInline = true; roV.preload = "none"; roV.src = "assets/video/roda.mp4";
const nos = $$(".no"); linhas.innerHTML = nos.map(() => "<line/>").join("") + '<circle r="9" fill="#fff" stroke="#0e4c74"/><circle r="3" fill="#0e4c74"/>';
function redesQuadro(T) {
  if (roV.paused) toca(roV); if (roG) { if (roV.readyState >= 2) roG.tex(0, roV); roG.pinta({ T: T % 600, A: 16 / 9, Z: cel() ? 2 : 0, Y: .43 }); }
  const w = redes.clientWidth, h = redes.clientHeight, r = w / h, vr = 16 / 9, W = cel() ? w * 2 : r < vr ? h * vr : w, H = W / vr;
  const E = L.eixo, d = roV.duration || 8, m = d / 2, e = E[Math.round(lim(1 - Math.abs(roV.currentTime - m) / m) * (E.length - 1))];
  const x = (w - W) / 2 + e[0] * W, y = (cel() ? h * .57 : h / 2) - H / 2 + e[1] * H;
  const R0 = redes.getBoundingClientRect(); $$("line", linhas).forEach((l, j) => { const q = nos[j].getBoundingClientRect(); l.setAttribute("x1", x); l.setAttribute("y1", y); l.setAttribute("x2", q.left - R0.left + q.width / 2); l.setAttribute("y2", q.top - R0.top + q.height / 2); });
  $$("circle", linhas).forEach(c => { c.setAttribute("cx", x); c.setAttribute("cy", y); });
}

/* ───────── glitch: a imagem quebra em fatias por um instante ───────── */
function glitch(img, cv, ms = 380) {
  if (calmo || !img.naturalWidth) return; const w = cv.width = Math.min(900, img.clientWidth), h = cv.height = Math.round(w * img.clientHeight / img.clientWidth), x = cv.getContext("2d"), e = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / e, sh = h / e, op = getComputedStyle(img).objectPosition.split(" ").map(parseFloat), sx = (img.naturalWidth - sw) * op[0] / 100, sy = (img.naturalHeight - sh) * op[1] / 100, t0 = performance.now(); let ult = 0; cv.style.opacity = 1;
  (function f(t) { const k = (t - t0) / ms; if (k >= 1) { cv.style.opacity = 0; return; } if (t - ult > 45) { ult = t; x.globalCompositeOperation = "source-over"; x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h); for (let y = 0; y < h;) { const a = 6 + Math.random() * h * .11, o = Math.random() < .55 ? (Math.random() - .5) * w * .3 * (1 - k) : 0; if (o) { x.globalCompositeOperation = "source-over"; x.drawImage(img, sx, sy + y / e, sw, a / e, o, y, w, a); x.globalCompositeOperation = "screen"; x.globalAlpha = .55; x.fillStyle = "#24748f"; x.fillRect(o > 0 ? 0 : w + o, y, Math.abs(o), a); x.drawImage(img, sx, sy + y / e, sw, a / e, o * 1.5, y, w, a); x.globalAlpha = 1; } y += a; } } requestAnimationFrame(f); })(t0 + 1);
}
$$(".fx-capa").forEach(c => { const v = document.createElement("canvas"), i = $("img", c); v.className = "glitch"; c.append(v); i.addEventListener("load", () => {}); c.addEventListener("pointerenter", () => glitch(i, v, 450)); });

/* ───────── fotos: cada troca dá um glitch ───────── */
const fotos = $(".fotos"), foT = $(".fo-tela"), foP = $(".fo-palco"), fts = $$(".ft"), mira = $(".fo-mira"); io.observe(fotos);
fts.forEach(f => { const c = document.createElement("canvas"); c.className = "glitch"; f.append(c); }); let foI = -1, foT0 = 0, foC = [.5, .5, 9], foR = [0, 0];
function foPoe() { const W = innerWidth, m = cel(), lado = m ? W * .74 : W * .36; fts.forEach((f, k) => { const d = k - foI, a = Math.abs(d); f.style.visibility = a > 1 ? "hidden" : "visible"; f.style.zIndex = 10 - a; f.style.filter = a ? `blur(${m ? 5 : 9}px) brightness(.62) saturate(.6)` : "none"; f.dataset.d = d; f.style.setProperty("--lx", d * lado + "px"); f.style.setProperty("--e", a ? .6 : 1); }); const f = fts[foI]; mira.style.setProperty("--w", f.offsetWidth + 34 + "px"); mira.style.setProperty("--h", f.offsetHeight + 34 + "px"); }
const vaiFoto = k => scrollTo({ top: fotos.offsetTop + (fotos.offsetHeight - innerHeight) * ((k + .5) / fts.length), behavior: "auto" });
fts.forEach((f, k) => f.addEventListener("click", () => { if (k !== foI) vaiFoto(k); else glitch($("img", f), $("canvas", f)); }));
let foX = null; foP.addEventListener("pointerdown", e => foX = e.clientX); addEventListener("pointerup", e => { if (foX === null) return; const d = e.clientX - foX; foX = null; if (Math.abs(d) > 50) vaiFoto(lim(foI - Math.sign(d), 0, fts.length - 1)); });
foP.addEventListener("pointermove", e => { if (e.pointerType === "mouse") foR = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; });
function fotosQuadro(T, dt) {
  const p = prog(fotos), k = Math.min(fts.length - 1, Math.floor(p * fts.length)); mira.parentNode.parentNode.style.setProperty("--p", p.toFixed(4)); foC[2] += dt;
  if (k !== foI && (foI < 0 || T - foT0 > .42)) { const ini = foI < 0; foI = k; foT0 = T; foPoe(); if (!ini && fotos.getBoundingClientRect().top <= 1) { foC = [.5, .53, 0]; if (!calmo) { glitch($("img", fts[k]), $("canvas", fts[k]), 420); } } }
  const z = 1 + .05 * Math.min(1, (T - foT0) / 3); fts.forEach(f => { const d = +f.dataset.d; if (Math.abs(d) > 1) return; f.style.transform = `translate(-50%,-50%) translate3d(calc(var(--lx) + ${-foR[0] * (d ? 40 : 18)}px),${-foR[1] * 14}px,0) rotateY(${d * -26 + foR[0] * 9}deg) rotateX(${-foR[1] * 7}deg) scale(calc(var(--e) * ${d ? 1 : z}))`; });
}

/* ───────── parceria: desenhos feitos de pontos que se juntam ───────── */
const FORMA = {
  uniao(x) { x.beginPath(); x.arc(38, 50, 27, 0, 7); x.moveTo(89, 50); x.arc(62, 50, 27, 0, 7); x.stroke(); x.save(); x.beginPath(); x.arc(38, 50, 27, 0, 7); x.clip(); x.beginPath(); x.arc(62, 50, 27, 0, 7); x.fill(); x.restore(); },
  ondas(x) { x.beginPath(); x.arc(50, 50, 8, 0, 7); x.fill(); [20, 31, 42].forEach(r => { x.beginPath(); x.arc(50, 50, r, 0, 7); x.stroke(); }); },
  ingresso(x) { x.translate(50, 50); x.rotate(-.32); x.fillRect(-42, -23, 84, 46); x.globalCompositeOperation = "destination-out"; [-23, 23].forEach(y => { x.beginPath(); x.arc(16, y, 7, 0, 7); x.fill(); }); for (let y = -12; y < 14; y += 8) x.fillRect(14.5, y, 3, 4.5); x.fillRect(-32, -10, 34, 4); x.fillRect(-32, 1, 24, 4); },
  barras(x) { [[8, 22], [31, 38], [54, 56], [77, 82]].forEach(([a, h]) => x.fillRect(a, 92 - h, 16, h)); },
};
const icones = $$(".pc canvas").map(cv => { io.observe(cv); const o = document.createElement("canvas"); o.width = o.height = 100; const x = o.getContext("2d", { willReadFrequently: true }); x.lineWidth = 5; FORMA[cv.dataset.forma](x); const d = x.getImageData(0, 0, 100, 100).data, ps = []; for (let j = 1; j < 100; j += 2.6) for (let i = 1; i < 100; i += 2.6) { const a = d[(Math.floor(j) * 100 + Math.floor(i)) * 4 + 3]; if (a > 90) { const an = Math.random() * 6.28, r = 20 + Math.random() * 60; ps.push({ x: i, y: j, px: i + Math.cos(an) * r, py: j + Math.sin(an) * r, s: .55 + Math.random() * .6, f: Math.random() * 6.28 }); } } return { cv, ps, x: cv.getContext("2d") }; });
function icone(o, T) { const { cv, ps, x } = o, d = dpr(), w = cv.clientWidth * d; if (cv.width !== Math.round(w)) cv.width = cv.height = Math.round(w); const b = cv.getBoundingClientRect(), E = cv.width / 100, on = b.top < innerHeight * .86, mx = (rx - b.left) / b.width * 100, my = (ry - b.top) / b.height * 100; x.clearRect(0, 0, cv.width, cv.width); x.fillStyle = getComputedStyle(cv).color; x.beginPath();
  for (const p of ps) { let tx = p.x + Math.sin(T * 1.1 + p.f) * .35, ty = p.y + Math.cos(T * .9 + p.f) * .35; if (!on && !calmo) { tx = p.px; ty = p.py; } const dx = tx - mx, dy = ty - my, q = Math.hypot(dx, dy); if (q < 17) { tx += dx / (q || 1) * (17 - q); ty += dy / (q || 1) * (17 - q); } const v = calmo ? 1 : .085; o.X = p.cx = mix(p.cx ?? p.px, tx, v); p.cy = mix(p.cy ?? p.py, ty, v); const r = p.s * E * (.82 + .3 * Math.sin(T * 1.6 + p.x * .09)); x.moveTo(p.cx * E + r, p.cy * E); x.arc(p.cx * E, p.cy * E, r, 0, 6.3); } x.fill(); }

/* ───────── cartões que inclinam e círculo que abre ───────── */
$$(".pc,.set").forEach(c => { c.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || calmo) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; c.style.setProperty("--ry", (x - .5) * 11 + "deg"); c.style.setProperty("--rx", (.5 - y) * 9 + "deg"); });
  c.addEventListener("pointerenter", e => { const b = c.getBoundingClientRect(); c.style.setProperty("--cx", e.clientX - b.left + "px"); c.style.setProperty("--cy", e.clientY - b.top + "px"); }); c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", 0 + "deg"); c.style.setProperty("--ry", 0 + "deg"); }); });

/* ───────── sonoridades mudam a onda ───────── */
const sons = $$(".fl-som li"), ONDA = [[1, 3.2], [1.5, 5.4], [.75, 2]]; let som = 0, onda = [1, 3.2], somT = 0, somMao = false; const poeSom = k => { som = k; sons.forEach((l, i) => l.classList.toggle("on", i === k)); }; poeSom(0);
sons.forEach((l, k) => { l.addEventListener("pointerenter", () => { somMao = true; poeSom(k); }); l.addEventListener("pointerleave", () => { somMao = false; somT = 0; }); });

/* ───────── desfoque entre os blocos, só enquanto a página anda ───────── */
const blocos = $$("main>section").slice(1), desf = document.createElement("div"); desf.className = "desfoque"; desf.innerHTML = "<i></i><i></i><i></i>"; if (!calmo) document.body.append(desf); let vel = 0, yv = scrollY;

/* ───────── fotos do release e capas nascem em pontos ───────── */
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

/* ───────── entrada: a filmadora abre, o REC é apertado e a câmera entra pela tela ───────── */
const FILMADORA = `uniform sampler2D t0,t1;uniform vec3 O,D;uniform float A,L,B,F,Z;
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cx(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.yz),p.x))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
const vec3 H=vec3(.42,.02,.335);
vec3 pain(vec3 p){vec3 q=p-H;vec2 d=vec2(-cos(A),sin(A)),n=vec2(-sin(A),-cos(A));return vec3(dot(q.xz,d),q.y,dot(q.xz,n));}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){
 vec2 r=vec2(bx(p,vec3(.74,.39,.28),.10),1.);
 r.x=max(r.x,-(bx(p-vec3(-.08,.02,.30),vec3(.55,.33,.03),.03)));
 r=un(r,vec2(bx(p-vec3(-.55,.40,-.03),vec3(.36,.10,.13),.06),1.));
 r=un(r,vec2(bx(p-vec3(-.95,.40,-.03),vec3(.06,.085,.11),.04),2.));
 r=un(r,vec2(bx(p-vec3(-.80,-.17,-.02),vec3(.11,.19,.20),.04),2.));
 r=un(r,vec2(bx(p-vec3(.20,.41,-.08),vec3(.16,.035,.06),.03),2.));
 vec3 l=p-vec3(.86,.06,-.02);float g=cx(l,.285+.008*sin(p.x*95.),.24);g=max(g,-cx(l-vec3(.24,0,0),.225,.10));r=un(r,vec2(g,2.));
 r=un(r,vec2(length(l-vec3(-.02,0,0))-.225,3.));
 r=un(r,vec2(cx(p-vec3(-.755+.022*B,.10,.02),.085,.03),4.));
 r=un(r,vec2(cx(p-vec3(-.742,.10,.02),.115,.012),2.));
 vec3 q=pain(p);r=un(r,vec2(bx(q-vec3(.5,0,0),vec3(.5,.315,.034),.03),5.));
 r=un(r,vec2(max(length(p.xz-H.xz)-.05,abs(p.y-.02)-.22),2.));return r;}
void main(){vec2 u=(v-.5)*2.*vec2(R.x/R.y,1.);vec3 f=normalize(D-O),ri=normalize(cross(f,vec3(0,1,0))),up=cross(ri,f),d=normalize(u.x*ri+u.y*up+F*f);
 float t=.02;vec2 m=vec2(0.);bool h=false;for(int i=0;i<60;i++){m=map(O+d*t);if(m.x<.0012*max(t,.4)){h=true;break;}t+=m.x*.92;if(t>11.)break;}
 float l=.10+.16*exp(-dot(u,u)*.7)+.05*fb(u*1.6+T*.1);vec3 tela=vec3(0.);float ehT=0.;
 if(h){vec3 p=O+d*t,n=vec3(0.);float ao=1.;
  for(int i=0;i<4;i++){float j=float(i);vec3 e=vec3(j==0.||j==3.?1.:-1.,j==2.||j==3.?1.:-1.,j==1.||j==3.?1.:-1.);n+=e*map(p+e*.0012).x;}n=normalize(n);
  vec3 s=normalize(vec3(-.55,.75,.75));float df=max(dot(n,s),0.),sp=pow(max(dot(reflect(d,n),s),0.),26.),rm=pow(1.-max(dot(n,-d),0.),3.);
  float al=m.y<1.5?.98:m.y<2.5?.26:m.y<3.5?.05:m.y<4.5?.95:.72;l=al*(.20+.85*df)*(.4+.6*ao)+sp*(m.y>2.5&&m.y<3.5?1.:.4)+rm*.22;
  if(m.y>2.5&&m.y<3.5)l+=.35*smoothstep(.06,0.,abs(length(p.yz-vec2(.13,.06))-.05));
  if(m.y>4.5){vec3 q=pain(p);vec2 w=vec2((q.x-.06)/.88,(q.y+.2475)/.495);
   if(q.z>.028&&w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){ehT=1.;vec3 c=texture2D(t0,w).rgb;float y=dot(c,vec3(.3,.59,.11));float ru=h2(floor(w*vec2(160.,90.))+floor(T*20.));vec3 k=mix(c,vec3(y),.45)*vec3(.72,1.0,1.10);k=mix(vec3(ru*.7),k,smoothstep(.15,.8,L));l=mix(.05+sp*.3+rm*.2,dot(k,vec3(.33)),step(.01,L));tela=k;}
   else if(q.z<-.028){vec2 g=vec2(1.-(q.x-.22)/.56,(q.y+.046)/.092);if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.)l=mix(l,.04,texture2D(t1,g).r);}}}
 float q=clamp(l,0.,1.)*3.;float k=floor(q+b8(floor(gl_FragCoord.xy))*.96);
 vec3 c=k<.5?vec3(.039,.165,.243):k<1.5?vec3(.055,.298,.455):k<2.5?vec3(.302,.651,.737):vec3(.949,.976,.980);
 gl_FragColor=vec4(mix(c,tela*.85,ehT*smoothstep(.35,.95,Z)),1.);}`;
const ent = $(".entrada"); let filmando = false;
const filma = () => { filmando = true; toca(abV); };
if (calmo || location.hash || scrollY > 40 || !M.g) { ent.remove(); filma(); } else {
  const cv = $("canvas", ent), rec = $(".en-rec"), recT = $("b", rec), g = gl(cv, FILMADORA, 2, cel() ? 1.5 : 2), ps = new Image(), lg = document.createElement("canvas"), sm = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  ps.src = "assets/video/abertura.jpg"; ps.onload = () => abV.readyState < 2 && g.tex(0, ps);
  lg.width = 1024; lg.height = 168; { const x = lg.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 168); x.scale(1024 / 2632, 168 / 432); x.translate(-16, -16); x.fillStyle = "#fff"; x.fill(new Path2D($("#logo path").getAttribute("d")), "evenodd"); } g.tex(1, lg);
  let ini, fim = false; const sai = () => { if (fim) return; fim = true; if (!filmando) filma(); ent.classList.add("sai"); setTimeout(() => ent.remove(), 600); };
  const v3 = (a, b, k) => a.map((x, i) => mix(x, b[i], k));
  const quadro = ms => { if (!ent.isConnected) return; if (ini === undefined) { g.pinta({ T: 0, O: [1.75, .85, 2.7], D: [.1, 0, .1], A: 0, L: 0, B: 0, F: 2, Z: 0 }); ini = performance.now(); requestAnimationFrame(quadro); return; }
    const t = (performance.now() - ini) / 1000, ar = innerWidth / innerHeight, longe = lim(1.05 / ar, 1, 1.75), F = 2, S = [H0[0] - .034, H0[1], H0[2] + .5], dist = F * Math.min(.2475, .44 / ar) * .97;
    const O0 = [1.75 * longe, .85 * longe, 2.7 * longe], O1 = [-2.35 * longe, .55 * longe, 1.75 * longe], a = sm(.1, 2, t), z = sm(2.45, 3.75, t), O = v3(v3(O0, O1, a), [S[0] - dist, S[1], S[2]], z), Dv = v3([.08, 0, .1 + .25 * a], S, sm(1.9, 3.2, t));
    if (t > 2.15 && !filmando) { filma(); rec.classList.add("on"); } if (filmando) recT.textContent = "00:00:" + doisD(Math.floor(Math.max(0, t - 2.15)));
    if (abV.readyState >= 2) g.tex(0, abV);
    g.pinta({ T: t, O, D: Dv, A: sm(.45, 1.7, t) * Math.PI / 2, L: sm(1.6, 2.1, t), B: t > 1.95 && t < 2.35 ? Math.sin((t - 1.95) / .4 * Math.PI) : 0, F, Z: z });
    if (t > 3.72) sai(); requestAnimationFrame(quadro); }, H0 = [.42, .02, .335];
  requestAnimationFrame(quadro); ["pointerdown", "keydown", "wheel", "touchmove"].forEach(e => addEventListener(e, sai, { once: true, passive: true })); setTimeout(sai, 7500);
}
if (M.g) { const fila = [...fundos.map(f => f.g), tres, piG, roG].filter(Boolean), pre = () => { const p = fila.shift(); if (!p) return; p.compila(); setTimeout(pre, 120); }; setTimeout(pre, 4600); }

/* ───────── laço único ───────── */
const topo = $(".topo"), fita = $(".fita b"), tons = $$("main [data-tom]"), brancas = $$(".release,.numeros,.flex,.parceria,.redes"), logoT = $(".topo-logo"), fitaT = $(".fita"), navT = $(".topo nav"), menuT = $(".menu-btn"), navA = $$(".topo nav a"), alvos = navA.map(a => $(a.getAttribute("href")));
const flexS = $(".flex"), filme = $(".filme"), fita2 = $(".fi-fita"); io.observe(flexS); io.observe(filme);
let ant = 0, letT = 0, rx = -9e3, ry = 0, ultY = -1; addEventListener("pointermove", e => { if (e.pointerType === "mouse") { rx = e.clientX; ry = e.clientY; } }, { passive: true });
function laco(ms) {
  requestAnimationFrame(laco); const T = ms / 1000, dt = Math.min(.05, T - ant); ant = T; if (pl.open) return; const y = scrollY, H = innerHeight;
  if (y !== ultY) { ultY = y; topo.classList.toggle("inicio", y < H * .7);
    const rs = tons.map(s => [s.getBoundingClientRect(), s.dataset.tom]), em = x => { let t = "claro"; rs.forEach(([r, d]) => { if (r.top <= 34 && r.bottom > 34 && r.left <= x && r.right >= x) t = d; }); return t; };
    const pr = palcos.getBoundingClientRect(), noPa = pr.top <= 34 && pr.bottom > 60; [logoT, fitaT, menuT, ...navA].forEach(n => { const r = n.getBoundingClientRect(); n.dataset.t = noPa ? "escuro" : em(lim(r.left + 20, 0, innerWidth)); });
    const c = brancas.some(s => { const r = s.getBoundingClientRect(); return r.top <= 10 && r.bottom > 60; }); topo.classList.toggle("chapa", c); if (c) [logoT, fitaT, menuT, ...navA].forEach(n => n.dataset.t = "claro");
    let q = -1; alvos.forEach((a, i) => { if (a.getBoundingClientRect().top < H * .5) q = i; }); navA.forEach((a, i) => a.classList.toggle("aqui", i === q));
    const s = y / 45; fita.textContent = [s / 3600, s / 60 % 60, s % 60].map(v => doisD(Math.floor(v))).join(":"); }
  const passo = T - letT > .055; if (passo) letT = T; // letras a 18 quadros/s: o filtro de spray é caro
  if (passo) titulos.forEach(({ el, ls, k }) => { if (!visiveis.has(el)) return; const r = el.getBoundingClientRect(), p = calmo ? .4 : 1 - r.top / H, perto = rx > r.left - 150 && rx < r.right + 150 && ry > r.top - 150 && ry < r.bottom + 150;
    ls.forEach((o, i) => { let f = curva(irreg(i) + k * 1.9 + p * 3.4) * .82; if (perto && !cel()) { const b = o.l.getBoundingClientRect(), d = Math.hypot(rx - b.left - b.width / 2, ry - b.top - b.height / 2); f = mix(f, 1, lim(1 - d / 190)); } pesar(o, f, curva(irreg(i) * 1.3 + 1.1 + k * 1.9 + p * 2.6) * .9 + (f > .9 ? .3 : 0)); }); });
  if (passo && visiveis.has(frase)) { const p = calmo ? .5 : cel() ? 1 - lim(frase.getBoundingClientRect().bottom / (H + frase.offsetHeight)) : prog(frase); fraseLs.forEach((o, i) => pesar(o, curva(irreg(i) * 1.2 + p * 6.5), curva(irreg(i) * .9 + 2 + p * 5))); }
  if (visiveis.has(flexS)) { if (!somMao && (somT += dt) > 2.6) { somT = 0; poeSom((som + 1) % 3); } onda = onda.map((x, i) => mix(x, ONDA[som][i], .035)); }
  fundos.forEach(a => { if (!a.g || !visiveis.has(a.cv)) return; const t = calmo ? 12 : T % 900; a.g.pinta(a.k === "ondas" ? { T: t, A: onda[0], Q: onda[1] } : a.k === "campo" ? { T: t, C: foC } : { T: t, M: Math.min(1, a.m), W: a.m === 2 ? 1 : 0 }); });
  icones.forEach(o => visiveis.has(o.cv) && icone(o, T));
  if (visiveis.has(filme) && !cel()) { const b = filme.getBoundingClientRect(); fita2.style.setProperty("--x", ((b.top + b.height / 2) / H - .5) * innerWidth * .13 + "px"); }
  if (visiveis.has(fotos)) fotosQuadro(T, dt);
  { const dv = Math.abs(y - yv) / Math.max(dt, .008); yv = y; vel = mix(vel, lim(dv / 1500), dv > 40 ? .16 : .09); if (vel < .012) { if (desf.style.visibility !== "hidden") desf.style.visibility = "hidden"; } else { let b = null; for (const x of blocos) { const t = x.getBoundingClientRect().top; if (t > -H * .25 && t < H * 1.2) { b = t; break; } } desf.style.visibility = b === null ? "hidden" : "visible"; desf.style.opacity = vel; if (b !== null) desf.style.transform = `translate3d(0,${b - H * .3}px,0)`; } }
  if (visiveis.has(tresCv) && tres) { tresP = calmo ? 1 : lim(tresP + (tresCv.getBoundingClientRect().top < H * .72 ? dt * .8 : 0)); tres.pinta({ T: calmo ? 9 : T % 900, P: tresP }); }
  if (visiveis.has(abV)) { if (abV.paused && filmando) toca(abV); leAbertura(); } else if (!abV.paused) abV.pause();
  if (visiveis.has(pista)) pistaQuadro(T, dt); else for (const k in vids) vids[k].paused || vids[k].pause();
  if (visiveis.has(palcos)) { duB.forEach((b, i) => { const v = $("video", duV[i]); b.style.setProperty("--p", i === duI && v.duration ? v.currentTime / v.duration : 0); }); const r = palcos.getBoundingClientRect(), p = (H - r.top) / (r.height + H); cols.forEach((c, k) => { const sobra = c.scrollHeight - r.height; c.style.transform = `translate3d(0,${-Math.max(0, sobra) * (k ? 1 - p : p) * .9}px,0)`; }); }
  if (visiveis.has(redes)) redesQuadro(T); else roV.paused || roV.pause();
}
document.fonts.ready.then(() => document.fonts.load('800 80px "Inter Tight"')).then(desenhaTres); addEventListener("resize", () => { desenhaTres(); ultY = -1; });
requestAnimationFrame(laco);
})();
