(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.closest('.hero') ? i * 90 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Top bar + floating WhatsApp
  var bar = document.querySelector('.topbar');
  var wa = document.querySelector('.wa-float');
  var contact = document.querySelector('.contact');
  function onScroll() {
    var y = window.scrollY;
    bar.classList.toggle('scrolled', y > 20);
    var nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8;
    wa.classList.toggle('show', y > window.innerHeight * 0.6 && !nearContact);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active nav link
  var links = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { secObs.observe(s); });
  }

  // Copy buttons
  document.querySelectorAll('.copy').forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.textContent = btn.getAttribute('data-done');
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1800);
      };
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, function () {}); }
    });
  });

  // Contact form -> mailto / WhatsApp
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var via = (ev.submitter && ev.submitter.value) || 'mail';
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var msg = form.message.value.trim();
      var body = msg + '\n\n— ' + name + (email ? ' (' + email + ')' : '');
      if (via === 'wa') {
        window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
      } else {
        window.location.href = 'mailto:' + form.dataset.email +
          '?subject=' + encodeURIComponent(form.dataset.subject + ' — ' + name) +
          '&body=' + encodeURIComponent(body);
      }
    });
  }

  // Carrusel de portafolio
  document.querySelectorAll('.carousel').forEach(function (car) {
    var track = car.querySelector('.carousel-track');
    var prev = car.querySelector('.car-prev');
    var next = car.querySelector('.car-next');
    var toggle = car.querySelector('.car-toggle');
    var icon = toggle.querySelector('span');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playing = !reduce, hover = false, timer = null;

    function atEnd() { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    function step(dir) {
      var slides = track.querySelectorAll('.slide');
      var x = track.scrollLeft, target = dir > 0 ? track.scrollWidth : 0;
      for (var i = 0; i < slides.length; i++) {
        var left = slides[i].offsetLeft - track.offsetLeft;
        if (dir > 0 && left > x + 4) { target = left; break; }
        if (dir < 0 && left < x - 4) target = left;
      }
      track.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
    }
    function update() {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = atEnd();
    }
    function tick() {
      if (!playing || hover || document.hidden) return;
      if (atEnd()) track.scrollTo({ left: 0, behavior: 'smooth' }); else step(1);
    }
    function setPlaying(p) {
      playing = p;
      icon.className = p ? 'i-pause' : 'i-play';
      toggle.setAttribute('aria-label', toggle.getAttribute(p ? 'data-pause' : 'data-play'));
      clearInterval(timer);
      if (p) timer = setInterval(tick, 4000);
    }

    prev.addEventListener('click', function () { setPlaying(false); step(-1); });
    next.addEventListener('click', function () { setPlaying(false); step(1); });
    toggle.addEventListener('click', function () { setPlaying(!playing); });
    track.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); setPlaying(false); step(1); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); setPlaying(false); step(-1); }
    });
    track.addEventListener('scroll', update, { passive: true });
    car.addEventListener('mouseenter', function () { hover = true; });
    car.addEventListener('mouseleave', function () { hover = false; });
    car.addEventListener('focusin', function () { hover = true; });
    car.addEventListener('focusout', function () { hover = false; });
    track.addEventListener('touchstart', function () { setPlaying(false); }, { passive: true });
    window.addEventListener('resize', update);
    update();
    setPlaying(playing);
  });

  // Fondo animado: ondas de agua y luces
  (function () {
    var water = document.querySelector('.water');
    var lights = document.querySelector('.lights');
    if (!water || !lights || !water.getContext) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var wc = water.getContext('2d'), lc = lights.getContext('2d');
    var SCALE = 7, W, H, img, dots = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
    var GOLD = [226, 189, 142], ROSE = [207, 140, 122];

    function size() {
      W = Math.ceil(window.innerWidth / SCALE); H = Math.ceil(window.innerHeight / SCALE);
      water.width = W; water.height = H; img = wc.createImageData(W, H);
      lights.width = window.innerWidth * dpr; lights.height = window.innerHeight * dpr;
      var n = Math.round(Math.min(42, window.innerWidth / 32));
      dots = [];
      for (var i = 0; i < n; i++) dots.push(newDot(true));
    }
    function newDot(anywhere) {
      return {
        x: Math.random() * lights.width,
        y: anywhere ? Math.random() * lights.height : lights.height + 20 * dpr,
        r: (1 + Math.random() * 2.4) * dpr,
        v: (0.08 + Math.random() * 0.25) * dpr,
        a: 0.15 + Math.random() * 0.45,
        p: Math.random() * Math.PI * 2,
        c: Math.random() < 0.7 ? GOLD : ROSE
      };
    }

    function drawWater(t) {
      var d = img.data, i = 0, asp = W / H;
      var c1x = 0.3 + 0.2 * Math.sin(t * 0.11), c1y = 0.35 + 0.15 * Math.cos(t * 0.13);
      var c2x = 0.75 + 0.15 * Math.cos(t * 0.09), c2y = 0.7 + 0.2 * Math.sin(t * 0.1);
      for (var y = 0; y < H; y++) {
        var ny = y / H;
        for (var x = 0; x < W; x++) {
          var nx = x / W * asp;
          var dx1 = nx - c1x * asp, dy1 = ny - c1y, dx2 = nx - c2x * asp, dy2 = ny - c2y;
          var v = Math.sin(nx * 3.1 + t * 0.35) + Math.sin(ny * 4.2 - t * 0.27) +
                  Math.sin((nx + ny) * 2.6 + t * 0.31) +
                  Math.sin(Math.sqrt(dx1 * dx1 + dy1 * dy1) * 11 - t * 0.9) +
                  Math.sin(Math.sqrt(dx2 * dx2 + dy2 * dy2) * 9 - t * 0.75);
          var line = 1 - Math.abs(Math.sin(v * 1.25));
          line = line * line; line = line * line * line;
          var glow = (v + 5) / 10;
          var k = line * 0.75 + glow * glow * 0.18;
          var fade = 0.55 + 0.45 * (1 - ny);
          var m = ny;
          d[i] = GOLD[0] * (1 - m) + ROSE[0] * m;
          d[i + 1] = GOLD[1] * (1 - m) + ROSE[1] * m;
          d[i + 2] = GOLD[2] * (1 - m) + ROSE[2] * m;
          d[i + 3] = k * fade * 70;
          i += 4;
        }
      }
      wc.putImageData(img, 0, 0);
    }

    function drawLights(t) {
      lc.clearRect(0, 0, lights.width, lights.height);
      for (var i = 0; i < dots.length; i++) {
        var o = dots[i];
        if (!reduce) { o.y -= o.v; o.x += Math.sin(t * 0.4 + o.p) * 0.15 * dpr; }
        if (o.y < -20 * dpr) dots[i] = o = newDot(false);
        var a = o.a * (0.6 + 0.4 * Math.sin(t * 1.3 + o.p));
        var g = lc.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 5);
        g.addColorStop(0, 'rgba(' + o.c[0] + ',' + o.c[1] + ',' + o.c[2] + ',' + a + ')');
        g.addColorStop(0.25, 'rgba(' + o.c[0] + ',' + o.c[1] + ',' + o.c[2] + ',' + a * 0.35 + ')');
        g.addColorStop(1, 'rgba(' + o.c[0] + ',' + o.c[1] + ',' + o.c[2] + ',0)');
        lc.fillStyle = g;
        lc.beginPath(); lc.arc(o.x, o.y, o.r * 5, 0, Math.PI * 2); lc.fill();
      }
    }

    var last = 0, start = performance.now();
    function frame(now) {
      if (!document.hidden && now - last > 33) {
        last = now;
        var t = (now - start) / 1000;
        drawWater(t); drawLights(t);
      }
      requestAnimationFrame(frame);
    }
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { size(); if (reduce) { drawWater(8); drawLights(0); } }, 150);
    });
    size();
    if (reduce) { drawWater(8); drawLights(0); } else requestAnimationFrame(frame);
  })();

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
