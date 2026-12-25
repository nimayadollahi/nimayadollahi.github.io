(() => {
  'use strict';
  const base = new URL('data/', document.baseURI);
  const t = (key, values) => window.siteI18n.t(key, values);
  function safeLink(value, domains) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && domains.includes(url.hostname)) return url.href;
    } catch (_) { /* Missing or malformed link. */ }
    return '';
  }
  function link(el, value, domains) {
    const url = safeLink(value, domains);
    if (url) { el.href = url; el.hidden = false; }
    return url;
  }
  // Fixed status strings follow site language without overwriting the collection UI.
  function setStatus(el, key) {
    el.dataset.i18n = key;
    el.textContent = t(key);
  }
  function collection(kind, rows, domains, profile) {
    const box = document.querySelector(`[data-collection="${kind}"]`);
    const status = box.querySelector('.interest-status');
    const films = kind === 'films';
    link(box.querySelector('.interest-profile'), profile, domains);
    if (!Array.isArray(rows)) {
      if (profile) setStatus(status, films ? 'filmsStatus' : 'booksStatus');
      return;
    }
    const library = box.querySelector('.interest-library');
    const input = library.querySelector('input');
    const filter = library.querySelector('select');
    const list = library.querySelector('ul');
    const more = library.querySelector('button');
    const all = rows.filter(row => row && typeof row.title === 'string');
    const groups = row => Array.isArray(row.groups) ? row.groups : [];
    const labels = [...new Set(all.flatMap(groups))].sort((a,b) => a.localeCompare(b));
    filter.add(new Option(t(films ? 'allFilms' : 'allBooks'), ''));
    labels.forEach(label => filter.add(new Option(label, label)));
    let limit = 20;
    delete status.dataset.i18n; // Counts are translated during rendering.
    function render() {
      const query = input.value.trim().toLowerCase();
      const found = all.filter(row => (!filter.value || groups(row).includes(filter.value)) &&
        [row.title, row.subtitle, ...groups(row)].join(' ').toLowerCase().includes(query));
      list.replaceChildren();
      found.slice(0, limit).forEach(row => {
        const li = document.createElement('li');
        const url = safeLink(row.url, domains);
        const title = document.createElement(url ? 'a' : 'strong');
        title.textContent = row.title;
        title.dir = 'auto';
        if (url) { title.href = url; title.target = '_blank'; title.rel = 'noopener noreferrer'; }
        li.append(title);
        const meta = document.createElement('small');
        meta.dir = 'auto';
        meta.textContent = [row.subtitle, row.rating ? `${row.rating}/5 ★` : '', ...groups(row)].filter(Boolean).join(' · ');
        li.append(meta); list.append(li);
      });
      status.textContent = t(films ? 'filmsCount' : 'booksCount', {
        total: all.length, shown: Math.min(limit, found.length), found: found.length
      });
      if (!found.length) { const li = document.createElement('li'); li.textContent = t('noEntries'); list.append(li); }
      more.hidden = limit >= found.length;
    }
    input.addEventListener('input', () => { limit = 20; render(); });
    filter.addEventListener('change', () => { limit = 20; render(); });
    more.addEventListener('click', () => { limit += 20; render(); });
    document.addEventListener('site-language-change', () => {
      filter.options[0].textContent = t(films ? 'allFilms' : 'allBooks');
      render();
    });
    library.hidden = false; render();
  }
  function music(config) {
    const box = document.querySelector('[data-collection="music"]');
    const status = box.querySelector('.interest-status');
    link(box.querySelector('.interest-profile'), config.spotifyProfile, ['open.spotify.com']);
    const url = safeLink(config.spotifyPlaylist, ['open.spotify.com']);
    const match = url && new URL(url).pathname.match(/^\/(?:intl-[a-z-]+\/)?playlist\/([A-Za-z0-9]+)\/?$/);
    if (!match) { if (config.spotifyProfile) setStatus(status, 'musicPrivate'); return; }
    link(box.querySelector('.interest-playlist'), `https://open.spotify.com/playlist/${match[1]}`, ['open.spotify.com']);
    setStatus(status, 'musicShared');
    const details = box.closest('details');
    const player = box.querySelector('.spotify-player');
    function loadPlayer() {
      if (!details.open || player.firstChild) return;
      const iframe = document.createElement('iframe');
      iframe.title = t('playerTitle');
      iframe.src = `https://open.spotify.com/embed/playlist/${match[1]}`;
      iframe.loading = 'lazy';
      iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      player.append(iframe); player.hidden = false;
    }
    document.addEventListener('site-language-change', () => {
      const iframe = player.querySelector('iframe');
      if (iframe) iframe.title = t('playerTitle');
    });
    details.addEventListener('toggle', loadPlayer); loadPlayer();
  }
  fetch(new URL('interests.json', base)).then(response => {
    if (!response.ok) throw new Error('Collection unavailable');
    return response.json();
  }).then(config => {
    collection('films', config.films, ['letterboxd.com', 'www.letterboxd.com', 'boxd.it'], config.letterboxdProfile);
    collection('books', config.books, ['goodreads.com', 'www.goodreads.com'], config.goodreadsProfile);
    music(config);
  }).catch(() => {
    document.querySelectorAll('.interest-status').forEach(el => setStatus(el, 'collectionError'));
  });
})();
