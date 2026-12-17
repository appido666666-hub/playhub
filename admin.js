import { unzipSync } from "https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js";

const $ = (s) => document.querySelector(s);
let auth = null;
const API = "https://api.github.com";

const headers = () => ({
  Authorization: `Bearer ${auth.token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28"
});

const status = (msg, error = false) => {
  const el = $("#status");
  el.textContent = msg;
  el.className = "admin-status " + (error ? "error" : "ok");
};

const globalStatus = (msg, error = false) => {
  const el = $("#globalStatus");
  el.textContent = msg;
  el.className = "admin-status " + (error ? "error" : "ok");
};

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const safeId = s => String(s || "game").normalize("NFKD").toLowerCase()
  .replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "game";

function b64(bytes) {
  let out = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step)
    out += String.fromCharCode(...bytes.subarray(i, i + step));
  return btoa(out);
}

function utf8b64(text) {
  return b64(new TextEncoder().encode(text));
}

async function gh(path, options = {}) {
  const r = await fetch(API + path, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });
  const data = await r.json().catch(() => ({ message: "GitHub returned an invalid response" }));
  if (!r.ok) {
    const err = new Error(data.message || `GitHub API error ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return data;
}

function repoPath(path) {
  return `/repos/${encodeURIComponent(auth.owner)}/${encodeURIComponent(auth.repo)}/${path}`;
}

async function getFile(path) {
  try {
    return await gh(repoPath(`contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(auth.branch)}`));
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

async function putFile(path, bytes, message) {
  const old = await getFile(path);
  const body = { message, content: b64(bytes), branch: auth.branch };
  if (old?.sha) body.sha = old.sha;
  return gh(repoPath(`contents/${path.split("/").map(encodeURIComponent).join("/")}`), {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}

async function readCatalog() {
  const file = await getFile("games.js");
  if (!file) throw new Error("לא נמצא games.js במאגר. ודא שהעלית את כל קובצי PLAYHUB.");
  const raw = atob(file.content.replace(/\s/g, ""));
  const decoded = new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0)));
  const match = decoded.match(/window\.PLAYHUB_GAMES\s*=\s*(\[[\s\S]*\])\s*;?/);
  if (!match) throw new Error("לא הצלחתי לקרוא את רשימת המשחקים מ-games.js");
  const games = JSON.parse(match[1]);
  return { games, sha: file.sha };
}

async function writeCatalog(games) {
  const content = `window.PLAYHUB_GAMES = ${JSON.stringify(games, null, 2)};\n`;
  await putFile("games.js", new TextEncoder().encode(content), "Update PLAYHUB games catalog");
}

function findIndex(files) {
  const exact = files.find(f => f.path.toLowerCase() === "index.html");
  if (exact) return exact;
  return files.find(f => f.path.toLowerCase().endsWith("/index.html"));
}

async function loadGames() {
  const list = $("#gameList");
  try {
    const { games } = await readCatalog();
    if (!games.length) {
      list.innerHTML = "אין משחקים עדיין.";
      return;
    }
    list.innerHTML = games.map(g => `
      <div class="game-row">
        <div>
          <strong>${esc(g.title)}</strong>
          <span class="small"> — ${esc(g.category || "אחר")}${g.featured ? " ⭐" : ""}</span>
        </div>
        <div class="actions">
          <button class="btn-edit" data-edit="${esc(g.id)}">ערוך</button>
          <button class="btn-delete" data-delete="${esc(g.id)}">מחק</button>
        </div>
      </div>
    `).join("");
  } catch (e) {
    list.innerHTML = `<span style="color:#ff9b9b">${esc(e.message)}</span>`;
  }
}

async function connect() {
  const owner = $("#owner").value.trim();
  const repo = $("#repo").value.trim();
  const token = $("#token").value.trim();
  if (!owner || !repo || !token) throw new Error("יש למלא Owner, Repository ו-Token.");
  auth = { owner, repo, token, branch: "main" };
  // בדיקה בסיסית
  await gh(repoPath(""));
  $("#connectSection").classList.add("hidden");
  $("#managerSection").classList.remove("hidden");
  $("#repoInfo").textContent = `מחובר ל-${owner}/${repo} (branch: ${auth.branch}). המפתח נשמר בזיכרון של הלשונית בלבד.`;
  await loadGames();
  globalStatus("התחברת בהצלחה. אפשר להעלות ולערוך משחקים.");
}

$("#connectBtn").addEventListener("click", async () => {
  try {
    globalStatus("בודק הרשאות GitHub…");
    await connect();
  } catch (e) {
    auth = null;
    globalStatus(e.message, true);
  }
});

// ---- העלאת משחק חדש ----
$("#uploadForm").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = $("#uploadBtn");
  btn.disabled = true;
  try {
    const title = $("#title").value.trim();
    const zip = $("#gameZip").files[0];
    const banner = $("#banner").files[0];
    if (!title || !zip || !banner) throw new Error("חובה לבחור שם, ZIP ובאנר.");
    if (zip.size > 50 * 1024 * 1024) throw new Error("קובץ ה-ZIP גדול מ-50MB.");
    if (!["image/png", "image/jpeg", "image/webp"].includes(banner.type) || banner.size > 5 * 1024 * 1024)
      throw new Error("הבאנר חייב להיות PNG/JPG/WEBP עד 5MB.");

    status("פותח ובודק את קובץ המשחק…");
    const unzipped = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    const entries = Object.entries(unzipped).filter(([p, v]) => !p.endsWith("/") && v instanceof Uint8Array);
    if (!entries.length || entries.length > 500) throw new Error("ה-ZIP חייב להכיל בין 1 ל-500 קבצים.");

    let total = 0;
    const files = [];
    for (const [rawPath, data] of entries) {
      const path = rawPath.replace(/\\/g, "/");
      if (path.startsWith("/") || path.split("/").some(x => !x || x === "." || x === ".."))
        throw new Error("נמצא נתיב לא בטוח בתוך ה-ZIP.");
      total += data.length;
      if (total > 80 * 1024 * 1024) throw new Error("המשחק גדול מדי לאחר חילוץ.");
      files.push({ path, data });
    }

    const index = findIndex(files);
    if (!index) throw new Error("לא נמצא index.html בתוך ה-ZIP.");
    const prefix = index.path.toLowerCase() === "index.html" ? "" : index.path.slice(0, -"index.html".length);
    const selected = prefix ? files.filter(f => f.path.startsWith(prefix)) : files;
    const indexPath = index.path.slice(prefix.length);

    const id = `${safeId(title)}-${crypto.randomUUID().slice(0, 8)}`;
    const { games } = await readCatalog();
    const bannerExt = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[banner.type];
    const bannerPath = `games/${id}/banner.${bannerExt}`;
    const updated = {
      id,
      title,
      description: $("#description").value.trim().slice(0, 180),
      category: $("#category").value,
      featured: $("#featured").checked,
      banner: bannerPath,
      url: `games/${id}/${prefix}${indexPath}`,
      createdAt: new Date().toISOString()
    };

    for (let i = 0; i < selected.length; i++) {
      const f = selected[i];
      const path = `games/${id}/${f.path}`;
      status(`מעלה קובץ ${i + 1} מתוך ${selected.length}: ${f.path}`);
      await putFile(path, f.data, `Add ${title}: ${f.path}`);
    }

    status("מעלה באנר…");
    await putFile(bannerPath, new Uint8Array(await banner.arrayBuffer()), `Add ${title} banner`);

    status("מעדכן את קטלוג המשחקים…");
    games.unshift(updated);
    await writeCatalog(games);

    $("#uploadForm").reset();
    status("המשחק הועלה בהצלחה!");
    await loadGames();
  } catch (err) {
    status(err.message || "ההעלאה נכשלה.", true);
  } finally {
    btn.disabled = false;
  }
});

