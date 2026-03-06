// src/background.js

// 👇 【修正】import はすべてファイルの「一番上」にまとめる！
import { TabMonitor } from "./services/tabMonitor.js";
import { loadPetData, savePetData, addSnack } from "./models/petStorage.js";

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

// おやつ付与チェック用のアラーム（例：30分ごとにチェック）
chrome.alarms.create("checkReward", { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "checkReward") {
    const data = await loadPetData();

    // ペットが「happy」状態ならおやつを1つプレゼント
    if (data.status.mood === "happy") {
      await addSnack(1);

      // ユーザーに通知（任意）
      if (data.status.level < 5) {
        chrome.notifications.create({
          type: "basic",
          iconUrl: "assets/images/snack.png",
          title: "タブペットからのプレゼント",
          message:
            "タブをきれいに保ってくれてありがとう！おやつを1つ見つけたよ。",
        });
      }
    }
  }
});
