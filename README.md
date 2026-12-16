# Batrina — لاندنج بيدج

الصفحة التعريفية لمنصة **باترينا** (منصة تجارة إلكترونية عربية متعددة المستأجرين): بيع الاشتراك + عرض شغل حقيقي شغّال على المنصة.

- **اللينك الحي (مؤقت، Vercel في حد النشر اليومي):** https://dengoo-assistant.github.io/ — الإنجليزي: https://dengoo-assistant.github.io/en/
- **اللينك الأساسي:** https://batrina-landing.vercel.app (بيرجع أول ما كوتا Vercel تتجدد، أي push على `main` بينشر لوحده)
- **اللغة والاتجاه:** عربي RTL افتراضي + إنجليزي LTR على `/en/`.
- **الخطوط:** Alexandria (العناوين) + IBM Plex Sans Arabic (النصوص) + Inter (الأرقام والإنجليزي)، self-hosted.

## العربي والإنجليزي

`index.html` هو المصدر الوحيد (عربي). النسخة الإنجليزية بتتولد منه:

```bash
python3 i18n/build.py       # يقرأ index.html + i18n/en.json ويكتب en/index.html
```

- أي تعديل في النصوص العربية لازم بعده `python3 i18n/build.py`، وإلا الإنجليزي هيفضل قديم.
- أي نص عربي جديد بيتضاف في `i18n/en.json` (المفتاح = النص العربي بالحرف). السكربت بيطبع في الآخر أي نص عربي لسه مش مترجم.
- بعد أي تعديل في `site.css` أو `site.js` غيّر `?v=` في `index.html` (وبعده البيلد) — كاش GitHub Pages/Vercel بيمسك الملفات القديمة.

## التشغيل محليًا

```bash
python3 -m http.server 8080
# افتح http://localhost:8080
```

## النشر

المشروع مربوط بـVercel على الريبو ده: أي push على `main` بيعمل deploy production تلقائيًا وبيوقف على https://batrina-landing.vercel.app

طريقة بديلة (لو الربط اتشال أو محتاج تنشر من غير push):

```bash
export VERCEL_TOKEN=xxxxxxxx        # توكن حساب dengoo-assistant على Vercel
python3 deploy.py                   # يرفع المجلد كـ deployment على مشروع batrina-landing
```

نشر على GitHub Pages (المستخدم حاليًا كـhost مؤقت):

```bash
python3 i18n/build.py
rm -rf /tmp/site-deploy && mkdir -p /tmp/site-deploy
tar --exclude=.git --exclude=deploy.py -cf - . | (cd /tmp/site-deploy && tar xf -)
cd /tmp/site-deploy && git init -b main && git add -A && git commit -m deploy \
  && git push -f https://x-access-token:$GITHUB_TOKEN@github.com/dengoo-assistant/dengoo-assistant.github.io.git main
```

`deploy.py` بيقرأ التوكن من متغير البيئة `VERCEL_TOKEN`، أو من الملف اللي بيحدده السكربت. مفيش أي توكن متخزن في الريبو. ملاحظة: `deploy.py` بيرفع كل الملفات في request واحد، وVercel بترفض أي body أكبر من 10MB — مع السكرينشوتات الكبيرة استخدم push على `main`.

## الملفات

```
index.html                الصفحة (RTL، كل الأقسام)
assets/css/site.css       كل الستايلات
assets/css/fonts.css      @font-face للخطين (arabic + latin subsets)
assets/js/site.js         المحتوى الديناميكي (الخطط عربي/إنجليزي)، مبدّل البراند، أنيميشن GSAP
i18n/en.json              قاموس الترجمة (مفتاح = النص العربي)
i18n/build.py             بيبني en/index.html من index.html + القاموس
en/index.html             النسخة الإنجليزية (مولّدة — متعدلهاش بإيدك)
assets/js/gsap.min.js     GSAP + ScrollTrigger
assets/img/               اللوجو (ألوان/أبيض/مارك/فافيكون/أب أيقون)، سكرينشوتات المتاجر، OG image
robots.txt / sitemap.xml  SEO
```

## ملاحظات

- كل أزرار التسجيل بتودي على `batrina-production.up.railway.app/master/login`.
- الباقات: 1,499 / 2,999 / 4,999 جنيه شهريًا + تجربة 14 يوم على أول خطة (نفس أرقام المنصة).
- قسم «الشغل» فيه 3 متاجر حقيقية: DTWO، المُنَيّر، حدوتة.
- خانة التواصل في الفوتر فاضية لحد ما يتحدد رقم/إيميل رسمي.
