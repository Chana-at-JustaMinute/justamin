#!/usr/bin/env python3
"""Verify internal links, local assets, fonts, meta tags, and malformed URLs."""
from __future__ import annotations

import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
SKIP_SCHEMES = {"mailto", "tel", "javascript", "data"}
REQUIRED_CORE = [
    "index.html",
    "recs/index.html",
    "musings/index.html",
    "musings/musings.json",
    "musings/musings.css",
    "musings/Just-a-Minute-Motherhood-Musings.pdf",
    "sponsor/index.html",
    "sponsor/sponsor.css",
    "sponsor/assets/jam-logo-mug.png",
    "sponsor/Just-a-Minute-Media-Kit-2027.pdf",
    "archive/index.html",
    "contact/index.html",
    "subscribe/index.html",
    "chanuka/index.html",
    "crossword/index.html",
    "404.html",
    "robots.txt",
    "sitemap.xml",
    "favicon.ico",
]
MP3_COUNT = 36
PDF_COUNT = 16


class RefParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, str]] = []
        self.meta: dict[str, str] = {}
        self.title = ""
        self._in_title = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        ad = {k: (v or "") for k, v in attrs}
        if tag == "title":
            self._in_title = True
        if tag in {"a", "link"} and ad.get("href"):
            self.refs.append(("href", ad["href"]))
        if tag in {"img", "script", "source", "iframe", "audio"} and ad.get("src"):
            self.refs.append(("src", ad["src"]))
        if tag == "meta":
            key = ad.get("name") or ad.get("property")
            if key:
                self.meta[key] = ad.get("content", "")

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title += data


def html_files() -> list[Path]:
    files = [ROOT / "index.html", ROOT / "404.html"]
    files.extend(sorted(ROOT.glob("*/index.html")))
    return [p for p in files if p.exists()]


