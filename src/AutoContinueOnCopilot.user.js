// ==UserScript==
// @name         Copilot: Auto Continue on Intercept Page
// @version      1.0.0
// @description  Automatically clicks Continue on Copilot intercept pages when URL contains _sm_nck=1
// @license      MIT
// @homepage     https://blog.poychang.net/
// @homepageURL  https://blog.poychang.net/
// @website      https://www.facebook.com/poychang.tech
// @source       https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnCopilot.user.js
// @namespace    https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnCopilot.user.js
// @match        *://copilot.microsoft.com/*
// @author       Poy Chang
// @run-at       document-idle
// @icon         https://www.google.com/s2/favicons?sz=64&domain=microsoft.com
// @grant        none
// ==/UserScript==

(function () {
    "use strict";

    const url = new URL(window.location.href);
    if (url.searchParams.get("_sm_nck") !== "1") {
        return;
    }

    function clickContinueButton() {
        const continueButton = document.querySelector('input.btn[type="submit"][value="Continue"]');
        if (!continueButton) {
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