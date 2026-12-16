/* ============================================================
   باترينا — طبقة الحركة · batrina-motion.js
   GSAP 3 + ScrollTrigger. بيتحمّل بعد سكريبت الصفحة (قبل </body>).

   العقد: data attributes، مش classes.

     data-mo="hero"          سكشن الهيرو
     data-mo="pin"           الحاوية اللي أنا بعمل لها pin (متحطّهاش sticky)
     data-mo="stage"         مسرح الهيرو
     data-mo="mark"          علامة الـB — بتتفك شرائح على محور الشريط
     data-mo="word"          اللوك-أب النصي (اختياري)
     data-mo="browser"       المتصفح اللي بيتكوّن مكان العلامة
     data-mo="browser-bar"   بار المتصفح
     data-mo="browser-shot"  صورة المتجر جوه المتصفح
     data-mo="float"         كروت طايرة (data-depth اختياري)
     data-mo="copy"          نصوص الهيرو
     data-mo="grid-section"  سكشن «منصة واحدة. متاجر بلا عدد.»
     data-mo="mark-shatter"  العلامة اللي بتتفتّت
     data-mo="stores"        شبكة المتاجر (li لكل متجر)
     data-mo="case"          كيس ستادي
     data-mo="case-text"     النص الثابت
     data-mo="case-shot"     كل صورة بتعدّي
     data-mo="h"             عنوان بيتكشف سطر سطر

   القواعد: transform و opacity بس · pin ملكي أنا · مفيش layout shift ·
   prefers-reduced-motion = سكون كامل.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var CDN = 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/';
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SEL = {
    hero: '[data-mo="hero"]', pin: '[data-mo="pin"]', stage: '[data-mo="stage"]',
    mark: '[data-mo="mark"]', word: '[data-mo="word"]', browser: '[data-mo="browser"]',
    bar: '[data-mo="browser-bar"]', shot: '[data-mo="browser-shot"]', float: '[data-mo="float"]',
    copy: '[data-mo="copy"]', grid: '[data-mo="grid-section"]', shatter: '[data-mo="mark-shatter"]',
    stores: '[data-mo="stores"]', kase: '[data-mo="case"]', caseText: '[data-mo="case-text"]',
    caseShot: '[data-mo="case-shot"]', h: '[data-mo="h"]'
  };

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* من أول لحظة: نعلّم الـhtml إن الحركة شغالة. لو المكتبات فشلت،
     بنشيل العلامة دي فالصفحة ترجع تظهر كاملة. */
  doc.documentElement.classList.add('mo-js');

  /* ============================================================
     أدوات
     ============================================================ */
  function wrap(el, cls) {
    if (!el || !el.parentNode) return null;
    if (el.parentNode.classList && el.parentNode.classList.contains(cls)) return el.parentNode;
    var w = doc.createElement('div');
    w.className = cls;
    if (window.getComputedStyle(el).display === 'inline') w.style.display = 'inline-block';
    el.parentNode.insertBefore(w, el);
    w.appendChild(el);
    return w;
  }

  /* حاوية متراكبة فوق العنصر بالظبط — من غير ما نلمس لاي أوته */
  function overlayHost(el, cls) {
    var host = doc.createElement('div');
    host.className = cls;
    host.style.position = 'absolute';
    host.style.pointerEvents = 'none';
    el.parentNode.insertBefore(host, el);
    var place = function () {
      var r = el.getBoundingClientRect();
      var op = host.offsetParent || doc.body;
      var or = op.getBoundingClientRect();
      host.style.top = (r.top - or.top - op.clientTop) + 'px';
      host.style.left = (r.left - or.left - op.clientLeft) + 'px';
      host.style.width = r.width + 'px';
      host.style.height = r.height + 'px';
    };
    place();
    host.__place = place;
    return host;
  }

  function splitLines(el) {
    if (!el) return [];
    if (el.getAttribute('data-mo-lines')) return $$('.mo-l-i', el);
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    if (parts.length < 2) parts = [el.innerHTML];
    el.innerHTML = parts.map(function (p) {
      return '<span class="mo-l"><span class="mo-l-i">' + p + '</span></span>';
    }).join('');
    el.setAttribute('data-mo-lines', '1');
    el.classList.add('mo-h');
    return $$('.mo-l-i', el);
  }

  function freeze(els) { els.forEach(function (el) { if (el && el.style) el.style.transition = 'none'; }); }
  function unfreeze(els) { els.forEach(function (el) { if (el) window.gsap.set(el, { clearProps: 'transition' }); }); }
  function clear(els) {
    if (!els || !els.length) return;
    window.gsap.set(els, { clearProps: 'transform,opacity' });
    unfreeze(els);
  }

  /* نسخة من العلامة من غير data-mo — عشان محدش يختارها بالغلط */
  function cleanClone(el) {
    var c = el.cloneNode(true);
    if (c.className) c.className = '';          /* من غير فلتر/ظل/حجم من الكلاس الأصلي */
    if (c.removeAttribute) c.removeAttribute('data-mo');
    if (c.querySelectorAll) Array.prototype.forEach.call(c.querySelectorAll('[data-mo]'), function (n) { n.removeAttribute('data-mo'); });
    return c;
  }

  /* قصّ مضلّع بمستويين (Sutherland–Hodgman) */
  function clipHalf(poly, nx, ny, t, keepAbove) {
    var out = [], n = poly.length;
    for (var i = 0; i < n; i++) {
      var a = poly[i], b = poly[(i + 1) % n];
      var sa = nx * a[0] + ny * a[1] - t;
      var sb = nx * b[0] + ny * b[1] - t;
      var ina = keepAbove ? sa >= 0 : sa <= 0;
      var inb = keepAbove ? sb >= 0 : sb <= 0;
      if (ina) out.push(a);
      if (ina !== inb) {
        var k = sa / (sa - sb);
        out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      }
    }
    return out;
  }

  /* شرائح العلامة على محور الشريط: قصّات مايلة، مش شبكة.
     كل شريحة بتتحرك عمودي على القصّة، فالإحساس إن الشريط بيتفك. */
  function ribbonSlices(mark, n, angleDeg) {
    var host = overlayHost(mark, 'mo-slices');
    var W = mark.offsetWidth || 100, H = mark.offsetHeight || 100;
    var th = (angleDeg == null ? -35 : angleDeg) * Math.PI / 180;
    var nx = -Math.sin(th), ny = Math.cos(th);       /* اتجاه فصل الشرائح */
    var box = [[0, 0], [W, 0], [W, H], [0, H]];
    var t = box.map(function (p) { return nx * p[0] + ny * p[1]; });
    var t0 = Math.min.apply(null, t), t1 = Math.max.apply(null, t);
    var slices = [];

    var eps = 2.5;   /* تراكب بسيط بين الشرائح — يمنع خطوط التقسيم */
    for (var i = 0; i < n; i++) {
      var a = t0 + (t1 - t0) * i / n - eps;
      var b = t0 + (t1 - t0) * (i + 1) / n + eps;
      var poly = clipHalf(clipHalf(box, nx, ny, a, true), nx, ny, b, false);
      if (poly.length < 3) continue;
      var pts = poly.map(function (p) {
        return (p[0] / W * 100).toFixed(3) + '% ' + (p[1] / H * 100).toFixed(3) + '%';
      }).join(', ');
      var s = doc.createElement('div');
      s.className = 'mo-slice';
      s.style.clipPath = 'polygon(' + pts + ')';
      s.appendChild(cleanClone(mark));
      host.appendChild(s);
      slices.push(s);
    }
    mark.style.visibility = 'hidden';
    return { slices: slices, nx: nx, ny: ny, w: W, h: H };
  }

  /* رقعة صغيرة للتفتيت (مربعات صغيرة = تفتيت، مش لوجو مكسور) */
  function mosaicTiles(mark, cols, rows, cls) {
    var host = overlayHost(mark, cls || 'mo-tiles');
    var tiles = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var t = doc.createElement('div');
        t.className = 'mo-tile';
        var top = (r * 100 / rows).toFixed(3), bottom = (100 - (r + 1) * 100 / rows).toFixed(3);
        var left = (c * 100 / cols).toFixed(3), right = (100 - (c + 1) * 100 / cols).toFixed(3);
        t.style.clipPath = 'inset(' + top + '% ' + right + '% ' + bottom + '% ' + left + '%)';
        t.appendChild(cleanClone(mark));
        host.appendChild(t);
        tiles.push({ el: t, col: c, row: r });
      }
    }
    mark.style.visibility = 'hidden';
    return tiles;
  }

  /* ============================================================
     تشغيل
     ============================================================ */
  function loadScript(src, done) {
    var s = doc.createElement('script');
    s.src = src; s.async = false; s.onload = done; s.onerror = done;
    doc.head.appendChild(s);
  }
  function ensureLibs(cb) {
    if (window.gsap && window.ScrollTrigger) return cb();
    if (window.gsap) return loadScript(CDN + 'ScrollTrigger.min.js', cb);
    loadScript(CDN + 'gsap.min.js', function () { loadScript(CDN + 'ScrollTrigger.min.js', cb); });
  }

  function start() {
    ensureLibs(function () {
      if (!window.gsap || !window.ScrollTrigger) {
        doc.documentElement.classList.remove('mo-js');   /* الصفحة تظهر كاملة */
        return;
      }
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.ScrollTrigger.config({ ignoreMobileResize: true });
      if (mqReduce.matches) { still(); return; }
      build();
    });
  }

  function still() {
    var gsap = window.gsap;
    doc.documentElement.classList.remove('mo-js');
    window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    var all = $$('[data-mo], .mo-slices, .mo-tiles, .mo-wipe');
    gsap.killTweensOf(all);
    gsap.set(all, { clearProps: 'transform,opacity,transition,visibility' });
  }

  function build() {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    /* ملكية الحركة: نلغي أي حركة قديمة على نفس العناصر */
    ScrollTrigger.getAll().forEach(function (t) { t.kill(); });

    heroSequence();
    gridShatter();
    headlines();
    caseStudy();

    ScrollTrigger.addEventListener('refresh', function () {
      $$('.mo-slices, .mo-tiles').forEach(function (h) { if (h.__place) h.__place(); });
    });

    ScrollTrigger.refresh();
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });

    /* ==========================================================
       ١) الهيرو: العلامة بتتفك وتبقى متصفح جواه متجر
       ========================================================== */
    function heroSequence() {
      var hero = $(SEL.hero);
      if (!hero) return;
      var stage = $(SEL.stage, hero) || hero;
      var mark = $(SEL.mark, hero);
      var word = $(SEL.word, hero);
      var browser = $(SEL.browser, hero);
      var bar = browser ? $(SEL.bar, browser) : null;
      var shot = browser ? $(SEL.shot, browser) : null;
      var floats = $$(SEL.float, hero);
      var copy = $(SEL.copy, hero);
      var pinEl = $(SEL.pin, hero) || stage;

      var angle = parseFloat(window.getComputedStyle(hero).getPropertyValue('--mo-slice-angle')) || -35;
      var rib = mark ? ribbonSlices(mark, 7, angle) : { slices: [], nx: 0, ny: 1 };
      var slices = rib.slices;

      /* الحالة الابتدائية */
      if (browser) gsap.set(browser, { scale: .22, opacity: 0, transformOrigin: '50% 50%' });
      if (bar) gsap.set(bar, { yPercent: -110, opacity: 0 });
      if (shot) gsap.set(shot, { scale: 1.42, opacity: 0 });
      floats.forEach(function (f) { gsap.set(f, { y: 18, opacity: 0, scale: .9 }); });

      /* مسافة السكرول: --mo-hero-scroll (١.٢ = ١٢٠٪ من ارتفاع الشاشة) */
      var len = parseFloat(window.getComputedStyle(hero).getPropertyValue('--mo-hero-scroll')) || 1.35;

      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=' + Math.round(len * 100) + '%',
          pin: pinEl,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: .7,
          invalidateOnRefresh: true
        }
      });

      /* (١) العلامة تتنفس */
      if (slices.length) {
        tl.to(slices, { scale: 1.045, duration: .14, ease: 'power1.out' }, 0);

        /* (٢) الشريط بيتفك: كل شريحة تطلع في اتجاه عمودي على قصّتها،
               الشريحة اللي في الطرف تسبق — فالإحساس إن الشريط بيتلف ويتحل */
        var spread = (rib.w || 280) * .62;
        slices.forEach(function (s, i) {
          var d = slices.length > 1 ? (i / (slices.length - 1) - .5) : 0;
          tl.to(s, {
            x: rib.nx * d * spread,
            y: rib.ny * d * spread,
            rotateY: d * 22,
            rotateZ: d * 2.5,
            scale: .95,
            transformPerspective: 900,
            duration: .42,
            ease: 'power2.inOut'
          }, .04 + i * .014);
          tl.to(s, { opacity: 0, duration: .2, ease: 'power1.in' }, .26 + i * .01);
        });
      }
      if (word) tl.to(word, { yPercent: -45, opacity: 0, duration: .24, ease: 'power2.in' }, .02);

      /* (٣) المتصفح بيتكوّن مكان العلامة */
      if (browser) tl.to(browser, { scale: 1, opacity: 1, duration: .4, ease: 'power2.inOut' }, .17);
      if (bar) tl.to(bar, { yPercent: 0, opacity: 1, duration: .18, ease: 'power2.out' }, .46);
      if (shot) tl.to(shot, { scale: 1, opacity: 1, duration: .4, ease: 'power2.out' }, .48);

      /* (٤) الكروت الطايرة */
      floats.forEach(function (f, i) {
        tl.to(f, { y: 0, opacity: 1, scale: 1, duration: .16, ease: 'back.out(1.4)' }, .68 + i * .05);
      });

      /* (٥) النصوص تنسحب والمسرح ياخد المشهد */
      if (copy) tl.to(copy, { y: -54, opacity: 0, duration: .28, ease: 'power2.in' }, .1);
      tl.to(stage, { y: -30, scale: .992, duration: .4, ease: 'power1.inOut' }, .2);
      tl.set({}, {}, 1);

      /* ميل بالماوس على المتصفح (بعد ما المشهد يستقر) */
      if (browser && window.matchMedia('(pointer:fine)').matches) {
        var tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, on = false;
        stage.addEventListener('mousemove', function (e) {
          var r = stage.getBoundingClientRect();
          tgt.x = (e.clientX - r.left) / r.width - .5;
          tgt.y = (e.clientY - r.top) / r.height - .5;
          on = true;
        });
        gsap.ticker.add(function () {
          if (!on) return;
          cur.x += (tgt.x - cur.x) * .08;
          cur.y += (tgt.y - cur.y) * .08;
          gsap.set(browser, { rotateY: cur.x * 4, rotateX: -cur.y * 3, transformPerspective: 1200 });
          if (Math.abs(cur.x - tgt.x) < .001 && Math.abs(cur.y - tgt.y) < .001) on = false;
        });
      }
    }

    /* ==========================================================
       ٢) العلامة بتتفتّت لشبكة متاجر
       ========================================================== */
    function gridShatter() {
      var sec = $(SEL.grid);
      if (!sec) return;
      var mark = $(SEL.shatter, sec);
      var list = $(SEL.stores, sec);
      if (!mark || !list) return;
      var cards = $$('li', list);
      if (!cards.length) cards = Array.prototype.slice.call(list.children);
      if (cards.length < 2) return;

      var tiles = mosaicTiles(mark, 6, 6);
      if (!tiles.length) return;

      /* فرق المواضع بين كروت نفس اللحظة — مستقل عن السكرول */
      function pitch() {
        var a = cards[0].getBoundingClientRect();
        var b = cards[1] ? cards[1].getBoundingClientRect() : null;
        var c = cards[6] ? cards[6].getBoundingClientRect() : null;
        return {
          x: b ? (b.left - a.left) : a.width * 1.06,
          y: c ? (c.top - a.top) : a.height * 1.12
        };
      }

      freeze(cards);
      gsap.set(cards, { y: 28, opacity: 0, scale: .93, transformPerspective: 900 });
      gsap.set(tiles.map(function (t) { return t.el; }), { x: 0, y: 0, scale: 1, opacity: 1 });

      var tl = gsap.timeline({
        scrollTrigger: { trigger: sec, start: 'top 70%', end: 'bottom 65%', scrub: .7, invalidateOnRefresh: true }
      });

      /* كل رقعة تطير في اتجاه أقرب متجر ليها وتتلاشى */
      tiles.forEach(function (t, i) {
        var px = pitch().x, py = pitch().y;
        var dx = (t.col - 2.5) * px * .55;
        var dy = (t.row - 2.5) * py * .55;
        var d = (t.row + t.col) * .012;
        tl.to(t.el, {
          x: dx, y: dy, scale: .35, rotate: (i % 2 ? 8 : -8),
          duration: .5, ease: 'power2.inOut'
        }, d);
        tl.to(t.el, { opacity: 0, duration: .22, ease: 'power1.in' }, d + .24);
      });

      tl.to(cards, {
        y: 0, opacity: 1, scale: 1, duration: .3, stagger: .04, ease: 'power2.out',
        onComplete: function () { clear(cards); }
      }, .3);
      tl.set({}, {}, 1);
    }

    /* ==========================================================
       ٣) تكشيف حرفي للعناوين — سطر سطر
       ========================================================== */
    function headlines() {
      var els = $$(SEL.h);
      if (!els.length) els = $$('h1, .h2');
      els.forEach(function (el) {
        if (el.getAttribute('data-mo-done')) return;
        el.setAttribute('data-mo-done', '1');
        var lines = splitLines(el);
        if (!lines.length) return;
        gsap.set(lines, { yPercent: 110, opacity: 0 });
        gsap.to(lines, {
          yPercent: 0, opacity: 1, duration: 1, stagger: .085, ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    }

    /* ==========================================================
       ٤) كيس ستادي: نص ثابت وصور بتعدّي
       ========================================================== */
    function caseStudy() {
      var sec = $(SEL.kase);
      if (!sec) return;
      var text = $(SEL.caseText, sec);
      var shots = $$(SEL.caseShot, sec);

      if (text) {
        gsap.to(text, {
          y: -44, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: .6 }
        });
      }

      shots.forEach(function (shot) {
        if (!shot.classList.contains('mo-clip')) shot.classList.add('mo-clip');
        var img = $('img', shot) || shot;

        gsap.set(img, { scale: 1.14 });
        gsap.to(img, {
          scale: 1.06, duration: 1.3, ease: 'power3.out',
          scrollTrigger: { trigger: shot, start: 'top 88%', once: true }
        });
        gsap.fromTo(img, { yPercent: -4 }, {
          yPercent: 4, ease: 'none',
          scrollTrigger: { trigger: shot, start: 'top bottom', end: 'bottom top', scrub: .5 }
        });

        var wipe = doc.createElement('span');
        wipe.className = 'mo-wipe';
        shot.appendChild(wipe);
        gsap.set(wipe, { scaleY: 1 });
        gsap.to(wipe, {
          scaleY: 0, duration: 1.05, ease: 'power4.inOut',
          scrollTrigger: { trigger: shot, start: 'top 88%', once: true }
        });
      });
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
