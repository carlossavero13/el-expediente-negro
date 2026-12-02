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
      if (typeof Path2D === 'undefined') return;

      var canvas = el('canvas', 'mx-blood');
      canvas.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(canvas);

      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var width = 0;
      var height = 0;
      var stains = [];
      var maxStains = window.innerWidth < 700 ? 8 : 11;
      var lastScroll = window.pageYOffset || 0;
      var lastSpawn = 0;
      var raf = 0;

      function now() {
        return window.performance ? performance.now() : Date.now();
      }

      function rand(min, max) {
        return min + Math.random() * (max - min);
      }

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

      function buildShape(radius) {
        var lobes = [];
        var total = 10 + Math.floor(Math.random() * 6);
        var i;

        for (i = 0; i < total; i++) {
          var angle = (i / total) * Math.PI * 2 + rand(-0.09, 0.09);
          var dist = radius * rand(0.58, 1.18);
          lobes.push({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
        }

        var satellites = [];
        var dots = 3 + Math.floor(Math.random() * 5);
        for (i = 0; i < dots; i++) {
          var dotAngle = rand(0, Math.PI * 2);
          var dotDist = radius * rand(1.02, 2.15);
          satellites.push({
            x: Math.cos(dotAngle) * dotDist,
            y: Math.sin(dotAngle) * dotDist,
            rx: radius * rand(0.04, 0.14),
            ry: radius * rand(0.04, 0.12),
            rot: rand(0, Math.PI)
          });
        }

        var runs = [];
        if (Math.random() < 0.32) {
          runs.push({
            x: radius * rand(-0.45, 0.45),
            w: radius * rand(0.06, 0.14),
            len: radius * rand(0.28, 0.68)
          });
        }

        return { lobes: lobes, satellites: satellites, runs: runs };
      }

      function paintPath(shape) {
        var path = new Path2D();
        var lobes = shape.lobes;
        var last = lobes[lobes.length - 1];
        var first = lobes[0];

        path.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);

        for (var i = 0; i < lobes.length; i++) {
          var point = lobes[i];
          var next = lobes[(i + 1) % lobes.length];
          path.quadraticCurveTo(
            point.x,
            point.y,
            (point.x + next.x) / 2,
            (point.y + next.y) / 2
          );
        }

        path.closePath();
        return path;
      }

      function addStain(x, y, radius, base) {
        if (stains.length >= maxStains) stains.shift();

        var shape = buildShape(radius);
        stains.push({
          x: x,
          y: y,
          r: radius,
          shape: shape,
          path: paintPath(shape),
          rot: rand(-0.7, 0.7),
          born: now(),
          life: rand(3600, 5600),
          base: base || rand(0.52, 0.72)
        });
      }

      function spawnCluster(speed) {
        var margin = Math.min(160, width * 0.2);
        var zone = Math.random();
        var x = zone < 0.3
          ? rand(0, margin)
          : zone < 0.6
            ? rand(width - margin, width)
            : rand(0, width);
        var y = rand(height * 0.08, height * 0.92);
        var radius = rand(17, 40) + (speed > 55 ? 8 : 0);

        addStain(x, y, radius);

        var extra = Math.random() < 0.8 ? 2 + Math.floor(Math.random() * 3) : 0;
        for (var i = 0; i < extra; i++) {
          var angle = rand(0, Math.PI * 2);
          var dist = radius * rand(0.85, 2.35);
          addStain(
            x + Math.cos(angle) * dist,
            y + Math.sin(angle) * dist,
            radius * rand(0.09, 0.28),
            rand(0.34, 0.55)
          );
        }
      }

      function drawStain(stain, time) {
        var age = time - stain.born;
        if (age > stain.life) return false;

        var fadeIn = Math.min(1, age / 130);
        var fadeOut = Math.min(1, (stain.life - age) / 1600);
        var alpha = stain.base * fadeIn * fadeOut;
        var bloom = 0.28 + 0.72 * (1 - Math.pow(1 - Math.min(1, age / 190), 3));
        var r = stain.r;

        ctx.save();
        ctx.translate(stain.x, stain.y);
        ctx.rotate(stain.rot);
        ctx.scale(bloom, bloom);

        for (var i = 0; i < stain.shape.runs.length; i++) {
          var run = stain.shape.runs[i];
          ctx.beginPath();
          ctx.fillStyle = 'rgba(112, 8, 12, ' + (alpha * 0.7).toFixed(3) + ')';
          ctx.ellipse(run.x, r * 0.62 + run.len * 0.5, run.w, run.len * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        for (var j = 0; j < stain.shape.satellites.length; j++) {
          var dot = stain.shape.satellites[j];
          ctx.beginPath();
          ctx.fillStyle = 'rgba(126, 10, 14, ' + (alpha * 0.85).toFixed(3) + ')';
          ctx.ellipse(dot.x, dot.y, dot.rx, dot.ry, dot.rot, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(122, 6, 10, ' + alpha.toFixed(3) + ')';
        ctx.fill(stain.path);

        ctx.beginPath();
        ctx.fillStyle = 'rgba(190, 34, 34, ' + (alpha * 0.38).toFixed(3) + ')';
        ctx.ellipse(-r * 0.12, -r * 0.16, r * 0.34, r * 0.26, -0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        return true;
      }

      function frame(current) {
        ctx.clearRect(0, 0, width, height);

        for (var i = stains.length - 1; i >= 0; i--) {
          if (!drawStain(stains[i], current)) stains.splice(i, 1);
        }

        if (stains.length) {
          raf = window.requestAnimationFrame(frame);
        } else {
          raf = 0;
        }
      }

      function start() {
        if (!raf) raf = window.requestAnimationFrame(frame);
      }

      window.addEventListener('scroll', function () {
        var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
        var delta = y - lastScroll;
        lastScroll = y;
        if (!delta) return;

        var speed = Math.abs(delta);
        var stamp = now();
        var wait = speed > 30 ? 190 : 260;
        if (stamp - lastSpawn < wait) return;
        lastSpawn = stamp;

        spawnCluster(speed);
        if (speed > 90 && Math.random() < 0.5) spawnCluster(speed);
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
