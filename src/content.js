/* tab-pet/src/content.js */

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

    // 🌟【修正】nullを指定してストレージ内の全データを取得し、確実に設定を探し出す！
    // 🌟【さらに修正】localとsyncの両方を取得し、データを合体させてから元の探索ロジックに渡す
    chrome.storage.sync.get(null, (syncData) => {
      chrome.storage.local.get(null, (localData) => {
        // 💡 ここがポイント！2つのストレージデータを1つの allData に合流させます
        const allData = { ...localData, ...syncData };

        // デバッグ用：現在取得できた全データをコンソールに出力
        console.log("[TabPet Weapon] Storage Scan (Merged):", allData);

        // 👇 1. スキンの探索（ここから下のロジックは元のまま一切変更していません！）
        let petSkin = "default";
        if (
          allData.settings &&
          allData.settings.appearance &&
          allData.settings.appearance.petSkin
        ) {
          petSkin = allData.settings.appearance.petSkin;
        } else if (allData.appearance && allData.appearance.petSkin) {
          petSkin = allData.appearance.petSkin;
        } else if (allData.tabPetSettings && allData.tabPetSettings.appearance) {
          petSkin = allData.tabPetSettings.appearance.petSkin;
        }
        const skinPrefix = petSkin === "default" ? "pet" : petSkin;

        // 2. レベルの探索（petStorage.jsの様々な保存パターンに対応）
        let level = 1;
        if (
          allData.petData &&
          allData.petData.status &&
          allData.petData.status.level
        ) {
          level = allData.petData.status.level;
        } else if (allData.status && allData.status.level) {
          level = allData.status.level;
        } else if (allData.tabPetData && allData.tabPetData.status) {
          level = allData.tabPetData.status.level;
        }

        // 画像パスの組み立て
        let imagePath = `assets/images/${skinPrefix}-${mood}.png`;
        if (level >= 2) {
          imagePath = `assets/images/adult-${skinPrefix}-${mood}.png`;
        }

        console.log("[TabPet Weapon] Generated Image Path:", imagePath);

        // 気分に応じたコンテンツ設定
        if (mood === "danger") {
          img.src = chrome.runtime.getURL(imagePath);
          title.innerText = "限界突破！警告！";
          messageEl.innerHTML = `タブが <span class="tab-pet-alert-count">${tabCount}</span> 個に達しました。ペットが瀕死の状態です！今すぐタブを閉じてください！`;
        } else {
          // sick (またはその他)
          img.src = chrome.runtime.getURL(imagePath);
          title.innerText = "ペットが苦しんでいます";
          messageEl.innerHTML = `タブが <span class="tab-pet-alert-count">${tabCount}</span> 個になりました。ペットの体調が悪化しています。少し整理しませんか？`;
        }

        // 表示（ブラウザのリフローを待ってからクラスを付与）
        setTimeout(() => {
          overlay.classList.add("visible");
        }, 10);
      });
    });

    return true;
  }
});