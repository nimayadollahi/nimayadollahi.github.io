#!/usr/bin/env python3
"""Build a small, public display snapshot from official sources.

No account credentials, exact listening times, audio, review text, or private
profile details are written to the site. Never commit the generated snapshot.
"""
import argparse
import base64
import datetime as dt
import json
import os
import re
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

LETTERBOXD_FEED = "https://letterboxd.com/nim4ngel/rss/"
SPOTIFY_TOKEN = "https://accounts.spotify.com/api/token"
SPOTIFY_API = "https://api.spotify.com/v1/"
MAX_BYTES = 2_000_000
DISPLAY_LIMIT = 20


def now():
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def download(url, form=None, headers=None):
    request = urllib.request.Request(
        url,
        data=urllib.parse.urlencode(form).encode() if form is not None else None,
        headers={"User-Agent": "NimaYadollahiPersonalWebsite/1.0", **(headers or {})},
    )
    opener = urllib.request.build_opener(NoRedirect()) if headers and "Authorization" in headers else urllib.request.build_opener()
    with opener.open(request, timeout=25) as response:
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("Response too large")
        return data


def safe_link(value, domains):
    if not isinstance(value, str):
        return ""
    try:
        u = urllib.parse.urlsplit(value)
        if u.scheme == "https" and u.hostname in domains and not u.username and not u.password:
            return value
    except ValueError:
        pass
    return ""


def text_field(el, name):
    for child in el:
        if child.tag.rsplit("}", 1)[-1] == name:
            return (child.text or "").strip()
    return ""


def parse_letterboxd(blob):
    # Standard RSS metadata only; reject declarations containing custom entities.
    if b"<!DOCTYPE" in blob.upper() or b"<!ENTITY" in blob.upper():
        raise ValueError("Unexpected XML declaration")
    root = ET.fromstring(blob)
    if root.tag.rsplit("}", 1)[-1] != "rss" or root.find("channel") is None:
        raise ValueError("Not an RSS feed")
    items = []
    seen = set()
    for item in root.findall("./channel/item"):
        title = text_field(item, "filmTitle")
        url = safe_link(text_field(item, "link"), {"letterboxd.com", "www.letterboxd.com"})
        # Ignore non-film entries (for example, standalone lists).
        if not title or not url or url in seen:
            continue
        seen.add(url)
        year = text_field(item, "filmYear")
        watched = text_field(item, "watchedDate")
        rating = text_field(item, "memberRating")
        entry = {"title": title[:300], "url": url}
        if re.fullmatch(r"\d{4}", year):
            entry["year"] = year
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", watched):
            entry["watched"] = watched
        try:
            stars = float(rating)
            if 0 < stars <= 5:
                entry["rating"] = stars
        except (ValueError, TypeError):
            pass
        items.append(entry)
        if len(items) >= DISPLAY_LIMIT:
            break
    return items


def spotify_headers(token):
    return {"Authorization": "Bearer " + token, "Accept": "application/json"}


def refresh_spotify():
    client_id = os.environ.get("SPOTIFY_CLIENT_ID", "").strip()
    client_secret = os.environ.get("SPOTIFY_CLIENT_SECRET", "").strip()
    refresh_token = os.environ.get("SPOTIFY_REFRESH_TOKEN", "").strip()
    if not (client_id and client_secret and refresh_token):
        return None
    encoded = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
    response = json.loads(download(SPOTIFY_TOKEN, {
        "grant_type": "refresh_token", "refresh_token": refresh_token
    }, {"Authorization": f"Basic {encoded}", "Content-Type": "application/x-www-form-urlencoded"}))
    if not isinstance(response, dict) or not isinstance(response.get("access_token"), str):
        raise ValueError("Missing access token")
    if response.get("refresh_token") and response["refresh_token"] != refresh_token:
        # Do not log or persist rotated credentials in public CI artifacts.
        print("::warning::Spotify issued a replacement refresh token. Re-run the local authorization helper if future refreshes fail.")
    return response["access_token"]


def spotify_tracks(blob):
    payload = json.loads(blob)
    if not isinstance(payload, dict) or not isinstance(payload.get("items"), list):
        raise ValueError("Invalid Spotify result")
    tracks = []
    seen = set()
    for row in payload["items"]:
        if not isinstance(row, dict):
            continue
        track = row.get("track")
        if not isinstance(track, dict) or track.get("is_local"):
            continue
        title = track.get("name")
        external = track.get("external_urls")
        url = safe_link(external.get("spotify"), {"open.spotify.com"}) if isinstance(external, dict) else ""
        if not isinstance(title, str) or not title or not url or url in seen:
            continue
        seen.add(url)
        artists = track.get("artists")
        artists = [a.get("name", "") for a in artists if isinstance(a, dict)] if isinstance(artists, list) else []
        tracks.append({
            "title": title[:300],
            "artist": ", ".join(a for a in artists if isinstance(a, str))[:300],
            "url": url,
        })
        if len(tracks) >= DISPLAY_LIMIT:
            break
    return tracks


def error_label(error):
    # Never print response bodies, credential values, or request headers.
    if isinstance(error, urllib.error.HTTPError):
        return f"HTTP {error.code}"
    return type(error).__name__


def build():
    stamp = now()
    result = {"schema": 1, "letterboxd": {"status": "unavailable"}, "spotify": {"status": "unavailable"}}
    try:
        film_items = parse_letterboxd(download(LETTERBOXD_FEED))
        result["letterboxd"] = {"status": "ok", "checkedAt": stamp, "items": film_items}
        print(f"Letterboxd: {len(film_items)} recent film entries.")
    except (OSError, ValueError, ET.ParseError) as error:
        print(f"::warning::Letterboxd refresh failed ({error_label(error)}). Existing saved film collection remains available.")

    if os.environ.get("SPOTIFY_PUBLISH", "").lower() != "true":
        result["spotify"] = {"status": "disabled"}
        print("Spotify: publishing disabled until the owner enables it.")
        return result

    try:
        token = refresh_spotify()
        if token is None:
            result["spotify"] = {"status": "unconfigured"}
            print("Spotify: authorization secrets are not configured.")
            return result
    except (OSError, ValueError, KeyError) as error:
        print(f"::warning::Spotify authorization failed ({error_label(error)}). No private listening data published.")
        return result
    # Each endpoint fails independently; public data is kept minimal.
    spotify = {"status": "ok", "checkedAt": stamp}
    for key, endpoint in (("liked", "me/tracks"), ("recent", "me/player/recently-played")):
        try:
            rows = spotify_tracks(download(SPOTIFY_API + endpoint + "?limit=50", headers=spotify_headers(token)))
            spotify[key] = {"status": "ok", "items": rows}
            print(f"Spotify {key}: {len(rows)} tracks.")
        except (OSError, ValueError, KeyError) as error:
            spotify[key] = {"status": "unavailable"}
            print(f"::warning::Spotify {key} refresh failed ({error_label(error)}).")
    result["spotify"] = spotify
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    snapshot = build()
    tmp = args.output.with_suffix(".tmp")
    tmp.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(args.output)
    print("Public snapshot written. No credentials included.")


if __name__ == "__main__":
    main()
