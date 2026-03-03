// src/popup.js

// ==========================================
// 1. 画面の要素（HTML）を取得・準備
// ==========================================
const elements = {
  currentTabCount: document.getElementById("current-tab-count"),
  petImage: document.getElementById("pet-image"),
  healthBar: document.getElementById("health-bar"),
  petMessage: document.getElementById("pet-message"),
};

// 🐾 感情(mood)に応じた画像とゲージの色の設定データ
// 【超重要】画像が src の外にあるので、 `../assets/` から始まるパスにしています！
const MOOD_CONFIG = {
  happy: {
    image: "../assets/images/pet-happy.png",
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
    message: "助けて！ブラウザがパンクしちゃう！",
  },
};

// ==========================================
// 2. 画面の表示を更新するメイン関数
// ==========================================
function updateUI(tabCount, mood) {
  // 感情に応じた設定を取得（万が一変なデータが来たらhappyにする安全対策）
  const config = MOOD_CONFIG[mood] || MOOD_CONFIG["happy"];

  // ヘッダーのタブ数を更新
  elements.currentTabCount.textContent = tabCount;

  // 画像、ゲージを更新
  elements.petImage.src = config.image;
  elements.healthBar.style.width = config.barWidth;
  elements.healthBar.style.backgroundColor = config.color;

  // 吹き出しの中身をHTMLごと書き換える
  elements.petMessage.innerHTML = `今日のタブは<span id="bubble-tab-count" style="font-weight:bold; font-size:1.1em;">${tabCount}</span>個だよ！<br>${config.message}`;
}

// ==========================================
// 3. ポップアップを開いた瞬間の初期化処理
// ==========================================
async function initializePopup() {
  try {
    // ① 現在のタブ数を取得 (Chrome API)
    const tabs = await chrome.tabs.query({ windowType: "normal" });
    const normalTabs = tabs.filter((tab) => !tab.incognito);
    const tabCount = normalTabs.length;

    // ② タスクB(ストレージ)から現在の感情(mood)を読み込む
    const result = await chrome.storage.local.get("petData");
    const mood = result.petData?.status?.mood || "happy";

    // ③ 画面を初期更新！
    updateUI(tabCount, mood);
  } catch (error) {
    console.error("🔥 ポップアップの初期化に失敗しました:", error);
  }
}

// ==========================================
// 4. 裏側（タスクE, F）からの通信を受け取る処理
// ==========================================
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // 🌟 タスクEから: 「タブ数が変わったぞ！」という合図を受信
  if (message.action === "UPDATE_STATE") {
    console.log("📨 タスクEからデータを受信:", message.payload);
    updateUI(message.payload.tabCount, message.payload.mood);
  }

  // 🌟 タスクFから: 「裏側で音鳴らせないから代わりに鳴らして！」という合図を受信
  if (message.action === "PLAY_SOUND") {
    console.log("🎵 音声再生リクエストを受信:", message.audioPath);
    try {
      // Chrome拡張のルートからの絶対パス(chrome.runtime.getURL)に変換して再生
      const audio = new Audio(chrome.runtime.getURL(message.audioPath));
      audio.play().catch((e) => console.error("🔇 音声再生エラー:", e));
    } catch (error) {
      console.error("🔥 音声ファイルの読み込みに失敗:", error);
    }
  }
});

// ==========================================
// 5. 実行トリガー
// ==========================================
// HTMLの読み込みが終わったら、初期化処理をスタート
document.addEventListener("DOMContentLoaded", initializePopup);
