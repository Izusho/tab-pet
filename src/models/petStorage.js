// src/models/petStorage.js

// 1. 初回起動時やデータが空だった時のための「初期データ」
const DEFAULT_PET_DATA = {
  status: {
    mood: "happy",
    equipped: {
      accessory: "none",
      background: "default",
    },
  },
  stats: {
    totalTabsClosed: 0,
    consecutiveDays: 0,
    lastActiveDate: new Date().toISOString().split("T")[0], // 例: "2026-03-02"
  },
  inventory: {
    unlockedAccessories: ["none"],
    unlockedBackgrounds: ["default"],
    snacks: 0,
  },
};

/**
 * 2. データの読み込み (GET)
 * ローカルストレージからペットのデータを取得します。
 * @returns {Promise<Object>} ペットのデータ
 */
export const loadPetData = async () => {
  try {
    // chrome.storage.local.get(['キー名']) で取得
    const result = await chrome.storage.local.get(["petData"]);

    // データがあればそれを返し、無ければ初期データを返す（安全対策）
    return result.petData || DEFAULT_PET_DATA;
  } catch (error) {
    console.error("🔥 データの読み込みに失敗しました:", error);
    return DEFAULT_PET_DATA;
  }
};

/**
 * 3. データの保存 (SET)
 * 最新のペットデータをローカルストレージに上書き保存します。
 * @param {Object} newData - 保存したい新しいデータ
 */
export const savePetData = async (newData) => {
  try {
    // chrome.storage.local.set({ キー名: 値 }) で保存
    await chrome.storage.local.set({ petData: newData });
    console.log("✨ ペットのデータを保存しました！", newData);
  } catch (error) {
    console.error("🔥 データの保存に失敗しました:", error);
  }
};

/**
 * 4. 【おまけ】よく使う更新処理のラッパー関数（他のメンバーが使いやすいように）
 * 例：累計タブ削減数を追加する関数
 * @param {number} count - 減らしたタブの数
 */
export const addClosedTabsCount = async (count) => {
  const currentData = await loadPetData();
  currentData.stats.totalTabsClosed += count;
  await savePetData(currentData);
};
