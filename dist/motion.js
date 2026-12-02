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
       6. SANGRE QUE ESCURRE AL HACER SCROLL
       -------------------------------------------------------- */
    function initBlood() {
      var canvas = el('canvas', 'mx-blood');
      canvas.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(canvas);

      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var width = 0;
      var height = 0;
      var drops = [];
      var maxDrops = window.innerWidth < 700 ? 14 : 24;
      var lastScroll = window.pageYOffset || 0;
      var lastSpawn = 0;
      var raf = 0;
      var lastFrame = 0;

      function sizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      sizeCanvas();
      window.addEventListener('resize', sizeCanvas, { passive: true });

      function spawn(strength) {
        if (drops.length >= maxDrops) return;

        var zone = Math.random();
        var margin = Math.min(130, width * 0.18);
        var x;

        if (zone < 0.26) x = Math.random() * margin;
        else if (zone < 0.52) x = width - Math.random() * margin;
        else x = Math.random() * width;

        var r = 1.3 + Math.random() * 2.3 + (strength > 55 ? 0.7 : 0);
        var startY = -6 - Math.random() * 34;

        drops.push({
          x: x,
          y: startY,
          vy: 0.7 + Math.random() * 1.2,
          vx: (Math.random() - 0.5) * 0.24,
          g: 0.05 + Math.random() * 0.045,
          r: r,
          phase: Math.random() * 6.28,
          trail: [{ x: x, y: startY }]
        });
      }

      function paint(drop) {
        var trail = drop.trail;
        var i;

        for (i = 1; i < trail.length; i++) {
          var t = i / trail.length;
          ctx.beginPath();
          ctx.lineCap = 'round';
          ctx.lineWidth = drop.r * 2 * (0.3 + t * 0.8);
          ctx.strokeStyle = 'rgba(' + (112 + Math.round(t * 24)) + ', 8, 12, ' + (0.12 + t * 0.55) + ')';
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }

        var head = trail[trail.length - 1];
        ctx.beginPath();
        ctx.fillStyle = 'rgba(148, 12, 17, .82)';
        ctx.arc(head.x, head.y, drop.r * 1.05, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = 'rgba(226, 92, 84, .5)';
        ctx.arc(head.x - drop.r * 0.3, head.y - drop.r * 0.3, drop.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }

      function frame(now) {
        var dt = lastFrame ? Math.min(2.4, (now - lastFrame) / 16.667) : 1;
        lastFrame = now;
        ctx.clearRect(0, 0, width, height);

        for (var i = drops.length - 1; i >= 0; i--) {
          var drop = drops[i];
          drop.vy += drop.g * dt;
          drop.x += (drop.vx + Math.sin(drop.y * 0.018 + drop.phase) * 0.22) * dt;
          drop.y += drop.vy * dt;

          drop.trail.push({ x: drop.x, y: drop.y });
          if (drop.trail.length > 18) drop.trail.shift();

          paint(drop);

          if (drop.y > height + 30) drops.splice(i, 1);
        }

        if (drops.length) {
          raf = window.requestAnimationFrame(frame);
        } else {
          raf = 0;
          lastFrame = 0;
        }
      }

      function start() {
        if (!raf) {
          lastFrame = 0;
          raf = window.requestAnimationFrame(frame);
        }
      }

      window.addEventListener('scroll', function () {
        var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
        var delta = y - lastScroll;
        lastScroll = y;
        if (!delta) return;

        var speed = Math.abs(delta);
        var now = window.performance ? performance.now() : Date.now();
        var wait = speed > 32 ? 75 : 115;
        if (now - lastSpawn < wait) return;
        lastSpawn = now;

        var count = speed > 70 ? 3 : speed > 24 ? 2 : 1;
        for (var i = 0; i < count; i++) spawn(speed);
        start();
      }, { passive: true });
    }

    initBlood();

    /* --------------------------------------------------------
       7. CAPAS DE TEXTURA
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
