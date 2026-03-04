// src/background.js
import { TabMonitor } from "./services/tabMonitor.js";

console.log(" TabPet: バックグラウンド処理が起動しました！");

// 拡張機能がインストール・更新された時
chrome.runtime.onInstalled.addListener(() => {
  console.log("TabPetの初期化を実行します...");
  TabMonitor.handleTabChange();
});

// 新しいタブが開かれた時
chrome.tabs.onCreated.addListener((tab) => {
  console.log(" タブが開かれました [ID:", tab.id, "]");
  TabMonitor.handleTabChange();
});

// タブが閉じられた時
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  console.log(" タブが閉じられました [ID:", tabId, "]");
  TabMonitor.handleTabChange();
});
