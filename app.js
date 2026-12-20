// PLAYHUB (static version)

const $ = selector => document.querySelector(selector);
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};

const TEXTS = {
  he: {
    navGames: "משחקים", navAbout: "על האתר", eyebrow: "המקום שלך לשחק",
    hero1: "משחקים טובים.", hero2: "כיף בלי סוף.",
    heroDesc: "כל המשחקים במקום אחד — נכנסים, בוחרים ומשחקים. עולם של חוויות חדשות מחכה לך.",
    heroCta: "יאללה, למשחקים", statGames: "משחקים באתר", statFun: "רגעים של כיף",
    sectionEyebrow: "הספרייה שלנו", sectionTitle: "בחרו משחק", sectionTitle2: "ותתחילו",
    search: "חיפוש משחק...", filterAll: "הכל", filterFeatured: "מומלצים ⭐", filterNew: "נוספו לאחרונה ✨",
    games: "משחקים", play: "שחק עכשיו", close: "סגירה ✕", openNew: "פתח בחלון חדש ↗",
    noGames: "המשחק הראשון עוד רגע כאן", noGamesDesc: "עוד לא נוספו משחקים לאתר.",
    noResults: "לא מצאנו משחק כזה", noResultsDesc: "נסו מילה אחרת או נקו את החיפוש.",
    aboutTitle: "משחקים. קהילה. כיף.",
    aboutText: "PLAYHUB הוא הבית למשחקי הדפדפן שלנו. מצאו משחק, חפשו לפי שם ותיהנו — בלי התקנות.",
    footer: "נבנה בשביל רגעים של כיף", featured: "מומלץ",
    other: "אחר", action: "אקשן", racing: "מרוצים", sports: "ספורט",
    puzzle: "חשיבה", adventure: "הרפתקאות", arcade: "ארקייד"
  },
  en: {
    navGames: "Games", navAbout: "About", eyebrow: "YOUR PLACE TO PLAY",
    hero1: "Great games.", hero2: "Endless fun.",
    heroDesc: "All the games in one place — jump in, pick one and play. A world of new experiences is waiting for you.",
    heroCta: "Let’s play", statGames: "games on the site", statFun: "moments of fun",
    sectionEyebrow: "OUR LIBRARY", sectionTitle: "Pick a game", sectionTitle2: "and start",
    search: "Search games...", filterAll: "All", filterFeatured: "Featured ⭐", filterNew: "Recently added ✨",
    games: "games", play: "Play now", close: "Close ✕", openNew: "Open in new tab ↗",
    noGames: "The first game is coming soon", noGamesDesc: "No games have been added yet.",
    noResults: "No games found", noResultsDesc: "Try another word or clear the search.",
    aboutTitle: "Games. Community. Fun.",
    aboutText: "PLAYHUB is home to our browser games. Find a game, search by name and enjoy — nothing to install.",
    footer: "Built for moments of fun", featured: "Featured",
    other: "Other", action: "Action", racing: "Racing", sports: "Sports",
    puzzle: "Puzzle", adventure: "Adventure", arcade: "Arcade"
  },
  ar: {
    navGames: "الألعاب", navAbout: "عن الموقع", eyebrow: "مكانك للّعب",
    hero1: "ألعاب رائعة.", hero2: "متعة بلا حدود.",
    heroDesc: "كل الألعاب في مكان واحد — ادخل، اختر والعب. عالم من التجارب الجديدة بانتظارك.",
    heroCta: "هيّا إلى الألعاب", statGames: "لعبة في الموقع", statFun: "لحظات من المتعة",
    sectionEyebrow: "مكتبتنا", sectionTitle: "اختر لعبة", sectionTitle2: "وابدأ",
    search: "ابحث عن لعبة...", filterAll: "الكل", filterFeatured: "مميزة ⭐", filterNew: "أُضيفت مؤخرًا ✨",
    games: "ألعاب", play: "العب الآن", close: "إغلاق ✕", openNew: "فتح في نافذة جديدة ↗",
    noGames: "اللعبة الأولى قادمة قريبًا", noGamesDesc: "لم تتم إضافة ألعاب بعد.",
    noResults: "لم نجد لعبة كهذه", noResultsDesc: "جرّب كلمة أخرى أو امسح البحث.",
    aboutTitle: "ألعاب. مجتمع. متعة.",
    aboutText: "PLAYHUB هو بيت ألعاب المتصفح لدينا. اعثر على لعبة وابحث بالاسم واستمتع — بدون تثبيت.",
    footer: "صُمّم للحظات المتعة", featured: "مميزة",
    other: "أخرى", action: "أكشن", racing: "سباقات", sports: "رياضة",
    puzzle: "ألغاز", adventure: "مغامرات", arcade: "أركيد"
  },
  es: {
    navGames: "Juegos", navAbout: "Acerca de", eyebrow: "TU LUGAR PARA JUGAR",
    hero1: "Grandes juegos.", hero2: "Diversión sin fin.",
    heroDesc: "Todos los juegos en un solo lugar: entra, elige y juega. Un mundo de nuevas experiencias te espera.",
    heroCta: "¡A jugar!", statGames: "juegos en el sitio", statFun: "momentos de diversión",
    sectionEyebrow: "NUESTRA BIBLIOTECA", sectionTitle: "Elige un juego", sectionTitle2: "y empieza",
    search: "Buscar juegos...", filterAll: "Todos", filterFeatured: "Destacados ⭐", filterNew: "Añadidos recientemente ✨",
    games: "juegos", play: "Jugar ahora", close: "Cerrar ✕", openNew: "Abrir en pestaña nueva ↗",
    noGames: "El primer juego llegará pronto", noGamesDesc: "Aún no se han añadido juegos.",
    noResults: "No encontramos juegos", noResultsDesc: "Prueba otra palabra o borra la búsqueda.",
    aboutTitle: "Juegos. Comunidad. Diversión.",
    aboutText: "PLAYHUB es la casa de nuestros juegos de navegador. Encuentra un juego, busca por nombre y disfruta, sin instalar nada.",
    footer: "Hecho para momentos de diversión", featured: "Destacado",
    other: "Otro", action: "Acción", racing: "Carreras", sports: "Deportes",
    puzzle: "Puzles", adventure: "Aventura", arcade: "Arcade"
  },
  fr: {
    navGames: "Jeux", navAbout: "À propos", eyebrow: "VOTRE ESPACE DE JEU",
    hero1: "De super jeux.", hero2: "Du plaisir sans fin.",
    heroDesc: "Tous les jeux au même endroit : entrez, choisissez et jouez. Un monde de nouvelles expériences vous attend.",
    heroCta: "On joue !", statGames: "jeux sur le site", statFun: "moments de plaisir",
    sectionEyebrow: "NOTRE BIBLIOTHÈQUE", sectionTitle: "Choisissez un jeu", sectionTitle2: "et c’est parti",
    search: "Rechercher un jeu...", filterAll: "Tous", filterFeatured: "Sélection ⭐", filterNew: "Ajoutés récemment ✨",
    games: "jeux", play: "Jouer maintenant", close: "Fermer ✕", openNew: "Ouvrir dans un nouvel onglet ↗",
    noGames: "Le premier jeu arrive bientôt", noGamesDesc: "Aucun jeu n’a encore été ajouté.",
    noResults: "Aucun jeu trouvé", noResultsDesc: "Essayez un autre mot ou effacez la recherche.",
    aboutTitle: "Jeux. Communauté. Plaisir.",
    aboutText: "PLAYHUB est la maison de nos jeux de navigateur. Trouvez un jeu, cherchez par nom et amusez-vous, sans rien installer.",
    footer: "Conçu pour des moments de plaisir", featured: "Sélection",
    other: "Autre", action: "Action", racing: "Course", sports: "Sport",
    puzzle: "Réflexion", adventure: "Aventure", arcade: "Arcade"
  }
};

