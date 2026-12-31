# SYNODIC Core 1.2.0

適用《Slay the Giantess》0.3000 完整版 PC 和免費 DEMO。兩版共用一個 Core，內含 LUNAR API 1.1 與 MOONSHINE 1.2.0。

**THEIA 安裝相容性待該專案另行更新與驗證。** 請保留未修改的原版遊戲，先匯出重要存檔，等待 THEIA 確認支援。兩版在同一網站可能共用儲存空間，建議分開使用瀏覽器設定檔。

## 本版重點

- 指南支援滑動翻頁和點選熱點。完整版有 19 頁，體驗版另有 Gallery 和 Demo 兩頁。
- 劇情動畫可從工具列重播，圖鑑支援片尾重播。改善掃描操作、角色資訊、地圖、商店與戰鬥卡牌的手機顯示。
- DEMO 七個結束頁都可返回首頁。點擊遮罩可收起文案，點 Show Details 重新展開。桌面收起後切回手機也能恢復說明。
- 圖鑑區分未發現與完整版限定項目。恢復三個戰鬥預告，修正相簿進度分母。
- 保存一般偏好和各聲道音量。手動與自動存檔各自保存出牌統計，回執顯示實際增減張數。原本沒有統計的舊檔無法補回歷史次數。

## 下載與驗證

安裝用檔案為 `synodic-core-1.2.0.zip`。重建請用 `synodic-source-1.2.0.zip`。請以 `SHA256SUMS.txt` 核對下載檔，另以 `manifest.json` 核對原版遊戲。兩個 ZIP 都不含原版遊戲、玩家存檔或私人模組。

本次使用隔離的桌面 Chrome 測試手機直向介面，外部媒體使用受控回應。實體裝置、真實 CDN、全線通關和長時間運作仍需另驗。先前觀察到的 Chrome Error 5 尚未確認根因。

## English

Core 1.2.0 targets both original STG 0.3000 editions. It adds illustrated tutorials, replay controls, persistent sound settings, accurate card receipts and demo-specific Compendium and ending controls. Back up your saves and use separate browser profiles for the editions. THEIA installation and compatibility testing are pending in the installer project. The local runtime checks use isolated Chrome with substitute media.
