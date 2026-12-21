#!/usr/bin/env python3
"""Apply verified baseline audit fixes to existing landing pages."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FONT_REPLACEMENTS = {
    'https://static1.squarespace.com/static/684fe3d08e7f29110c6dd1db/t/685b9b03692f4303deb7afb2/1750833924061/Gistesy.ttf':
        '../assets/fonts/Gistesy.woff2',
    'https://static1.squarespace.com/static/684fe3d08e7f29110c6dd1db/t/6864ddc42f7b6d0cdfa96e49/1751440836464/Bitter-Bold.otf':
        '../assets/fonts/Bitter-Bold.ttf',
    'https://static1.squarespace.com/static/684fe3d08e7f29110c6dd1db/t/685badc5d534465d8ed2c2c8/1750838725196/GlacialIndifference-Regular.otf':
        '../assets/fonts/GlacialIndifference-Regular.otf',
}

LINK_REPLACEMENTS = {
    'https:// https://chat.whatsapp.com/EfVtzg53gz1DDhya4AvkdK':
        'https://chat.whatsapp.com/EfVtzg53gz1DDhya4AvkdK',
    'https:// https://chevyfriedman.com/contactme':
        'https://chevyfriedman.com/contactme',
    'https:// https://nissishealthcoaching.com/contact-page':
        'https://nissishealthcoaching.com/contact-page',
    'https://WhatsApp https://chat.whatsapp.com/FURKHhSm9swDM4vOhiDmR8':
        'https://chat.whatsapp.com/FURKHhSm9swDM4vOhiDmR8',
    'https://wa.me/41 79 300 11 34':
        'https://wa.me/41793001134',
    'https://estiterrissleepcoach.com':
        'mailto:estiterris@gmail.com',
    'http://estiterrissleepcoach.com':
        'mailto:estiterris@gmail.com',
    'https://pages.writeyourwayhome.com/innermother':
        'https://www.writeyourwayhome.com/',
    'http://pages.writeyourwayhome.com/innermother':
        'https://www.writeyourwayhome.com/',
    'https://robingutman.com/newlywed-newsletter':
        'https://robingutman.com/',
    'https://www.reclaimwomanhood.com/email-sign-up':
        'https://www.reclaimwomanhood.com/',
    'https://preview.mailerlite.io/preview/1234384/emails/179016912898885061':
        'https://malkakornreich.com/',
    'https://RefreshHomeIL.com':
        'mailto:RefreshHomeIL@gmail.com',
    'https://refreshhomeil.com':
        'mailto:RefreshHomeIL@gmail.com',
    'http://skillsforconnection.com':
        'https://www.skillsforconnection.com/',
    'https://skillsforconnection.com':
        'https://www.skillsforconnection.com/',
    'https://lahavinitiative.org/lead-magnet/':
        'https://lahavinitiative.org/5-step-guide/',
}

COPY_REPLACEMENTS = [
    (
        'drop/index.html',
        'The JAM Drop </strong>goes live on Wednesday, April 22, with <strong>6</strong> talks available daily.',
        'The JAM Drop </strong>talks from April 2026 are no longer available on this page.',
    ),
    (
        'confirm/index.html',
        'The summit kicks off on Wednesday, April 22. Talks will be released daily (6/day).',
        'The April 2026 JAM Drop summit has already taken place.',
    ),
    (
        'confirm/index.html',
        'You’ll get daily reminder emails so you don’t miss the 24-hour window!',
        'Thank you for registering. Watch your inbox for Just a Minute notes.',
    ),
    (
        'filter-test/index.html',
        'Can’t access it? Try to unblock via your filter, or use our phone option available once the series goes live (April 22).',
        'Can’t access it? Try to unblock via your filter, or write to drop@justamin.com.',
    ),
    (
        'the-jam-drop-1-expired/index.html',
        'EXTENDED ACCESS is now available for all talks! Expiring <strong>Tuesday, July 29. </strong><a href="../the-jam-drop-1#form">Sign up now for instant access</a>.',
        'Extended access for these talks has ended. You can still get Just a Minute every Tuesday at <a href="../subscribe/">justamin.com/subscribe</a>.',
    ),
    (
        'the-jam-drop-1-expired/index.html',
        'The JAM Drop </strong>goes live on Wednesday, July 16, with <strong>5</strong> talks available daily.',
        'The JAM Drop </strong>talks from July 2025 are no longer available on this page.',
    ),
    (
        'unmasking-meaning/index.html',
        'Exclusive inspiration for busy Purim-prepping mommies',
        'Inspiration from the Unmasking Meaning Purim series',
    ),
    (
        'unmasking-meaning/index.html',
        'As soon as you register, you’ll receive an email with access to the shiurim, available through Shushan Purim, March 4.',
        'This Purim series has ended. Subscribe below for Just a Minute every Tuesday.',
    ),
    (
        'optout/index.html',
        'We won’t send you anymore additional emails.',
        'We won’t send you any more emails.',
    ),
    (
        'purim/index.html',
        'A fun coloring sheet sheet',
        'A fun coloring sheet',
    ),
    (
        'drop-speakers/index.html',
        'on Instagra m',
        'on Instagram',
    ),
]

BRIGHT_BRUSH_DESKTOP = (
    'https://images.squarespace-cdn.com/content/v1/684fe3d08e7f29110c6dd1db/'
    '6c811323-23ac-4a36-b31a-bb18bc5c7d29/BBA+banner+2.jpg?format=1500w'
)
BRIGHT_BRUSH_MOBILE = (
    'https://images.squarespace-cdn.com/content/v1/684fe3d08e7f29110c6dd1db/'
    '2cdd64ba-93db-47b5-94e3-600884349fdb/BBA+banner_mobile.jpg?format=500w'
)

PAGE_META = {
    'index.html': (
        'Just a Minute | Weekly email for frum moms with just a minute',
        'Just a Minute is the weekly email for busy, frum moms who have just a minute.',
        'https://justamin.com/',
    ),
}


def html_files() -> list[Path]:
    files = [ROOT / 'index.html', ROOT / '404.html']
    files.extend(sorted(ROOT.glob('*/index.html')))
    return [p for p in files if p.exists()]


def rel_prefix(path: Path) -> str:
    return '' if path.parent == ROOT else '../'


def ensure_meta(html: str, path: Path) -> str:
    title_m = re.search(r'<title>(.*?)</title>', html, re.I | re.S)
    title = re.sub(r'\s+', ' ', title_m.group(1)).strip() if title_m else 'Just a Minute'
    title = title.replace('The JAM Drop', 'Just a Minute') if path.name == 'index.html' and path.parent == ROOT else title
    desc = f'{title}. Just a Minute is the weekly email for busy, frum moms.'
    if path.parent == ROOT and path.name == 'index.html':
        desc = 'Just a Minute is the weekly email for busy, frum moms who have just a minute.'
        title = 'Just a Minute | Weekly email for frum moms with just a minute'
    canonical = 'https://justamin.com/' if path.parent == ROOT and path.name == 'index.html' else (
        'https://justamin.com/404.html' if path.name == '404.html' else f'https://justamin.com/{path.parent.name}/'
    )

    html = re.sub(r'<meta content="The JAM Drop" property="og:site_name"/>',
                  '<meta content="Just a Minute" property="og:site_name"/>', html)
    html = re.sub(r'<meta content="2026 Talks Template — The JAM Drop" name="twitter:title"/>',
                  f'<meta content="{title}" name="twitter:title"/>', html)
    html = re.sub(r'<meta content="2026 // Expired — The JAM Drop" name="twitter:title"/>',
                  f'<meta content="{title}" name="twitter:title"/>', html)
    html = re.sub(r'<meta content="" name="description"/>',
                  f'<meta content="{desc}" name="description"/>', html)
    html = re.sub(r'<link href="https://www\.justamin\.com/([^"]*)" rel="canonical"/>',
                  lambda m: f'<link href="https://justamin.com/{m.group(1).rstrip("/") + ("/" if m.group(1) else "")}" rel="canonical"/>',
                  html)
    if 'name="description"' not in html:
        html = html.replace('</title>', f'</title>\n<meta name="description" content="{desc}"/>', 1)
    if 'rel="canonical"' not in html and path.name != '404.html':
        html = html.replace('</title>', f'</title>\n<link rel="canonical" href="{canonical}"/>', 1)
    if 'property="og:site_name"' not in html:
        html = html.replace('</title>', '</title>\n<meta property="og:site_name" content="Just a Minute"/>', 1)
    if 'property="og:title"' not in html:
        html = html.replace('</title>', f'</title>\n<meta property="og:title" content="{title}"/>', 1)
    if 'name="twitter:title"' not in html:
        html = html.replace('</title>', f'</title>\n<meta name="twitter:title" content="{title}"/>', 1)
    if 'property="og:image"' not in html:
        html = html.replace('</title>', '</title>\n<meta property="og:image" content="https://justamin.com/assets/img/og-jam.png"/>', 1)
    else:
        html = re.sub(
            r'(property="og:image" content=")[^"]+(")',
            r'\1https://justamin.com/assets/img/og-jam.png\2',
            html,
        )
        html = re.sub(
            r'(name="twitter:image" content=")[^"]+(")',
            r'\1https://justamin.com/assets/img/og-jam.png\2',
            html,
        )
    html = html.replace('content="1500" property="og:image:width"', 'content="1200" property="og:image:width"')
    html = html.replace('content="308" property="og:image:height"', 'content="630" property="og:image:height"')
    html = html.replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"')
    html = html.replace('<meta content="summary" name="twitter:card"/>',
                        '<meta content="summary_large_image" name="twitter:card"/>')
    return html


def patch_file(path: Path) -> None:
    html = path.read_text(encoding='utf-8', errors='replace')
    original = html

    for old, new in FONT_REPLACEMENTS.items():
        html = html.replace(old, new)
        html = html.replace('format("truetype")', 'format("woff2")') if 'Gistesy.woff2' in new and old in original else html

    # Restore correct font formats after local swaps
    html = html.replace(
        'src:url("../assets/fonts/Gistesy.woff2") format("truetype");',
        'src:url("../assets/fonts/Gistesy.woff2") format("woff2");',
    )
    html = html.replace(
        'src:url("../assets/fonts/Bitter-Bold.ttf") format("opentype");',
        'src:url("../assets/fonts/Bitter-Bold.ttf") format("truetype");',
    )

    for old, new in LINK_REPLACEMENTS.items():
        html = html.replace(old, new)

    html = html.replace(BRIGHT_BRUSH_DESKTOP, '../assets/img/bright-brush-banner.svg')
    html = html.replace(BRIGHT_BRUSH_MOBILE, '../assets/img/bright-brush-banner.svg')
    html = html.replace('../the-jam-drop-1#form', '../subscribe/')
    html = html.replace('../s/Coloring-Sheet_UnmaskingMeaning-by-Just-a-Minute.jpg', '../contact/')
    html = re.sub(
        r'<a class="icon icon--stroke icon--fill icon--cart sqs-custom-cart" href="\.\./cart">\s*</a>',
        '',
        html,
    )
    html = html.replace('href="../cart"', 'href="../"')

    if path == ROOT / 'drop' / 'index.html':
        html = html.replace('href="../speakers/"', 'href="../drop-speakers/"')
        html = html.replace('href="../one-extended-access/"', 'href="../drop-one/"')
        html = html.replace('href="../two-extended-access/"', 'href="../drop-two/"')
        html = html.replace('href="../three-extended-access/"', 'href="../drop-three/"')
        html = html.replace('href="../four-extended-access/"', 'href="../drop-four/"')
        html = html.replace('href="../five-extended-access/"', 'href="../drop-five/"')
        html = html.replace('href="../six-extended-access/"', 'href="../drop-six/"')

    rel = str(path.relative_to(ROOT))
    for file_name, old, new in COPY_REPLACEMENTS:
        if rel == file_name:
            html = html.replace(old, new)

    if path.suffix == '.html' and path.name != '404.html':
        html = ensure_meta(html, path)

    if html != original:
        path.write_text(html, encoding='utf-8')
        print('patched', rel)


def patch_css() -> None:
    css_path = ROOT / 'assets/css/style_11_4d0f2a280d.css'
    css = css_path.read_text(encoding='utf-8', errors='replace')
    css = css.replace('url(/universal/images-v6/icons/', 'url(/assets/img/sqs-icons/')
    css = css.replace('url(//assets.squarespace.com/universal/images-v6/', 'url(/assets/img/sqs-icons/')
    css_path.write_text(css, encoding='utf-8')
    print('patched CSS icon paths')


def main() -> None:
    for path in html_files():
        # Core rebuilt pages already have correct meta; still run link/font fixes if needed.
        if path.parent.name in {'recs', 'musings', 'sponsor', 'archive', 'contact', 'subscribe',
                                'tried-and-true', 'advertise', 'drop-six', 'chanuka'} or path.name == '404.html':
            continue
        if path.parent == ROOT and path.name == 'index.html':
            continue
        patch_file(path)
    patch_css()


if __name__ == '__main__':
    main()
