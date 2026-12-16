#!/usr/bin/env python3
"""يبني النسخة الإنجليزية en/index.html من index.html + i18n/en.json.

الاستخدام:  python3 i18n/build.py
المصدر الوحيد للحقيقة هو index.html (العربي) — أي تعديل في العربي لازم يتعيد البيلد.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
DICT = os.path.join(ROOT, 'i18n', 'en.json')
OUT_DIR = os.path.join(ROOT, 'en')
SITE = 'https://batrina-landing.vercel.app'

html = open(SRC, encoding='utf-8').read()
tr = json.load(open(DICT, encoding='utf-8'))
missing = []


def sub_text(m):
    inner = m.group(1)
    core = inner.strip()
    if core and core in tr:
        lead = inner[:len(inner) - len(inner.lstrip())]
        trail = inner[len(inner.rstrip()):]
        return '>' + lead + tr[core] + trail + '<'
    return m.group(0)


def sub_attr(m):
    name, val = m.group(1), m.group(2)
    if val.strip() in tr:
        return '%s="%s"' % (name, tr[val.strip()])
    return m.group(0)


# 1) نصوص العناصر
html = re.sub(r'>([^<>]*)<', sub_text, html)
# 2) قيم الخصائص
html = re.sub(r'(alt|aria-label|title|placeholder|content)="([^"]*)"', sub_attr, html)

# 3) JSON-LD: نترجم القيم العربية اللي في القاموس، والباقي يفضل زي ما هو
def sub_ld(m):
    val = m.group(2)
    if val.strip() in tr:
        return '%s: "%s"' % (m.group(1), tr[val.strip()])
    if re.search(r'[\u0600-\u06FF]', val):
        missing.append('JSON-LD ' + val)
    return m.group(0)


html = re.sub(r'("[\w@]+"): "([^"]*)"', sub_ld, html)
html = html.replace('"inLanguage": "ar"', '"inLanguage": "en"')

# 4) html tag
html = html.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">', 1)

# 5) المسارات تبقى من جذر الموقع
html = re.sub(r'(?<![\w/])assets/', '/assets/', html)

# 6) الروابط الأساسية
html = html.replace('<link rel="canonical" href="%s/">' % SITE, '<link rel="canonical" href="%s/en/">' % SITE)
html = html.replace('<meta property="og:url" content="%s/">' % SITE, '<meta property="og:url" content="%s/en/">' % SITE)

# 7) hreflang
html = html.replace('<link rel="alternate" hreflang="ar-EG" href="%s/">' % SITE,
                    '<link rel="alternate" hreflang="en" href="%s/en/">\n<link rel="alternate" hreflang="ar-EG" href="%s/">' % (SITE, SITE))
html = html.replace('<link rel="alternate" hreflang="en" href="%s/en/">\n<link rel="alternate" hreflang="en" href="%s/en/">' % (SITE, SITE),
                    '<link rel="alternate" hreflang="en" href="%s/en/">' % SITE)

# 8) og:locale
html = html.replace('<meta property="og:locale" content="ar_EG">', '<meta property="og:locale" content="en_US">')
html = html.replace('<meta property="og:locale:alternate" content="en_US">',
                    '<meta property="og:locale:alternate" content="ar_EG">')

# 9) زرار اللغة يرجع للعربي
html = re.sub(r'<a class="langsw"[^>]*>EN</a>',
              '<a class="langsw" id="langsw" href="../" hreflang="ar" lang="ar" aria-label="العربية — تبديل اللغة">AR</a>',
              html, count=1)

os.makedirs(OUT_DIR, exist_ok=True)
open(os.path.join(OUT_DIR, 'index.html'), 'w', encoding='utf-8').write(html)

# 10) فحص: أي عربي فاضل؟
left = set()
for m in re.finditer(r'>([^<>]*[\u0600-\u06FF][^<>]*)<', html):
    left.add(re.sub(r'\s+', ' ', m.group(1)).strip())
for m in re.finditer(r'(?:alt|aria-label|title|placeholder|content)="([^"]*[\u0600-\u06FF][^"]*)"', html):
    left.add(m.group(1).strip())

print('en/index.html written:', len(html), 'bytes')
if left:
    print('\n⚠ عربي متبقي (%d) — ضيفه في en.json:' % len(left))
    for t in sorted(left):
        print('  -', t[:160])
else:
    print('✔ مفيش عربي متبقي في النصوص أو الخصائص')
if missing:
    print('\nℹ عربي في JSON-LD (مش مترجم):')
    for t in sorted(set(missing)):
        print('  -', t[:160])
sys.exit(0)
