# My interests — setup

The My interests card is included in `index.html`. The site is plain HTML/CSS/JavaScript and works on GitHub Pages without a backend, API keys or a build step.

## 1. Account connections

Your supplied profile links are already configured in `data/interests.json` and in the HTML as a fallback:

- Letterboxd: https://letterboxd.com/nim4ngel/
- Goodreads: https://www.goodreads.com/user/show/191626893-nima
- Spotify: https://open.spotify.com/user/31ek5vyitjol4yjngmbzw47l3aaq

The supplied accounts and playlist are configured. The December 15, 2026 exports have been imported: 166 distinct film entries and 8 books. The Spotify playlist My musics is embedded from https://open.spotify.com/playlist/4pRcwFOXpkTnWTewVbxyuf. Only public-facing film and book fields are included. Raw exports, email addresses, private notes, reviews and diary records are not bundled.

To update profile links later, edit `data/interests.json` and the matching fallback links in `index.html`. Do not enter a password, token or API secret.

## 2. Cinephile — full film collection

1. Sign in at https://letterboxd.com/settings/data/ and export your data as a ZIP.
2. From the website folder run `python tools/import_interests.py --letterboxd "PATH_TO_LETTERBOXD_EXPORT.zip"` (on some systems use `python3` instead of `python`).
3. This merges watched films, ratings, liked films and watchlist into a searchable list. No 20-item cap: Show more reveals every matching entry. Use the collection filter to switch between watched, rated, liked and watchlist. To also include your custom lists, repeat the command with `--include-custom-lists` **only after checking the lists are safe to publish**. This option includes private lists if present in the export, so omit it unless you want them shared. Film titles and years are used to merge duplicate entries; repeated viewings are not separate rows.

## 3. Bookworm — Goodreads library

1. Sign in at https://www.goodreads.com/review/import and select Export Library.
2. Download the CSV and run `python tools/import_interests.py --goodreads "PATH_TO_GOODREADS_LIBRARY.csv"`.
3. The list includes titles, authors, ratings and shelves; visitors can search, filter and click through to Goodreads. Reviews, notes and other fields are deliberately not imported.

Film and book lists are snapshots, not live API connections. Run the import commands again whenever you want to refresh them. The importer keeps the existing profile links and the other collection unchanged. Raw exports should stay outside the repository. Review `data/interests.json` before committing: **all data placed there is public**, even when a subsection is collapsed.

## 4. Musicophile — Spotify playlist

Your supplied playlist My musics is already configured and publicly accessible at the time of setup. Spotify's built-in Liked Songs is private and cannot be embedded as your public library. Use Spotify desktop: open Liked Songs, select the songs (Ctrl+A on Windows/Linux or Cmd+A on macOS, where supported), and add them to a new playlist called Liked Songs (or your preferred name). Make that playlist public, copy its share link, and paste it into `spotifyPlaylist` in `data/interests.json`. The page loads the official Spotify playlist embed when Musicophile is expanded, with a direct link to open the full playlist. Spotify controls playback, visible tracks and availability. Updates to the public playlist are reflected by Spotify; adding likes to your private library does not automatically update the public playlist. Repeat the copy or maintain the public playlist yourself.

## 5. Preview and publish

- From the website folder, run `python -m http.server 8000` and open http://localhost:8000/. Do not open `index.html` directly as a file, because browser restrictions can block JSON loading.
- Copy the contents of the delivered ZIP into your existing `nimayadollahi.github.io` repository (keep its existing `.git` folder). Review the files, commit and push to the GitHub Pages branch, usually `main`.
- Existing academic content, CV, images and fluid background are preserved. The layout now scrolls normally instead of using fixed profile/footer cards, so the new card never overlaps them. At narrow widths the profile, interests, academic content and footer stack vertically.
- The Google Scholar link in your original website still has `YOUR_USER_ID`; this unrelated placeholder is unchanged.
