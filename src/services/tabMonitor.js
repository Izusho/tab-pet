// src/services/tabMonitor.js

import { loadPetData, savePetData } from "../models/petStorage.js";
import { RewardManager } from "./rewardManager.js";
// 👇 【追加】タスクCのSettingsLayerを読み込む
import { SettingsLayer } from "../models/settingsLayer.js";

const settings = new SettingsLayer();

const MOOD_LEVELS = { happy: 0, sad: 1, sick: 2, danger: 3 };

export const TabMonitor = {
  getTabCount: async () => {
    const tabs = await chrome.tabs.query({ windowType: "normal" });
    const normalTabs = tabs.filter((tab) => !tab.incognito);
    return normalTabs.length;
  },

  // 👇 【変更】引数にしきい値(thresholds)を受け取るようにする
  calculateMood: (tabCount, thresholds) => {
    // ユーザーが設定した値に基づいて判定する！
    // (設定側の weak は、ペットの感情状態 sick と同じ意味として扱う)
    if (tabCount >= thresholds.danger) return "danger";
    if (tabCount >= thresholds.weak) return "sick";
    if (tabCount >= thresholds.sad) return "sad";
    return "happy";
  },

  handleTabChange: async () => {
    const currentCount = await TabMonitor.getTabCount();

    // 👇 【追加】判定の直前に、最新のユーザー設定を読み込む！
    const currentSettings = await settings.getAll();
    const thresholds = currentSettings.threshold;

    // 読み込んだしきい値を渡して感情を計算
    const newMood = TabMonitor.calculateMood(currentCount, thresholds);

    try {
      const currentPetData = await loadPetData();
      const oldMood = currentPetData.status.mood;

      if (oldMood !== newMood) {
        currentPetData.status.mood = newMood;
        await savePetData(currentPetData);

        const oldLevel = MOOD_LEVELS[oldMood];
        const newLevel = MOOD_LEVELS[newMood];

        // 状態の変化に応じたアクション (RewardManager等)
        if (newLevel > oldLevel) {
          if (newMood === "danger" || newMood === "sick") {
            await RewardManager.playWarningSound();

            // 👇 【タスクGで追加】Webページ(content.js)への警告指示
            // 共通のデスクトップ通知関数 (フォールバック用)
            const showFallbackNotification = () => {
              if (currentSettings.behavior.notificationsEnabled) {
                chrome.notifications.create({
                  type: "basic",
                  iconUrl: "/assets/images/icon-128.png",
                  title: "タブペット警告！",
                  message: `タブが${currentCount}個になりました。ペットが苦しんでいます！`,
                  priority: 2,
                });
              }
            };

            // ① 現在開いているアクティブなタブを取得してメッセージを送る
            const activeTabs = await chrome.tabs.query({
              active: true,
              currentWindow: true,
            });

            if (activeTabs[0]) {
              chrome.tabs
                .sendMessage(activeTabs[0].id, {
                  action: "SHOW_ALERT",
                  payload: { mood: newMood, tabCount: currentCount },
                })
                .catch(() => {
                  // コンテンツスクリプトが動作しないページ（chrome://等）では通知にフォールバック
                  showFallbackNotification();
                });
            } else {
              // アクティブタブがない場合も通知にフォールバック
              showFallbackNotification();
            }
          }
        } else if (newLevel < oldLevel) {
          await RewardManager.grantLevelUpReward();
        }
      }
    } catch (error) {
      console.error("[TabMonitor] データ保存連携エラー:", error);
    }

    try {
      chrome.runtime
        .sendMessage({
          action: "UPDATE_STATE",
          payload: { tabCount: currentCount, mood: newMood },
        })
        .catch(() => { });
    } catch (e) {
      console.error("[TabMonitor] メッセージ送信エラー:", e);
    }
  },
};
