(() => {
  'use strict';
  const root = document.documentElement;
  const supported = ['en', 'fa', 'fr', 'de'];
  const en = {
    darkMode: 'Dark mode', lightMode: 'Light mode',
    allFilms: 'All films', allBooks: 'All books',
    filmsCount: '{total} films in my collection · Showing {shown} of {found}',
    booksCount: '{total} books in my collection · Showing {shown} of {found}',
    noEntries: 'No matching entries.',
    musicPrivate: 'Explore my Spotify profile. My Liked Songs playlist is not public yet.',
    musicShared: 'My musics — my shared Spotify playlist.',
    collectionError: 'Collection data could not be loaded. Please try again later.',
    playerTitle: 'My musics on Spotify',
    preferences: 'Website preferences'
  };

  // Only the site's own interface and prose are translated. Original titles,
  // bibliographic data, profile URLs, and imported collection entries remain intact.
  const qcal = '<a href="https://qucal.aut.ac.ir/" target="_blank" rel="noopener noreferrer">QuCal</a>';
  const supervisor = name => '<a href="https://scholar.google.com/citations?hl=en&amp;user=jBCvDdQAAAAJ" target="_blank" rel="noopener noreferrer">' + name + '</a>';
  const translations = {
    en,
    fa: {
      name: 'نیما یداللهی',
      affiliation: 'دانشکده فیزیک، دانشگاه صنعتی امیرکبیر',
      language: 'زبان', appearance: 'ظاهر',
      darkMode: 'حالت تیره', lightMode: 'حالت روشن',
      preferences: 'تنظیمات وب‌سایت',
      github: 'مشاهده پروفایل گیت‌هاب من',
      emailTop: 'ایمیل', emailBottom: 'من', profile: 'پروفایل', download: 'دریافت',
      interests: 'علاقه‌مندی‌های من',
      interestsIntro: 'فراتر از فیزیک: فیلم، کتاب و موسیقی.',
      cinephile: 'علاقه‌مند به سینما', filmsPlatform: 'Letterboxd · فیلم‌ها و فهرست‌ها',
      filmsStatus: 'فیلم‌ها، امتیازها و فهرست‌های من را در Letterboxd ببینید.',
      letterboxd: 'مشاهده Letterboxd من',
      filmSearch: 'جست‌وجوی فیلم', filmPlaceholder: 'عنوان فیلم یا سال',
      collection: 'مجموعه', more: 'نمایش بیشتر',
      bookworm: 'دوستدار کتاب', booksPlatform: 'Goodreads · کتابخانه من',
      booksStatus: 'کتابخانه من را در Goodreads ببینید.',
      goodreads: 'مشاهده Goodreads من',
      bookSearch: 'جست‌وجوی کتاب', bookPlaceholder: 'عنوان یا نویسنده', shelf: 'قفسه',
      musicophile: 'دوستدار موسیقی', musicPlatform: 'Spotify · آهنگ‌های پسندیده',
      musicStatus: 'به فهرست پخش من در Spotify، با نام My musics، گوش دهید.',
      spotify: 'مشاهده Spotify من', playlist: 'باز کردن My musics در Spotify',
      allFilms: 'همه فیلم‌ها', allBooks: 'همه کتاب‌ها',
      filmsCount: '{total} فیلم در مجموعه من · نمایش {shown} از {found}',
      booksCount: '{total} کتاب در مجموعه من · نمایش {shown} از {found}',
      noEntries: 'نتیجه‌ای مطابق جست‌وجو یافت نشد.',
      musicPrivate: 'پروفایل Spotify من را ببینید. فهرست آهنگ‌های پسندیده من هنوز عمومی نیست.',
      musicShared: 'My musics — فهرست پخش اشتراکی من در Spotify.',
      collectionError: 'بارگذاری اطلاعات مجموعه ممکن نبود. لطفاً بعداً دوباره امتحان کنید.',
      playerTitle: 'My musics در Spotify',
      aboutHeading: 'من کیستم؟',
      about: 'دانشجوی کارشناسی ارشد اپتیک و لیزر در دانشگاه صنعتی امیرکبیر (پلی‌تکنیک تهران) هستم. مدرک کارشناسی فیزیک خود را نیز از همین دانشگاه دریافت کردم و در زمینه محاسبات کوانتومی و یادگیری ماشین کلاسیک دانش پایه کسب کردم. تمرکز پژوهشی فعلی من بر یادگیری ماشین کوانتومی و شبکه‌های عصبی آگاه از فیزیک است.',
      researchInterests: 'علایق پژوهشی',
      quantumInfo: 'اطلاعات کوانتومی',
      photonic: 'مدارهای مجتمع فوتونیکی',
      pinn: 'شبکه‌های عصبی آگاه از فیزیک',
      aiPhysics: 'هوش مصنوعی برای فیزیک و داده‌های آزمایشگاهی',
      researchExperience: 'سوابق پژوهشی',
      qbmTitle: 'ماشین‌های بولتزمن کوانتومی',
      qbmBody: 'در یک سال گذشته، در ' + qcal + ' زیر نظر ' + supervisor('Prof. Negar Ashari Astani') + ' روی مدل‌های مولد یادگیری ماشین کوانتومی پژوهش کرده‌ام، با تمرکز ویژه بر ماشین‌های بولتزمن کوانتومی (QBM). ما چندین خط لوله آموزش QBM و ابزار مدل‌سازی جانشین را پیاده‌سازی کردیم تا از محاسبه مشتق‌های کوانتومی پرهزینه، که ناشی از ماهیت ناجابه‌جایی مکانیک کوانتومی هستند، اجتناب کنیم.',
      lifTitle: 'شبکه‌های عصبی آگاه از فیزیک برای فلورسانس القاشده با لیزر',
      lifBody: 'چارچوبی مبتنی بر یادگیری ماشین برای تشخیص و اندازه‌گیری سریع تقلب در روغن فندق (<bdi>0–30%</bdi>) با استفاده از طیف‌های فلورسانس القاشده با لیزر (LIF) توسعه دادم. یک شبکه عصبی کانولوشنی باقیمانده یک‌بعدی و فشرده (<bdi>32K</bdi> پارامتر) برای هشت نمایش طیفی طراحی شد و سپس مدل‌های SVM/SVR با کرنل RBF به‌کار رفتند. دقت طبقه‌بندی لیزر تحریک <bdi>100.00%</bdi>، نوع ماده تقلبی <bdi>98.08%</bdi> و غلظت گسسته <bdi>91.03%</bdi> بود. در اندازه‌گیری پیوسته، نتایج مجموعه آزمون مستقل به <bdi><em>MAE</em> = 0.948</bdi> واحد درصد و <bdi><em>R</em><sup>2</sup> = 0.958</bdi> رسید.',
      publications: 'انتشارات',
      publicationTitle: 'طیف‌سنجی فلورسانس القاشده با لیزر همراه با یادگیری ماشین ترکیبی آگاه از فیزیک برای تشخیص و اندازه‌گیری سریع تقلب در روغن فندق',
      publicationAlt: 'چکیده تصویری: طیف‌های LIF و خط لوله یادگیری ماشین ترکیبی برای تشخیص تقلب در روغن فندق',
      codeHeading: 'کدها و نوت‌بوک‌های آموزشی',
      codePhysicsTitle: 'شبیه‌سازی‌های فیزیک محاسباتی',
      codePhysicsBody: 'هفت نوت‌بوک پایتون درباره آشوب، مکانیک کلاسیک، دینامیک سیالات، مکانیک آماری، دینامیک مولکولی، روش‌های عددی و الکترواستاتیک.',
      codeGroverTitle: 'جست‌وجوی گروور',
      codeGroverBody: 'پیاده‌سازی آموزشی الگوریتم جست‌وجو با Qiskit، همراه با نمودارهای مدار و نمایش‌های تصویری قدم‌زنی کوانتومی.',
      codeQbmTitle: 'مقایسه عددی ماشین‌های بولتزمن کوانتومی',
      codeQbmBody: 'مقایسه‌های عددی آموزش ماشین بولتزمن کلاسیک و کوانتومی بر روی داده‌های مصنوعی.',
      polyhaqTitle: "وب‌سایت پلی‌هک — آموزش و محاسبات کوانتومی",
      polyhaqBody: "پلتفرم دوزبانه دانشگاه صنعتی امیرکبیر با شبیه‌ساز مدارهای کوانتومی، کره بلوخ و منابع آموزشی.",
      polyhaqLive: "وب‌سایت زنده",
      polyhaqCase: "معرفی پروژه",
      teaching: 'سوابق تدریس',
      qml2026: 'یادگیری ماشین کوانتومی (نیمسال پاییز 2026)',
      optics2025: 'اپتیک (نیمسال زمستان 2025)',
      qml2025: 'یادگیری ماشین کوانتومی (نیمسال پاییز 2025)',
      contact: 'تماس',
      contactAffiliation: 'دانشکده فیزیک ـ دانشگاه صنعتی امیرکبیر',
      location: 'تهران، ایران', emailLabel: 'ایمیل:',
      maintained: 'نگهداری توسط', hosted: 'میزبانی‌شده در GitHub Pages'
    },
    fr: {
      name: 'Nima Yadollahi',
      affiliation: 'Département de physique, Université de technologie Amirkabir',
      language: 'Langue', appearance: 'Apparence',
      darkMode: 'Mode sombre', lightMode: 'Mode clair',
      preferences: 'Préférences du site',
      github: 'Voir mon profil GitHub',
      emailTop: 'E-mail', emailBottom: 'Contact', profile: 'profil', download: 'Télécharger',
      interests: 'Mes centres d’intérêt',
      interestsIntro: 'Au-delà de la physique : cinéma, livres et musique.',
      cinephile: 'Cinéphile', filmsPlatform: 'Letterboxd · Films et listes',
      filmsStatus: 'Découvrez mes films, mes notes et mes listes sur Letterboxd.',
      letterboxd: 'Voir mon Letterboxd',
      filmSearch: 'Rechercher un film', filmPlaceholder: 'Titre ou année',
      collection: 'Collection', more: 'Afficher plus',
      bookworm: 'Bibliophile', booksPlatform: 'Goodreads · Ma bibliothèque',
      booksStatus: 'Découvrez ma bibliothèque sur Goodreads.',
      goodreads: 'Voir mon Goodreads',
      bookSearch: 'Rechercher un livre', bookPlaceholder: 'Titre ou auteur', shelf: 'Étagère',
      musicophile: 'Mélomane', musicPlatform: 'Spotify · Titres aimés',
      musicStatus: 'Écoutez ma playlist Spotify, My musics.',
      spotify: 'Voir mon Spotify', playlist: 'Ouvrir My musics sur Spotify',
      allFilms: 'Tous les films', allBooks: 'Tous les livres',
      filmsCount: '{total} films dans ma collection · {shown} sur {found} affichés',
      booksCount: '{total} livres dans ma collection · {shown} sur {found} affichés',
      noEntries: 'Aucun résultat correspondant.',
      musicPrivate: 'Découvrez mon profil Spotify. Ma playlist de titres aimés n’est pas encore publique.',
      musicShared: 'My musics — ma playlist Spotify partagée.',
      collectionError: 'Impossible de charger les données. Veuillez réessayer plus tard.',
      playerTitle: 'My musics sur Spotify',
      aboutHeading: 'Qui suis-je ?',
      about: 'Je suis étudiant en master d’optique et laser à l’Université de technologie Amirkabir (Polytechnique de Téhéran), où j’ai également obtenu ma licence en physique et acquis des bases en informatique quantique et en apprentissage automatique classique. Mes recherches portent actuellement sur l’apprentissage automatique quantique et les réseaux de neurones informés par la physique.',
      researchInterests: 'Thèmes de recherche',
      quantumInfo: 'Information quantique', photonic: 'Circuits photoniques intégrés',
      pinn: 'Réseaux de neurones informés par la physique',
      aiPhysics: 'IA pour la physique et les données expérimentales',
      researchExperience: 'Expérience de recherche',
      qbmTitle: 'Machines de Boltzmann quantiques',
      qbmBody: 'Depuis un an, j’étudie les modèles génératifs d’apprentissage automatique quantique à ' + qcal + ', sous la direction de ' + supervisor('la professeure Negar Ashari Astani') + ', en me concentrant particulièrement sur les machines de Boltzmann quantiques (QBM). Nous avons mis en œuvre plusieurs procédures d’entraînement des QBM et des outils de modélisation de substitution afin d’éviter le calcul coûteux des dérivées quantiques, dû au caractère non commutatif de la mécanique quantique.',
      lifTitle: 'Réseaux de neurones tenant compte de la physique pour la fluorescence induite par laser',
      lifBody: 'J’ai développé une méthode d’apprentissage automatique pour détecter et quantifier rapidement la falsification de l’huile de noisette (0–30 %) à partir de spectres de fluorescence induite par laser (LIF). J’ai conçu un CNN résiduel 1D compact (32 000 paramètres) utilisant huit représentations spectrales, suivi de modèles SVM/SVR à noyau RBF. Les taux de classification corrects ont atteint 100,00 % pour le laser d’excitation, 98,08 % pour le type de produit adultérant et 91,03 % pour la concentration discrète. Pour la quantification continue, les performances sur le jeu de test indépendant ont atteint <em>MAE</em> = 0,948 point de pourcentage et <em>R</em><sup>2</sup> = 0,958.',
      publications: 'Publications',
      publicationTitle: 'Spectroscopie de fluorescence induite par laser couplée à un apprentissage automatique hybride tenant compte de la physique pour la détection et la quantification rapides de la falsification de l’huile de noisette',
      publicationAlt: 'Résumé graphique : spectres LIF et procédure hybride d’apprentissage automatique pour détecter la falsification de l’huile de noisette',
      codeHeading: 'Code et notebooks pédagogiques',
      codePhysicsTitle: 'Simulations de physique numérique',
      codePhysicsBody: 'Sept notebooks Python sur le chaos, la mécanique classique, la dynamique des fluides, la mécanique statistique, la dynamique moléculaire, les méthodes numériques et l’électrostatique.',
      codeGroverTitle: 'Recherche de Grover',
      codeGroverBody: 'Une implémentation pédagogique de l’algorithme de recherche avec Qiskit, des schémas de circuits et des visualisations de marches quantiques.',
      codeQbmTitle: 'Comparaisons des machines de Boltzmann quantiques',
      codeQbmBody: 'Comparaisons numériques de l’entraînement de machines de Boltzmann classiques et quantiques sur des données synthétiques.',
      polyhaqTitle: "PolyhaQ — Éducation et informatique quantiques",
      polyhaqBody: "Plateforme bilingue de l’Université de technologie Amirkabir, avec simulateur de circuits, sphère de Bloch et ressources pédagogiques.",
      polyhaqLive: "Site web",
      polyhaqCase: "Présentation du projet",
      teaching: 'Expérience d’enseignement',
      qml2026: 'Apprentissage automatique quantique (semestre d’automne 2026)',
      optics2025: 'Optique (semestre d’hiver 2025)',
      qml2025: 'Apprentissage automatique quantique (semestre d’automne 2025)',
      contact: 'Contact',
      contactAffiliation: 'Département de physique – Université de technologie Amirkabir',
      location: 'Téhéran, Iran', emailLabel: 'E-mail :',
      maintained: 'Maintenu par', hosted: 'Hébergé sur GitHub Pages'
    },
    de: {
      name: 'Nima Yadollahi',
      affiliation: 'Fachbereich Physik, Technische Universität Amirkabir',
      language: 'Sprache', appearance: 'Darstellung',
      darkMode: 'Dunkelmodus', lightMode: 'Hellmodus',
      preferences: 'Website-Einstellungen',
      github: 'Mein GitHub-Profil ansehen',
      emailTop: 'E-Mail', emailBottom: 'Kontakt', profile: 'Profil', download: 'Download',
      interests: 'Meine Interessen',
      interestsIntro: 'Außerhalb der Physik: Filme, Bücher und Musik.',
      cinephile: 'Filmfreund', filmsPlatform: 'Letterboxd · Filme und Listen',
      filmsStatus: 'Entdecken Sie meine Filme, Bewertungen und Listen auf Letterboxd.',
      letterboxd: 'Mein Letterboxd ansehen',
      filmSearch: 'Filme suchen', filmPlaceholder: 'Filmtitel oder Jahr',
      collection: 'Sammlung', more: 'Mehr anzeigen',
      bookworm: 'Bücherfreund', booksPlatform: 'Goodreads · Mein Bücherregal',
      booksStatus: 'Entdecken Sie mein Bücherregal auf Goodreads.',
      goodreads: 'Mein Goodreads ansehen',
      bookSearch: 'Bücher suchen', bookPlaceholder: 'Titel oder Autor', shelf: 'Regal',
      musicophile: 'Musikliebhaber', musicPlatform: 'Spotify · Lieblingssongs',
      musicStatus: 'Hören Sie meine Spotify-Playlist My musics.',
      spotify: 'Mein Spotify ansehen', playlist: 'My musics auf Spotify öffnen',
      allFilms: 'Alle Filme', allBooks: 'Alle Bücher',
      filmsCount: '{total} Filme in meiner Sammlung · {shown} von {found} angezeigt',
      booksCount: '{total} Bücher in meiner Sammlung · {shown} von {found} angezeigt',
      noEntries: 'Keine passenden Einträge.',
      musicPrivate: 'Entdecken Sie mein Spotify-Profil. Meine Playlist mit Lieblingssongs ist noch nicht öffentlich.',
      musicShared: 'My musics – meine geteilte Spotify-Playlist.',
      collectionError: 'Die Sammlungsdaten konnten nicht geladen werden. Bitte versuchen Sie es später erneut.',
      playerTitle: 'My musics auf Spotify',
      aboutHeading: 'Wer bin ich?',
      about: 'Ich bin Masterstudent im Bereich Optik und Laser an der Technischen Universität Amirkabir (Teheran Polytechnic), an der ich auch meinen Bachelor in Physik erworben und mir Grundlagen im Quantencomputing und klassischen maschinellen Lernen angeeignet habe. Meine Forschung konzentriert sich derzeit auf maschinelles Quantenlernen und physikinformierte neuronale Netze.',
      researchInterests: 'Forschungsinteressen',
      quantumInfo: 'Quanteninformation', photonic: 'Integrierte photonische Schaltungen',
      pinn: 'Physikinformierte neuronale Netze',
      aiPhysics: 'KI für Physik und experimentelle Daten',
      researchExperience: 'Forschungserfahrung',
      qbmTitle: 'Quanten-Boltzmann-Maschinen',
      qbmBody: 'Seit einem Jahr forsche ich bei ' + qcal + ' unter der Betreuung von ' + supervisor('Prof. Negar Ashari Astani') + ' an generativen Modellen des maschinellen Quantenlernens, insbesondere an Quanten-Boltzmann-Maschinen (QBM). Wir haben mehrere QBM-Trainingspipelines und Werkzeuge zur Surrogatmodellierung implementiert, um die aufwendige Berechnung von Quantenableitungen zu umgehen, die sich aus dem nichtkommutativen Charakter der Quantenmechanik ergibt.',
      lifTitle: 'Physikbewusste neuronale Netze für laserinduzierte Fluoreszenz',
      lifBody: 'Ich entwickelte ein Verfahren des maschinellen Lernens zur schnellen Erkennung und Quantifizierung von Verfälschungen in Haselnussöl (0–30 %) anhand laserinduzierter Fluoreszenzspektren (LIF). Ein kompaktes residuales 1D-CNN mit 32.000 Parametern verarbeitete acht spektrale Darstellungen, gefolgt von SVM/SVR-Modellen mit RBF-Kern. Die Klassifikationsgenauigkeit betrug 100,00 % für den Anregungslaser, 98,08 % für die Art des Verfälschungsmittels und 91,03 % für diskrete Konzentrationen. Für die kontinuierliche Quantifizierung wurden im unabhängigen Testsatz <em>MAE</em> = 0,948 Prozentpunkte und <em>R</em><sup>2</sup> = 0,958 erreicht.',
      publications: 'Publikationen',
      publicationTitle: 'Laserinduzierte Fluoreszenzspektroskopie in Verbindung mit physikbewusstem hybridem maschinellem Lernen zur schnellen Erkennung und Quantifizierung von Verfälschungen in Haselnussöl',
      publicationAlt: 'Grafische Zusammenfassung: LIF-Spektren und hybride ML-Pipeline zur Erkennung von Verfälschungen in Haselnussöl',
      codeHeading: 'Code und Lehrnotebooks',
      codePhysicsTitle: 'Simulationen der Computerphysik',
      codePhysicsBody: 'Sieben Python-Notebooks zu Chaos, klassischer Mechanik, Strömungsdynamik, statistischer Mechanik, Molekulardynamik, numerischen Methoden und Elektrostatik.',
      codeGroverTitle: 'Grover-Suche',
      codeGroverBody: 'Eine didaktische Qiskit-Implementierung des Suchalgorithmus mit Schaltkreisdiagrammen und Visualisierungen von Quanten-Zufallsbewegungen.',
      codeQbmTitle: 'Vergleich von Quanten-Boltzmann-Maschinen',
      codeQbmBody: 'Numerische Vergleiche des Trainings klassischer und quantenmechanischer Boltzmann-Maschinen anhand synthetischer Daten.',
      polyhaqTitle: "PolyhaQ — Quantencomputing und Bildung",
      polyhaqBody: "Zweisprachige Plattform der Technischen Universität Amirkabir mit Quantenschaltkreis-Simulator, Bloch-Kugel und Lernressourcen.",
      polyhaqLive: "Live-Website",
      polyhaqCase: "Projektübersicht",
      teaching: 'Lehrerfahrung',
      qml2026: 'Maschinelles Quantenlernen (Herbstsemester 2026)',
      optics2025: 'Optik (Wintersemester 2025)',
      qml2025: 'Maschinelles Quantenlernen (Herbstsemester 2025)',
      contact: 'Kontakt',
      contactAffiliation: 'Fachbereich Physik – Technische Universität Amirkabir',
      location: 'Teheran, Iran', emailLabel: 'E-Mail:',
      maintained: 'Betreut von', hosted: 'Gehostet auf GitHub Pages'
    }
  };

  // Capture original English from the markup to avoid duplicating it.
  const keys = [
    ['[data-i18n]', 'i18n', el => el.textContent.trim()],
    ['[data-i18n-html]', 'i18nHtml', el => el.innerHTML.trim()],
    ['[data-i18n-placeholder]', 'i18nPlaceholder', el => el.placeholder],
    ['[data-i18n-alt]', 'i18nAlt', el => el.alt]
  ];
  keys.forEach(([selector, key, read]) =>
    document.querySelectorAll(selector).forEach(el => { en[el.dataset[key]] = read(el); })
  );

  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  const currentLanguage = () => supported.includes(root.lang) ? root.lang : 'en';
  const t = (key, values = {}) => {
    const value = translations[currentLanguage()][key] ?? en[key] ?? key;
    return value.replace(/\{(\w+)\}/g, (match, token) => values[token] ?? match);
  };
  window.siteI18n = Object.freeze({ t, get language() { return currentLanguage(); } });

  const select = document.getElementById('site-language');
  const button = document.getElementById('site-theme');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function refreshThemeButton() {
    const dark = root.dataset.theme === 'dark';
    button.querySelector('i').className = 'fa-solid ' + (dark ? 'fa-sun' : 'fa-moon');
    button.querySelector('[data-theme-label]').textContent = t(dark ? 'lightMode' : 'darkMode');
    button.removeAttribute('aria-pressed'); // The label communicates the next action.
    button.setAttribute('aria-label', t(dark ? 'lightMode' : 'darkMode'));
  }
  function setTheme(theme, persist = true) {
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    const favicon = document.getElementById('site-favicon');
    if (favicon) favicon.href = 'contents/ny-logo-' + root.dataset.theme + '-icon.png';
    if (persist) save('nima-theme', root.dataset.theme);
    refreshThemeButton();
  }
  function setLanguage(lang, persist = true) {
    root.lang = supported.includes(lang) ? lang : 'en';
    root.dir = root.lang === 'fa' ? 'rtl' : 'ltr';
    select.value = root.lang;
    document.title = t('name');
    document.querySelector('.site-preferences').setAttribute('aria-label', t('preferences'));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    // The HTML strings are developer-authored and contain only the original trusted links and inline formatting.
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    document.querySelector('.publication-original').hidden = root.lang === 'en';
    refreshThemeButton();
    if (persist) save('nima-language', root.lang);
    document.dispatchEvent(new CustomEvent('site-language-change', { detail: root.lang }));
  }

  select.addEventListener('change', () => setLanguage(select.value));
  button.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  const followSystem = event => {
    if (!['dark', 'light'].includes(read('nima-theme'))) setTheme(event.matches ? 'dark' : 'light', false);
  };
  if (systemTheme.addEventListener) systemTheme.addEventListener('change', followSystem);
  else if (systemTheme.addListener) systemTheme.addListener(followSystem);

  setTheme(root.dataset.theme, false);
  setLanguage(root.lang, false);
})();

