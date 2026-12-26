// Passa as horas na foto: arrastar, tocar na hora ou usar as setas do teclado.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, suave = t => t * t * (3 - 2 * t), corta = x => Math.min(1, Math.max(0, x));
for (const s of document.querySelectorAll('[data-sol]')) {
  const im = [...s.querySelectorAll('.n-fotos img')], r = s.querySelector('input'), bs = [...s.querySelectorAll('.n-horas button')], fr = s.querySelector('.n-frase'); let atual = -1, vez = 0;
  const pinta = v => { const x = v / 100; im.forEach((m, i) => { const o = i ? suave(corta((x - i + .72) / .5)) : 1; m.style.opacity = o; m.style.visibility = o ? 'visible' : 'hidden'; m.style.transform = calmo ? '' : `scale(${1.02 + .05 * Math.min(1.4, Math.abs(x - i))})`; });
    s.style.setProperty('--v', v / +r.max); const n = Math.round(x); if (n !== atual) { atual = n; bs.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); fr.textContent = bs[n].dataset.t; r.setAttribute('aria-valuetext', `${bs[n].textContent}: ${bs[n].dataset.t}`); if (!calmo) fr.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }); } };
  const vai = (ate, ms = 700) => { const de = +r.value, t0 = performance.now(), id = ++vez; if (calmo || de === ate) { r.value = ate; return pinta(ate); } const f = t => { if (id !== vez) return; const p = Math.min(1, (t - t0) / ms), v = de + (ate - de) * suave(p); r.value = v; pinta(v); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  r.addEventListener('input', () => { vez++; pinta(+r.value); }); r.addEventListener('change', () => vai(Math.round(+r.value / 100) * 100, 320));
  r.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); vai(Math.min(+r.max, Math.max(0, (Math.round(+r.value / 100) + k) * 100))); } });
  bs.forEach(b => b.addEventListener('click', () => vai(+b.dataset.v)));
  // Ao abrir, amanhece uma vez: da última hora até a primeira. Se a pessoa mexer antes, para.
  pinta(0); if (!calmo && scrollY < 40) Promise.race([Promise.all(im.map(m => m.decode().catch(() => 0))), new Promise(z => setTimeout(z, 2500))]).then(() => { if (vez) return; r.value = r.max; pinta(+r.max); setTimeout(() => { if (!vez) vai(0, 2600); }, 500); });
}