// ---- מחיקה ----
async function deleteGameFiles(id) {
  const ref = await gh(repoPath(`git/ref/heads/${encodeURIComponent(auth.branch)}`));
  const commit = await gh(repoPath(`git/commits/${ref.object.sha}`));
  const tree = await gh(repoPath(`git/trees/${commit.tree.sha}?recursive=1`));
  if (tree.truncated) throw new Error("מאגר הקבצים גדול מדי למחיקה אוטומטית. אפשר להסיר את המשחק מהקטלוג ולמחוק את התיקייה ידנית ב-GitHub.");
  const prefix = `games/${id}/`;
  const remove = tree.tree.filter(x => x.path.startsWith(prefix));
  if (!remove.length) return;
  const newTree = await gh(repoPath("git/trees"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: remove.map(x => ({ path: x.path, mode: x.mode, type: x.type, sha: null }))
    })
  });
  const newCommit = await gh(repoPath("git/commits"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: `Delete PLAYHUB game ${id}`,
      tree: newTree.sha,
      parents: [ref.object.sha]
    })
  });
  await gh(repoPath(`git/refs/heads/${encodeURIComponent(auth.branch)}`), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sha: newCommit.sha })
  });
}

// ---- עריכה + מחיקה (אירועים) ----
$("#gameList").addEventListener("click", async e => {
  const editId = e.target?.dataset?.edit;
  const deleteId = e.target?.dataset?.delete;

  // מחיקה
  if (deleteId) {
    if (!confirm("למחוק את המשחק ואת כל הקבצים שלו ממאגר GitHub?")) return;
    const button = e.target;
    button.disabled = true;
    try {
      const { games } = await readCatalog();
      await deleteGameFiles(deleteId);
      await writeCatalog(games.filter(g => g.id !== deleteId));
      status("המשחק וכל הקבצים שלו נמחקו מהאתר ומהמאגר.");
      await loadGames();
      $("#editSection").classList.add("hidden");
    } catch (err) {
      status(err.message, true);
    } finally {
      button.disabled = false;
    }
    return;
  }

  // עריכה
  if (editId) {
    try {
      const { games } = await readCatalog();
      const game = games.find(g => g.id === editId);
      if (!game) throw new Error("המשחק לא נמצא.");
      $("#editId").value = game.id;
      $("#editTitle").value = game.title || "";
      $("#editDescription").value = game.description || "";
      $("#editCategory").value = game.category || "אחר";
      $("#editFeatured").checked = !!game.featured;
      $("#editSection").classList.remove("hidden");
      $("#editSection").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      status(err.message, true);
    }
  }
});

// שמירת עריכה
$("#editForm").addEventListener("submit", async e => {
  e.preventDefault();
  const id = $("#editId").value;
  try {
    const { games } = await readCatalog();
    const idx = games.findIndex(g => g.id === id);
    if (idx === -1) throw new Error("המשחק לא נמצא.");
    games[idx].title = $("#editTitle").value.trim();
    games[idx].description = $("#editDescription").value.trim().slice(0, 180);
    games[idx].category = $("#editCategory").value;
    games[idx].featured = $("#editFeatured").checked;
    status("שומר שינויים…");
    await writeCatalog(games);
    status("השינויים נשמרו בהצלחה!");
    $("#editSection").classList.add("hidden");
    await loadGames();
  } catch (err) {
    status(err.message, true);
  }
});

$("#cancelEditBtn").addEventListener("click", () => {
  $("#editSection").classList.add("hidden");
});

$("#logoutBtn").addEventListener("click", () => {
  auth = null;
  $("#token").value = "";
  $("#managerSection").classList.add("hidden");
  $("#connectSection").classList.remove("hidden");
  globalStatus("התנתקת. מומלץ גם לבטל את המפתח ב-GitHub אם השתמשת במחשב ציבורי.");
});
