(() => {
  "use strict";
  const words = {
    en: {
      film: "Recent Letterboxd activity", book: "Goodreads bookshelf", music: "My Spotify activity",
      checked: "Last checked", loading: "Checking for updates…", unavailable: "Live data unavailable. The saved collection is still available.",
      noFilms: "No recent film entries in the public feed.", snapshot: "Saved collection · manual snapshot",
      liked: "Liked Songs", recent: "Recently played", noTracks: "No tracks returned.", spotifyPending: "Private library connection is not enabled yet. My public playlist is still available.",
      spotifyUnavailable: "Spotify data unavailable. Please check again later.", booksPending: "The Goodreads live widget is not connected yet. Open my Goodreads profile or view the saved bookshelf.",
      booksConnected: "Bookshelf displayed by Goodreads.", privacy: "Data and privacy", source: "Source: Spotify", sourceLetterboxd: "Source: Letterboxd"
    },
    fa: {
      film: "فعالیت اخیر در Letterboxd", book: "کتابخانه Goodreads", music: "فعالیت من در Spotify",
      checked: "آخرین بررسی", loading: "در حال بررسی به‌روزرسانی…", unavailable: "داده زنده در دسترس نیست. مجموعه ذخیره‌شده همچنان در دسترس است.",
      noFilms: "فیلم جدیدی در خوراک عمومی ثبت نشده است.", snapshot: "مجموعه ذخیره‌شده · نسخه دستی",
      liked: "آهنگ‌های پسندیده", recent: "اخیراً پخش‌شده", noTracks: "آهنگی دریافت نشد.", spotifyPending: "اتصال کتابخانه خصوصی هنوز فعال نشده است. فهرست پخش عمومی من همچنان در دسترس است.",
      spotifyUnavailable: "داده‌های Spotify در دسترس نیست. لطفاً بعداً بررسی کنید.", booksPending: "ابزارک زنده Goodreads هنوز متصل نشده است. پروفایل Goodreads یا کتابخانه ذخیره‌شده را ببینید.",
      booksConnected: "کتابخانه از طریق Goodreads نمایش داده می‌شود.", privacy: "داده و حریم خصوصی", source: "منبع: Spotify", sourceLetterboxd: "منبع: Letterboxd"
    },
    fr: {
      film: "Activité récente sur Letterboxd", book: "Bibliothèque Goodreads", music: "Mon activité Spotify",
      checked: "Dernière vérification", loading: "Recherche de mises à jour…", unavailable: "Données en direct indisponibles. La collection enregistrée reste accessible.",
      noFilms: "Aucun film récent dans le flux public.", snapshot: "Collection enregistrée · instantané manuel",
      liked: "Titres aimés", recent: "Écoutes récentes", noTracks: "Aucun titre renvoyé.", spotifyPending: "La connexion à la bibliothèque privée n’est pas encore activée. Ma playlist publique reste accessible.",
      spotifyUnavailable: "Données Spotify indisponibles. Réessayez plus tard.", booksPending: "Le widget Goodreads n’est pas encore connecté. Consultez mon profil Goodreads ou ma bibliothèque enregistrée.",
      booksConnected: "Bibliothèque affichée par Goodreads.", privacy: "Données et confidentialité", source: "Source : Spotify", sourceLetterboxd: "Source : Letterboxd"
    },
    de: {
      film: "Aktuelle Letterboxd-Aktivität", book: "Goodreads-Bücherregal", music: "Meine Spotify-Aktivität",
      checked: "Zuletzt geprüft", loading: "Aktualisierungen werden geprüft…", unavailable: "Live-Daten nicht verfügbar. Die gespeicherte Sammlung bleibt verfügbar.",
      noFilms: "Keine aktuellen Filme im öffentlichen Feed.", snapshot: "Gespeicherte Sammlung · manueller Stand",
      liked: "Lieblingssongs", recent: "Zuletzt gehört", noTracks: "Keine Titel verfügbar.", spotifyPending: "Die private Mediathek ist noch nicht verbunden. Meine öffentliche Playlist bleibt verfügbar.",
      spotifyUnavailable: "Spotify-Daten nicht verfügbar. Bitte später erneut prüfen.", booksPending: "Das Goodreads-Widget ist noch nicht verbunden. Mein Goodreads-Profil und das gespeicherte Bücherregal bleiben verfügbar.",
      booksConnected: "Bücherregal von Goodreads.", privacy: "Daten und Datenschutz", source: "Quelle: Spotify", sourceLetterboxd: "Quelle: Letterboxd"
    }
  };
  const lang = () => Object.hasOwn(words, document.documentElement.lang) ? document.documentElement.lang : "en";
  const t = key => words[lang()][key] || words.en[key] || key;
  const el = (tag, className, value) => {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (value !== undefined) item.textContent = value;
    return item;
  };
  const validUrl = (value, domain) => {
    if (typeof value !== "string") return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === domain && !url.username && !url.password ? url.href : "";
    } catch (_) {
      return "";
    }
  };
  const mount = (kind, beforeSelector) => {
    const parent = document.querySelector(`[data-collection="${kind}"]`);
    if (!parent) return null;
    const area = el("div", "live-interest");
    parent.insertBefore(area, parent.querySelector(beforeSelector) || null);
    return { area, parent };
  };
  const films = mount("films", ".interest-library");
  const books = mount("books", ".interest-library");
  const music = mount("music", ".spotify-player");
  if (!films || !books || !music) return;

  // Keep original CSV collections and original Spotify playlist intact.
  const libraryNote = box => {
    const library = box.parent.querySelector(".interest-library");
    if (library) {
      const note = el("p", "live-snapshot-note");
      library.insertBefore(note, library.firstChild);
      return note;
    }
    return null;
  };
  const filmLibraryNote = libraryNote(films), bookLibraryNote = libraryNote(books);
  const base = new URL("data/", document.baseURI);
  let data = null;
  let widgetState = "checking", widgetFrame = null;
  let requestInProgress = false;

  function checked(status, data) {
    if (!data || typeof data.checkedAt !== "string") return;
    const date = new Date(data.checkedAt);
    if (!Number.isNaN(date.valueOf())) status.textContent = t("checked") + ": " +
      new Intl.DateTimeFormat(lang(), { dateStyle: "medium", timeStyle: "short" }).format(date);
  }
  function linkLabel(name, url, domain) {
    const safe = validUrl(url, domain);
    const item = el(safe ? "a" : "span", "live-track-title", String(name || ""));
    item.dir = "auto";
    if (safe) { item.href = safe; item.target = "_blank"; item.rel = "noopener noreferrer"; }
    return item;
  }
  function listRows(rows, type) {
    const list = el("ul", "live-interest-list");
    const safeRows = Array.isArray(rows) ? rows.slice(0, 20) : [];
    for (const entry of safeRows) {
      if (!entry || typeof entry.title !== "string") continue;
      const row = el("li");
      row.append(linkLabel(entry.title, entry.url, type === "film" ? "letterboxd.com" : "open.spotify.com"));
      const meta = type === "film"
        ? [entry.year, (typeof entry.rating === "number" && entry.rating > 0 && entry.rating <= 5) ? entry.rating + "/5 ★" : "", entry.watched].filter(Boolean).join(" · ")
        : (typeof entry.artist === "string" ? entry.artist : "");
      if (meta) { const sub = el("small", "live-track-meta", meta); sub.dir = "auto"; row.append(sub); }
      list.append(row);
    }
    if (!list.childElementCount) list.append(el("li", "live-empty", t(type === "film" ? "noFilms" : "noTracks")));
    return list;
  }

  function renderFilms() {
    films.area.replaceChildren(el("h4", "live-interest-title", t("film")));
    const value = data && data.letterboxd;
    const status = el("p", "live-interest-status", !data ? t("loading") : t("unavailable"));
    films.area.append(status);
    if (value && value.status === "ok") {
      checked(status, value);
      films.area.append(listRows(value.items, "film"));
      films.area.append(el("small", "live-interest-status", t("sourceLetterboxd")));
    }
    if (filmLibraryNote) filmLibraryNote.textContent = t("snapshot");
  }

  function renderBooks() {
    // Update the labels in place if the Goodreads frame is already mounted.
    if (widgetFrame && widgetFrame.parentElement === books.area && widgetState === "ready") {
      books.area.querySelector(".live-interest-title").textContent = t("book");
      books.area.querySelector(".live-interest-status").textContent = t("booksConnected");
      widgetFrame.title = t("book");
      if (bookLibraryNote) bookLibraryNote.textContent = t("snapshot");
      return;
    }
    books.area.replaceChildren(
      el("h4", "live-interest-title", t("book")),
      el("p", "live-interest-status", widgetState === "ready" ? t("booksConnected") :
        widgetState === "checking" ? t("loading") : t("booksPending"))
    );
    if (widgetState === "ready") {
      if (!widgetFrame) {
        widgetFrame = el("iframe", "goodreads-live-widget");
        widgetFrame.src = new URL("goodreads-widget.html", base).href;
        widgetFrame.loading = "lazy";
        widgetFrame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
        widgetFrame.referrerPolicy = "no-referrer";
      }
      widgetFrame.title = t("book");
      books.area.append(widgetFrame);
    }
    if (bookLibraryNote) bookLibraryNote.textContent = t("snapshot");
  }
  function renderMusic() {
    const value = data && data.spotify;
    const opened = new Map([...music.area.querySelectorAll("details[data-track-group]")].map(e => [e.dataset.trackGroup, e.open]));
    const brand = el("h4", "live-interest-title live-music-title");
    const icon = el("i", "fa-brands fa-spotify");
    icon.setAttribute("aria-hidden", "true");
    brand.append(icon, document.createTextNode(t("music")));
    music.area.replaceChildren(brand);
    const status = el("p", "live-interest-status");
    if (!data) status.textContent = t("loading");
    else if (value && (value.status === "disabled" || value.status === "unconfigured")) status.textContent = t("spotifyPending");
    else status.textContent = t("spotifyUnavailable");
    music.area.append(status);
    if (value && value.status === "ok") {
      checked(status, value);
      for (const group of ["recent", "liked"]) {
        const disclosure = el("details", "live-track-group");
        disclosure.dataset.trackGroup = group;
        disclosure.open = opened.get(group) ?? group === "recent";
        disclosure.append(el("summary", "", t(group)));
        const groupData = value[group];
        if (groupData && groupData.status === "ok") disclosure.append(listRows(groupData.items, "track"));
        else disclosure.append(el("p", "live-interest-status", t("spotifyUnavailable")));
        music.area.append(disclosure);
      }
      music.area.append(el("small", "live-interest-status", t("source")));
    }
    const privacy = el("a", "live-privacy-link", t("privacy"));
    privacy.href = new URL("spotify-privacy.html", document.baseURI).href;
    music.area.append(privacy);
  }

  async function refresh() {
    if (requestInProgress) return;
    requestInProgress = true;
    try {
      const response = await fetch(new URL("live-interests.json", base), { cache: "no-store" });
      if (!response.ok) throw new Error("Live snapshot not ready");
      const next = await response.json();
      if (!next || next.schema !== 1) throw new Error("Unexpected schema");
      data = next;
    } catch (_) {
      data = { letterboxd: { status: "unavailable" }, spotify: { status: "unavailable" } };
    } finally {
      renderFilms();
      renderMusic();
      requestInProgress = false;
    }
  }

  renderFilms(); renderBooks(); renderMusic();
  refresh();
  fetch(new URL("goodreads-widget.html", base), { method: "HEAD", cache: "no-store" })
    .then(r => { widgetState = r.ok && (r.headers.get("content-type") || "").includes("text/html") ? "ready" : "missing"; })
    .catch(() => { widgetState = "missing"; })
    .finally(renderBooks);
  document.addEventListener("site-language-change", () => { renderFilms(); renderBooks(); renderMusic(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.setInterval(() => { if (!document.hidden) refresh(); }, 5 * 60 * 1000);
})();
