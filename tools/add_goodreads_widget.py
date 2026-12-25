#!/usr/bin/env python3
"""Install an official Goodreads-generated widget snippet into a sandboxed page."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


class WidgetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.official = False

    def handle_starttag(self, tag, attrs):
        if tag not in {"script", "iframe"}:
            return
        source = dict(attrs).get("src", "")
        url = urlsplit("https:" + source if source.startswith("//") else source)
        if url.scheme == "https" and url.hostname in {"goodreads.com", "www.goodreads.com", "widgets.goodreads.com"}:
            self.official = True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snippet", type=Path, help="Text file containing the embed code copied from Goodreads")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    if not (root / "index.html").is_file():
        raise SystemExit("Website index.html not found.")
    source = args.snippet.read_text(encoding="utf-8")
    if len(source) > 200_000:
        raise SystemExit("Widget snippet is unexpectedly large.")
    check = WidgetParser()
    check.feed(source)
    if not check.official:
        raise SystemExit("Could not find an official HTTPS Goodreads widget script or iframe. No changes made.")
    page = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<style>body{margin:0;font:14px/1.5 system-ui,sans-serif;color:#27382e;background:#fff}img{max-width:100%}iframe{max-width:100%}</style>
</head><body>
""" + source + "\n</body></html>\n"
    destination = root / "data/goodreads-widget.html"
    destination.write_text(page, encoding="utf-8")
    print("Official widget installed at data/goodreads-widget.html. Review it before committing.")


if __name__ == "__main__":
    main()