def local_path(page: Path, url: str) -> Path | None:
    parsed = urlparse(url)
    if parsed.scheme in SKIP_SCHEMES:
        return None
    if url.startswith("//"):
        return None
    if parsed.scheme in {"http", "https"}:
        if parsed.netloc in {"justamin.com", "www.justamin.com"}:
            path = unquote(parsed.path)
        else:
            return None
    else:
        path = unquote(parsed.path)
        if not path:
            return None
        if path.startswith("/"):
            return (ROOT / path.lstrip("/")).resolve()
        return (page.parent / path).resolve()
    if path.endswith("/"):
        return (ROOT / path.lstrip("/") / "index.html").resolve()
    candidate = (ROOT / path.lstrip("/")).resolve()
    if candidate.is_dir():
        return candidate / "index.html"
    return candidate


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    for rel in REQUIRED_CORE:
        if not (ROOT / rel).exists():
            errors.append(f"missing required file: {rel}")

    mp3s = list((ROOT / "assets/audio").glob("*.mp3"))
    if len(mp3s) < MP3_COUNT:
        errors.append(f"expected at least {MP3_COUNT} MP3s, found {len(mp3s)}")

    pdfs = list((ROOT / "chanuka/printables").glob("*.pdf"))
    if len(pdfs) != PDF_COUNT:
        errors.append(f"expected {PDF_COUNT} Chanuka PDFs, found {len(pdfs)}")

    fonts = [
        ROOT / "assets/fonts/Gistesy.woff2",
        ROOT / "assets/fonts/Bitter-Bold.ttf",
        ROOT / "assets/fonts/GlacialIndifference-Regular.otf",
        ROOT / "chanuka/assets/fonts/BrittanySignature.ttf",
        ROOT / "chanuka/assets/fonts/LeagueSpartan-300.ttf",
        ROOT / "chanuka/assets/fonts/LeagueSpartan-700.ttf",
        ROOT / "chanuka/assets/fonts/GlacialIndifference-Regular.otf",
        ROOT / "chanuka/assets/fonts/GlacialIndifference-Bold.otf",
        ROOT / "chanuka/assets/fonts/GlacialIndifference-Italic.otf",
    ]
    for font in fonts:
        if not font.exists() or font.stat().st_size < 1000:
            errors.append(f"missing or tiny font: {font.relative_to(ROOT)}")

    beehiiv_home = False
    for page in html_files():
        text = page.read_text(encoding="utf-8", errors="replace")
        if "Tuesday morning" in text:
            errors.append(f"{page.relative_to(ROOT)}: contains 'Tuesday morning'")
        if re.search(r'https://\s+https://|https://WhatsApp\s+https://|wa\.me/\d+\s+\d+', text):
            errors.append(f"{page.relative_to(ROOT)}: malformed URL")
        if "subscribe-forms.beehiiv.com/88af07a9-26d9-421c-8414-c99395c71a14" in text:
            beehiiv_home = True
        if "chanuka.justamin.com" in text and page.suffix == ".html":
            errors.append(f"{page.relative_to(ROOT)}: still references chanuka.justamin.com")

        parser = RefParser()
        try:
            parser.feed(text)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{page.relative_to(ROOT)}: HTML parse error {exc}")
            continue

        rel = str(page.relative_to(ROOT))
        if rel in {"index.html", "recs/index.html", "musings/index.html", "sponsor/index.html",
                   "archive/index.html", "contact/index.html", "subscribe/index.html",
                   "chanuka/index.html", "crossword/index.html", "drop-expired/index.html"}:
            for key in ("description", "og:title", "twitter:title", "og:site_name"):
                if not parser.meta.get(key):
                    errors.append(f"{rel}: missing meta {key}")
            if parser.meta.get("og:site_name") == "The JAM Drop":
                errors.append(f"{rel}: og:site_name still The JAM Drop")
            if "The JAM Drop" == parser.meta.get("twitter:title"):
                errors.append(f"{rel}: twitter:title still The JAM Drop")

        for attr, url in parser.refs:
            if " " in url.strip() and not url.startswith("mailto:"):
                errors.append(f"{rel}: URL contains spaces: {url}")
            target = local_path(page, url.split("#")[0])
            if target is None:
                continue
            try:
                target.relative_to(ROOT)
            except ValueError:
                errors.append(f"{rel}: path escapes site root: {url}")
                continue
            if not target.exists():
                errors.append(f"{rel}: missing local {attr} {url}")

    # CSS url() checks for core and crossword/chanuka
    for css in [
        ROOT / "assets/css/site.css",
        ROOT / "crossword/styles.css",
        ROOT / "chanuka/assets/styles.css",
    ]:
        text = css.read_text(encoding="utf-8", errors="replace")
        if re.search(r"url\([^)]*chanuka\.justamin\.com", text):
            errors.append(f"{css.relative_to(ROOT)}: still loads assets from chanuka.justamin.com")
        for raw in re.findall(r"url\((['\"]?)([^)'\"]+)\1\)", text):
            url = raw[1]
            if url.startswith("data:"):
                continue
            target = local_path(css, url)
            if target is not None and not target.exists():
                errors.append(f"{css.relative_to(ROOT)}: missing local url {url}")

    if not beehiiv_home:
        errors.append("homepage Beehiiv form 88af07a9-26d9-421c-8414-c99395c71a14 not found")

    musings_html = (ROOT / "musings/index.html").read_text(encoding="utf-8", errors="replace")
    if "./musings.json" not in musings_html:
        errors.append("musings page does not load musings.json")
    if "Just-a-Minute-Motherhood-Musings.pdf" not in musings_html:
        errors.append("musings page is missing the PDF download link")
    sponsor_html = (ROOT / "sponsor/index.html").read_text(encoding="utf-8", errors="replace")
    if "Just-a-Minute-Media-Kit-2027.pdf" not in sponsor_html:
        errors.append("sponsor page is missing the media kit PDF download link")

    expired = (ROOT / "drop-expired/index.html").read_text(encoding="utf-8", errors="replace")
    if "subscribe-forms.beehiiv.com/88af07a9-26d9-421c-8414-c99395c71a14" not in expired:
        errors.append("drop-expired page is missing the Beehiiv signup form")
    if "Tuesday morning" in expired:
        errors.append("drop-expired page contains 'Tuesday morning'")
    for folder in [
        "one-extended-access", "two-extended-access", "three-extended-access",
        "four-extended-access", "five-extended-access", "six-extended-access",
    ]:
        text = (ROOT / folder / "index.html").read_text(encoding="utf-8", errors="replace")
        if "drop-expired" not in text:
            errors.append(f"{folder} does not redirect to drop-expired")

    # Chanuka game data printables
    data = (ROOT / "chanuka/assets/chanuka-games-data.js").read_text(encoding="utf-8", errors="replace")
    for href in re.findall(r'"href":\s*"(printables/[^"]+)"', data):
        if not (ROOT / "chanuka" / href).exists():
            errors.append(f"missing printable referenced in games data: {href}")

    print(f"Checked {len(html_files())} HTML pages")
    for w in warnings:
        print("WARN", w)
    if errors:
        print(f"{len(errors)} problem(s):")
        for e in errors:
            print(" -", e)
        return 1
    print("OK: internal links, local assets, fonts, meta tags, MP3s, and PDFs look intact.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
