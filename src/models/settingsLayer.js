/**
 * 拡張機能のデフォルト設定
 * 将来の拡張性を考慮し、機能カテゴリごとにオブジェクトを分離
 */
export const DEFAULT_SETTINGS = {
    // 全般設定
    general: {
        language: 'ja',
        isEnabled: true,
        isSoundEnabled: true,
    },
    // 外観設定
    appearance: {
        theme: 'light', // 'light', 'dark', 'system'
        petSkin: 'default',
        accessory: 'none',
        background: 'default',
        opacity: 1.0,
        scale: 1.0,
    },
    //しきい値 (uiState.js と共通化)
    threshold: {
        sad: 10,     // 不機嫌
        weak: 20,    // 危機
        danger: 30,  // 最大タブ数
    },
    // 動作設定
    behavior: {
        animationSpeed: 'normal', // 'slow', 'normal', 'fast'
        moveFrequency: 5, // ペットが動く頻度
        notificationsEnabled: true,
    },
    // メタデータ
    metadata: {
        version: chrome.runtime.getManifest().version,
        lastUpdated: Date.now(),
    }
};

/**
 * 設定の読み込み、保存、初期化を管理するレイヤー
 */
export class SettingsLayer {
    constructor() {
        this.storage = chrome.storage.sync;
    }

    /**
     * 全ての設定を取得する。保存されていない項目はデフォルト値を返す。
     * @returns {Promise<Object>} 設定オブジェクト
     */
    async getAll() {
        return new Promise((resolve) => {
            this.storage.get(DEFAULT_SETTINGS, (items) => {
                resolve(items);
            });
        });
    }

    /**
     * 特定のカテゴリ（general, appearance 等）の設定を取得する
     * @param {string} category 
     * @returns {Promise<Object>}
     */
    async getCategory(category) {
        const all = await this.getAll();
        return all[category] || DEFAULT_SETTINGS[category];
    }

    /**
     * 設定を保存する。既存の設定とカテゴリ単位でマージされる。
     * @param {Object} newSettings 更新したい設定の差分
     * @returns {Promise<void>}
     */
    async update(newSettings) {
        return new Promise((resolve) => {
            this.storage.get(null, (currentSettings) => {
                const base = { ...DEFAULT_SETTINGS, ...currentSettings };

                // カテゴリごとにマージ
                const merged = {
                    ...base,
                    general: { ...base.general, ...(newSettings.general || {}) },
                    appearance: { ...base.appearance, ...(newSettings.appearance || {}) },
                    threshold: { ...base.threshold, ...(newSettings.threshold || {}) },
                    behavior: { ...base.behavior, ...(newSettings.behavior || {}) },
                    metadata: {
                        ...base.metadata,
                        ...(newSettings.metadata || {}),
                        lastUpdated: Date.now()
                    }
                };

                this.storage.set(merged, () => {
                    resolve();
                });
            });
        });
    }

    /**
     * 設定をデフォルト値にリセットする
     * @returns {Promise<void>}
     */
    async reset() {
        return new Promise((resolve) => {
            this.storage.clear(() => {
                this.storage.set(DEFAULT_SETTINGS, () => {
                    resolve();
                });
            });
        });
    }
}
