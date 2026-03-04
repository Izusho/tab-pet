import { SettingsLayer } from './models/settingsLayer.js';
import { RewardManager } from './services/rewardManager.js';

const settings = new SettingsLayer();

// DOM要素の取得
const elements = {
    theme: document.getElementById('theme'),
    petSkin: document.getElementById('petSkin'),
    accessory: document.getElementById('accessory'),
    background: document.getElementById('background'),
    opacity: document.getElementById('opacity'),
    opacityVal: document.getElementById('opacity-val'),
    sad: document.getElementById('sad'),
    weak: document.getElementById('weak'),
    danger: document.getElementById('danger'),
    animationSpeed: document.getElementById('animationSpeed'),
    notificationsEnabled: document.getElementById('notificationsEnabled'),
    isSoundEnabled: document.getElementById('isSoundEnabled'),
    currentTabCount: document.getElementById('current-tab-count'),
    saveBtn: document.getElementById('save'),
    resetBtn: document.getElementById('reset'),
    status: document.getElementById('status')
};

/**
 * 現在のタブ数を取得して表示する
 */
async function updateCurrentTabCount() {
    if (elements.currentTabCount) {
        const tabs = await chrome.tabs.query({});
        elements.currentTabCount.textContent = tabs.length;
    }
}

/**
 * 設定値をUIに反映させる
 */
async function restoreOptions() {
    const currentSettings = await settings.getAll();

    // General
    elements.isSoundEnabled.checked = currentSettings.general.isSoundEnabled;

    // Appearance
    elements.theme.value = currentSettings.appearance.theme;
    elements.petSkin.value = currentSettings.appearance.petSkin;
    elements.accessory.value = currentSettings.appearance.accessory;
    elements.background.value = currentSettings.appearance.background;
    elements.opacity.value = currentSettings.appearance.opacity;
    elements.opacityVal.textContent = `${Math.round(currentSettings.appearance.opacity * 100)}%`;

    // Thresholds
    elements.sad.value = currentSettings.threshold.sad;
    elements.weak.value = currentSettings.threshold.weak;
    elements.danger.value = currentSettings.threshold.danger;

    // Behavior
    elements.animationSpeed.value = currentSettings.behavior.animationSpeed;
    elements.notificationsEnabled.checked = currentSettings.behavior.notificationsEnabled;

    // Current Status
    updateCurrentTabCount();
}

/**
 * 表示されている値を保存する
 */
async function saveOptions() {
    const newSettings = {
        general: {
            isSoundEnabled: elements.isSoundEnabled.checked
        },
        appearance: {
            theme: elements.theme.value,
            petSkin: elements.petSkin.value,
            accessory: elements.accessory.value,
            background: elements.background.value,
            opacity: parseFloat(elements.opacity.value)
        },
        threshold: {
            sad: parseInt(elements.sad.value, 10),
            weak: parseInt(elements.weak.value, 10),
            danger: parseInt(elements.danger.value, 10)
        },
        behavior: {
            animationSpeed: elements.animationSpeed.value,
            notificationsEnabled: elements.notificationsEnabled.checked
        }
    };

    await settings.update(newSettings);
    await RewardManager.playConfirmSound();
    showStatus('設定を保存しました');

    // 通知設定が有効になった場合、通知を表示する
    if (newSettings.behavior.notificationsEnabled) {
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'assets/images/icon-128.png',
            title: 'TabPet',
            message: '通知設定が有効になりました'
        });
    }
}

/**
 * 初期値に戻す
 */
async function resetOptions() {
    if (confirm('すべての設定を初期値に戻しますか？')) {
        await settings.reset();
        await restoreOptions();
        showStatus('初期値にリセットしました');
    }
}

/**
 * ステータスメッセージの表示
 */
function showStatus(message) {
    elements.status.textContent = message;
    elements.status.classList.add('visible');
    setTimeout(() => {
        elements.status.classList.remove('visible');
    }, 2000);
}

// イベントリスナーの登録
document.addEventListener('DOMContentLoaded', restoreOptions);
elements.saveBtn.addEventListener('click', saveOptions);
elements.resetBtn.addEventListener('click', resetOptions);

// 透明度スライダーのリアルタイム表示
elements.opacity.addEventListener('input', (e) => {
    elements.opacityVal.textContent = `${Math.round(e.target.value * 100)}%`;
});
