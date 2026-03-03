import { SettingsLayer } from '../models/settingsLayer.js';

const settings = new SettingsLayer();

/**
 * 報酬（おやつやアイテム）の獲得を管理するクラス
 */
export class RewardManager {
    /**
     * 設定に基づき、サウンドを再生する
     * @param {string} audioPath - 再生する音声ファイルのパス
     */
    static async playSound(audioPath) {
        const currentSettings = await settings.getAll();

        // 設定でサウンドがオフの場合は再生しない
        if (!currentSettings.general.isSoundEnabled) {
            console.log('🔇 サウンド設定がオフのため再生をスキップしました');
            return;
        }

        try {
            const audio = new Audio(chrome.runtime.getURL(audioPath));
            await audio.play();
            console.log(`🎵 音声を再生しました: ${audioPath}`);
        } catch (error) {
            console.error('🔥 音声の再生に失敗しました:', error);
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
            console.log('🔕 通知設定がオフのためスキップしました');
            return;
        }

        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'assets/images/icon-128.png',
            title: title,
            message: message
        });
    }

    /**
     * 報酬を解放した際の処理
     */
    static async grantSnack() {
        console.log(`報酬を解放しました`);

        // liberation.mp3 を再生
        await RewardManager.playSound('assets/sounds/liberation.mp3');
        // 通知を送信
        await RewardManager.sendNotification('TabPet', 'おめでとう！新しい報酬を解放しました 🍬');
    }

    /**
     * タブ数がしきい値を下回った際の処理
     */
    static async grantLevelUpReward() {
        console.log('🆙 タブ数がしきい値を下回りました');

        // fell_bellow.mp3 を再生
        await RewardManager.playSound('assets/sounds/fell_bellow.mp3');
        // 通知を送信
        await RewardManager.sendNotification('TabPet', 'タブが整理されました！ペットが元気になりました ✨');
    }

    /**
     * 警告レベルに達した際の処理
     */
    static async playWarningSound() {
        // warning.mp3 を再生
        await RewardManager.playSound('assets/sounds/warning.mp3');
        // 通知を送信
        await RewardManager.sendNotification('TabPet Warning', 'タブを開きすぎです！ペットが苦しんでいます 😰');
    }

    /**
     * 確認音を再生
     */
    static async playConfirmSound() {
        // confirmation_tone_pi.mp3 を再生
        await RewardManager.playSound('assets/sounds/confirmation_tone_pi.mp3');
        // 通知を送信
        await RewardManager.sendNotification('TabPet', '設定が保存されました');
    }
}
