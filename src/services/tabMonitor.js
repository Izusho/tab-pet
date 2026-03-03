import { loadPetData, savePetData } from "../models/petStorage.js";
// ★タスクFの報酬マネージャーをインポート
import { RewardManager } from "./rewardManager.js";

// 気分の悪化・改善を判定するためのレベル定義（数字が大きいほど危険）
const MOOD_LEVELS = {
  happy: 0,
  sad: 1,
  sick: 2,
  danger: 3,
};

export const TabMonitor = {
  getTabCount: async () => {
    const tabs = await chrome.tabs.query({ windowType: "normal" });
    const normalTabs = tabs.filter((tab) => !tab.incognito);
    return normalTabs.length;
  },

  calculateMood: (tabCount) => {
    if (tabCount >= 30) return "danger";
    if (tabCount >= 20) return "sick";
    if (tabCount >= 10) return "sad";
    return "happy";
  },

  handleTabChange: async () => {
    const currentCount = await TabMonitor.getTabCount();
    const newMood = TabMonitor.calculateMood(currentCount);

    try {
      const currentPetData = await loadPetData();
      const oldMood = currentPetData.status.mood;

      // 🌟 【衝突回避】気分が変化した「瞬間」だけ処理を行う
      if (oldMood !== newMood) {
        currentPetData.status.mood = newMood;
        await savePetData(currentPetData);

        const oldLevel = MOOD_LEVELS[oldMood];
        const newLevel = MOOD_LEVELS[newMood];

        // 🔽 タスクFとの連携：状態の変化に応じてアクションをトリガー
        if (newLevel > oldLevel) {
          // 状態が悪化した場合（例: happy -> sad, sick -> danger）
          if (newMood === "danger" || newMood === "sick") {
            console.log("⚠️ 警告レベルに達しました！");
            await RewardManager.playWarningSound();
          }
        } else if (newLevel < oldLevel) {
          // 状態が改善（タブが整理された）場合（例: danger -> happy）
          console.log("✨ タブが整理され、ペットが回復しました！");
          await RewardManager.grantLevelUpReward();

          // ※もし一定数タブを消したらおやつをあげる等の条件があれば、
          // ここで await RewardManager.grantSnack(); を呼ぶことも可能です。
        }
      }
    } catch (error) {
      console.error("[TabMonitor] データ保存または報酬連携エラー:", error);
    }

    // タスクD(UI)へのメッセージ送信
    try {
      chrome.runtime
        .sendMessage({
          action: "UPDATE_STATE",
          payload: { tabCount: currentCount, mood: newMood },
        })
        .catch(() => {});
    } catch (e) {
      console.error("[TabMonitor] メッセージ送信エラー:", e);
    }
  },
};
