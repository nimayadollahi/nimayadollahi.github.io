#!/usr/bin/env python3
"""One-time Spotify OAuth setup on the website owner's own computer.

Credentials are sent directly to GitHub Actions repository secrets through gh;
they are never printed, written into this repository, or put in the browser URL.
"""
import base64
import getpass
import http.server
import json
import secrets
import shutil
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser

REPO = "nimayadollahi/nimayadollahi.github.io"
CALLBACK = "http://127.0.0.1:8766/callback"
SCOPES = "user-library-read user-read-recently-played"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def run_gh(*args, data=None):
    return subprocess.run(["gh", *args], input=data, text=True, check=True)


def main():
    if not shutil.which("gh"):
        raise SystemExit("Install the GitHub CLI (gh), then run gh auth login.")
    run_gh("auth", "status", "--hostname", "github.com")
    print("Spotify Developer Dashboard: https://developer.spotify.com/dashboard")
    print("Register this exact redirect URI: " + CALLBACK)
    print("Read-only scopes: saved tracks and recently played tracks.")
    print("Up to 20 tracks from each list will be PUBLIC on your website.")
    if input("Type YES to allow publication of these lists: ").strip() != "YES":
        raise SystemExit("Cancelled. No credentials stored.")
    client_id = input("Spotify Client ID: ").strip()
    client_secret = getpass.getpass("Spotify Client Secret (hidden): ").strip()
    if not client_id or not client_secret:
        raise SystemExit("Client ID and Client Secret are required.")
    state = secrets.token_urlsafe(32)
    result = {}

    class Callback(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass  # The callback contains a short-lived authorization code.

        def do_GET(self):
            parts = urllib.parse.urlsplit(self.path)
            if parts.path != "/callback":
                self.send_error(404)
                return
            query = urllib.parse.parse_qs(parts.query)
            if query.get("state", [""])[0] != state:
                self.send_error(400, "State verification failed")
                return
            if "code" in query:
                result["code"] = query["code"][0]
                message = "Authorization received. Return to your terminal."
            else:
                result["denied"] = True
                message = "Authorization declined. Return to your terminal."
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            self.wfile.write(message.encode())

    params = urllib.parse.urlencode({
        "client_id": client_id, "response_type": "code",
        "redirect_uri": CALLBACK, "scope": SCOPES, "state": state,
        "show_dialog": "true",
    })
    url = "https://accounts.spotify.com/authorize?" + params
    try:
        with http.server.HTTPServer(("127.0.0.1", 8766), Callback) as server:
            server.timeout = 1
            print("Opening Spotify authorization in your browser.")
            if not webbrowser.open(url):
                print("Open this local authorization link in your browser:")
                print(url)
            deadline = time.monotonic() + 240
            while not result and time.monotonic() < deadline:
                server.handle_request()
    except OSError:
        raise SystemExit("Could not start the local callback server. Check port 8766 and retry.")
    if "code" not in result:
        raise SystemExit("Spotify authorization was cancelled or timed out.")
    basic = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
    request = urllib.request.Request(
        "https://accounts.spotify.com/api/token",
        data=urllib.parse.urlencode({
            "grant_type": "authorization_code",
            "code": result["code"],
            "redirect_uri": CALLBACK,
        }).encode(),
        headers={
            "Authorization": "Basic " + basic,
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=25) as response:
            token = json.loads(response.read(100_000))
    except urllib.error.HTTPError as error:
        raise SystemExit(f"Spotify token exchange failed: HTTP {error.code}. Verify the Client ID, secret and redirect URI.")
    except (OSError, ValueError):
        raise SystemExit("Token exchange failed. No secrets were saved.")
    if not isinstance(token, dict):
        raise SystemExit("Unexpected Spotify token response.")
    refresh = token.get("refresh_token")
    if not isinstance(refresh, str) or not refresh:
        raise SystemExit("Spotify returned no refresh token.")
    granted = set(token.get("scope", "").split())
    if granted and not set(SCOPES.split()) <= granted:
        raise SystemExit("Required read-only scopes were not granted.")
    print("Saving credentials securely to GitHub Actions secrets...")
    run_gh("secret", "set", "SPOTIFY_CLIENT_ID", "--repo", REPO, data=client_id)
    run_gh("secret", "set", "SPOTIFY_CLIENT_SECRET", "--repo", REPO, data=client_secret)
    run_gh("secret", "set", "SPOTIFY_REFRESH_TOKEN", "--repo", REPO, data=refresh)
    run_gh("variable", "set", "SPOTIFY_PUBLISH", "--repo", REPO, data="true")
    print("Spotify authorized. Run the new website workflow from GitHub Actions.")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError:
        raise SystemExit("GitHub CLI command failed. Check your GitHub authentication and repository permissions, then retry.")
