/* ===== Batrina landing ===== */
(function () {
  'use strict';

  /* ---------- المحتوى القابل للتبديل (من إنستنكت شهد) ---------- */
  var CONTENT = {
    // الخطط مطابقة حرفيًا لجدول الخطط على منصة باترينا (batrina-production.up.railway.app) — اتأكدت منها 15 ديسمبر 2026.
    plans: [
      { name: 'البداية', price: '1,499', period: 'جنيه / شهر',
        desc: 'متجر واحد يبيع ويستقبل طلبات',
        features: ['200 منتج', 'حسابين في الفريق', '500 ميجابايت مساحة صور', 'المقاسات والألوان', 'متابعة المخزون', 'الدفع عند الاستلام'] },
      { name: 'النمو', price: '2,999', period: 'جنيه / شهر', hero: true,
        desc: 'توصيل بمناطق، استلام من الفرع، ومنيو',
        features: ['2,000 منتج', '6 حسابات في الفريق', '2,000 ميجابايت مساحة صور', 'المقاسات والألوان', 'متابعة المخزون', 'الدفع عند الاستلام'] },
      { name: 'الاحتراف', price: '4,999', period: 'جنيه / شهر',
        desc: 'كل الخصائص، ضمان وصلاحية وتقييمات',
        features: ['20,000 منتج', '20 حساب في الفريق', '10,000 ميجابايت مساحة صور', 'المقاسات والألوان', 'متابعة المخزون', 'الدفع عند الاستلام'] }
    ],
    plansNote: 'تجربة ٧ أيام على خطة البداية، والدفع شهري · الأسعار بالجنيه المصري · الدفع عند الاستلام',
    plansCta: { label: 'ابدأ متجرك', href: 'https://batrina-production.up.railway.app/signup' }
  };

  /* ---------- النسخة الإنجليزية (نفس الأرقام والبنود بالحرف) ---------- */
  var CONTENT_EN = {
    plans: [
      { name: 'Starter', price: '1,499', period: 'EGP / month',
        desc: 'One store that sells and takes orders',
        features: ['200 products', '2 team accounts', '500 MB image storage', 'Sizes and colours', 'Stock tracking', 'Cash on delivery'] },
      { name: 'Growth', price: '2,999', period: 'EGP / month', hero: true,
        desc: 'Zone delivery, branch pickup and a menu',
        features: ['2,000 products', '6 team accounts', '2,000 MB image storage', 'Sizes and colours', 'Stock tracking', 'Cash on delivery'] },
      { name: 'Pro', price: '4,999', period: 'EGP / month',
        desc: 'Everything included, plus warranty, expiry and reviews',
        features: ['20,000 products', '20 team accounts', '10,000 MB image storage', 'Sizes and colours', 'Stock tracking', 'Cash on delivery'] }
    ],
    plansNote: '7-day trial on the Starter plan, billed monthly · Prices in Egyptian pounds · Cash on delivery',
    plansCta: { label: 'Start your store', href: 'https://batrina-production.up.railway.app/signup' },
    badge: 'Suggested',
    soonTitle: 'Subscription plans are being finalised',
    soonBody: 'Pricing is still being set. Until it lands, open the demo store and see the platform working for yourself.',
    soonCta: 'Open the demo store',
    themeDark: 'Dark mode',
    themeLight: 'Light mode'
  };
  var IS_EN = (document.documentElement.lang || 'ar').indexOf('en') === 0;
  if (IS_EN) {
    CONTENT = CONTENT_EN;
    CONTENT.plansCta = CONTENT_EN.plansCta;
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- خطط الاشتراك ---------- */
  (function renderPlans() {
    var host = $('#plansHost');
    if (!host) return;
    if (!CONTENT.plans.length) {
      host.innerHTML =
        '<div class="plans__soon">' +
        '<div><h3>خطط الاشتراك بتتجهّز</h3>' +
        '<p>الأسعار لسه بتتحدد. لحد ما تنزل، تقدر تفتح المتجر التجريبي وتشوف المنصة شغالة بنفسك.</p></div>' +
        '<a class="btn btn--solid" href="#demo">جرّب المتجر التجريبي' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m0 0 6-6m-6 6 6 6"/></svg></a>' +
        '</div>';
      return;
    }
    host.innerHTML = '<div class="plans__row">' + CONTENT.plans.map(function (p) {
      var cta = p.cta || CONTENT.plansCta;
      return '<article class="plan' + (p.hero ? ' plan--hero' : '') + '">' +
        (p.hero ? '<span class="plan__badge">' + (CONTENT.badge || 'مقترح') + '</span>' : '') +
        '<h3 class="plan__name">' + p.name + '</h3>' +
        (p.desc ? '<span class="plan__desc">' + p.desc + '</span>' : '') +
        '<span class="plan__price">' + p.price + (p.period ? '<small>' + p.period + '</small>' : '') + '</span>' +
        '<ul>' + (p.features || []).map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
        '<a class="btn ' + (p.hero ? 'btn--amber' : 'btn--solid') + '" href="' + (cta && cta.href || '#demo') + '">' +
        (cta && cta.label || 'ابدأ') + '</a></article>';
    }).join('') + '</div>' + (CONTENT.plansNote ? '<p class="plans__note">' + CONTENT.plansNote + '</p>' : '');
  })();

  /* ---------- القائمة ---------- */
  var nav = $('#nav'), burger = $('#burger');
  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    $$('#navlinks a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }
  /* ---------- الثيم ---------- */
  (function theme() {
    var btn = $('#themebtn');
    var root = document.documentElement;
    if (window.BATRINA_THEME_LOCKED) { if (btn) btn.hidden = true; return; }
    function paint() {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (!btn) return;
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? (CONTENT.themeLight || 'الوضع النهاري') : (CONTENT.themeDark || 'الوضع الليلي'));
      var m = document.querySelector('meta[name="theme-color"]');
      var metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach(function (x) { x.setAttribute('content', dark ? '#062B29' : '#0B5D57'); });
    }
    paint();
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('batrina-theme', next); } catch (e) {}
      paint();
    });
  })();

  var onScrollNav = function () { nav.classList.toggle('is-stuck', window.scrollY > 24); };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- لوجو الموبايل: بيتقلب لوحده كل 10 ثواني ---------- */
  (function autoFlip() {
    var logo = $('.nav__logo');
    if (!logo || reduce) return;
    if (!window.matchMedia('(hover:none)').matches) return;
    var busy = false, timer = null, hold = null;
    var FLIP_EVERY = 10000, FLIP_HOLD = 2200;
    function run() {
      if (busy || document.hidden) return;
      busy = true;
      logo.classList.add('is-mkflip');
      hold = setTimeout(function () {
        logo.classList.remove('is-mkflip');
        busy = false;
      }, FLIP_HOLD);
    }
    function start() {
      if (timer) return;
      timer = setInterval(run, FLIP_EVERY);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      clearTimeout(hold); busy = false;
      logo.classList.remove('is-mkflip');
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (rows) {
        rows.forEach(function (r) { r.isIntersecting ? start() : stop(); });
      }, { threshold: 0 }).observe(logo);
    } else { start(); }
    setTimeout(run, 1400);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  })();

  /* ---------- سكرول-سباي على اللينكات ---------- */
  var navLinks = $$('#navlinks > a').filter(function (a) { return (a.getAttribute('href') || '').charAt(0) === '#'; });
  var secs = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() {
    var line = window.innerHeight * 0.35, best = -1;
    secs.forEach(function (sec, i) { if (sec && sec.getBoundingClientRect().top <= line) best = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-on', i === best); });
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* ---------- الماركي ---------- */
  var track = $('#stripTrack');
  if (track && hasGsap && !reduce) {
    gsap.set(track, { xPercent: 0 });
    gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  }

  /* ---------- المقدمة ---------- */
  var loader = $('#loader');
  function intro() {
    document.body.classList.remove('is-loading');
    if (loader) loader.classList.add('is-done');
    if (!hasGsap || reduce) { if (loader) loader.style.display = 'none'; return; }

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.hero .chip', { y: 0, opacity: 1, duration: .7 }, .1)
      .to('.hero__h1 .l > span', { yPercent: 0, duration: 1, stagger: .09 }, .18)
      .to('.hero__h1 .dot', { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' }, .85)
      .to('.hero__p', { y: 0, opacity: 1, duration: .8 }, .55)
      .to('.hero__act', { y: 0, opacity: 1, duration: .8 }, .68)
      .to('.hero__facts li', { y: 0, opacity: 1, duration: .6, stagger: .07 }, .8)
      .fromTo('#shot', { y: 44, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: 1.15 }, .35)
      .fromTo('.float', { y: 22, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .8, stagger: .12 }, .95);
  }
  if (hasGsap && !reduce) {
    gsap.set('.hero .chip', { y: 14, opacity: 0 });
    gsap.set('.hero__h1 .l > span', { yPercent: 112 });
    gsap.set('.hero__h1 .dot', { scale: 0, opacity: 0 });
    gsap.set('.hero__p, .hero__act', { y: 20, opacity: 0 });
    gsap.set('.hero__facts li', { y: 14, opacity: 0 });
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') { setTimeout(intro, 250); }
  else { document.addEventListener('DOMContentLoaded', function () { setTimeout(intro, 250); }); }
  // شبكة أمان: لو حاجة علّقت، الصفحة متفضلش مقفولة
  setTimeout(function () {
    if (document.body.classList.contains('is-loading')) intro();
  }, 2400);

  if (!hasGsap) return;

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- ميل الهيرو مع الماوس ---------- */
  if (window.matchMedia('(pointer:fine)').matches && !reduce) {
    var stage = $('.hero__stage');
    if (stage) {
      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - .5;
        var dy = (e.clientY - r.top) / r.height - .5;
        gsap.to('#shot', { rotateY: dx * 8, rotateX: -dy * 6, duration: .8, ease: 'power2.out', transformPerspective: 900, transformOrigin: 'center' });
        $$('.float').forEach(function (f) {
          var d = parseFloat(f.getAttribute('data-depth') || 10);
          gsap.to(f, { x: dx * d, y: dy * d * .7, duration: .9, ease: 'power2.out', overwrite: 'auto' });
        });
      });
      stage.addEventListener('mouseleave', function () {
        gsap.to('#shot', { rotateY: 0, rotateX: 0, duration: .9, ease: 'power2.out' });
      });
    }
  }

  /* ---------- ظهور العناصر ---------- */
  $$('.head, .f, .hows li, .w, .dlink, .plan, .plans__soon, .demo__copy').forEach(function (el) {
    gsap.from(el, {
      y: 34, opacity: 0, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* ---------- الفيلم: العلامة تتفرّع لمتاجر ---------- */
  var cards = $$('.fcard'), steps = $$('.step'), mark = $('#filmMark'), dots = $$('#filmDots i'), stage = $('.film__stage');
  if (cards.length && steps.length) {
    cards.forEach(function (c) { gsap.set(c, { xPercent: -50, yPercent: -50 }); });
    function setFilm(i) {
      var w = stage ? stage.offsetWidth : 400;
      var off = Math.max(96, w * 0.52);
      cards.forEach(function (c, k) {
        var on = k === i;
        gsap.to(c, {
          x: on ? 0 : (k < i ? -off : off),
          scale: on ? 1 : .82,
          rotate: on ? 0 : (k < i ? -5 : 5),
          opacity: on ? 1 : .9,
          duration: .8, ease: 'power3.out', overwrite: 'auto'
        });
      });
      if (mark) gsap.to(mark, { scale: i === 0 ? 1 : 1.08, opacity: i === 0 ? .13 : .07, duration: .7 });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    }
    setFilm(0);
    var cur = -1;
    function sync() {
      var line = window.innerHeight * 0.62, idx = 0;
      steps.forEach(function (st, k) { if (st.getBoundingClientRect().top < line) idx = k; });
      if (idx !== cur) { cur = idx; setFilm(idx); }
    }
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { sync(); tick = false; });
    }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- بارالاكس ---------- */
  if (!reduce) {
    $$('.w__img img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6, scale: 1.08 }, {
        yPercent: 6, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: img.closest('.w'), start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }
})();


/* ================= v2 — live brand switcher + hero motion ================= */
(function () {
  var device = document.getElementById('device');
  if (!device) return;
  var urlEl = document.getElementById('devUrl');
  var nameEl = document.getElementById('devName');
  var shots = [].slice.call(document.querySelectorAll('.device__shot'));
  var brands = [].slice.call(document.querySelectorAll('.brand'));

  var ind = document.querySelector('.brands__ind');
  function moveInd(b) {
    if (!ind || !b) return;
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  moveInd(document.querySelector('.brand.is-on'));
  window.addEventListener('resize', function () { moveInd(document.querySelector('.brand.is-on')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveInd(document.querySelector('.brand.is-on')); });

  brands.forEach(function (b) {
    b.addEventListener('click', function () {
      brands.forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-selected', 'true'); moveInd(b);
      var k = b.getAttribute('data-brand');
      var col = b.style.getPropertyValue('--b');
      if (col) device.style.setProperty('--b', col);
      shots.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-shot') === k); });
      if (urlEl) urlEl.textContent = b.getAttribute('data-url');
      if (nameEl) nameEl.textContent = b.getAttribute('data-name');
      if (window.gsap) gsap.fromTo(device, { scale: 0.988 }, { scale: 1, duration: 0.5, ease: 'power2.out' });
    });
  });

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) {
      gsap.set('.ribbon', { strokeDashoffset: 0 });
    } else {
      gsap.to('.ribbon', {
        strokeDashoffset: 0, ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.7 }
      });
      document.querySelectorAll('.h2').forEach(function (el) {
        gsap.from(el, {
          clipPath: 'inset(0 0 100% 0)', y: 22, duration: 0.95, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' }
        });
      });
    }
  }
})();


/* ================= v2 — hero fade, shatter, showcase ================= */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rm) return;


  var grid = document.getElementById('shatterGrid');
  var mark = document.querySelector('.shatter__mark');
  if (grid && mark) {
    var tiles = [].slice.call(grid.children);
    gsap.set(tiles, { transformOrigin: '50% 50%' });
    gsap.from(tiles, {
      scale: 0.16, opacity: 0, ease: 'power2.out',
      stagger: { each: 0.045, from: 'center' },
      scrollTrigger: { trigger: '#shatter', start: 'top 82%', end: 'top 30%', scrub: 0.8 }
    });
    gsap.to(mark, {
      scale: 0.5, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '#shatter', start: 'top 78%', end: 'top 42%', scrub: 0.8 }
    });
  }

  document.querySelectorAll('.show__item').forEach(function (it) {
    gsap.from(it, {
      y: 46, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: it, start: 'top 88%', once: true }
    });
  });
})();

/* Escape closes the mobile menu */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  var nav = document.getElementById('nav'), burger = document.getElementById('burger');
  if (nav && nav.classList.contains('is-open')) {
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    if (burger) { burger.setAttribute('aria-expanded', 'false'); }
  }
});


/* ================= v3 — full-page case study: scroll inside the frame ================= */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var frames = [].slice.call(document.querySelectorAll('.show__item'));
  if (!frames.length) return;
  frames.forEach(function (frame) {
    var img = frame.querySelector('img');
    if (!img) return;
    function travel() {
      var fh = frame.getBoundingClientRect().height;
      var ih = img.getBoundingClientRect().height;
      return Math.max(0, ih - fh);
    }
    gsap.set(img, { y: 0 });
    gsap.to(img, {
      y: function () { return -travel(); },
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true }
    });
  });
  window.addEventListener('load', function () { window.ScrollTrigger.refresh(); });
})();
