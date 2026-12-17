
import { unzipSync } from "https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js";

// PLAYHUB admin panel
// The GitHub token is kept only in memory and is never saved to localStorage.

const $ = (selector) => document.querySelector(selector);
const API = "https://api.github.com";
let auth = null;

const headers = () => {
  if (!auth?.token) throw new Error("צריך להתחבר ל-GitHub לפני ביצוע הפעולה.");
  return {
    Authorization: `Bearer ${auth.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
};

function setStatus(elementSelector, message, isError = false) {
  const element = $(elementSelector);
  if (!element) return;
  element.textContent = message;
  element.className = "admin-status " + (isError ? "error" : "ok");
}

const status = (message, isError = false) => setStatus("#status", message, isError);
const globalStatus = (message, isError = false) => setStatus("#globalStatus", message, isError);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function safeId(value) {
  return String(value || "game").normalize("NFKD").toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "game";
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function repositoryPath(path) {
  if (!auth) throw new Error("אין חיבור פעיל ל-GitHub.");
  return `/repos/${encodeURIComponent(auth.owner)}/${encodeURIComponent(auth.repo)}/${path}`;
}

async function githubRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      ...options,
      headers: { ...headers(), ...(options.headers || {}) }
    });
  } catch (error) {
    const detail = error?.message ? ` (${error.message})` : "";
    throw new Error(
      "לא ניתן ליצור קשר עם GitHub API. בדוק את חיבור האינטרנט, תוספי הדפדפן ונסה לרענן את העמוד." + detail
    );
  }

  const responseText = await response.text();
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText.slice(0, 300) };
    }
  }

  if (!response.ok) {
    const error = new Error(data.message || `GitHub API error ${response.status}`);
    error.status = response.status;
    if (response.status === 401) error.message = "הטוקן לא תקין או שפג תוקפו. צור טוקן חדש.";
    if (response.status === 403) error.message = "ל-GitHub אין הרשאה לבצע את הפעולה. בדוק שלטוקן יש Contents: Read and write.";
    if (response.status === 404) error.message = "המאגר או הקובץ לא נמצאו. בדוק את שם המשתמש, שם המאגר והענף.";
    if (response.status === 409) error.message = "המאגר השתנה במקביל. רענן את העמוד ונסה שוב.";
    throw error;
  }
  return data;
}

async function getFile(path) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  try {
    return await githubRequest(
      repositoryPath(`contents/${encodedPath}?ref=${encodeURIComponent(auth.branch)}`)
    );
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function putFile(path, bytes, message) {
  const existing = await getFile(path);
  const body = {
    message,
    content: bytesToBase64(bytes),
    branch: auth.branch
  };
  if (existing?.sha) body.sha = existing.sha;

  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return githubRequest(repositoryPath(`contents/${encodedPath}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

async function readCatalog() {
  const file = await getFile("games.js");
  if (!file) {
    throw new Error("לא נמצא games.js במאגר. ודא שקובץ הקטלוג קיים בענף main.");
  }
  if (!file.content) {
    throw new Error("GitHub לא החזיר את תוכן games.js. בדוק את גודל הקובץ.");
  }

  const binary = atob(file.content.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const decoded = new TextDecoder("utf-8").decode(bytes);
  const match = decoded.match(/window\.PLAYHUB_GAMES\s*=\s*(\[[\s\S]*\])\s*;?/);
  if (!match) throw new Error("לא הצלחתי לקרוא את רשימת המשחקים מתוך games.js.");

  const games = JSON.parse(match[1]);
  if (!Array.isArray(games)) throw new Error("הנתון PLAYHUB_GAMES חייב להיות מערך.");
  return { games, sha: file.sha };
}

async function writeCatalog(games) {
  const content = `window.PLAYHUB_GAMES = ${JSON.stringify(games, null, 2)};\n`;
  await putFile("games.js", new TextEncoder().encode(content), "Update PLAYHUB games catalog");
}

function findIndex(files) {
  return files.find((file) => file.path.toLowerCase() === "index.html") ||
    files.find((file) => file.path.toLowerCase().endsWith("/index.html"));
}

async function loadGames() {
  const list = $("#gameList");
  if (!list) return;

  list.textContent = "טוען משחקים…";
  try {
    const { games } = await readCatalog();
    if (!games.length) {
      list.textContent = "אין משחקים עדיין.";
      return;
    }

    list.innerHTML = games.map((game) => `
      <div class="game-row">
        <div>
          <strong>${escapeHTML(game.title)}</strong>
          <span class="small"> — ${escapeHTML(game.category || "אחר")}${game.featured ? " ⭐" : ""}</span>
        </div>
        <div class="actions">
          <button type="button" class="btn-edit" data-edit="${escapeHTML(game.id)}">ערוך</button>
          <button type="button" class="btn-delete" data-delete="${escapeHTML(game.id)}">מחק</button>
        </div>
      </div>
    `).join("");
  } catch (error) {
    list.textContent = error.message || "טעינת המשחקים נכשלה.";
  }
}

async function connect() {
  const owner = $("#owner")?.value.trim();
  const repo = $("#repo")?.value.trim();
  const token = $("#token")?.value.trim();

  if (!owner || !repo || !token) {
    throw new Error("יש למלא שם משתמש (Owner), שם מאגר (Repository) וטוקן.");
  }

  auth = { owner, repo, token, branch: "main" };
  await githubRequest(repositoryPath(""));

  $("#connectSection")?.classList.add("hidden");
  $("#managerSection")?.classList.remove("hidden");
  const repoInfo = $("#repoInfo");
  if (repoInfo) {
    repoInfo.textContent = `מחובר ל-${owner}/${repo} (branch: ${auth.branch}). הטוקן נשמר בזיכרון הלשונית בלבד.`;
  }

  await loadGames();
  globalStatus("התחברת בהצלחה ל-GitHub.");
}

$("#connectBtn")?.addEventListener("click", async () => {
  const button = $("#connectBtn");
  if (button) button.disabled = true;
  globalStatus("בודק חיבור והרשאות GitHub…");
  try {
    await connect();
  } catch (error) {
    auth = null;
    globalStatus(error.message || "ההתחברות נכשלה.", true);
  } finally {
    if (button) button.disabled = false;
  }
});

// Upload a new game from a ZIP file and a banner image.
$("#uploadForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("#uploadBtn");
  if (button) button.disabled = true;

  try {
    if (!auth) throw new Error("צריך להתחבר ל-GitHub קודם.");
    const title = $("#title")?.value.trim();
    const zip = $("#gameZip")?.files?.[0];
    const banner = $("#banner")?.files?.[0];

    if (!title || !zip || !banner) throw new Error("חובה לבחור שם למשחק, קובץ ZIP ובאנר.");
    if (zip.size > 50 * 1024 * 1024) throw new Error("קובץ ה-ZIP גדול מ-50MB.");
    if (!["image/png", "image/jpeg", "image/webp"].includes(banner.type) || banner.size > 5 * 1024 * 1024) {
      throw new Error("הבאנר חייב להיות PNG, JPG או WEBP ובגודל עד 5MB.");
    }

    status("פותח ובודק את קובץ המשחק…");
    const unzipped = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    const entries = Object.entries(unzipped).filter(([path, data]) => !path.endsWith("/") && data instanceof Uint8Array);
    if (!entries.length || entries.length > 500) {
      throw new Error("קובץ ה-ZIP חייב להכיל בין קובץ אחד ל-500 קבצים.");
    }

    let totalSize = 0;
    const files = [];
    for (const [rawPath, data] of entries) {
      const path = rawPath.replace(/\\/g, "/");
      const segments = path.split("/");
      if (path.startsWith("/") || segments.some((part) => !part || part === "." || part === "..")) {
        throw new Error("נמצא נתיב לא בטוח בתוך קובץ ה-ZIP.");
      }
      totalSize += data.length;
      if (totalSize > 80 * 1024 * 1024) throw new Error("המשחק גדול מדי לאחר חילוץ (מעל 80MB).");
      files.push({ path, data });
    }

    const indexFile = findIndex(files);
    if (!indexFile) throw new Error("לא נמצא index.html בתוך קובץ ה-ZIP.");

    const prefix = indexFile.path.toLowerCase() === "index.html"
      ? ""
      : indexFile.path.slice(0, -"index.html".length);
    const selectedFiles = prefix ? files.filter((file) => file.path.startsWith(prefix)) : files;
    const indexRelativePath = indexFile.path.slice(prefix.length);

    const id = `${safeId(title)}-${crypto.randomUUID().slice(0, 8)}`;
    const { games } = await readCatalog();
    const bannerExtension = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[banner.type];
    const bannerPath = `games/${id}/banner.${bannerExtension}`;
    const newGame = {
      id,
      title,
      description: $("#description")?.value.trim().slice(0, 180) || "",
      category: $("#category")?.value || "אחר",
      featured: Boolean($("#featured")?.checked),
      banner: bannerPath,
      url: `games/${id}/${prefix}${indexRelativePath}`,
      createdAt: new Date().toISOString()
    };

    for (let index = 0; index < selectedFiles.length; index++) {
      const file = selectedFiles[index];
      const destination = `games/${id}/${file.path}`;
      status(`מעלה קובץ ${index + 1} מתוך ${selectedFiles.length}: ${file.path}`);
      await putFile(destination, file.data, `Add ${title}: ${file.path}`);
    }

    status("מעלה באנר…");
    await putFile(bannerPath, new Uint8Array(await banner.arrayBuffer()), `Add ${title} banner`);

    status("מעדכן את קטלוג המשחקים…");
    games.unshift(newGame);
    await writeCatalog(games);

    $("#uploadForm")?.reset();
    status("המשחק הועלה בהצלחה!");
    await loadGames();
  } catch (error) {
    status(error.message || "העלאת המשחק נכשלה.", true);
  } finally {
    if (button) button.disabled = false;
  }
});

async function deleteGameFiles(gameId) {
  const reference = await githubRequest(repositoryPath(`git/ref/heads/${encodeURIComponent(auth.branch)}`));
  const commit = await githubRequest(repositoryPath(`git/commits/${reference.object.sha}`));
  const tree = await githubRequest(repositoryPath(`git/trees/${commit.tree.sha}?recursive=1`));

  if (tree.truncated) {
    throw new Error("מאגר הקבצים גדול מדי למחיקה אוטומטית. אפשר להסיר את המשחק מהקטלוג ולמחוק את התיקייה ידנית ב-GitHub.");
  }

  const folderPrefix = `games/${gameId}/`;
  const filesToRemove = tree.tree.filter((item) => item.path.startsWith(folderPrefix));
  if (!filesToRemove.length) return;

  const newTree = await githubRequest(repositoryPath("git/trees"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: filesToRemove.map((item) => ({
        path: item.path,
        mode: item.mode,
        type: item.type,
        sha: null
      }))
    })
  });

  const newCommit = await githubRequest(repositoryPath("git/commits"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Delete PLAYHUB game ${gameId}`,
      tree: newTree.sha,
      parents: [reference.object.sha]
    })
  });

  await githubRequest(repositoryPath(`git/refs/heads/${encodeURIComponent(auth.branch)}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sha: newCommit.sha })
  });
}

