// ==UserScript==
// @name         AI Sites: Auto Continue on Intercept Page
// @version      1.0.6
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

    const LOG_PREFIX = "[AutoContinue]";
    const TIMEOUT_MS = 15000;

    if (new URLSearchParams(window.location.search).get("_sm_nck") !== "1") {
        return;
    }

    function getLabel(element) {
        return (element instanceof HTMLInputElement ? element.value : element.textContent)
            .trim()
            .toLowerCase();
    }

    function findContinueButton() {
        return Array.from(
            document.querySelectorAll('input[type="submit"], input[type="button"], button')
        ).find((element) => !element.matches(":disabled") && getLabel(element) === "continue");
    }

    let clicked = false;
    function tryClickContinueButton() {
        if (clicked) {
            return true;
        }

        const continueButton = findContinueButton();
        if (!continueButton) {
            return false;
        }

        clicked = true;
        console.log(`${LOG_PREFIX} Click Continue`);
        continueButton.click();
        return true;
    }

    if (tryClickContinueButton()) {
        return;
    }

    const observer = new MutationObserver(() => {
        if (tryClickContinueButton()) {
            stopWaiting();
        }
    });

    const timeout = setTimeout(() => {
        stopWaiting();
        console.warn(`${LOG_PREFIX} Continue button not found within ${TIMEOUT_MS / 1000}s`);
    }, TIMEOUT_MS);

    function stopWaiting() {
        observer.disconnect();
        clearTimeout(timeout);
    }

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["disabled", "value"],
    });
})();
