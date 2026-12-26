// Foto viva: desenha uma foto em WebGL e deixa cada casa escrever o próprio efeito (água, neblina, vidro, luz).
// viva(img, efeito, { u: () => ({ nome: numero ou [x, y] }) }). O efeito é o corpo de uma função GLSL: recebe uv (0 a 1, y para cima), devolve vec3.
// À mão no GLSL: foto(uv), ruido(p), nevoa(p), T (segundos), M (ponteiro, 0 a 1), A (proporção), R (0 a 1, quanto a foto já rolou).
// A foto normal continua na página por baixo: sem WebGL, com movimento reduzido ou com erro, fica ela.
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform float T,A,R;uniform vec2 M,C,O;vec3 foto(vec2 u){vec2 c=clamp(u,.001,.999)*C+O;return texture2D(t,vec2(c.x,1.-c.y)).rgb;}float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float nevoa(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ruido(p);p=p*2.03+17.;a*=.5;}return s;}';
export const semMovimento = parado;
export default async (img, efeito, { u = () => ({}), max = 1.5 } = {}) => {
  if (parado || !img) return null;
  try { await img.decode(); } catch { return null; }
  const cv = document.createElement('canvas'); cv.className = 'viva'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return null;
  const nomes = u(), decl = Object.entries(nomes).map(([n, x]) => `uniform ${Array.isArray(x) ? 'vec' + x.length : 'float'} ${n};`).join('');
  const pr = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, `${F}${decl}vec3 pinta(vec2 uv){${efeito}}void main(){gl_FragColor=vec4(pinta(v),1.);}`]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.error('viva:', g.getShaderInfoLog(o)); return null; } g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const p = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
  const sobe = () => { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); mede(); };
  const l = {}, U = n => l[n] ??= g.getUniformLocation(pr, n), poe = (n, x) => Array.isArray(x) ? g[`uniform${x.length}f`](U(n), ...x) : g.uniform1f(U(n), x);
  // Mesmo corte de object-fit: cover, com o object-position da própria foto.
  function mede() { const w = img.clientWidth, h = img.clientHeight, d = Math.min(devicePixelRatio, max, 1920 / Math.max(w, 1)); if (!w || !h) return; cv.width = w * d; cv.height = h * d; g.viewport(0, 0, cv.width, cv.height); const a = w / h, b = img.naturalWidth / img.naturalHeight, cx = a > b ? 1 : a / b, cy = a > b ? b / a : 1, [px, py] = getComputedStyle(img).objectPosition.split(' ').map(s => parseFloat(s) / 100); poe('C', [cx, cy]); poe('O', [(1 - cx) * px, (1 - cy) * (1 - py)]); poe('A', a); }
  let mx = .5, my = .5, ax = .5, ay = .5, vendo = false, id = 0; const t0 = performance.now(), dono = img.parentElement;
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); my = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height)); }, { passive: true });
  const quadro = () => { id = 0; if (!vendo || document.hidden) return; ax += (mx - ax) * .06; ay += (my - ay) * .06; const r = cv.getBoundingClientRect(); poe('T', (performance.now() - t0) / 1000); poe('M', [ax, ay]); poe('R', Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))); for (const [n, x] of Object.entries(u())) poe(n, x); g.drawArrays(g.TRIANGLES, 0, 3); cv.classList.add('on'); id = requestAnimationFrame(quadro); }, anda = () => { if (!id) id = requestAnimationFrame(quadro); };
  if (getComputedStyle(dono).position === 'static') dono.style.position = 'relative'; img.after(cv); sobe();
  new ResizeObserver(mede).observe(img); img.addEventListener('load', sobe); cv.addEventListener('webglcontextlost', () => cv.remove());
  new IntersectionObserver(([e]) => { vendo = e.isIntersecting; if (vendo) anda(); }).observe(cv); document.addEventListener('visibilitychange', anda);
  return cv;
};
/** Quanto de um bloco já passou pela tela, de 0 a 1. Para cenas que andam com a rolagem. */
export const passo = (el, f) => { let q = 0; const v = () => { q = 0; const r = el.getBoundingClientRect(), m = r.height - innerHeight; f(Math.min(1, Math.max(0, m > 0 ? -r.top / m : (innerHeight - r.top) / (innerHeight + r.height)))); }, a = () => { q ||= requestAnimationFrame(v); }; addEventListener('scroll', a, { passive: true }); addEventListener('resize', a); v(); };
/** Marca com .viu o que entra na tela, uma vez só. */
export const entra = (sel, r = '0px 0px -12% 0px') => { const l = document.querySelectorAll(sel); if (parado) { l.forEach(e => e.classList.add('viu')); return; } const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('viu'); o.unobserve(e.target); } }), { rootMargin: r }); l.forEach(e => o.observe(e)); };
