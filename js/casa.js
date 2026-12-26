import './calma.js';
import { semMovimento } from './viva.js';
const topo = document.querySelector('.topo'), cheio = () => topo.classList.toggle('cheio', scrollY > 30); addEventListener('scroll', cheio, { passive: true }); cheio();
// O vitral acende por trás, e a luz anda junto com o ponteiro (no celular, com a rolagem).
if (!semMovimento) {
  document.documentElement.classList.add('mexe');
  const luz = document.querySelector('.f-luz'), tela = document.querySelector('.f-tela'); let id = 0;
  const poe = (x, y) => { id ||= requestAnimationFrame(() => { id = 0; luz.style.setProperty('--lx', x + 'px'); luz.style.setProperty('--ly', y + 'px'); }); };
  if (luz) { tela.addEventListener('pointermove', e => { const r = tela.getBoundingClientRect(); poe(e.clientX - r.left, e.clientY - r.top); }, { passive: true });
    addEventListener('scroll', () => { if (matchMedia('(hover:none)').matches) poe(innerWidth * (.2 + .6 * (scrollY % 600) / 600), scrollY + innerHeight * .35); }, { passive: true }); }
}
