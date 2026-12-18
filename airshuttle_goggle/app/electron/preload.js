/*
 * preload.js — エアシャトル・ゴーグル (AirShuttle Goggle)
 *
 * アプリ本体 (www/index.html) は依存ゼロの自己完結 HTML です。
 * 番組録画の「画面 / ウィンドウの取り込み」にだけ Electron の
 * desktopCapturer が必要なので、その一覧取得だけを公開します
 * (contextIsolation は有効のまま。Node API は渡しません)。
 */
"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("airshuttle", {
  desktop: true,
  platform: process.platform,
  sources: () => ipcRenderer.invoke("capture-sources")
});
