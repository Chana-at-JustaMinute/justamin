#!/usr/bin/env python3
"""Writes the finds, status, answers, tips and games pages, and keeps one menu and footer on every core page.

Run from anywhere:  python3 scripts/build_pages.py
Content lives in assets/data/*.json, so adding a find never needs this script.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FORM = "https://subscribe-forms.beehiiv.com/88af07a9-26d9-421c-8414-c99395c71a14"
FOLLOW = "https://wa.me/message/JXWETG3GW7FKL1"
NAV = [("/", "Home"), ("/recs/", "Finds"), ("/status/", "Status"), ("/games/", "Games"),
       ("/musings/", "Musings"), ("/archive/", "Past issues"), ("/subscribe/", "Subscribe")]
FOOT = NAV[1:6] + [("/wondering/", "Reader answers"), ("/best-of/", "Best tips"), ("/crossword/", "Crossword maker"),
                   ("/chanuka/", "Chanuka games"), ("/sponsor/", "Sponsor"), ("/contact/", "Contact"), ("/subscribe/", "Subscribe")]


def header(here):
    links = "\n".join(
        f'        <a{" class=\"nav-cta\"" if u == "/subscribe/" else ""} href="{u}"{" aria-current=\"page\"" if u == here else ""}>{n}</a>'
        for u, n in NAV)
    return f'''<header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="Just a Minute home">
        <img src="/assets/img/jam-logo-mug.png" alt="Just a Minute" width="876" height="165" />
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
      <nav class="site-nav" id="site-nav" aria-label="Main">
{links}
      </nav>
    </div>
  </header>'''


def footer():
    links = "\n".join(f'        <a href="{u}">{n}</a>' for u, n in FOOT)
    return f'''<footer class="site-footer">
    <div class="wrap footer-inner">
      <a href="/"><img src="/assets/img/jam-logo-mug.png" alt="Just a Minute" width="876" height="165" /></a>
      <p class="fine">The weekly email for busy, frum moms who have just a minute.</p>
      <div class="footer-links">
{links}
        <a href="mailto:hi@justamin.com">hi@justamin.com</a>
      </div>
    </div>
  </footer>'''


def form(source):
    """utm_medium says which page earned the signup."""
    return f'''<div class="beehiiv-wrap"><iframe class="beehiiv-embed" title="Subscribe to Just a Minute" frameborder="0" scrolling="no" loading="lazy" src="{FORM}?utm_source=justamin.com&amp;utm_medium={source}"></iframe></div>'''


def join(source, title, text):
    return f'''
    <section class="joinband" id="join">
      <div class="wrap">
        <h2>{title}</h2>
        <p>{text}</p>
        <div class="panel">{form(source)}</div>
      </div>
    </section>'''


def page(path, title, desc, body, data="", css="", js='<script src="/assets/js/shelf.js"></script>', plain=False):
    url = f"https://justamin.com/{path}/"
    extra = f'\n  <link rel="stylesheet" href="{css}" />' if css else ""
    top = "" if plain else f'<a class="skip" href="#main">Skip to content</a>\n  {header("/" + path + "/")}\n  '
    bottom = "" if plain else f"\n  {footer()}\n  <script src=\"/assets/js/site.js\"></script>"
    (ROOT / path).mkdir(parents=True, exist_ok=True)
    (ROOT / path / "index.html").write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{title} | Just a Minute</title>
  <meta name="description" content="{desc}" />
  <link rel="canonical" href="{url}" />
  <meta property="og:site_name" content="Just a Minute" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://justamin.com/assets/img/og-jam.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{title}" />
  <meta name="twitter:image" content="https://justamin.com/assets/img/og-jam.png" />
  <link rel="icon" type="image/png" href="/assets/img/favicon-jam-mug.png" />
  <link rel="stylesheet" href="/assets/css/site.css" />{extra}
</head>
<body{f' data-page="{data}"' if data else ""}>
  {top}{body}{bottom}
  {js}
</body>
</html>
''', encoding="utf-8")


def shelf(placeholder):
    return f'''<label class="skip" for="search">Search</label>
        <input class="search" id="search" type="search" placeholder="{placeholder}" autocomplete="off" />
        <div class="chips" id="chips" role="group" aria-label="Categories"></div>
        <p class="count" id="count" aria-live="polite"></p>
        <ul class="shelf" id="list"></ul>
        <div class="zero" id="zero" hidden>Nothing matches that. <button class="btn btn-soft" id="clear" type="button">Show everything</button></div>'''


AMAZON = '<p class="fine2">As an Amazon Associate, Just a Minute earns from qualifying purchases, at no extra cost to you.</p>'

page("recs", "Our favorite finds", "Every find worth sharing from 100+ issues of Just a Minute, searchable in a few seconds.", f'''<main id="main">
    <section class="pagehead"><div class="wrap">
      <h1>What was that thing you shared?</h1>
      <p class="lede">It’s here. Our favorite finds from the email and from status.</p>
    </div></section>
    <section class="section"><div class="wrap">
        {shelf("Try hamper, freezer or bath")}
        {AMAZON}
    </div></section>{join("finds", "Get the next find first", "New ones land in the Tuesday email. It’s free, and it takes about a minute to read.")}
  </main>''', "recs")

page("status", "Missed it on status?", "Just a Minute’s WhatsApp status finds, answers and laughs, all in one place after the 24 hours are up.", f'''<main id="main">
    <section class="pagehead"><div class="wrap">
      <h1>Missed it on status?</h1>
      <p class="lede">Status disappears after a day. The good stuff stays here.</p>
      <div class="two"><a class="btn btn-navy" href="{FOLLOW}" target="_blank" rel="noopener">Follow JAM on WhatsApp</a><a class="btn btn-outline" href="#join">Get the email</a></div>
    </div></section>
    <section class="section"><div class="wrap">
        <h2>Finds</h2>
        {shelf("Search status finds")}
        {AMAZON}
    </div></section>
    <section class="section"><div class="wrap">
        <h2>We asked: when did you feel like you unlocked mom genius?</h2>
        <ul class="answers" id="answers"></ul>
        <a class="btn btn-outline" href="/wondering/">Read all the answers</a>
    </div></section>
    <section class="section"><div class="wrap">
        <h2>One for the road</h2>
        <ul class="answers"><li class="top">Everyone has that child who has a daily word quota. And that quota must be met. The word count? Somewhere between a 500-page novel and the whole encyclopedia.</li></ul>
    </div></section>{join("status", "Never miss it again", "The best of the week comes to your inbox every Tuesday, free.")}
  </main>''', "status")

page("wondering", "Just wondering", "We asked, you answered. Honest, funny answers from Just a Minute readers.", f'''<main id="main">
    <section class="pagehead"><div class="wrap">
      <h1>You’re not the only one</h1>
      <p class="lede">We asked JAM readers. These are their real answers, starting with the ones that got the most “me too.”</p>
    </div></section>
    <section class="section"><div class="wrap">
        <div class="qs" id="qs" role="group" aria-label="Questions"></div>
        <ul class="answers" id="answers"></ul>
        <button class="btn btn-outline" id="more" type="button">Show more answers</button>
        <p class="fine2">Got an answer of your own? Email <a href="mailto:hi@justamin.com?subject=Just%20wondering">hi@justamin.com</a>. We never share names.</p>
    </div></section>{join("answers", "Answer the next one", "The questions go out in the Tuesday email. Join 6,800+ frum moms who read it.")}
  </main>''', "wondering")

page("best-of", "Our best tips", "The kitchen, home and kid tips Just a Minute readers use most, from the first 100 issues.", f'''<main id="main">
    <section class="pagehead"><div class="wrap">
      <h1>The tips you actually use</h1>
      <p class="lede">The most-loved hacks from 100 issues, all in one place.</p>
    </div></section>
    <section class="section"><div class="wrap">
        {shelf("Try freezer, boots or tzitzis")}
    </div></section>{join("tips", "One good tip every Tuesday", "Plus a laugh and something worth holding onto. Free, and about a minute to read.")}
  </main>''', "best-of")

page("games", "Games", "Quick games and free printables from Just a Minute, for you and for the whole family.", f'''<main id="main">
    <section class="pagehead"><div class="wrap">
      <h1>Got a minute? Play.</h1>
    </div></section>
    <section class="section"><div class="wrap gamegrid">
        <a class="gcard big" href="/games/put-it-away/"><span class="ico" aria-hidden="true">🧦🥛☕</span><h2>Put It Away</h2><p>Sixty seconds, a very full pair of hands, and one hot coffee. New every day.</p><span class="go">Play today’s round</span></a>
        <a class="gcard blush" href="/ringitup/"><span class="ico" aria-hidden="true">🛒</span><h2>Ring It Up</h2><p>One real grocery cart. Guess the total.</p></a>
        <a class="gcard" href="/crossword/"><span class="ico" aria-hidden="true">✏️</span><h2>Family crossword maker</h2><p>Turn your inside jokes into a puzzle you can print.</p></a>
        <a class="gcard" href="/chanuka/"><span class="ico" aria-hidden="true">🎉</span><h2>100 party games</h2><p>Made for Chanuka, good all year. 16 free printables.</p></a>
    </div></section>{join("games", "New games go to email first", "Every Tuesday, free, for frum moms with just a minute.")}
  </main>''', js="")

page("games/put-it-away", "Put It Away", "A one-minute daily game for moms with full hands. Can you beat your friend?", f'''<main class="game" id="main">
    <a class="logo" href="/games/"><img id="logo" src="/assets/img/jam-logo-mug.png" alt="Just a Minute games" width="876" height="165" /></a>
    <section id="start" aria-label="Start">
      <div class="mid">
        <p id="dare" hidden></p>
        <h1>Put It Away</h1>
        <p class="lede">Everything is landing in your hands. You have one minute.</p>
        <ul class="how">
          <li><b aria-hidden="true">🧦🧺</b><span>Tap where each thing goes</span></li>
          <li><b aria-hidden="true">☕</b><span>See your coffee? Drink it while it’s hot</span></li>
        </ul>
      </div>
      <p id="today-room"></p>
      <button class="big" id="go" type="button">Start my minute</button>
      <button class="quiet" id="mine" type="button" hidden>See today’s card</button>
    </section>
    <section id="play" aria-label="Game" hidden>
      <div class="top"><div><strong id="clock">60</strong> sec</div><div id="room"></div><div><strong id="count">0</strong> away</div></div>
      <div class="track"><i id="bar"></i></div>
      <div class="stage">
        <div class="item" id="item"><span id="emoji" aria-hidden="true"></span><strong id="word"></strong></div>
        <div class="fuse"><i id="fuse"></i></div>
        <p id="note" aria-live="polite"></p>
        <button class="big" id="sip" type="button" hidden>Drink it</button>
      </div>
      <div class="places" id="places" role="group" aria-label="Where does it go?"></div>
    </section>
    <section id="end" aria-label="Your card" hidden>
      <p class="hug">You took your minute. Now go hug your kids.</p>
      <p id="beatline" hidden></p>
      <img id="card" alt="" width="1080" height="1200" />
      <p id="plain" hidden></p>
      <a class="big" id="send" href="https://wa.me/" target="_blank" rel="noopener">Challenge a friend on WhatsApp</a>
      <p class="hint">Press and hold the card to save it.</p>
      <p id="taken"></p>
      <div class="join">
        <h2>Want a minute like this every Tuesday?</h2>
        <p>One short, warm email for frum moms. Free.</p>
        {form("put-it-away")}
      </div>
      <button class="quiet" id="again" type="button">Play again for fun</button>
    </section>
    <section id="rest" aria-label="Resting" hidden>
      <div class="mid"><h1 id="rest-title">Good Shabbos</h1><p class="lede">The game is resting too. Your streak is safe.</p></div>
    </section>
    <p class="more"><a href="/games/">More games</a></p>
  </main>''', css="/games/put-it-away/game.css", js='<script src="/games/put-it-away/game.js"></script>', plain=True)

# one menu and footer everywhere else
for f, here in {"index.html": "/", "musings/index.html": "/musings/", "archive/index.html": "/archive/", "contact/index.html": "/contact/",
                "subscribe/index.html": "/subscribe/", "sponsor/index.html": "/sponsor/", "404.html": ""}.items():
    p = ROOT / f
    t = p.read_text(encoding="utf-8")
    t, a = re.subn(r'<header class="site-header">.*?</header>', lambda m: header(here), t, flags=re.S)
    t, b = re.subn(r'<footer class="site-footer">.*?</footer>', lambda m: footer(), t, flags=re.S)
    print(f, a, b)
    p.write_text(t, encoding="utf-8")
