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

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
