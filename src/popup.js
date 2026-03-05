// src/popup.js
import { loadPetData, feedPet } from "./models/petStorage.js";

// ==========================================
// 1. 画面の要素（HTML）を取得
// ==========================================
const elements = {
  currentTabCount: document.getElementById("current-tab-count"),
  petImage: document.getElementById("pet-image"),
  healthBar: document.getElementById("health-bar"),
  petMessage: document.getElementById("pet-message"),
  // --- タスクIで追加する要素 ---
  snackCount: document.getElementById("snack-count"),
  petLevel: document.getElementById("pet-level"),
  feedBtn: document.getElementById("feed-button"),
};

// 🐾 状態に応じた設定（進化後の画像も定義しておくとスムーズです）
const MOOD_CONFIG = {
  happy: {
    image: "../assets/images/pet-happy.png",
    adultImage: "../assets/images/pet-adult.png", // ★進化後の姿
    color: "#4caf50",
    message: "今日も頑張ろうね！",
  },
  // ... sad, sick, danger は既存のまま
};

// ==========================================
// 2. UIを更新する関数
// ==========================================
async function updateUI(tabCount, mood) {
  const data = await loadPetData();
  
  // タブ数とメッセージの更新
  if (elements.currentTabCount) elements.currentTabCount.textContent = tabCount;
  
  // ペットの見た目更新（レベルに応じて画像を変える「進化」の実装）
  let imagePath = MOOD_CONFIG[mood].image;
  if (data.status.level >= 2 && mood === "happy") {
    imagePath = MOOD_CONFIG[mood].adultImage; // レベル2以上で進化
  }
  
  elements.petImage.src = imagePath;
  elements.petMessage.textContent = MOOD_CONFIG[mood].message;
  
  // ゲージの更新
  elements.healthBar.style.width = MOOD_CONFIG[mood].barWidth || "100%";
  elements.healthBar.style.backgroundColor = MOOD_CONFIG[mood].color;

  // --- タスクI：所持アイテムとレベルの表示更新 ---
  if (elements.snackCount) elements.snackCount.textContent = data.inventory.snacks;
  if (elements.petLevel) elements.petLevel.textContent = `Lv.${data.status.level}`;
}

// ==========================================
// 3. 【タスクI】エサやりアクションの実装
// ==========================================
if (elements.feedBtn) {
  elements.feedBtn.addEventListener("click", async () => {
    const result = await feedPet();

    if (result.success) {
      // エサやり成功時の演出
      elements.petMessage.textContent = "モグモグ…おいしい！";
      
      // レベルアップした時の特別演出
      if (result.isLevelUp) {
        elements.petMessage.textContent = "✨レベルアップ！姿が変わったかも！？✨";
        // ここでキラキラさせるなどのCSSアニメーションを呼ぶとさらに良し
      }
      
      // 最新のタブ数と状態でUIを再描画
      const tabs = await chrome.tabs.query({ windowType: "normal" });
      const currentMood = (await loadPetData()).status.mood;
      updateUI(tabs.filter(t => !t.incognito).length, currentMood);
      
    } else {
      // エサがない時の処理
      elements.petMessage.textContent = result.message;
    }
  });
}

// 初期化処理などは既存の initPopup をそのまま使用してください