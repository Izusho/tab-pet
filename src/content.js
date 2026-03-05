/* tab-pet\src\content.js */

/**
 * 警告表示用オーバーレイを生成または取得する
 */
function getOrCreateAlertOverlay() {
    let overlay = document.getElementById("tab-pet-alert-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "tab-pet-alert-overlay";
        overlay.className = "tab-pet-alert-overlay";

        const box = document.createElement("div");
        box.className = "tab-pet-alert-box";

        const img = document.createElement("img");
        img.className = "tab-pet-alert-image";
        img.id = "tab-pet-alert-img";

        const title = document.createElement("h2");
        title.className = "tab-pet-alert-title";
        title.id = "tab-pet-alert-title";

        const message = document.createElement("p");
        message.className = "tab-pet-alert-message";
        message.id = "tab-pet-alert-message";

        const closeBtn = document.createElement("button");
        closeBtn.className = "tab-pet-alert-close-btn";
        closeBtn.innerText = "わかった、タブを整理する";
        closeBtn.onclick = () => {
            overlay.classList.remove("visible");
        };

        box.appendChild(img);
        box.appendChild(title);
        box.appendChild(message);
        box.appendChild(closeBtn);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }
    return overlay;
}

/**
 * メッセージを受信して警告を表示する
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "SHOW_ALERT") {
        const { mood, tabCount } = message.payload;
        const overlay = getOrCreateAlertOverlay();

        const img = document.getElementById("tab-pet-alert-img");
        const title = document.getElementById("tab-pet-alert-title");
        const messageEl = document.getElementById("tab-pet-alert-message");

        // 気分に応じたコンテンツ設定
        if (mood === "danger") {
            img.src = chrome.runtime.getURL("assets/images/pet-danger.png");
            title.innerText = "限界突破！警告！";
            messageEl.innerHTML = `タブが <span class="tab-pet-alert-count">${tabCount}</span> 個に達しました。ペットが瀕死の状態です！今すぐタブを閉じてください！`;
        } else {
            // sick
            img.src = chrome.runtime.getURL("assets/images/pet-sick.png");
            title.innerText = "ペットが苦しんでいます";
            messageEl.innerHTML = `タブが <span class="tab-pet-alert-count">${tabCount}</span> 個になりました。ペットの体調が悪化しています。少し整理しませんか？`;
        }

        // 表示（ブラウザのリフローを待ってからクラスを付与）
        setTimeout(() => {
            overlay.classList.add("visible");
        }, 10);
    }
});
