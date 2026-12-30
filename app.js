const $ = selector => document.querySelector(selector);
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};

const PLAYS_KEY = "playhub-plays";

function getPlays() {
  try {
    return JSON.parse(store.get(PLAYS_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function incrementPlay(id) {
  const plays = getPlays();
  plays[id] = (Number(plays[id]) || 0) + 1;
  store.set(PLAYS_KEY, JSON.stringify(plays));
  return plays[id];
}

function getPlayCount(id) {
  return getPlays()[id] || 0;
}

const TEXTS = {
  he: {
    navGames: "משחקים", navAbout: "על האתר", eyebrow: "המקום שלך לשחק",
    hero1: "משחקים טובים.", hero2: "כיף בלי סוף.",
    heroDesc: "כל המשחקים במקום אחד — בלי התקנות, בלי הרשמה, פשוט בוחרים ומשחקים. אקשן, חשיבה, מרוצים ועוד, ישירות מהדפדפן.",
    heroCta: "יאללה, למשחקים", statGames: "משחקים באתר", statFun: "רגעים של כיף",
    sectionEyebrow: "הספרייה שלנו", sectionTitle: "בחרו משחק", sectionTitle2: "ותתחילו",
    search: "חיפוש משחק...", filterAll: "הכל", filterFeatured: "מומלצים ⭐", filterNew: "חדשים ✨",
    games: "משחקים", play: "שחק עכשיו", close: "סגירה ✕", openNew: "פתח בחלון חדש ↗",
    noGames: "המשחק הראשון עוד רגע כאן", noGamesDesc: "עוד לא נוספו משחקים לאתר.",
    noResults: "לא מצאנו משחק כזה", noResultsDesc: "נסו מילה אחרת, קטגוריה אחרת או נקו את החיפוש.",
    aboutTitle: "משחקים. סדר. כיף.",
    aboutText: "PLAYHUB הוא ספריית משחקי דפדפן מסודרת לפי קטגוריות. כאן אפשר למצוא משחקי אקשן, ארקייד, חשיבה, מרוצים, ספורט והרפתקאות — ולשחק מיד, בלי להוריד כלום. האתר מתאים למחשב ולמובייל, ומתעדכן עם משחקים חדשים.",
    footer: "נבנה בשביל רגעים של כיף", featured: "מומלץ",
    other: "אחר", action: "אקשן", racing: "מרוצים", sports: "ספורט",
    puzzle: "חשיבה", adventure: "הרפתקאות", arcade: "ארקייד", shooter: "יריות", strategy: "אסטרטגיה",
    hotEyebrow: "הכי פופולריים עכשיו",
    hotTitle: "משחקים חמים",
    hotSubtitle: "המשחקים שנפתחו הכי הרבה פעמים",
    openedTimes: "נפתח",
    times: "פעמים"
  },
  en: {
    navGames: "Games", navAbout: "About", eyebrow: "YOUR PLACE TO PLAY",
    hero1: "Great games.", hero2: "Endless fun.",
    heroDesc: "All the games in one place — no installs, no sign-up, just pick and play. Action, puzzles, racing and more, right in your browser.",
    heroCta: "Let’s play", statGames: "games on the site", statFun: "moments of fun",
    sectionEyebrow: "OUR LIBRARY", sectionTitle: "Pick a game", sectionTitle2: "and start",
    search: "Search games...", filterAll: "All", filterFeatured: "Featured ⭐", filterNew: "New ✨",
    games: "games", play: "Play now", close: "Close ✕", openNew: "Open in new tab ↗",
    noGames: "The first game is coming soon", noGamesDesc: "No games have been added yet.",
    noResults: "No games found", noResultsDesc: "Try another word, another category, or clear the search.",
    aboutTitle: "Games. Order. Fun.",
    aboutText: "PLAYHUB is a browser-game library organized by category. Find action, arcade, puzzle, racing, sports and adventure games — and play instantly, with nothing to download. Works on desktop and mobile, and grows with new games.",
    footer: "Built for moments of fun", featured: "Featured",
    other: "Other", action: "Action", racing: "Racing", sports: "Sports",
    puzzle: "Puzzle", adventure: "Adventure", arcade: "Arcade", shooter: "Shooter", strategy: "Strategy",
    hotEyebrow: "Most popular right now",
    hotTitle: "Hot Games",
    hotSubtitle: "The most played games",
    openedTimes: "Opened",
    times: "times"
  },
  ar: {
    navGames: "الألعاب", navAbout: "عن الموقع", eyebrow: "مكانك للّعب",
    hero1: "ألعاب رائعة.", hero2: "متعة بلا حدود.",
    heroDesc: "كل الألعاب في مكان واحد — بدون تثبيت وبدون تسجيل. أكشن وألغاز وسباقات وأكثر مباشرة من المتصفح.",
    heroCta: "هيّا إلى الألعاب", statGames: "لعبة في الموقع", statFun: "لحظات من المتعة",
    sectionEyebrow: "مكتبتنا", sectionTitle: "اختر لعبة", sectionTitle2: "وابدأ",
    search: "ابحث عن لعبة...", filterAll: "الكل", filterFeatured: "مميزة ⭐", filterNew: "جديدة ✨",
    games: "ألعاب", play: "العب الآن", close: "إغلاق ✕", openNew: "فتح في نافذة جديدة ↗",
    noGames: "اللعبة الأولى قادمة قريبًا", noGamesDesc: "لم تتم إضافة ألعاب بعد.",
    noResults: "لم نجد لعبة كهذه", noResultsDesc: "جرّب كلمة أخرى أو فئة أخرى أو امسح البحث.",
    aboutTitle: "ألعاب. ترتيب. متعة.",
    aboutText: "PLAYHUB مكتبة ألعاب متصفح مرتبة حسب الفئات. ابحث عن أكشن وأركيد وألغاز وسباقات ورياضة ومغامرات — والعب فورًا بدون تحميل. يعمل على الكمبيوتر والجوال ويتحدث بألعاب جديدة.",
    footer: "صُمّم للحظات المتعة", featured: "مميزة",
    other: "أخرى", action: "أكشن", racing: "سباقات", sports: "رياضة",
    puzzle: "ألغاز", adventure: "مغامرات", arcade: "أركيد", shooter: " إطلاق نار", strategy: "استراتيجية",
    hotEyebrow: "الأكثر شعبية الآن",
    hotTitle: "ألعاب ساخنة",
    hotSubtitle: "الألعاب الأكثر فتحًا",
    openedTimes: "فُتح",
    times: "مرات"
  },
  es: {
    navGames: "Juegos", navAbout: "Acerca de", eyebrow: "TU LUGAR PARA JUGAR",
    hero1: "Grandes juegos.", hero2: "Diversión sin fin.",
    heroDesc: "Todos los juegos en un solo lugar: sin instalaciones ni registro. Acción, puzzles, carreras y más, directo en el navegador.",
    heroCta: "¡A jugar!", statGames: "juegos en el sitio", statFun: "momentos de diversión",
    sectionEyebrow: "NUESTRA BIBLIOTECA", sectionTitle: "Elige un juego", sectionTitle2: "y empieza",
    search: "Buscar juegos...", filterAll: "Todos", filterFeatured: "Destacados ⭐", filterNew: "Nuevos ✨",
    games: "juegos", play: "Jugar ahora", close: "Cerrar ✕", openNew: "Abrir en pestaña nueva ↗",
    noGames: "El primer juego llegará pronto", noGamesDesc: "Aún no se han añadido juegos.",
    noResults: "No encontramos juegos", noResultsDesc: "Prueba otra palabra, otra categoría o borra la búsqueda.",
    aboutTitle: "Juegos. Orden. Diversión.",
    aboutText: "PLAYHUB es una biblioteca de juegos de navegador organizada por categorías. Encuentra acción, arcade, puzzles, carreras, deportes y aventura, y juega al instante sin descargar nada. Funciona en PC y móvil, y crece con juegos nuevos.",
    footer: "Hecho para momentos de diversión", featured: "Destacado",
    other: "Otro", action: "Acción", racing: "Carreras", sports: "Deportes",
    puzzle: "Puzles", adventure: "Aventura", arcade: "Arcade", shooter: "Disparos", strategy: "Estrategia",
    hotEyebrow: "Más populares ahora",
    hotTitle: "Juegos populares",
    hotSubtitle: "Los juegos más abiertos",
    openedTimes: "Abierto",
    times: "veces"
  },
  fr: {
    navGames: "Jeux", navAbout: "À propos", eyebrow: "VOTRE ESPACE DE JEU",
    hero1: "De super jeux.", hero2: "Du plaisir sans fin.",
    heroDesc: "Tous les jeux au même endroit — sans installation ni inscription. Action, réflexion, course et plus encore, directement dans le navigateur.",
    heroCta: "On joue !", statGames: "jeux sur le site", statFun: "moments de plaisir",
    sectionEyebrow: "NOTRE BIBLIOTHÈQUE", sectionTitle: "Choisissez un jeu", sectionTitle2: "et c’est parti",
    search: "Rechercher un jeu...", filterAll: "Tous", filterFeatured: "Sélection ⭐", filterNew: "Nouveaux ✨",
    games: "jeux", play: "Jouer maintenant", close: "Fermer ✕", openNew: "Ouvrir dans un nouvel onglet ↗",
    noGames: "Le premier jeu arrive bientôt", noGamesDesc: "Aucun jeu n’a encore été ajouté.",
    noResults: "Aucun jeu trouvé", noResultsDesc: "Essayez un autre mot, une autre catégorie ou effacez la recherche.",
    aboutTitle: "Jeux. Ordre. Plaisir.",
    aboutText: "PLAYHUB est une bibliothèque de jeux navigateur classée par catégories. Trouvez action, arcade, puzzles, courses, sport et aventure — et jouez tout de suite, sans rien télécharger. Compatible PC et mobile, avec de nouveaux jeux au fil du temps.",
    footer: "Conçu pour des moments de plaisir", featured: "Sélection",
    other: "Autre", action: "Action", racing: "Course", sports: "Sport",
    puzzle: "Réflexion", adventure: "Aventure", arcade: "Arcade", shooter: "Tir", strategy: "Stratégie",
    hotEyebrow: "Les plus populaires",
    hotTitle: "Jeux populaires",
    hotSubtitle: "Les jeux les plus ouverts",
    openedTimes: "Ouvert",
    times: "fois"
  }
};

const CATEGORY_KEYS = {
  "אחר": "other",
  "אקשן": "action",
  "מרוצים": "racing",
  "מירוצים": "racing",
  "ספורט": "sports",
  "חשיבה": "puzzle",
  "פאזל": "puzzle",
  "הרפתקאות": "adventure",
  "ארקייד": "arcade",
  "יריות": "shooter",
  "אסטרטגיה": "strategy"
};

const games = Array.isArray(window.PLAYHUB_GAMES) ? window.PLAYHUB_GAMES : [];
let filter = "all";
let lang = store.get("playhub-language");
if (!TEXTS[lang]) lang = "he";

const t = key => (TEXTS[lang] && TEXTS[lang][key]) || TEXTS.he[key] || key;
const categoryLabel = category => (CATEGORY_KEYS[category] ? t(CATEGORY_KEYS[category]) : (category || t("other")));
const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const safeCssUrl = url => String(url || "").replace(/[\\'"\n\r()]/g, "");

const LANG_NAMES = { he: "עברית", en: "English", ar: "العربية", es: "Español", fr: "Français" };

function updateLangButton() {
  const label = document.getElementById("langLabel");
  if (label) label.textContent = LANG_NAMES[lang] || "עברית";
}

function applyLanguage(newLang) {
  lang = TEXTS[newLang] ? newLang : "he";
  store.set("playhub-language", lang);
  const rtl = lang === "he" || lang === "ar";
  document.documentElement.lang = lang;
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  const arrow = $("#ctaArrow");
  if (arrow) arrow.textContent = rtl ? "←" : "→";
  updateLangButton();
  render();
}

function renderHot() {
  const hotSection = $("#hotGames");
  const hotGrid = $("#hotGrid");
  if (!hotSection || !hotGrid) return;

  const plays = getPlays();

  let hotList = games
    .map(g => ({ ...g, playCount: plays[g.id] || 0 }))
    .filter(g => g.playCount > 0)
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 6);

  if (hotList.length < 3) {
    const featured = games.filter(g => g.featured);
    hotList = featured.length >= 3
      ? featured.slice(0, 6)
      : [...featured, ...games.filter(g => !g.featured)].slice(0, 6);
  }

  if (!hotList.length) {
    hotSection.hidden = true;
    return;
  }

  hotSection.hidden = false;

  hotGrid.innerHTML = hotList.map((g, index) => {
    const count = plays[g.id] || 0;
    return `
      <article class="game-card hot-card" style="animation-delay:${index * 70}ms">
        <div class="game-thumb" style="background-image:linear-gradient(0deg,#10132166,transparent),url('${safeCssUrl(g.banner)}')">
          <span class="rank-badge">#${index + 1}</span>
          ${count > 0 ? `<span class="hot-badge">${count}</span>` : ""}
          <span class="game-category">${escapeHtml(categoryLabel(g.category))}</span>
        </div>
        <div class="game-card-body">
          <h3>${escapeHtml(g.title)}</h3>
          <p>${escapeHtml(g.description || "")}</p>
          <div class="game-card-foot">
            ${count > 0 ? `<span class="play-count">${t("openedTimes")} ${count} ${t("times")}</span>` : "<span></span>"}
            <button class="play-btn" data-play="${escapeHtml(g.id)}">${escapeHtml(t("play"))}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function render() {
  const searchEl = $("#search");
  const query = (searchEl ? searchEl.value : "").trim().toLocaleLowerCase(lang);
  let visible = games.filter(g =>
    !query ||
    `${g.title} ${g.description || ""} ${categoryLabel(g.category)} ${g.category || ""}`
      .toLocaleLowerCase(lang).includes(query)
  );

  if (filter === "featured") {
    visible = visible.filter(g => g.featured);
  } else if (filter === "new") {
    visible = visible.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (filter && filter !== "all") {
    visible = visible.filter(g => {
      const cat = (g.category || "").trim();
      if (filter === "מרוצים") return cat === "מרוצים" || cat === "מירוצים";
      if (filter === "חשיבה" || filter === "פאזל") return cat === "חשיבה" || cat === "פאזל";
      return cat === filter;
    });
  }

  const gc = $("#gameCount");
  if (gc) gc.textContent = games.length;
  const vc = $("#visibleCount");
  if (vc) vc.textContent = `${visible.length} ${t("games")}`;

  const grid = $("#gamesGrid");
  if (!grid) {
    renderHot();
    return;
  }

  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🎮</div><h3>${escapeHtml(games.length ? t("noResults") : t("noGames"))}</h3><p>${escapeHtml(games.length ? t("noResultsDesc") : t("noGamesDesc"))}</p></div>`;
    renderHot();
    return;
  }

  grid.innerHTML = visible.map(g => {
    const count = getPlayCount(g.id);
    return `
      <article class="game-card">
        <div class="game-thumb" style="background-image:linear-gradient(0deg,#10132144,transparent),url('${safeCssUrl(g.banner)}')">
          ${count > 0 ? `<span class="play-count-badge">${count}</span>` : ""}
          <span class="game-category">${escapeHtml(categoryLabel(g.category))}</span>
        </div>
        <div class="game-card-body">
          <h3>${escapeHtml(g.title)}</h3>
          <p>${escapeHtml(g.description || "")}</p>
          <div class="game-card-foot">
            <span class="new-label">${g.featured ? "⭐ " + escapeHtml(t("featured")) : ""}</span>
            <button class="play-btn" data-play="${escapeHtml(g.id)}">${escapeHtml(t("play"))}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  renderHot();
}

function enterFullscreen(el) {
  if (!el) return Promise.reject();
  if (el.requestFullscreen) return el.requestFullscreen();
  if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen();
  if (el.msRequestFullscreen) return el.msRequestFullscreen();
  return Promise.reject();
}
function exitFullscreen() {
  if (document.exitFullscreen) return document.exitFullscreen();
  if (document.webkitExitFullscreen) return document.webkitExitFullscreen();
  return Promise.resolve();
}
function updateFullscreenButton() {
  const btn = document.getElementById("playerFullscreen");
  if (!btn) return;
  btn.textContent = document.fullscreenElement ? "צא ממסך מלא ⛶" : "מסך מלא ⛶";
}

function playGame(id) {
  const game = games.find(g => g.id === id);
  if (!game) return;

  incrementPlay(id);

  $("#playerTitle").textContent = game.title;
  $("#playerOpen").href = game.url;
  $("#gameFrame").src = game.url;
  $("#playerModal").hidden = false;
  updateFullscreenButton();
  setTimeout(() => {
    const shell = document.querySelector(".player-shell");
    enterFullscreen(shell).then(updateFullscreenButton).catch(() => {});
  }, 300);

  renderHot();
}

function closeGame() {
  const finish = () => {
    $("#gameFrame").src = "about:blank";
    $("#playerModal").hidden = true;
    updateFullscreenButton();
  };
  if (document.fullscreenElement) exitFullscreen().finally(finish);
  else finish();
}

const langBtn = document.getElementById("langBtn");
const langList = document.getElementById("langList");
if (langBtn && langList) {
  langBtn.addEventListener("click", e => { e.stopPropagation(); langList.hidden = !langList.hidden; });
  langList.addEventListener("click", e => {
    const item = e.target.closest("[data-lang]");
    if (!item) return;
    applyLanguage(item.dataset.lang);
    langList.hidden = true;
  });
  document.addEventListener("click", () => { langList.hidden = true; });
}

const fsBtn = document.getElementById("playerFullscreen");
if (fsBtn) {
  fsBtn.addEventListener("click", () => {
    const shell = document.querySelector(".player-shell");
    if (!document.fullscreenElement) enterFullscreen(shell).then(updateFullscreenButton).catch(() => {});
    else exitFullscreen().then(updateFullscreenButton).catch(() => {});
  });
}
document.addEventListener("fullscreenchange", updateFullscreenButton);
document.addEventListener("webkitfullscreenchange", updateFullscreenButton);

$("#search")?.addEventListener("input", render);
$("#filters")?.addEventListener("click", e => {
  const button = e.target.closest("[data-filter]");
  if (!button) return;
  filter = button.dataset.filter;
  $("#filters").querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button));
  render();
});
$("#gamesGrid")?.addEventListener("click", e => {
  const button = e.target.closest("[data-play]");
  if (button) playGame(button.dataset.play);
});
$("#hotGrid")?.addEventListener("click", e => {
  const button = e.target.closest("[data-play]");
  if (button) playGame(button.dataset.play);
});
$("#playerClose")?.addEventListener("click", closeGame);
$("#playerModal")?.addEventListener("click", e => { if (e.target === $("#playerModal")) closeGame(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("#playerModal") && !$("#playerModal").hidden) closeGame();
});

applyLanguage(lang);
