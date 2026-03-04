import { SettingsLayer } from "../models/settingsLayer.js";

const settings = new SettingsLayer();

/**
 * 報酬（おやつやアイテム）の獲得を管理するクラス
 */
export class RewardManager {
  /**
   * 設定に基づき、サウンドを再生する
   * @param {string} audioPath - 再生する音声ファイルのパス
   */
  // rewardManager.js の playSound を以下のように書き換える

  static async playSound(audioPath) {
    const currentSettings = await settings.getAll();
    if (!currentSettings.general.isSoundEnabled) return;

    try {
      // バックグラウンドでは音が鳴らせないので、ポップアップ(UI)に「音を鳴らして」と頼む
      chrome.runtime
        .sendMessage({
          action: "PLAY_SOUND",
          audioPath: audioPath,
        })
        .catch(() => {
          // ポップアップが閉じている時は鳴りません（ハッカソンならこれで妥協するのが一番安全です！）
          console.log("ポップアップが閉じているため音声は再生されませんでした");
        });
    } catch (error) {
      console.error("🔥 音声送信エラー:", error);
    }
  }

  /**
   * デスクトップ通知を送信する
   * @param {string} title - 通知のタイトル
   * @param {string} message - 通知本文
   */
  static async sendNotification(title, message) {
    const currentSettings = await settings.getAll();

    // 通知設定がオフの場合は送信しない
    if (!currentSettings.behavior.notificationsEnabled) {
      console.log("🔕 通知設定がオフのためスキップしました");
      return;
    }

    chrome.notifications.create({
      type: "basic",
      iconUrl: "/assets/images/pet-happy.png",
      title: title,
      message: message,
    });
  }

  /**
   * 報酬を解放した際の処理
   */
  static async grantSnack() {
    console.log(`報酬を解放しました`);

    // liberation.mp3 を再生
    await RewardManager.playSound("assets/sounds/liberation.mp3");
    // 通知を送信
    await RewardManager.sendNotification(
      "TabPet",
      "おめでとう！新しい報酬を解放しました 🍬",
    );
  }

  /**
   * タブ数がしきい値を下回った際の処理
   */
  static async grantLevelUpReward() {
    console.log("🆙 タブ数がしきい値を下回りました");

    // fell_bellow.mp3 を再生
    await RewardManager.playSound("assets/sounds/fell_bellow.mp3");
    // 通知を送信
    await RewardManager.sendNotification(
      "TabPet",
      "タブが整理されました！ペットが元気になりました ✨",
    );
  }

  /**
   * 警告レベルに達した際の処理
   */
  static async playWarningSound() {
    // warning.mp3 を再生
    await RewardManager.playSound("assets/sounds/warning.mp3");
    // 通知を送信
    await RewardManager.sendNotification(
      "TabPet Warning",
      "タブを開きすぎです！ペットが苦しんでいます 😰",
    );
  }

  /**
   * 確認音を再生
   */
  static async playConfirmSound() {
    // confirmation_tone_pi.mp3 を再生
    await RewardManager.playSound("assets/sounds/confirmation_tone_pi.mp3");
    // 通知を送信
    await RewardManager.sendNotification("TabPet", "設定が保存されました");
  }
}
