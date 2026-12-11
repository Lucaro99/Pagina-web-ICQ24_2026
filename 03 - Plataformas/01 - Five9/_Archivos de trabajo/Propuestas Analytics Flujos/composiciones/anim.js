// Animación de entrada para los slides (solo con ?anim en la URL).
// Crea las animaciones con Web Animations API, las pausa y expone window.__seek(ms)
// para capturar cada cuadro de forma exacta. Abrir con ?anim&play para verla en vivo.
(function () {
  if (!location.search.includes('anim')) return;
  const TOTAL = 8000;            // duración del ciclo (ms)
  const OUT = 7600;              // inicio del desvanecido final
  const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const anims = [];
  const add = (el, kf, delay, dur, easing = ease, origin) => {
    if (origin) el.style.transformOrigin = origin;
    anims.push(el.animate(kf, { duration: dur, delay, fill: 'both', easing }));
  };
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function build() {
    const canvas = document.querySelector('.canvas');
    const win = document.querySelector('.win');
    const fls = $$('.fl');

    // Ventana principal
    add(win, [{ opacity: 0, transform: 'translateY(40px) scale(.97)' }, { opacity: 1, transform: 'none' }], 0, 650);

    // Tarjetas flotantes escalonadas
    fls.forEach((el, i) => add(el, [{ opacity: 0, transform: 'translateY(46px) scale(.96)' }, { opacity: 1, transform: 'none' }], 420 + i * 260, 650));

    // Barras horizontales (crecen desde la izquierda)
    $$('.win .bar-fill').filter(el => !el.closest('[data-seq]')).forEach((el, i) => add(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 650 + i * 90, 900, ease, 'left center'));
    $$('.gantt .tr span').forEach((el, i) => add(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 1200 + i * 60, 700, ease, 'left center'));
    $$('.fl [style*="height:20px"]').forEach(el => add(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 1300, 900));

    // Barras verticales (crecen desde abajo)
    $$('[style*="align-items:flex-end"] > div').forEach((el, i) => add(el, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 900 + i * 70, 700, ease, 'center bottom'));

    // Gráficas de línea: revelado de izquierda a derecha
    $$('.win svg').forEach(svg => {
      if (svg.querySelector('circle[stroke-dasharray]')) return;
      add(svg, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 700, 1500, 'cubic-bezier(0.45, 0, 0.25, 1)');
    });

    // Anillos de progreso
    $$('circle[stroke-dasharray]').forEach(c => {
      const end = c.getAttribute('stroke-dasharray');
      const total = end.split(/\s+/)[1] || 377;
      add(c, [{ strokeDasharray: `0 ${total}` }, { strokeDasharray: end }], 700, 1300);
    });

    // Elementos que "aparecen" con un pequeño rebote
    const pop = [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }];
    $$('.av').forEach((el, i) => add(el, pop, 1200 + i * 90, 500, 'ease-out'));
    $$('.win .check').filter(el => !el.closest('[data-seq]')).forEach((el, i) => add(el, pop, 800 + i * 110, 500, 'ease-out'));
    $$('.kt').forEach((el, i) => add(el, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], 450 + i * 120, 600));
    $$('.win .row').filter(el => !el.hasAttribute('data-seq')).forEach((el, i) => add(el, [{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], 450 + i * 90, 550));

    // Secuencias explícitas: data-seq="N" aparece en SEQ0 + N*SEQ ms (ritmo: data-seq-start y data-seq-step en <body>) (mensajes de chat, pasos de un flujo).
    // data-hide="N" desaparece cuando entra el paso N (p. ej. el indicador "escribiendo...").
    // Dentro de cada paso, .check y [data-pop] rebotan un poco después.
    const SEQ0 = +(document.body.dataset.seqStart || 700), SEQ = +(document.body.dataset.seqStep || 420);
    const at = n => SEQ0 + parseFloat(n) * SEQ;
    $$('[data-seq]').forEach(el => {
      const from = el.dataset.from === 'right' ? 'translateX(30px)' : el.dataset.from === 'left' ? 'translateX(-30px)' : 'translateY(26px)';
      const show = [{ opacity: 0, transform: `${from} scale(.97)` }, { opacity: 1, transform: 'none' }];
      if (el.dataset.hide) {
        const t0 = at(el.dataset.seq), t1 = at(el.dataset.hide), d = t1 - t0;
        add(el, [{ opacity: 0, transform: from, offset: 0 }, { opacity: 1, transform: 'none', offset: Math.min(.3, 250 / d) },
          { opacity: 1, transform: 'none', offset: Math.max(.7, 1 - 150 / d) }, { opacity: 0, transform: 'none', offset: 1 }], t0, d, 'linear');
      } else add(el, show, at(el.dataset.seq), 480);
      $$('.bar-fill', el).forEach(b => add(b, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], at(el.dataset.seq) + 200, 800, ease, 'left center'));
      $$('.check, [data-pop]', el).forEach((c, i) => add(c, pop, at(el.dataset.seq) + 260 + i * 80, 460, 'ease-out'));
    });
    // Puntos de "escribiendo..."
    $$('.typing i').forEach((d, i) => anims.push(d.animate([{ opacity: .3 }, { opacity: 1, offset: .5 }, { opacity: .3 }],
      { duration: 600, delay: i * 150, iterations: Infinity, easing: 'ease-in-out' })));

    // Movimientos "en vivo" calculados en cada seek y cuantizados a 100 ms
    // (así la mitad de los cuadros del GIF son idénticos y se fusionan → archivo más liviano).
    const ticks = [];
    const LIVE0 = +(document.body.dataset.liveStart || 0);
    const waves = $$('.wave i');
    waves.forEach(b => { b.style.transformOrigin = 'center'; });
    if (waves.length) ticks.push(ms => {
      const q = Math.floor(Math.max(0, ms - LIVE0) / 300); // quieta durante la entrada
      waves.forEach((b, i) => { b.style.transform = `scaleY(${(.35 + .65 * Math.abs(Math.sin((q + i * 3) * Math.PI / 8))).toFixed(3)})`; });
    });
    const dots = $$('.live-dot');
    if (dots.length) ticks.push(ms => {
      const p = ms < LIVE0 ? 0 : (Math.floor((ms - LIVE0) / 300) % 4) / 4;
      dots.forEach(d => { d.style.boxShadow = `0 0 0 ${Math.round(14 * p)}px rgba(34,163,90,${(.55 * (1 - p)).toFixed(2)})`; });
    });

    // Desvanecido final para que el ciclo empiece limpio
    add(canvas, [{ opacity: 1 }, { opacity: 0 }], OUT, TOTAL - OUT - 100, 'ease-in');

    anims.forEach(a => a.pause());
    window.__total = TOTAL;
    window.__seek = ms => { anims.forEach(a => { a.currentTime = ms; }); ticks.forEach(t => t(ms)); };
    window.__seek(0);

    if (location.search.includes('play')) {
      const t0 = performance.now();
      const tick = () => { window.__seek((performance.now() - t0) % TOTAL); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    window.__ready = true;
  }
  document.fonts.ready.then(() => setTimeout(build, 50));
})();
