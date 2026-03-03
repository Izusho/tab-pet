/**
 * タスクA: UI表示基盤のデータモデル・スキーマ設計
 * React ContextやStateで管理する、フロントエンド向けのデータ構造定義
 */

export const initialUIState = {
  // ペットの表示・状態に関する管理
  pet: {
    mood: "happy",           // 'happy', 'sad', 'weak', 'danger'
    healthGauge: 100,        // 体調ゲージ
    isAnimating: false,      // アニメーション実行フラグ
    currentMessage: "",      // ペットの吹き出し用メッセージ
    equipped: {              // Schemaの構造に合わせた記述
      accessory: "none",
      background: "default"
    }
  },

  // タブ監視・統計データ
  stats: {
    currentCount: 0,         // 現在のタブ数（リアルタイム）
    totalTabsClosed: 0,      // 累計削除数（Schema: totalTabsClosed）
    consecutiveDays: 0,      // 継続日数（Schema: consecutiveDays）
    todayClosedCount: 0,     // 今日閉じた数
  },

  // アイテム・報酬関連
  inventory: {
    unlockedAccessories: ["none"],
    unlockedBackgrounds: ["default"],
    snacks: 0,               // Schemaにあるおやつ項目を追加
    hasNewItem: false,
  },

  // UI設定（タスクC連動）
  viewSettings: {
    isSoundEnabled: true,
    theme: "light",
    tabThresholds: {
      sad: 10,
      weak: 20,
      danger: 30
    }
  }
};

export const validateUIState = (data) => {
  return data || initialUIState;
};