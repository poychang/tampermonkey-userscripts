// ==UserScript==
// @name         AI Sites: Auto Continue on Intercept Page
// @version      1.0.5
// @description  在 AI 網站被導向攔截頁且網址含 _sm_nck=1 時，自動點擊 Continue
// @license      MIT
// @homepage     https://blog.poychang.net/
// @homepageURL  https://blog.poychang.net/
// @website      https://www.facebook.com/poychang.tech
// @source       https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnAIInterceptPage.user.js
// @namespace    https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnAIInterceptPage.user.js
// @match        *://chatgpt.com/*
// @match        *://*.chatgpt.site/*
// @match        *://*.openai.com/*
// @match        *://copilot.microsoft.com/*
// @match        *://notebook.google.com/*
// @author       Poy Chang
// @run-at       document-idle
// @icon         https://www.google.com/s2/favicons?sz=64&domain=openai.com
// ==/UserScript==

(function () {
    "use strict";

    const url = new URL(window.location.href);
    if (url.searchParams.get("_sm_nck") !== "1") {
        return;
    }

    function clickContinueButton() {
        const continueButton = document.querySelector(
            'input.btn[type="submit"][value="Continue" i], input[type="submit"][value="Continue" i], button[type="submit"]'
        );
        if (!continueButton) {
            return false;
        }

        if (continueButton.tagName === "BUTTON" && continueButton.textContent?.trim().toLowerCase() !== "continue") {
            return false;
        }

        continueButton.click();
        return true;
    }

    if (clickContinueButton()) {
        return;
    }

    const observer = new MutationObserver(() => {
        if (clickContinueButton()) {
            observer.disconnect();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });

    setTimeout(() => {
        observer.disconnect();
    }, 10000);
})();
