# Tampermonkey Userscripts

這個專案整理了我自己使用的 Tampermonkey 使用者腳本，目標是改善常用網站的操作流程與使用體驗。

## 使用方式

1. 先依據不同瀏覽器安裝好 Tampermonkey 擴充套件！

| Google Chrome                                                                                                                                                                                            | Microsoft Edge                                                                                                                                                                                                          | Mozilla Firefox                                                                                                                                                                | Apple Safari                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [![Chrome](https://user-images.githubusercontent.com/88981/220149382-8ffa83d5-8561-4dc9-929f-96cde2f6ed43.png)](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) | [![Edge](https://user-images.githubusercontent.com/88981/220149387-9e173b2c-b5f1-40bf-bdaf-c2f0d2bb5a6d.png)](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd?hl=zh-TW) | [![Firefox](https://user-images.githubusercontent.com/88981/220149390-50010c13-e3c8-4dc9-a120-e267fbcc1e73.png)](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) | [![Safari](https://user-images.githubusercontent.com/88981/220149393-374714eb-0d9e-4fe3-88d0-8195382cfe42.png)](https://apps.apple.com/us/app/tampermonkey/id1482490089) |

2. 要到[管理擴充功能](chrome://extensions/)頁面啟用「開發人員模式」選項

3. 要到**篡改猴**的**擴充功能管理頁面**啟用「允許使用者指令碼」選項

   ![允許使用者指令碼](images/allow-access-to-user-scripts.png)

4. 點擊以下 **使用者腳本 (Userscript)** 的**安裝圖示**即可啟動 Tampermonkey 擴充套件頁面，按下 **Install** 即可自動安裝完畢！

## 腳本清單

| 安裝                                                                                                                                                                     | 腳本名稱                                 | 用途簡介                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | --------------------------------------------------------------------- |
| [📥](https://raw.githubusercontent.com/poychang/tampermonkey-userscripts/main/src/AutoContinueOnChatGPT.js) | ChatGPT: Auto Continue on Intercept Page | 當 ChatGPT 被導向攔截頁且網址包含 `_sm_nck=1` 時，自動點擊 Continue。 |

## 相關連結

- [Tampermonkey • Documentation](https://www.tampermonkey.net/documentation.php)
  - [@run-at](https://www.tampermonkey.net/documentation.php#_run_at)
