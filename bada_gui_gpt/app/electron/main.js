/*
 * main.js — Bada GUI GPT "Bifröst" の Electron ラッパー
 *          (Windows 10/11 EXE / Ubuntu AppImage・deb)
 *
 * アプリ本体は www/index.html に完全自己完結しています
 * (zone:// chat + FileMaker + BadaMostik 20 システム + 全 Bada アプリのシェル + 音声 + Ω-Telepathy
 *  + 位相量子回路 + 隠喩)。ここではデスクトップウィンドウとして読み込むだけで、
 * 外部リンクは OS の既定ブラウザへ渡します。chat の履歴と台帳は localStorage
 * (Electron の userData 配下) に永続化されます。
 * 音声認識 (Web Speech API) は Electron では動かないことがあります。
 */
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");

function indexPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "www", "index.html")
    : path.join(__dirname, "..", "www", "index.html");
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    backgroundColor: "#0b0e14",
    title: "Bada GUI GPT — Bifröst",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js")
    }
  });
  win.setMenuBarVisibility(false);

  /* アプリは自己完結。new-window / 外部遷移は既定ブラウザへ委譲または抑止 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) { shell.openExternal(url); }
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) e.preventDefault();
  });

  /* Asgard OS: ローカルブリッジ Yggdrasilのトークン (~/.cache/bifrost/token) があれば渡す。
     コマンドライン引数の zone:// URL (スキームハンドラ) もアプリへ届ける。 */
  const hash = [];
  try {
    const cache = process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
    const token = fs.readFileSync(path.join(cache, "bifrost", "token"), "utf8").trim();
    if (/^[A-Za-z0-9_-]+$/.test(token)) hash.push("bridge=" + token);
  } catch (e) { /* ブリッジ無し (Windows / 通常の Ubuntu) */ }
  const zone = process.argv.find((a) => /^zone:\/\//.test(a));
  if (zone) hash.push("zone=" + encodeURIComponent(zone));
  win.loadFile(indexPath(), hash.length ? { hash: hash.join("&") } : undefined);
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
