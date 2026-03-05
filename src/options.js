// src/options.js
import { SettingsLayer } from "./models/settingsLayer.js";

const settings = new SettingsLayer();

// 画面の要素をまとめて取得
const elements = {
  theme: document.getElementById("theme"),
  petSkin: document.getElementById("petSkin"),
  accessory: document.getElementById("accessory"),
  background: document.getElementById("background"),
  opacity: document.getElementById("opacity"),
  opacityVal: document.getElementById("opacity-val"),

  sad: document.getElementById("sad"),
  weak: document.getElementById("weak"),
  danger: document.getElementById("danger"),
  currentTabCount: document.getElementById("current-tab-count"),

  animationSpeed: document.getElementById("animationSpeed"),
  notificationsEnabled: document.getElementById("notificationsEnabled"),
  isSoundEnabled: document.getElementById("isSoundEnabled"),

  saveBtn: document.getElementById("save"),
  resetBtn: document.getElementById("reset"),
  statusMsg: document.getElementById("status"),
};

// 1. 起動時に現在の設定を読み込んで画面に反映させる
async function loadSettings() {
  const currentSettings = await settings.getAll();

  elements.sad.value = currentSettings.threshold.sad;
  elements.weak.value = currentSettings.threshold.weak;
  elements.danger.value = currentSettings.threshold.danger;

  elements.theme.value = currentSettings.appearance.theme;
  elements.petSkin.value = currentSettings.appearance.petSkin;
  elements.accessory.value = currentSettings.appearance.accessory;
  elements.background.value = currentSettings.appearance.background;
  elements.opacity.value = currentSettings.appearance.opacity;
  elements.opacityVal.textContent = `${Math.round(currentSettings.appearance.opacity * 100)}%`;

  elements.animationSpeed.value = currentSettings.behavior.animationSpeed;
  elements.notificationsEnabled.checked =
    currentSettings.behavior.notificationsEnabled;
  elements.isSoundEnabled.checked = currentSettings.general.isSoundEnabled;

  const tabs = await chrome.tabs.query({ windowType: "normal" });
  const normalTabs = tabs.filter((tab) => !tab.incognito);
  elements.currentTabCount.textContent = normalTabs.length;
}

// 2. 保存ボタンを押した時の処理
async function saveSettings() {
  // 🌟【新規追加】入力された数字を先に取得しておく
  const sadValue = parseInt(elements.sad.value, 10);
  const weakValue = parseInt(elements.weak.value, 10);
  const dangerValue = parseInt(elements.danger.value, 10);

  // 🌟【新規追加】バリデーション（大小関係のチェック）
  // もし「不機嫌 < 危機 < 危険」になっていなければエラーを出してストップ！
  if (!(sadValue < weakValue && weakValue < dangerValue)) {
    alert(
      "🚨 しきい値の設定が正しくありません！\n\n数字は必ず「不機嫌」＜「危機」＜「最大許容」の順番で大きくなるように設定してください。",
    );
    return; // ここで処理を終了し、保存させない！
  }

  // 画面の入力値から新しい設定オブジェクトを作る
  const newSettings = {
    general: {
      isSoundEnabled: elements.isSoundEnabled.checked,
    },
    appearance: {
      theme: elements.theme.value,
      petSkin: elements.petSkin.value,
      accessory: elements.accessory.value,
      background: elements.background.value,
      opacity: parseFloat(elements.opacity.value),
    },
    threshold: {
      sad: sadValue, // 🌟取得しておいた変数を使う
      weak: weakValue, // 🌟取得しておいた変数を使う
      danger: dangerValue, // 🌟取得しておいた変数を使う
    },
    behavior: {
      animationSpeed: elements.animationSpeed.value,
      notificationsEnabled: elements.notificationsEnabled.checked,
    },
  };

  // settingsLayer.js を使って保存
  await settings.update(newSettings);

  // 「保存しました」メッセージをフワッと表示
  elements.statusMsg.classList.add("visible");
  setTimeout(() => elements.statusMsg.classList.remove("visible"), 2000);
}

// ==========================================
// イベントリスナーの登録
// ==========================================
document.addEventListener("DOMContentLoaded", loadSettings);
elements.saveBtn.addEventListener("click", saveSettings);

elements.resetBtn.addEventListener("click", async () => {
  if (confirm("本当に設定を初期値に戻しますか？")) {
    await settings.reset();
    await loadSettings();
  }
});

elements.opacity.addEventListener("input", (e) => {
  elements.opacityVal.textContent = `${Math.round(e.target.value * 100)}%`;
});
