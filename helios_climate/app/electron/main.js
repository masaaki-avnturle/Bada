/*
 * main.js — Helios Climate (ヘリオス永遠気候予測) の Electron ラッパー
 *          (Windows 10/11 EXE / Linux AppImage・deb・tar.gz)
 *
 * アプリ本体は www/index.html に自己完結しています。通信先は
 * Open-Meteo (気象) と NOAA SWPC (宇宙天気) の公開 API だけです。
 * 外部リンクは OS の既定ブラウザで開きます。
 */
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

function indexPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "www", "index.html")
    : path.join(__dirname, "..", "www", "index.html");
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 900,
    backgroundColor: "#0b0b0b",
    title: "Helios Climate — ヘリオス永遠気候予測",
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); }
  });
  win.loadFile(indexPath());
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
