// src/popup.js
import { SettingsLayer } from "./models/settingsLayer.js"; // タスクH: 設定管理
import { loadPetData, feedPet } from "./models/petStorage.js"; // タスクI: ペットデータ

const settings = new SettingsLayer();

// ==========================================
// 1. 画面の要素（HTML）を取得
// ==========================================
const elements = {
  currentTabCount: document.getElementById("current-tab-count"),
  bubbleTabCount: document.getElementById("bubble-tab-count"),
  petImage: document.getElementById("pet-image"),
  healthBar: document.getElementById("health-bar"),
  petMessage: document.getElementById("pet-message"),
  tipText: document.getElementById("tip-text"), // タスクH用
  snackCount: document.getElementById("snack-count"), // タスクI用
  petLevel: document.getElementById("pet-level"), // タスクI用
  feedBtn: document.getElementById("feed-button"), // タスクI用
};

// 🐾 状態に応じた設定
const MOOD_CONFIG = {
  happy: {
    image: "../assets/images/pet-happy.png",
    adultImage: "../assets/images/pet-adult.png", // タスクI: 進化
    color: "#4caf50",
    barWidth: "100%",
    message: "今日も頑張ろうね！",
  },
  sad: {
    image: "../assets/images/pet-sad.png",
    color: "#ffeb3b",
    barWidth: "70%",
    message: "ちょっとタブが多くなってきたかも…",
  },
  sick: {
    image: "../assets/images/pet-sick.png",
    color: "#ff9800",
    barWidth: "40%",
    message: "うぅ…タブが重くて苦しいよぅ…",
  },
  danger: {
    image: "../assets/images/pet-danger.png",
    color: "#f44336",
    barWidth: "10%",
    message: "もう限界…タブを閉じてお願い！",
  },
};

// ==========================================
// 2. UIを更新するメイン関数
// ==========================================
async function updateUI(tabCount, mood) {
  const data = await loadPetData();
  const config = MOOD_CONFIG[mood] || MOOD_CONFIG.happy;
  
  // タブ数の更新
  if (elements.currentTabCount) elements.currentTabCount.textContent = tabCount;
  if (elements.bubbleTabCount) elements.bubbleTabCount.textContent = tabCount;
  
  // ペットの見た目更新（タスクI: 進化ロジック）
  let imagePath = config.image;
  if (data.status.level >= 2 && mood === "happy") {
    imagePath = config.adultImage || config.image;
  }
  
  if (elements.petImage) elements.petImage.src = imagePath;
  
  // メッセージの更新
  if (elements.petMessage) {
    elements.petMessage.innerHTML = `今日のタブは<span>${tabCount}</span>個だよ！<br />${config.message}`;
  }
  
  // ゲージの更新
  if (elements.healthBar) {
    elements.healthBar.style.width = config.barWidth;
    elements.healthBar.style.backgroundColor = config.color;
  }

  // おやつとレベルの表示 (タスクI)
  if (elements.snackCount) elements.snackCount.textContent = data.inventory.snacks;
  if (elements.petLevel) elements.petLevel.textContent = `Lv.${data.status.level}`;
}

// ==========================================
// 3. 初期化処理（タスクHとIの共存）
// ==========================================
async function initPopup() {
  try {
    // 現在の状態取得
    const tabs = await chrome.tabs.query({ windowType: "normal" });
    const tabCount = tabs.filter((tab) => !tab.incognito).length;
    const data = await loadPetData();
    const mood = data.status.mood || "happy";

    // 【タスクH】ユーザー設定に基づきヒントを表示
    const currentSettings = await settings.getAll();
    const targetCount = Math.max(0, (currentSettings.threshold?.sad || 10) - 1);
    if (elements.tipText) {
      elements.tipText.textContent = `💡 ヒント: タブを${targetCount}個以下に保つとペットが喜ぶよ！`;
    }

    // 画面更新
    updateUI(tabCount, mood);
  } catch (error) {
    console.error("🔥 初期化失敗:", error);
  }
}

// ==========================================
// 4. イベントリスナー
// ==========================================

// 【タスクI】エサやりボタン
if (elements.feedBtn) {
  elements.feedBtn.addEventListener("click", async () => {
    const result = await feedPet();
    if (result.success) {
      elements.petMessage.textContent = "モグモグ…おいしい！";
      if (result.isLevelUp) {
        elements.petMessage.textContent = "✨レベルアップ！姿が変わったかも！？✨";
      }
      const tabs = await chrome.tabs.query({ windowType: "normal" });
      const data = await loadPetData();
      updateUI(tabs.filter(t => !t.incognito).length, data.status.mood);
    } else {
      elements.petMessage.textContent = result.message;
    }
  });
}

// 【タスクE/F】バックグラウンドからの通知受信
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "UPDATE_STATE") {
    updateUI(message.payload.tabCount, message.payload.mood);
  }
  if (message.action === "PLAY_SOUND") {
    const audio = new Audio(chrome.runtime.getURL(message.audioPath));
    audio.play().catch(e => console.error("🔇 再生エラー:", e));
  }
});

// 起動！
document.addEventListener("DOMContentLoaded", initPopup);