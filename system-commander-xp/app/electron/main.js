/*
 * main.js — Bada Boot Center の Electron ラッパー
 *          (Windows 10/11 EXE / Ubuntu AppImage・deb)
 *
 * アプリ本体は www/index.html に完全自己完結しています
 * (Bifröst ランチャー: bada://sysco 量子重ね合わせ / bada://penrose
 *  ペンローズ図式 / bada://patchguarde 実ディスク不具合ガード + 量子封緘 を
 *  Blob の iframe で隔離起動して結合)。ここではデスクトップウィンドウとして
 * 読み込むだけで、外部リンクは OS の既定ブラウザへ渡します。
 * 状態 (入力内容など) は localStorage (Electron の userData 配下) に残ります。
 */
const { app, BrowserWindow, shell, session } = require("electron");
const path = require("path");

function indexPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "www", "index.html")
    : path.join(__dirname, "..", "www", "index.html");
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 900,
    backgroundColor: "#04060a",
    title: "Bada Boot Center",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js")
    }
  });
  win.setMenuBarVisibility(false);

  /* 合い言葉の音声モード: マイク許可のみ自動許可 */
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(permission === "media");
  });

  /* アプリは自己完結。blob: の iframe は内部で許可、http(s) は既定ブラウザへ委譲 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) { shell.openExternal(url); }
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://") && !url.startsWith("blob:")) e.preventDefault();
  });

  win.loadFile(indexPath());
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
