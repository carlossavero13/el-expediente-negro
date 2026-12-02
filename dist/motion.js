/* ============================================================
   EL EXPEDIENTE NEGRO — MOTION ENGINE
   Capa de animación progresiva. Si algo falla, retira .motion y
   el sitio vuelve a su estado estático (el contenido nunca se
   queda oculto).
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;

  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = [];
  var hero = null;

  function finishBoot() {
    if (window.__motionTimer) {
      clearTimeout(window.__motionTimer);
      window.__motionTimer = null;
    }
  }

  function abort() {
    finishBoot();
    root.classList.remove('motion');
    targets.forEach(function (el) { el.classList.add('mx-in'); });
  }

  function el(tag, cls) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  try {
    if (reduce || !('IntersectionObserver' in window)) {
      abort();
      return;
    }

    /* --------------------------------------------------------
       1. REVELADOS
       -------------------------------------------------------- */
    var revealSelector = [
      '.access-strip > a',
      '.noir-story > .story-copy',
      '.noir-story > .story-code',
      '.journey-strip > div',
      '#pieza-central > .flex',
      '#pieza-central .grid > *',
      '#microcontenidos > .max-w-3xl',
      '#microcontenidos > .flex',
      '#microcontenidos .evidence-card',
      '#investigacion > .mb-10',
      '#investigacion > .grid > *',
      '#redes-creditos > .text-center',
      '#redes-creditos .grid > a',
      '#equipo .paper-sheet > div',
      '#equipo .grid > div'
    ].join(',');

    var seen = [];
    [].forEach.call(doc.querySelectorAll(revealSelector), function (node) {
      if (seen.indexOf(node) === -1) {
        seen.push(node);
        targets.push(node);
      }
    });

    // Retardo escalonado según la posición dentro de su contenedor.
    targets.forEach(function (node) {
      var siblings = [].filter.call(node.parentNode.children, function (child) {
        return targets.indexOf(child) !== -1;
      });
      var index = siblings.indexOf(node);
      node.style.setProperty('--mx-d', Math.min(index * 0.07, 0.42).toFixed(2) + 's');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('mx-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    targets.forEach(function (node) { io.observe(node); });

    /* --------------------------------------------------------
       2. HERO: FONDO, BARRIDO Y LETRAS
       -------------------------------------------------------- */
    hero = doc.getElementById('inicio');
    var introActive = false;

    if (hero) {
      var heroBg = el('div', 'mx-hero-bg');
      heroBg.setAttribute('aria-hidden', 'true');
      var heroImage = window.getComputedStyle(hero).backgroundImage;
      if (heroImage && heroImage !== 'none') {
        heroBg.style.backgroundImage = heroImage;
        hero.insertBefore(heroBg, hero.firstChild);
      }

      var sweep = el('span', 'mx-hero-sweep');
      sweep.setAttribute('aria-hidden', 'true');
      hero.appendChild(sweep);

      var strong = hero.querySelector('h1 strong');
      if (strong) {
        var word = (strong.textContent || '').trim();
        strong.setAttribute('aria-label', word);
        strong.textContent = '';
        word.split('').forEach(function (letter, i) {
          var span = el('span', 'mx-ltr');
          span.textContent = letter;
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--i', i);
          strong.appendChild(span);
        });
      }
    }

    /* --------------------------------------------------------
       3. INTRO DE EXPEDIENTE (una vez por sesión)
       -------------------------------------------------------- */
    try {
      introActive = !sessionStorage.getItem('mx-intro');
    } catch (err) {
      introActive = true;
    }

    if (introActive) {
      try { sessionStorage.setItem('mx-intro', '1'); } catch (err) {}

      var intro = el('div', 'mx-intro');
      intro.setAttribute('aria-hidden', 'true');
      intro.innerHTML =
        '<div class="mx-intro__inner">' +
          '<span class="mx-intro__kicker">ARCHIVO CLASIFICADO // REF. ID-99X</span>' +
          '<strong class="mx-intro__title">EXPEDIENTE<br>NEGRO</strong>' +
          '<span class="mx-intro__rule"><i></i></span>' +
          '<span class="mx-intro__status">DESCLASIFICANDO EVIDENCIAS</span>' +
        '</div>';
      doc.body.appendChild(intro);
      doc.body.classList.add('mx-lock');

      window.setTimeout(function () {
        if (intro.parentNode) intro.parentNode.removeChild(intro);
        doc.body.classList.remove('mx-lock');
      }, 1650);
    }

    if (hero) {
      window.setTimeout(function () {
        hero.classList.add('mx-live');
      }, introActive ? 980 : 70);
    }

    /* --------------------------------------------------------
       4. PROGRESO, CABECERA, VOLVER ARRIBA Y PARALLAX
       -------------------------------------------------------- */
    var progress = el('div', 'mx-progress');
    progress.setAttribute('aria-hidden', 'true');
    progress.appendChild(el('i'));
    doc.body.appendChild(progress);

    var header = doc.querySelector('.editorial-header');
    var topButton = el('button', 'mx-top');
    topButton.type = 'button';
    topButton.setAttribute('aria-label', 'Volver arriba');
    topButton.innerHTML = '<span aria-hidden="true">\u2191</span>';
    topButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    doc.body.appendChild(topButton);

    var ticking = false;

    function onFrame() {
      ticking = false;
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      var viewport = window.innerHeight || 1;
      var height = doc.documentElement.scrollHeight || doc.body.scrollHeight || 1;
      var ratio = clamp(y / Math.max(1, height - viewport), 0, 1);

      progress.style.setProperty('--mx-progress', ratio.toFixed(4));
      topButton.classList.toggle('is-on', y > 720);

      if (header) header.classList.toggle('mx-scrolled', y > 6);

      if (hero) {
        var heroBox = hero.getBoundingClientRect();
        if (heroBox.bottom > -120 && heroBox.top < viewport + 120) {
          var p = clamp(-heroBox.top / Math.max(1, heroBox.height), 0, 1);
          hero.style.setProperty('--mx-p', p.toFixed(4));
        }
      }
    }

    function requestFrame() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onFrame);
    }

    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame, { passive: true });
    onFrame();

    /* --------------------------------------------------------
       5. LINTERNA QUE SIGUE AL CURSOR (solo puntero fino)
       -------------------------------------------------------- */
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) {
      var light = el('div', 'mx-light');
      light.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(light);

      var lx = 0, ly = 0, pending = false, lit = false;

      function moveLight() {
        pending = false;
        light.style.setProperty('--mx-x', lx + 'px');
        light.style.setProperty('--mx-y', ly + 'px');
        if (!lit) {
          lit = true;
          light.classList.add('is-on');
        }
      }

      window.addEventListener('pointermove', function (event) {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        lx = event.clientX;
        ly = event.clientY;
        if (!pending) {
          pending = true;
          window.requestAnimationFrame(moveLight);
        }
      }, { passive: true });

      doc.addEventListener('mouseleave', function () {
        lit = false;
        light.classList.remove('is-on');
      });
    }

    /* --------------------------------------------------------
       6. CAPAS DE TEXTURA
       -------------------------------------------------------- */
    var grain = el('div', 'mx-grain');
    grain.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(grain);

    var scan = el('div', 'mx-scan');
    scan.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(scan);

    /* --------------------------------------------------------
       7. PREFERENCIA CAMBIADA EN CALIENTE
       -------------------------------------------------------- */
    try {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.addEventListener) {
        mq.addEventListener('change', function (event) {
          if (event.matches) {
            targets.forEach(function (node) { node.classList.add('mx-in'); });
            root.classList.remove('motion');
          }
        });
      }
    } catch (err) {}

    // Al imprimir, ningún bloque debe salir en blanco.
    window.addEventListener('beforeprint', function () {
      targets.forEach(function (node) { node.classList.add('mx-in'); });
    });

    finishBoot();
    window.__motion = { ready: true, revealed: targets.length };
  } catch (err) {
    abort();
    if (window.console && console.warn) console.warn('[motion] desactivado:', err);
  }
})();