$("#gameList")?.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const editButton = target.closest("[data-edit]");
  const deleteButton = target.closest("[data-delete]");

  if (deleteButton) {
    const gameId = deleteButton.dataset.delete;
    if (!gameId || !confirm("למחוק את המשחק ואת כל הקבצים שלו ממאגר GitHub?")) return;
    deleteButton.disabled = true;
    try {
      const { games } = await readCatalog();
      await deleteGameFiles(gameId);
      await writeCatalog(games.filter((game) => game.id !== gameId));
      status("המשחק וכל הקבצים שלו נמחקו.");
      $("#editSection")?.classList.add("hidden");
      await loadGames();
    } catch (error) {
      status(error.message || "מחיקת המשחק נכשלה.", true);
    } finally {
      deleteButton.disabled = false;
    }
    return;
  }

  if (editButton) {
    try {
      const gameId = editButton.dataset.edit;
      const { games } = await readCatalog();
      const game = games.find((item) => item.id === gameId);
      if (!game) throw new Error("המשחק לא נמצא בקטלוג.");

      $("#editId").value = game.id;
      $("#editTitle").value = game.title || "";
      $("#editDescription").value = game.description || "";
      $("#editCategory").value = game.category || "אחר";
      $("#editFeatured").checked = Boolean(game.featured);
      $("#editSection")?.classList.remove("hidden");
      $("#editSection")?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      status(error.message || "לא ניתן לפתוח את פרטי המשחק.", true);
    }
  }
});