const CATEGORY_KEYS = {
  "אחר": "other",
  "אקשן": "action",
  "מרוצים": "racing",
  "מירוצים": "racing",
  "ספורט": "sports",
  "חשיבה": "puzzle",
  "הרפתקאות": "adventure",
  "ארקייד": "arcade"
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

const LANG_NAMES = {
  he: "עברית",
  en: "English",
  ar: "العربية",
  es: "Español",
  fr: "Français"
};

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
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  const arrow = $("#ctaArrow");
  if (arrow) arrow.textContent = rtl ? "←" : "→";
  updateLangButton();
  render();
}

function render() {
  const searchEl = $("#search");
  const query = (searchEl ? searchEl.value : "").trim().toLocaleLowerCase(lang);
  let visible = games.filter(g =>
    !query ||
    `${g.title} ${g.description || ""} ${categoryLabel(g.category)} ${g.category || ""}`
      .toLocaleLowerCase(lang)
      .includes(query)
  );
  if (filter === "featured") visible = visible.filter(g => g.featured);
  if (filter === "new") {
    visible = visible.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const gc = $("#gameCount");
  if (gc) gc.textContent = games.length;
  const vc = $("#visibleCount");
  if (vc) vc.textContent = `${visible.length} ${t("games")}`;

  const grid = $("#gamesGrid");
  if (!grid) return;

  if (!visible.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎮</div>
        <h3>${escapeHtml(games.length ? t("noResults") : t("noGames"))}</h3>
        <p>${escapeHtml(games.length ? t("noResultsDesc") : t("noGamesDesc"))}</p>
      </div>`;
    return;
  }

  grid.innerHTML = visible.map(g => `
    <article class="game-card">
      <div class="game-thumb" style="background-image:linear-gradient(0deg,#10132144,transparent),url('${safeCssUrl(g.banner)}')">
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
  `).join("");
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
  $("#playerTitle").textContent = game.title;
  $("#playerOpen").href = game.url;
  $("#gameFrame").src = game.url;
  $("#playerModal").hidden = false;
  updateFullscreenButton();

  setTimeout(() => {
    const shell = document.querySelector(".player-shell");
    enterFullscreen(shell).then(updateFullscreenButton).catch(() => {});
  }, 300);
}

function closeGame() {
  const finish = () => {
    $("#gameFrame").src = "about:blank";
    $("#playerModal").hidden = true;
    updateFullscreenButton();
  };
  if (document.fullscreenElement) {
    exitFullscreen().finally(finish);
  } else {
    finish();
  }
}

// Language menu
const langBtn = document.getElementById("langBtn");
const langList = document.getElementById("langList");
if (langBtn && langList) {
  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    langList.hidden = !langList.hidden;
  });
  langList.addEventListener("click", (e) => {
    const item = e.target.closest("[data-lang]");
    if (!item) return;
    applyLanguage(item.dataset.lang);
    langList.hidden = true;
  });
  document.addEventListener("click", () => {
    langList.hidden = true;
  });
}

// Fullscreen button
const fsBtn = document.getElementById("playerFullscreen");
if (fsBtn) {
  fsBtn.addEventListener("click", () => {
    const shell = document.querySelector(".player-shell");
    if (!document.fullscreenElement) {
      enterFullscreen(shell).then(updateFullscreenButton).catch(() => {});
    } else {
      exitFullscreen().then(updateFullscreenButton).catch(() => {});
    }
  });
}
document.addEventListener("fullscreenchange", updateFullscreenButton);
document.addEventListener("webkitfullscreenchange", updateFullscreenButton);

$("#search")?.addEventListener("input", render);
$("#filters")?.addEventListener("click", (e) => {
  const button = e.target.closest("[data-filter]");
  if (!button) return;
  filter = button.dataset.filter;
  $("#filters").querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button));
  render();
});
$("#gamesGrid")?.addEventListener("click", (e) => {
  const button = e.target.closest("[data-play]");
  if (button) playGame(button.dataset.play);
});
$("#playerClose")?.addEventListener("click", closeGame);
$("#playerModal")?.addEventListener("click", (e) => {
  if (e.target === $("#playerModal")) closeGame();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#playerModal") && !$("#playerModal").hidden) {
    closeGame();
  }
});

applyLanguage(lang);
