// Abertura: as fotos trocam devagar. Quem pediu menos movimento vê só a primeira. Com a aba escondida, para.
import './pecas.js';
const f = document.querySelector('[data-troca]');
if (f && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const l = [...f.children]; let i = 0; setInterval(() => { if (document.hidden || f.getBoundingClientRect().bottom < 0) return; const p = l[(i + 1) % l.length]; if (!p.complete) return; l[i].classList.remove('on'); i = (i + 1) % l.length; p.classList.add('on'); }, 5200); }
