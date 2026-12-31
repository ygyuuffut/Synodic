# JavaScript 動態樣式與相容資料來源

[005 托盤](../design/MSD_AMENDMENTS.md#a005-1) 的分類標題沿用原生色彩。從單組回到全部時，MOONSHINE 設定頁計算尾端不足的捲動空間並設定 `--ms-tray-tail`。換組或再次篩選後清除，僅作用於開發者清單。

2026-11-01 綜合修復：catalog只按原class／action標記呈現用途，不生成新遊戲欄位。
`is-active`為既有Scale Auto來源class，201消費為持續選中。`hidden`保留標準DOM
屬性並以既有owner切換；無新MOD eligibility路徑。Compendium由既有render增加
共用chevron SVG markup，旋轉僅表示方向，無新量測／timer／事件。

這些來源需要執行期值或由既有 Native 格式轉換，仍保留在原 JS owner。靜態 layout 字串已抽到 canonical CSS，其餘未因檔案整理改行為。下表的 property／class 是原碼字面搜尋索引；變數組合的值需在對應 JS 追蹤，不能把沒有固定字面命中當成未使用。

2026-10-31 SVG button Nightly：`component.catalog:buttonSkin/projectedButton` 與
既有 actions／chrome／combat／card_panel／run_report factory 設定
`data-ms-button`、`data-ms-button-size`、`data-ms-button-shape`、
`data-ms-button-tone`；只有明確的既有 accent 寫入 `--ms-button-accent`。
靜態皮膚／各狀態位於 `components/201-buttons.css`，在原 runtime-layout slot 的
200 片段之後組裝；沒有新注入位置。`theme.familyColors` 不變，CSS 的局部
color-mix 不回寫色票。相同 metadata 不重寫屬性、不重建文字、不增加 hover
listener、timer、量測或 capture。下方行號為遷移時的搜尋錨點，不是固定 API。

## Stylesheet 建立／轉換

| 來源 | 真實注入位置與依賴 | 維護狀態 |
| --- | --- | --- |
| `component.fonts` | `#MOONSHINE-font-roles`：由 `api.fonts.roles/resolve` 生成 root CSS variables；LUNAR 負責字體來源／FontFace | ACTIVE |
| `view.workspace:resources` | 封閉的既有測量 workspace style：將 `api.styles()` 轉成來源格式，末尾兩條 workspace geometry 固定規則仍留原處 | COMPATIBILITY |
| `view.runtime:render` | `#MOONSHINE-runtime-style`：`style_adapter.convert(api.styles())` + `MOONSHINE_LAYOUT_CSS`；只在 styles revision 改變時寫入 | COMPATIBILITY |
| `view.style_adapter` | 遞迴保留 media／supports／keyframe 與 selector specificity，將 source aliases 轉成 owned tree；沒有新增 runtime stylesheet 解析路徑 | COMPATIBILITY |
| `view.graphics_quality:apply` | 在既有 runtime-style 重選 artwork URL；本輪未加 fetch、cache clear 或重載 | ACTIVE |
| `inject_mobile:font_resources` | 產生 LUNAR-font-resources／manifest／原始 import 可逆記錄；bootstrap 加既有兩個 face，原位置保留 | COMPATIBILITY |
| `lunar.bridge.native:sourceSheet/styles` | 唯讀 Native stylesheet + `MOONSHINE-source-css`，作為 LUNAR 資料；不組裝 MOONSHINE 介面 | COMPATIBILITY |

## Inline style、CSS variables、Class／ID 動態索引

所有 JS 路徑相對 `SYNODIC/moonshine/`。這些是目前實際產生／更新 DOM 的位置，不是要新建的檔案。各行連回原模組，未移動 function 或事件生命週期。

| JS owner／搜尋行號 | Style properties／字面變數 | 動態 class 呼叫數 |
| --- | --- | ---: |
| [moonshine.animation.accordion.cjs](../moonshine/moonshine.animation.accordion.cjs)：18, 20, 23, 24, 25, 30, 45 | `height`, `overflowAnchor` | 6 |
| [moonshine.animation.card_hand.cjs](../moonshine/moonshine.animation.card_hand.cjs)：7 | `--combat-lift`, `height`, `left`, `setProperty`, `top`, `width`, `zIndex` | 1 |
| [moonshine.component.actions.cjs](../moonshine/moonshine.component.actions.cjs)：4, 14, 17 | `fontSize`, `transform` | 4 |
| [moonshine.component.card_thumbnail.cjs](../moonshine/moonshine.component.card_thumbnail.cjs)：18, 21, 22 | `--ms-card-color`, `--ms-cost-scale`, `--ms-uses-scale`, `setProperty` | 1 |
| [moonshine.component.catalog.cjs](../moonshine/moonshine.component.catalog.cjs)：94, 100, 101, 107, 125 | `--ms-`, `setProperty` | 0 |
| [moonshine.component.fonts.cjs](../moonshine/moonshine.component.fonts.cjs)：2 | style template／attribute copy | 0 |
| [moonshine.component.inspection.cjs](../moonshine/moonshine.component.inspection.cjs)：13 | `height`, `width` | 0 |
| [moonshine.component.location.cjs](../moonshine/moonshine.component.location.cjs)：6, 12 | `--digits`, `removeProperty`, `setProperty`, `visibility` | 0 |
| [moonshine.component.map.cjs](../moonshine/moonshine.component.map.cjs)：8, 10, 19 | `aspectRatio`, `height`, `left`, `top` | 1 |
| [moonshine.component.run_report.cjs](../moonshine/moonshine.component.run_report.cjs)：10, 11, 12, 15 | `backgroundColor`, `color`, `width` | 1 |
| [moonshine.component.text_prompt.cjs](../moonshine/moonshine.component.text_prompt.cjs)：18 | `height`, `top`, `width`, `zoom` | 0 |
| [moonshine.component.theme.cjs](../moonshine/moonshine.component.theme.cjs)：24, 26 | `zoom` | 0 |
| [moonshine.component.upgrades.cjs](../moonshine/moonshine.component.upgrades.cjs)：49 | `transform` | 2 |
| [moonshine.view.actions.cjs](../moonshine/moonshine.view.actions.cjs)：8, 59 | `--ms-view-height`, `height`, `setProperty`, `top`, `width`, `zIndex`, `zoom` | 2 |
| [moonshine.view.background.cjs](../moonshine/moonshine.view.background.cjs)：6, 8, 32, 33, 41, 46, 49, 66, 72, 85 | `backgroundImage`, `backgroundSize`, `cssText`, `getPropertyPriority`, `opacity`, `setProperty` | 0 |
| [moonshine.view.card_detail.cjs](../moonshine/moonshine.view.card_detail.cjs)：26, 30, 67, 68, 69, 70, 133, 134, 137, 168, 264, 272 | `--stg-md-accent`, `--stg-md-art-image-height`, `--stg-md-art-image-left`, `--stg-md-art-image-top`, `--stg-md-art-image-width`, `--stg-md-cost-size`, `removeProperty`, `setProperty`, `zoom` | 10 |
| [moonshine.view.card_panel.cjs](../moonshine/moonshine.view.card_panel.cjs)：5, 6 | `--card-panel-vh`, `position`, `setProperty`, `zIndex`, `zoom` | 0 |
| [moonshine.view.collected_data.cjs](../moonshine/moonshine.view.collected_data.cjs)：3 | `height`, `top`, `width`, `zoom` | 1 |
| [moonshine.view.combat.cjs](../moonshine/moonshine.view.combat.cjs)：5, 7 | `--combat-vh`, `setProperty`, `zoom` | 0 |
| [moonshine.view.compendium.cjs](../moonshine/moonshine.view.compendium.cjs)：198, 211, 216, 231, 240, 250, 321 | `--stg-ms-index`, `setProperty`, `zoom` | 2 |
| [moonshine.view.deck.cjs](../moonshine/moonshine.view.deck.cjs)：104, 118, 122, 147, 150, 157, 161, 208 | `--stg-ms-index`, `setProperty`, `zIndex` | 0 |
| [moonshine.view.dialogs.cjs](../moonshine/moonshine.view.dialogs.cjs)：27, 33, 128, 132, 186, 192, 212, 216 | `--stg-dev-accent`, `color`, `fontSize`, `removeProperty`, `setProperty`, `zoom` | 29 |
| [moonshine.view.game_chrome.cjs](../moonshine/moonshine.view.game_chrome.cjs)：34, 44, 45, 225, 228, 257, 272, 397, 398, 399, 418, 447, 458, 461, 483, 484, 485, 486, 637, 713, 716, 839, 842, 902, 903 | `--stg-character-visual-width`, `--stg-mobile-vh`, `--stg-zoom`, `backgroundImage`, `height`, `left`, `opacity`, `removeProperty`, `setProperty`, `top`, `transform`, `visibility`, `width`, `zIndex`, `zoom` | 24 |
| [moonshine.view.graphics_quality.cjs](../moonshine/moonshine.view.graphics_quality.cjs)：9, 10 | `backgroundImage` | 0 |
| [moonshine.view.lab_notice.cjs](../moonshine/moonshine.view.lab_notice.cjs)：6 | `height`, `top`, `width`, `zoom` | 1 |
| [moonshine.view.loading.cjs](../moonshine/moonshine.view.loading.cjs)：3 | `--MOONSHINE-loading-scale`, `setProperty` | 0 |
| [moonshine.view.location.cjs](../moonshine/moonshine.view.location.cjs)：5, 6, 17, 20 | `--hud-bottom`, `--hud-left`, `height`, `opacity`, `pointerEvents`, `setProperty`, `top`, `width`, `zoom` | 2 |
| [moonshine.view.main_menu.cjs](../moonshine/moonshine.view.main_menu.cjs)：30, 33, 54, 59 | `zoom` | 3 |
| [moonshine.view.main_menu_watermark.cjs](../moonshine/moonshine.view.main_menu_watermark.cjs)：6, 12 | `fontFamily`, `fontSize`, `fontWeight`, `opacity` | 0 |
| [moonshine.view.mods.cjs](../moonshine/moonshine.view.mods.cjs)：39 | `height`, `top`, `width`, `zoom` | 0 |
| [moonshine.view.recovery.cjs](../moonshine/moonshine.view.recovery.cjs)：4, 7 | `cssText`, `height`, `setProperty`, `top`, `width`, `zoom` | 0 |
| [moonshine.view.report_export.cjs](../moonshine/moonshine.view.report_export.cjs)：5 | `backgroundImage` | 0 |
| [moonshine.view.result.cjs](../moonshine/moonshine.view.result.cjs)：5 | `--result-width`, `height`, `setProperty`, `width`, `zoom` | 0 |
| [moonshine.view.root_guard.cjs](../moonshine/moonshine.view.root_guard.cjs)：7, 10, 13, 14 | `height`, `opacity`, `top`, `width`, `zoom` | 0 |
| [moonshine.view.run_report.cjs](../moonshine/moonshine.view.run_report.cjs)：10 | `height`, `top`, `width`, `zoom` | 0 |
| [moonshine.view.runtime.cjs](../moonshine/moonshine.view.runtime.cjs)：33, 40, 44, 48 | `--ms-visual-top`, `getPropertyValue`, `length`, `setProperty` | 0 |
| [moonshine.view.saves.cjs](../moonshine/moonshine.view.saves.cjs)：56, 70, 137, 140, 143, 273 | `fontSize`, `transform`, `zoom` | 9 |
| [moonshine.view.scan.cjs](../moonshine/moonshine.view.scan.cjs)：7, 8, 10, 18, 33 | `height`, `top`, `transform`, `visibility`, `width`, `zoom` | 0 |
| [moonshine.view.scene_transition.cjs](../moonshine/moonshine.view.scene_transition.cjs)：9, 12, 14 | `--MOONSHINE-loading-scale`, `backgroundColor`, `backgroundImage`, `backgroundPosition`, `backgroundRepeat`, `backgroundSize`, `opacity`, `setProperty` | 2 |
| [moonshine.view.settings.cjs](../moonshine/moonshine.view.settings.cjs)：36, 103, 111 | `--stg-ms-index`, `--stg-ms-tab`, `setProperty` | 8 |
| [moonshine.view.story.cjs](../moonshine/moonshine.view.story.cjs)：4, 5, 16 | `--ms-native-scale`, `backgroundImage`, `getPropertyValue`, `removeProperty`, `setProperty`, `zoom` | 0 |
| [moonshine.view.updates.cjs](../moonshine/moonshine.view.updates.cjs)：6, 7 | `removeProperty`, `width` | 0 |
| [moonshine.view.workspace.cjs](../moonshine/moonshine.view.workspace.cjs)：7, 9, 32, 35, 58, 68, 72 | `--stg-mobile-vh`, `cssText`, `getPropertyValue`, `removeProperty`, `setProperty`, `zoom` | 9 |

`view.recovery:fallback` 保留其緊急最小 inline CSS，避免 renderer／一般樣式故障時依賴它們；`view.report_export` 的 Canvas 顏色／字體／膠囊描繪是輸出圖片演算法，不是瀏覽器 CSS，本輪只建立索引。Native 來源帶入的 style attrs 仍由 LUNAR 提供資料、副本經 workspace／catalog patch；不在本輪把來源的 JS／HTML 拆走。

## 字體、動畫與狀態

- CSS keyframes／media 在原片段保留；Web Animations 的 keyframe arrays 仍由 `animation.*`、background／root_guard／bootstrap 所有。CSS 拆分不合併這些不同的動畫 owner。
- `data-ms-class`／`data-ms-id` 別名、`data-ms-component`、`data-ms-pure`、`data-action-id`、`data-affiliation`、`data-status`、`data-presentation-mode` 與 hidden/inert 由既有元件和 API 狀態改動；索引見 COMPONENT_MAP。
- `--SYNODIC-font-*` 仍依 LUNAR resource registry；`@font-face`、原版 Google font import gate 和載入位置沒有改動。
- 原 CSS 結構遷移本身不重新映射色票。其後使用者授權的 SVG button Nightly
  僅在 201 opt-in 元件新增局部狀態變數；family palette 原檔不變，沒有 CSS
  @layer、另一個 Shadow DOM 或 LUNAR 資料欄位。

2026-11-01：Main Menu 的 Fill 變數只由014 CSS寫入，201按尺寸選擇是否使用；
沒有新的 JS width setter、尺寸量測、observer 或 viewport event。catalog既有
projectedButton只把menu-btn的size從xlarge改large，原callback／sourceattrs不變。
