// src/popup.js
import { loadPetData, feedPet } from "./models/petStorage.js";

// ==========================================
// 1. 画面の要素（HTML）を取得
// ==========================================
const elements = {
  currentTabCount: document.getElementById("current-tab-count"),
  bubbleTabCount: document.getElementById("bubble-tab-count"),
  petImage: document.getElementById("pet-image"),
  healthBar: document.getElementById("health-bar"),
  petMessage: document.getElementById("pet-message"),
  snackCount: document.getElementById("snack-count"),
  petLevel: document.getElementById("pet-level"),
  feedBtn: document.getElementById("feed-button"),
};

// 🐾 状態に応じた設定
const MOOD_CONFIG = {
  happy: {
    image: "../assets/images/pet-happy.png",
    adultImage: "../assets/images/pet-adult.png",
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
// 2. UIを更新する関数
// ==========================================
async function updateUI(tabCount, mood) {
  const data = await loadPetData();
  
  // タブ数の更新（ヘッダーと吹き出しの両方）
  if (elements.currentTabCount) elements.currentTabCount.textContent = tabCount;
  if (elements.bubbleTabCount) elements.bubbleTabCount.textContent = tabCount;
  
  // ペットの見た目更新
  let imagePath = MOOD_CONFIG[mood]?.image || MOOD_CONFIG.happy.image;
  if (data.status.level >= 2 && mood === "happy") {
    imagePath = MOOD_CONFIG.happy.adultImage;
  }
  
  elements.petImage.src = imagePath;
  elements.petMessage.innerHTML = `今日のタブは<span>${tabCount}</span>個だよ！<br />${MOOD_CONFIG[mood]?.message || ""}`;
  
  // ゲージの更新
  elements.healthBar.style.width = MOOD_CONFIG[mood]?.barWidth || "100%";
  elements.healthBar.style.backgroundColor = MOOD_CONFIG[mood]?.color || "#4caf50";

  // おやつとレベルの更新
  if (elements.snackCount) elements.snackCount.textContent = data.inventory.snacks;
  if (elements.petLevel) elements.petLevel.textContent = `Lv.${data.status.level}`;
}

// ==========================================
// 3. 初期化処理（ポップアップを開いた瞬間に実行）
// ==========================================
async function initPopup() {
  try {
    // ① 現在のタブ数を取得
    const tabs = await chrome.tabs.query({ windowType: "normal" });
    const normalTabs = tabs.filter((tab) => !tab.incognito);
    const tabCount = normalTabs.length;

    // ② ストレージから現在の状態を読み込む
    const data = await loadPetData();
    const mood = data.status.mood || "happy";

    // ③ 画面を更新
    updateUI(tabCount, mood);
  } catch (error) {
    console.error("🔥 初期化失敗:", error);
  }
}

// ==========================================
// 4. イベントリスナー
// ==========================================

// エサやりボタン
if (elements.feedBtn) {
  elements.feedBtn.addEventListener("click", async () => {
    const result = await feedPet();
    if (result.success) {
      elements.petMessage.textContent = "モグモグ…おいしい！";
      if (result.isLevelUp) {
        elements.petMessage.textContent = "✨レベルアップ！姿が変わったかも！？✨";
      }
      // 再描画
      const tabs = await chrome.tabs.query({ windowType: "normal" });
      const data = await loadPetData();
      updateUI(tabs.filter(t => !t.incognito).length, data.status.mood);
    } else {
      elements.petMessage.textContent = result.message;
    }
  });
}

// タブ変更のリアルタイム受信（バックグラウンドからの通知）
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "UPDATE_STATE") {
    updateUI(message.payload.tabCount, message.payload.mood);
  }
});

// 起動！
initPopup();