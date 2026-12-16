/* ============================================================
   batrina-reveal.js — نسخة مستقلة من أنيميشن الكشف في باترينا.
   بيتحمّل قبل </body> بعد batrina-reveal.css.

   ثلاث حالات، كلها بـ data attributes:

     data-rv="lines"   عنوان بيتكشف سطر سطر (كل سطر من تحت لفوق)
     data-rv="up"      أي بلوك طالع من تحت (46px) مع fade
     data-rv="clip"    صورة بتتكشف بمسحة (ستارة بتطلع لفوق) + zoom خفيف

   اختياري: data-rv-delay="0.15"  (ثواني، بيأخّر بداية العنصر)
            data-rv-stagger="0.085" (للأسطر بس)

   لو GSAP + ScrollTrigger موجودين على الصفحة بيستخدمهم بنفس توقيتات
   باترينا بالظبط. لو مش موجودين بيعمل نفس الحركة بـ IntersectionObserver
   وCSS transitions (تقريب للـeasing). لو الـJS نفسه وقع، مفيش حاجة
   مخفية — الكلاس rv-js مش بيتحط والصفحة بتظهر كاملة.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* علم الـJS بيتحط فورًا قبل الرسم — من غيره مفيش حاجة مخفية */
  root.classList.add('rv-js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- التوقيتات (نفس أرقام باترينا) ---------- */
  var T = {
    lines:  { duration: 1,    stagger: 0.085, ease: 'power4.out',  start: 'top 88%' },
    up:     { duration: 0.9,  y: 46,          ease: 'power3.out',  start: 'top 88%' },
    clip:   { wipe: 1.05, wipeEase: 'power4.inOut',
              imgFrom: 1.14, imgTo: 1.06, imgDuration: 1.3, imgEase: 'power3.out', start: 'top 88%' }
  };

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function num(el, attr, fallback) {
    var v = parseFloat(el.getAttribute(attr));
    return isNaN(v) ? fallback : v;
  }

  /* ---------- تقسيم العنوان لأسطر مقنّعة ---------- */
  function splitLines(el) {
    if (el.getAttribute('data-rv-split')) return all('.rv-line > span', el);
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    if (parts.length < 2) parts = [el.innerHTML];
    el.innerHTML = parts.map(function (p) {
      return '<span class="rv-line"><span>' + p + '</span></span>';
    }).join('');
    el.setAttribute('data-rv-split', '1');
    return all('.rv-line > span', el);
  }

  /* ---------- ستارة الصورة ---------- */
  function addWipe(el) {
    if (el.querySelector('.rv-wipe')) return el.querySelector('.rv-wipe');
    var w = doc.createElement('span');
    w.className = 'rv-wipe';
    w.setAttribute('aria-hidden', 'true');
    el.appendChild(w);
    return w;
  }

  /* ============================================================
     طريق GSAP — نفس توقيتات باترينا بالحرف
     ============================================================ */
  function runGsap(gsap, ScrollTrigger) {
    root.classList.add('rv-gsap');

    /* ١) العناوين سطر سطر */
    all('[data-rv="lines"]').forEach(function (el) {
      var lines = splitLines(el);
      if (!lines.length) return;
      gsap.set(lines, { yPercent: 110, opacity: 0 });
      gsap.to(lines, {
        yPercent: 0, opacity: 1,
        duration: T.lines.duration,
        stagger: num(el, 'data-rv-stagger', T.lines.stagger),
        delay: num(el, 'data-rv-delay', 0),
        ease: T.lines.ease,
        scrollTrigger: { trigger: el, start: T.lines.start, once: true }
      });
    });

    /* ٢) بلوك طالع من تحت */
    all('[data-rv="up"]').forEach(function (el) {
      gsap.set(el, { y: T.up.y, opacity: 0 });
      gsap.to(el, {
        y: 0, opacity: 1,
        duration: T.up.duration,
        delay: num(el, 'data-rv-delay', 0),
        ease: T.up.ease,
        scrollTrigger: { trigger: el, start: T.up.start, once: true }
      });
    });

    /* ٣) صور بمسحة + zoom */
    all('[data-rv="clip"]').forEach(function (el) {
      var img = el.querySelector('img');
      var wipe = addWipe(el);
      gsap.set(wipe, { scaleY: 1 });
      gsap.to(wipe, {
        scaleY: 0, duration: T.clip.wipe, ease: T.clip.wipeEase,
        delay: num(el, 'data-rv-delay', 0),
        scrollTrigger: { trigger: el, start: T.clip.start, once: true }
      });
      if (img) {
        gsap.set(img, { scale: T.clip.imgFrom });
        gsap.to(img, {
          scale: T.clip.imgTo, duration: T.clip.imgDuration, ease: T.clip.imgEase,
          delay: num(el, 'data-rv-delay', 0),
          scrollTrigger: { trigger: el, start: T.clip.start, once: true }
        });
      }
    });

    ScrollTrigger.refresh();
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ============================================================
     طريق من غير مكتبات — IntersectionObserver + CSS transitions
     ============================================================ */
  function runCss() {
    root.classList.add('rv-css');

    var seen = new WeakSet();

    function mark(el, delay) {
      if (delay) el.style.setProperty('--rv-delay', delay + 's');
      el.classList.add('rv-in');
    }

    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (!r.isIntersecting) return;
        var el = r.target;
        if (seen.has(el)) return;
        seen.add(el);

        var d = num(el, 'data-rv-delay', 0);

        if (el.getAttribute('data-rv') === 'lines') {
          var lines = splitLines(el);
          var step = num(el, 'data-rv-stagger', T.lines.stagger);
          lines.forEach(function (ln, i) {
            ln.style.transition = 'transform 1s cubic-bezier(.16,1,.3,1), opacity 1s cubic-bezier(.16,1,.3,1)';
            ln.style.transitionDelay = (d + i * step) + 's';
            ln.style.transform = 'translateY(110%)';
            /* إطارين عشان المتصفح يلحق يطبّق حالة البداية */
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                ln.style.transform = 'translateY(0)';
                ln.style.opacity = '1';
              });
            });
          });
        } else if (el.getAttribute('data-rv') === 'clip') {
          var img = el.querySelector('img');
          if (img) {
            img.style.transform = 'scale(' + T.clip.imgFrom + ')';
            img.style.transition = 'transform ' + T.clip.imgDuration + 's cubic-bezier(.215,.61,.355,1)';
            img.style.transitionDelay = d + 's';
            requestAnimationFrame(function () { img.style.transform = 'scale(' + T.clip.imgTo + ')'; });
          }
          mark(el, d);
        } else {
          mark(el, d);
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });

    all('[data-rv="lines"]').forEach(function (el) {
      splitLines(el).forEach(function (ln) { ln.style.opacity = '0'; });
      io.observe(el);
    });
    all('[data-rv="up"]').forEach(function (el) { io.observe(el); });
    all('[data-rv="clip"]').forEach(function (el) { addWipe(el); io.observe(el); });
  }

  /* ============================================================
     التشغيل
     ============================================================ */
  function boot() {
    if (reduce.matches) { root.classList.remove('rv-js'); return; }

    var gsap = window.gsap, st = window.ScrollTrigger;
    if (gsap && st) { runGsap(gsap, st); return; }

    /* GSAP موجود لوحده؟ نستنى ScrollTrigger يحمّل، وبعد مهلة قصيرة
       نكمّل بالـCSS عشان الصفحة متفضلش مخفية. */
    if (gsap && !st) {
      var tries = 0;
      var t = setInterval(function () {
        if (window.ScrollTrigger || ++tries > 20) {
          clearInterval(t);
          if (window.ScrollTrigger) runGsap(window.gsap, window.ScrollTrigger);
          else runCss();
        }
      }, 100);
      return;
    }
    runCss();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
