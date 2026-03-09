// src/popup.js
import { loadPetData, feedPet } from "./models/petStorage.js";
// 👇 【復活】タスクHのSettingsLayer
import { SettingsLayer } from "./models/settingsLayer.js";
const settings = new SettingsLayer();

// ==========================================
// 1. 画面の要素（HTML）を取得
// ==========================================
const elements = {
  currentTabCount: document.getElementById("current-tab-count"),
  petImage: document.getElementById("pet-image"),
  healthBar: document.getElementById("health-bar"),
  petMessage: document.getElementById("pet-message"),
  snackCount: document.getElementById("snack-count"),
  petLevel: document.getElementById("pet-level"),
  feedBtn: document.getElementById("feed-button"),
  tipText: document.getElementById("tip-text"), // 👈 【復活】タスクH
};

// 🐾 状態に応じた設定（進化後の画像も定義）
const MOOD_CONFIG = {
  happy: {
    image: "../assets/images/pet-happy.png",
    adultImage: "../assets/images/adult-pet-happy.png",
    color: "#4caf50",
    barWidth: "100%",
    message: "今日も頑張ろうね！",
  },
  sad: {
    image: "../assets/images/pet-sad.png",
    adultImage: "../assets/images/adult-pet-sad.png",
    color: "#ffeb3b",
    barWidth: "70%",
    message: "ちょっとタブが多くなってきたかも…",
  },
  sick: {
    image: "../assets/images/pet-sick.png",
    adultImage: "../assets/images/adult-pet-sick.png",
    color: "#ff9800",
    barWidth: "40%",
    message: "うぅ…タブが重くて苦しいよぅ…",
  },
  danger: {
    image: "../assets/images/pet-danger.png",
    adultImage: "../assets/images/adult-pet-danger.png",
    color: "#f44336",
    barWidth: "10%",
    message: "助けて！ブラウザがパンクしちゃう！",
  },
};

// ==========================================
// 2. UIを更新する関数
// ==========================================
async function updateUI(tabCount, mood) {
  const data = await loadPetData();

  // 🐾 moodが未定義または存在しない場合に備えて'happy'をデフォルトにする
  let config = MOOD_CONFIG[mood];
  if (!config) {
    console.warn(`[TabPet] Unrecognized mood: ${mood}, defaulting to 'happy'`);
    config = MOOD_CONFIG["happy"];
  }

  // タブ数の更新
  if (elements.currentTabCount) elements.currentTabCount.textContent = tabCount;

  // ペットの見た目更新（レベルに応じて画像を変える「進化」の実装）
  let imagePath = config.image;
  if (data.status.level >= 2) {
    imagePath = config.adultImage; // レベル2以上で進化
  }

  elements.petImage.src = imagePath;
  elements.petMessage.innerHTML = `今日のタブは<span style="font-weight:bold; font-size:1.1em;">${tabCount}</span>個だよ！<br>${config.message}`;

  // ゲージの更新
  elements.healthBar.style.width = config.barWidth || "100%";
  elements.healthBar.style.backgroundColor = config.color;

  // 所持アイテムとレベルの表示更新
  if (elements.snackCount)
    elements.snackCount.textContent = data.inventory.snacks;
  if (elements.petLevel)
    elements.petLevel.textContent = `Lv.${data.status.level}`;
}

// ==========================================
// 3. 【タスクI】エサやりアクションの実装
// ==========================================
if (elements.feedBtn) {
  elements.feedBtn.addEventListener("click", async () => {
    const result = await feedPet();
    if (result.success) {
      elements.petMessage.textContent = "モグモグ…おいしい！";
      if (result.isLevelUp)
        elements.petMessage.textContent =
          "✨レベルアップ！姿が変わったかも！？✨";

      const tabs = await chrome.tabs.query({ windowType: "normal" });
      const currentMood = (await loadPetData()).status.mood;
      updateUI(tabs.filter((t) => !t.incognito).length, currentMood);
    } else {
      elements.petMessage.textContent = result.message;
    }
  });
}

// ==========================================
// 4. 初期化ルーチン (起動時にデータを取得)
// ==========================================
async function initPopup() {
  const tabs = await chrome.tabs.query({ windowType: "normal" });
  const count = tabs.filter((t) => !t.incognito).length;
  const data = await loadPetData();

  // 👇 【復活】タスクH: 設定を読み込んでヒントを書き換える
  const currentSettings = await settings.getAll();
  const sadThreshold = currentSettings.threshold.sad;
  const targetCount = Math.max(0, sadThreshold - 1);
  if (elements.tipText)
    elements.tipText.textContent = `💡 ヒント: タブを${targetCount}個以下に保つとペットが喜ぶよ！`;

  // UIに反映
  updateUI(count, data.status.mood);
}

// ==========================================
// 5. バックグラウンドからのリアルタイム更新を待機
// ==========================================
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "UPDATE_STATE") {
    updateUI(message.payload.tabCount, message.payload.mood);
  }

  // 👇 【復活】タスクF: 音声再生機能
  if (message.action === "PLAY_SOUND") {
    try {
      const audio = new Audio(chrome.runtime.getURL(message.audioPath));
      audio.play().catch((e) => console.error("🔇 音声再生エラー:", e));
    } catch (error) {
      console.error("🔥 音声ファイルの読み込みに失敗:", error);
    }
  }
});

// ページ読み込み完了時に初期化を実行
document.addEventListener("DOMContentLoaded", initPopup);
