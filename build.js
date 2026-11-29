// update-games: scans the "games" folder and creates games.js (the list the website reads).
// Needs only Node.js. Run it by double-clicking update-games.bat after you add or change a game.
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const GAMES_DIR = path.join(ROOT, "games");
const OUT = path.join(ROOT, "games.js");
const KNOWN_CATEGORIES = ["אחר", "אקשן", "מרוצים", "ספורט", "חשיבה", "הרפתקאות", "ארקייד"];

// Finds every index.html inside a game folder and returns the one closest to the top.
function findIndex(dir, base = dir, depth = 0, found = []) {
  if (depth > 4) return found;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) { if (item.name !== "node_modules" && item.name !== ".git") findIndex(full, base, depth + 1, found); }
    else if (item.name.toLowerCase() === "index.html") found.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return found.sort((a, b) => a.split("/").length - b.split("/").length);
}
const urlPath = relative => relative.split("/").map(encodeURIComponent).join("/");
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); // Notepad may add a BOM

// Keep each game's original "added" date, so the "recently added" order stays stable.
let previous = {};
try {
  const text = fs.readFileSync(OUT, "utf8").replace(/^[^[]*/, "").replace(/;\s*$/, "");
  for (const g of JSON.parse(text)) previous[g.id] = g;
} catch {}

if (!fs.existsSync(GAMES_DIR)) fs.mkdirSync(GAMES_DIR);
const list = [];
let problems = 0;

for (const entry of fs.readdirSync(GAMES_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
  const id = entry.name;
  const folder = path.join(GAMES_DIR, id);
  const indexes = findIndex(folder);
  if (!indexes.length) { console.log(`[SKIPPED] games/${id}: no index.html inside. Is the game unzipped? (the folder must contain index.html)`); problems++; continue; }

  const jsonFile = path.join(folder, "game.json");
  let info = {};
  if (fs.existsSync(jsonFile)) {
    try { info = readJson(jsonFile); }
    catch { console.log(`[WARNING] games/${id}/game.json is not valid JSON (check commas and quotes). Using defaults.`); problems++; }
  } else {
    info = { title: id.replace(/[-_]+/g, " ").trim(), description: "", category: "אחר", featured: false };
    fs.writeFileSync(jsonFile, JSON.stringify(info, null, 2) + "\n");
    console.log(`[NEW] games/${id}: created game.json - open it in Notepad to set the title, description and category.`);
  }

  const bannerFile = fs.readdirSync(folder).find(name => /^banner\.(png|jpe?g|webp)$/i.test(name));
  if (!bannerFile) { console.log(`[NOTE] games/${id}: no banner image. Add a file named banner.png (or .jpg / .webp) to this folder.`); }
  const category = String(info.category || "אחר");
  if (!KNOWN_CATEGORIES.includes(category)) console.log(`[NOTE] games/${id}: category "${category}" is custom (it will not be translated). Known: ${KNOWN_CATEGORIES.join(", ")}`);

  list.push({
    id,
    title: String(info.title || id).slice(0, 60),
    description: String(info.description || "").slice(0, 180),
    category,
    featured: info.featured === true,
    banner: bannerFile ? `games/${encodeURIComponent(id)}/${encodeURIComponent(bannerFile)}` : "",
    url: `games/${encodeURIComponent(id)}/${urlPath(indexes[0])}`,
    createdAt: (previous[id] && previous[id].createdAt) || new Date().toISOString()
  });
}

list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
fs.writeFileSync(OUT, "window.PLAYHUB_GAMES = " + JSON.stringify(list, null, 2) + ";\n");
console.log(`\nDone: ${list.length} game(s) in games.js${problems ? ` (${problems} problem(s) above)` : ""}.`);
