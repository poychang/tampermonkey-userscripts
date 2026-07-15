# Tampermonkey Userscripts

這個專案整理了我自己使用的 Tampermonkey 使用者腳本，目標是改善常用網站的操作流程與使用體驗。

## 使用方式

1. 先依據不同瀏覽器安裝好 Tampermonkey 擴充套件！

| Google Chrome                                                                                                                  | Microsoft Edge                                                                                                                                 | Mozilla Firefox                                                                                        | Apple Safari                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| [![Chrome](images/google-chrome.png)](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) | [![Edge](images/microsoft-edge.png)](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd?hl=zh-TW) | [![Firefox](images/mozilla-firefox.png)](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) | [![Safari](images/apple-safari.png)](https://apps.apple.com/us/app/tampermonkey/id1482490089) |

2. 要到[管理擴充功能](chrome://extensions/)頁面啟用「開發人員模式」選項

3. 要到**篡改猴**的**擴充功能管理頁面**啟用「允許使用者指令碼」選項

   ![允許使用者指令碼](images/allow-access-to-user-scripts.png)

4. 點擊以下 **使用者腳本 (Userscript)** 的**安裝圖示**即可啟動 Tampermonkey 擴充套件頁面，按下 **Install** 即可自動安裝完畢！

## 腳本清單

| 安裝                                                                                                       | 腳本名稱                                 | 用途簡介                                                              |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------- |
| [📥](https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnChatGPT.user.js) | ChatGPT: Auto Continue on Intercept Page | 當 ChatGPT 被導向攔截頁且網址包含 `_sm_nck=1` 時，自動點擊 Continue。 |
| [📥](https://github.com/poychang/tampermonkey-userscripts/raw/main/src/AutoContinueOnCopilot.user.js) | Copilot: Auto Continue on Intercept Page | 當 Copilot 被導向攔截頁且網址包含 `_sm_nck=1` 時，自動點擊 Continue。 |

## 相關連結

- [Tampermonkey • Documentation](https://www.tampermonkey.net/documentation.php)
  - [@run-at](https://www.tampermonkey.net/documentation.php#_run_at)
