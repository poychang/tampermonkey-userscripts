// ==UserScript==
// @name         ChatGPT: Remove Ads
// @version      0.1.0
// @description  自動移除 chatgpt.com 頁面中出現的升級方案廣告橫幅
// @license      MIT
// @homepage     https://blog.poychang.net/
// @homepageURL  https://blog.poychang.net/
// @website      https://www.facebook.com/poychang.tech
// @source       https://github.com/poychang/tampermonkey-userscripts/raw/main/src/ChatGPTRemoveAds.user.js
// @namespace    https://github.com/poychang/tampermonkey-userscripts/raw/main/src/ChatGPTRemoveAds.user.js
// @author       Poy Chang
// @match        https://chatgpt.com/*
// @run-at       document-idle
// @icon         https://www.google.com/s2/favicons?sz=64&domain=chatgpt.com
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    /**
     * 移除所有符合條件的廣告橫幅。
     * 目標為含有 data-prompt-textarea-header 屬性的容器，
     * 其內容為升級方案推廣的 <aside> 元素。
     */
    function removeAdBanners() {
        // 使用屬性選擇器定位廣告容器（SPA 重新渲染後仍可重複觸發）
        const banners = document.querySelectorAll('[data-prompt-textarea-header]');
        banners.forEach((banner) => {
            // 確認容器內確實含有升級推廣的 <aside>，避免誤刪功能性區塊
            const isUpsellAd = banner.querySelector('aside button[data-testid="close-button"]') !== null;
            if (isUpsellAd) {
                banner.remove();
            }
        });
    }

    // 初始執行，處理頁面載入時已存在的廣告
    removeAdBanners();

    // 使用 MutationObserver 監聽 DOM 變動，處理 SPA 動態插入的廣告
    const observer = new MutationObserver((mutations) => {
        // 只在有新節點加入時才執行，避免無謂的查詢
        const hasAddedNodes = mutations.some((m) => m.addedNodes.length > 0);
        if (hasAddedNodes) {
            removeAdBanners();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
})();
