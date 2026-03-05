// src/models/petStorage.js

// 1. 初期データ（レベルと経験値、おやつを追加）
const DEFAULT_PET_DATA = {
  status: {
    mood: "happy",
    level: 1,        // ★タスクIで追加
    exp: 0,          // ★タスクIで追加
    equipped: {
      accessory: "none",
      background: "default",
    },
  },
  stats: {
    totalTabsClosed: 0,
    consecutiveDays: 0,
    lastActiveDate: new Date().toISOString().split("T")[0],
  },
  inventory: {
    unlockedAccessories: ["none"],
    unlockedBackgrounds: ["default"],
    snacks: 0,       // ここにおやつが貯まります
  },
};

/**
 * 2. データの読み込み (GET)
 */
export const loadPetData = async () => {
  try {
    const result = await chrome.storage.local.get(["petData"]);
    // 既存データがある場合、新しい項目(level, exp)が漏れないようにマージ
    if (result.petData) {
        return {
            ...DEFAULT_PET_DATA,
            ...result.petData,
            status: { ...DEFAULT_PET_DATA.status, ...result.petData.status },
            inventory: { ...DEFAULT_PET_DATA.inventory, ...result.petData.inventory }
        };
    }
    return DEFAULT_PET_DATA;
  } catch (error) {
    console.error("🔥 データの読み込みに失敗しました:", error);
    return DEFAULT_PET_DATA;
  }
};

/**
 * 3. データの保存 (SET)
 */
export const savePetData = async (newData) => {
  try {
    await chrome.storage.local.set({ petData: newData });
    console.log("✨ ペットのデータを保存しました！", newData);
  } catch (error) {
    console.error("🔥 データの保存に失敗しました:", error);
  }
};

/**
 * 5. 【タスクI】おやつを増やす関数
 */
export const addSnack = async (count = 1) => {
  const data = await loadPetData();
  data.inventory.snacks += count;
  await savePetData(data);
};

/**
 * 6. 【タスクI】エサをあげる・成長ロジック
 * @returns {Promise<Object>} 結果（成否、レベルアップしたか等）
 */
export const feedPet = async () => {
  const data = await loadPetData();
  
  if (data.inventory.snacks <= 0) {
    return { success: false, message: "おやつが足りないよ！" };
  }

  // おやつを消費して経験値を加算
  data.inventory.snacks -= 1;
  data.status.exp += 20; // 1回で20exp

  // レベルアップ判定 (例: 100expで1レベルアップ)
  let isLevelUp = false;
  if (data.status.exp >= 100) {
    data.status.level += 1;
    data.status.exp -= 100;
    isLevelUp = true;
  }

  await savePetData(data);
  return { success: true, isLevelUp, currentLevel: data.status.level };
};

// 既存の関数も残しておく
export const addClosedTabsCount = async (count) => {
  const currentData = await loadPetData();
  currentData.stats.totalTabsClosed += count;
  await savePetData(currentData);
};