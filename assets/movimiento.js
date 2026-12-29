/* Movimiento de la web. Independiente de app.js: si se quita este archivo, la web queda como estaba. */
(() => {
  'use strict';
  const raiz = document.documentElement, mv = raiz.classList.contains('mv');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const lim = x => Math.min(1, Math.max(0, x));

  /* Con el dedo o el ratón no se dibuja el recuadro de foco; con el teclado, sí. Al cerrar la ventana, app.js devuelve
     el foco a la foto, y el iPhone lo pinta como si se navegara con teclado. */
  addEventListener('pointerdown', () => raiz.classList.add('toque'), true);
  addEventListener('keydown', e => { if (e.isTrusted) raiz.classList.remove('toque'); }, true);

  /* ---------- La escalera de invitados ---------- */
  const fila = $('.g-fila'), quien = $('.g-quien');
  if (fila) {
    const gente = $$('.persona', fila);
    const di = a => {
      if (quien.dataset.ep === a.dataset.ep) return;
      quien.dataset.ep = a.dataset.ep; $('b', quien).textContent = a.dataset.o; $('span', quien).textContent = a.dataset.g;
      if (mv) { quien.classList.remove('cambia'); void quien.offsetWidth; quien.classList.add('cambia'); }
    };
    let tomado = false;
    const sola = a => { tomado = true; gente.forEach(x => { x.classList.toggle('luz', x === a); x.classList.toggle('sola', x === a); }); fila.classList.add('apagada', 'lista'); di(a); };
    const todas = () => gente.forEach(x => { x.classList.add('luz'); x.classList.remove('sola'); });
    const suelta = () => { if (tomado || !mv) todas(); };
    gente.forEach(a => {
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sola(a); });
      a.addEventListener('focus', () => { if (a.matches(':focus-visible') && !raiz.classList.contains('toque')) sola(a); });
      a.addEventListener('blur', suelta);
    });
    fila.addEventListener('pointerleave', suelta);
    if (!mv) di(gente[0]);
    else {
      fila.classList.add('apagada', 'fuera');
      const ver = gente.filter(x => x.offsetParent);
      /* Cada invitado se queda lo que se tarda en leer su texto. Si la franja sale de la pantalla, espera. */
      const lee = a => 700 + 30 * (a.dataset.o.length + a.dataset.g.length);
      let n = 0, reloj = 0;
      const paso = () => {
        if (tomado) return;
        if (n === ver.length) { todas(); fila.classList.add('lista'); return; }
        const a = ver[n]; a.classList.add('luz'); di(a);
        reloj = setTimeout(() => { n++; paso(); }, n === ver.length - 1 ? 700 : lee(a));
      };
      new IntersectionObserver(l => {
        clearTimeout(reloj); if (tomado || n >= ver.length || l[l.length - 1].intersectionRatio < .3) return;
        const primera = fila.classList.contains('fuera'); fila.classList.remove('fuera'); reloj = setTimeout(paso, primera ? 900 : 0);
      }, { threshold: .3 }).observe(fila);
    }
  }
  if (!mv || !('IntersectionObserver' in window)) return;

  /* ---------- Títulos partidos en palabras ---------- */
  const parte = h => {
    if (h.children.length) return;
    const ps = h.textContent.trim().split(/\s+/); h.textContent = '';
    ps.forEach((p, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'pal'; b.textContent = p; b.style.setProperty('--w', i); a.append(b); h.append(a, i < ps.length - 1 ? ' ' : ''); });
  };
  const lema = $('.sobre .sec-title');
  $$('main .sec-title, .cta-in h2').forEach(parte);
  if (lema) lema.classList.add('lema');

  /* ---------- Entradas: solo se esconde lo que todavía no se ve ---------- */
  const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.remove('fuera'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -9% 0px' });
  const espera = (el, d) => {
    if (d) el.style.setProperty('--d', d);
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * .96 || !r.height) { el.classList.add('fuera'); io.observe(el); }
  };
  $$('.sec-title:not(.lema), .cta-in').forEach(h => espera(h));
  const sube = '.sec-sub, .search, .preg-text>.eyebrow, .preg-text>.lead, .preg-text>.small, .next-guest, .form, .sobre .prose>*, .sm-tag, .sm-prose>p, .ep-main>h2, .topics>li, .side-box, .foot-in>*';
  $$(sube).forEach(e => { e.classList.add('sube'); espera(e); });
  $$('.next-foto').forEach(e => espera(e));
  $$('.chips').forEach(c => { [...c.children].forEach((x, i) => x.style.setProperty('--d', i)); espera(c); });
  const tj = $$('.grid .card');
  $$('.grid').forEach(g => { const n = getComputedStyle(g).gridTemplateColumns.split(' ').length; $$('.card', g).forEach((c, i) => espera(c, i % n)); });

  /* ---------- Contador de historias ---------- */
  const cu = $('.strip-in strong'), m = cu && cu.textContent.match(/^(\d+)(.*)$/);
  if (m) new IntersectionObserver((l, o) => {
    if (!l[0].isIntersecting) return; o.disconnect(); const t = performance.now(), n = +m[1];
    const paso = a => { const k = lim((a - t) / 1100); cu.textContent = Math.round(n * (1 - (1 - k) ** 3)) + m[2]; if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }).observe(cu);

  /* ---------- El vídeo se inclina hacia el puntero ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.lite-yt').forEach(v => v.addEventListener('pointermove', e => {
    const r = v.getBoundingClientRect(), x = lim((e.clientX - r.left) / r.width), y = lim((e.clientY - r.top) / r.height);
    v.style.setProperty('--ry', ((x - .5) * 5).toFixed(2) + 'deg'); v.style.setProperty('--rx', ((.5 - y) * 4).toFixed(2) + 'deg');
    v.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); v.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  }));

  /* ---------- Ligado al scroll: el lema se ilumina y la foto se abre ---------- */
  const foto = $('.sm-foto'), pals = lema ? $$('.pal', lema) : [], vivos = new Set(); let pide = false;
  const pinta = () => {
    pide = false; const vh = innerHeight;
    if (vivos.has(lema)) { const p = lim((vh * .86 - lema.getBoundingClientRect().top) / (vh * .42)); pals.forEach((w, i) => w.classList.toggle('no', p * pals.length < i + .5)); }
    if (vivos.has(foto)) foto.style.setProperty('--p', lim((vh - foto.getBoundingClientRect().top) / (vh * .7)).toFixed(3));
  };
  const luego = () => { if (!pide) { pide = true; requestAnimationFrame(pinta); } };
  const cerca = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? vivos.add(x.target) : vivos.delete(x.target)); luego(); }, { rootMargin: '15% 0px' });
  [lema, foto].filter(Boolean).forEach(x => cerca.observe(x));
  addEventListener('scroll', luego, { passive: true }); addEventListener('resize', luego);

  /* ---------- Transiciones entre estados: filtros y ventana ---------- */
  if (!document.startViewTransition) return;
  let paso = false, origen = null;
  const repite = f => { paso = true; try { f(); } finally { paso = false; } };
  const enVista = e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight; };
  const nombra = () => tj.forEach((c, i) => { c.style.viewTransitionName = enVista(c) ? 'tj' + i : ''; });
  const acaba = (v, f) => v.finished.catch(() => {}).then(f);
  const abierta = () => { const w = $('#modal'); return w && !w.hidden; };

  const filtra = b => {
    tj.forEach(c => { c.classList.remove('fuera'); io.unobserve(c); });
    raiz.classList.add('filtrando'); nombra();
    acaba(document.startViewTransition(() => { repite(() => b.click()); nombra(); }), () => { tj.forEach(c => { c.style.viewTransitionName = ''; }); raiz.classList.remove('filtrando'); });
  };
  const abre = b => {
    const im = $('.card-img img', b), mi = $('#m-img'); origen = im; raiz.classList.add('ventana');
    if (im) im.style.viewTransitionName = 'portada';
    acaba(document.startViewTransition(async () => {
      if (im) im.style.viewTransitionName = '';
      repite(() => b.click()); if (im) mi.style.viewTransitionName = 'portada';
      await Promise.race([mi.decode().catch(() => {}), new Promise(r => setTimeout(r, 250))]);
    }), () => { mi.style.viewTransitionName = ''; raiz.classList.remove('ventana'); });
  };
  const cierra = f => {
    const mi = $('#m-img'), im = origen && enVista(origen) ? origen : null; raiz.classList.add('ventana');
    if (im) mi.style.viewTransitionName = 'portada';
    acaba(document.startViewTransition(() => { mi.style.viewTransitionName = ''; repite(f); if (im) im.style.viewTransitionName = 'portada'; }), () => { if (im) im.style.viewTransitionName = ''; raiz.classList.remove('ventana'); });
  };
  document.addEventListener('click', e => {
    if (paso || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const f = e.target.closest('.fchip'), c = e.target.closest('.card-btn'), x = e.target.closest('[data-close]');
    if (f && innerWidth > 720) { e.preventDefault(); e.stopPropagation(); filtra(f); }
    else if (f) tj.forEach(k => { k.classList.remove('fuera'); io.unobserve(k); });
    else if (c && $('#modal')) { e.preventDefault(); e.stopPropagation(); abre(c); }
    else if (x) { e.preventDefault(); e.stopPropagation(); cierra(() => x.click()); }
  }, true);
  document.addEventListener('keydown', e => {
    if (paso || e.key !== 'Escape' || !abierta()) return;
    e.stopPropagation(); cierra(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  }, true);
  const q = $('#q'); if (q) q.addEventListener('input', () => tj.forEach(k => { k.classList.remove('fuera'); io.unobserve(k); }));
})();