/* NIMA DOCUMENT TOPBAR AND MOBILE ORDER START */
(() => {
  "use strict";
  function initMobileOrder() {
    const wrapper = document.querySelector(".wrapper");
    if (!wrapper) return;
    const interests = wrapper.querySelector(":scope > .interests-box");
    const academic = wrapper.querySelector(":scope > .academic-box");
    if (!interests || !academic) return;

    // Keep keyboard and screen-reader navigation aligned with the visual order.
    // Move the same element (not a copy), only when the layout breakpoint changes.
    const mobile = window.matchMedia(
      "screen and (max-width: 768px), screen and (max-width: 960px) and (pointer: coarse) and (orientation: landscape)"
    );
    function syncOrder() {
      if (mobile.matches) {
        if (academic.nextElementSibling !== interests) {
          wrapper.insertBefore(interests, academic.nextSibling);
        }
      } else if (interests.nextElementSibling !== academic) {
        wrapper.insertBefore(interests, academic);
      }
    }
    syncOrder();
    if (typeof mobile.addEventListener === "function") {
      mobile.addEventListener("change", syncOrder);
    } else if (typeof mobile.addListener === "function") {
      mobile.addListener(syncOrder);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMobileOrder, { once: true });
  } else {
    initMobileOrder();
  }
})();
/* NIMA DOCUMENT TOPBAR AND MOBILE ORDER END */