$("#editForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const saveButton = $("#editForm button[type='submit']");
  if (saveButton) saveButton.disabled = true;

  try {
    const gameId = $("#editId")?.value;
    const { games } = await readCatalog();
    const gameIndex = games.findIndex((game) => game.id === gameId);
    if (gameIndex === -1) throw new Error("המשחק לא נמצא בקטלוג.");

    const title = $("#editTitle")?.value.trim();
    if (!title) throw new Error("צריך להזין שם למשחק.");

    games[gameIndex].title = title;
    games[gameIndex].description = $("#editDescription")?.value.trim().slice(0, 180) || "";
    games[gameIndex].category = $("#editCategory")?.value || "אחר";
    games[gameIndex].featured = Boolean($("#editFeatured")?.checked);

    status("שומר שינויים…");
    await writeCatalog(games);
    status("השינויים נשמרו בהצלחה!");
    $("#editSection")?.classList.add("hidden");
    await loadGames();
  } catch (error) {
    status(error.message || "שמירת השינויים נכשלה.", true);
  } finally {
    if (saveButton) saveButton.disabled = false;
  }
});

$("#cancelEditBtn")?.addEventListener("click", () => {
  $("#editSection")?.classList.add("hidden");
});

$("#logoutBtn")?.addEventListener("click", () => {
  auth = null;
  const tokenInput = $("#token");
  if (tokenInput) tokenInput.value = "";
  $("#managerSection")?.classList.add("hidden");
  $("#connectSection")?.classList.remove("hidden");
  globalStatus("התנתקת. הטוקן נמחק מזיכרון הלשונית.");
});

