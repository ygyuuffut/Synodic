# MOONSHINE 元件與樣式地圖

## Milestone 09 · STG Build 2001

| SVG | 元件與入口 | 樣式來源 | 檢查重點 |
| --- | --- | --- | --- |
| 010、013 | component.card_thumbnail、view.card_detail | 沿用卡牌零費樣式 | 缺費用顯示灰色 0，保留鎖定及特殊圖示 |
| 020、024 | view.story、view.actions | compatibility/067-lab-story-background.css | 單出口 Continue、多出口 Actions、過場設定、跨段黑幕 |
| 006／024 Amendment 1、020 | view.settings、view.story | components/204、screens/038、compatibility/067 | Story Brightness 與 Font Size 同寬，遮罩與原漸層分段合成 |
| 021 | component.inspection | components/100-inspection.css | 等待時不露工具列，解碼後整體淡入 |
| 015 | Minor Loading 的 .MOONSHINE-scene-arc | components/000-loading.css | fill-box、中心旋轉、20 FPS、其餘字形固定 |
| 001／002、030 | view.main_menu、view.runtime、component.map、component.map_visuals、component.location | screens/014-main-menu.css、既有地圖圖示 | 返回焦點、Completed Level、跨區例外 |
| 020、029、033 | view.story、view.actions、component.card_panel、view.card_panel、component.card_thumbnail | screens/080-actions.css、components/150-card-panel.css | 劇情展開、事件回看、選牌及 Finished 單卡居中 |
| 031 Amendment 1、032 | view.combat、view.run_report | screens/130-combat.css、screens/190-run-report.css | 能量位置、Prelude 淡入淡出、兩組署名顏色 |
| 016 修訂 | view.saves、component.popups | screens/036-saves.css | LOAD／profile_save／EXPORT、可寫入條件、手動成功提示 |
| 020／022 | view.story、component.popups | 既有 Popup 樣式 | 玩家 HP 與具名角色區分、同列回執去重、戰鬥抑制 |
| 029 修訂 | view.actions 的 itemsFor | screens/080-actions.css | Meditated、Changed Alignment、面板標題分離 |
| 031／032 修訂 | component.combat、view.run_report、view.report_export | screens/130-combat.css、screens/190-run-report.css、components/034-card-detail.css | 膠囊圖形中心、卡身 opacity、Google Sans Flex 500 |
| 014 | view.lab_notice、component.run_report | components/015-confirm-fullscreen.css、components/070-lab-notice.css、screens/190-run-report.css | Embark 兩種結果、Coming Soon 單一 OK |
| 020／021 | view.story、view.game_chrome、animation.effects | screens/038-story-shell.css、compatibility/064-background-shake.css | Boss 單一出口、CG 來回、Savannah 顯示副本、硬震不偏移 |
| 013／027／031／032 | view.card_detail、view.actions | components/034-card-detail.css、screens/080-actions.css | 只有 data-lunar-story-gain 保留 STG 獲卡動畫 |
| 027（6） | component.actions、view.actions、input.story_actions | screens/080-actions.css | .MOONSHINE-upgrade-store-overlay、.MOONSHINE-upgrade-grid。兩欄、多列縱捲、底列固定、唯讀收據 |
| 028（1） | component.actions、view.actions | screens/080-actions.css、screens/090-scan.css | 完成勾圈、再次閱讀及返回 |
| 029（3） | component.card_panel、input.card_panel、view.card_panel、view.compendium | components/150-card-panel.css | data-ms-alignment、卡牌工具列、換牌後的雙卡收據 |
| 030（2） | view.map、component.location、view.location、view.collected_data、view.story_hud | screens/160-map.css、compatibility/062-map-header.css、components/063-location.css | data-map-hud、圖例、返回焦點與路線命中區 |
| 031（5） | component.combat、view.combat、input.combat、animation.card_hand、component.result、view.result、component.popups | screens/130-combat.css、screens/140-result.css | #MOONSHINE-combat、#MOONSHINE-combat-dialog、#MOONSHINE-result，選中、攻擊、獎勵與敗場 |
| 032（1） | component.run_report、view.run_report、view.report_export、component.symbols | screens/190-run-report.css | .MOONSHINE-report-mini-label、下載整份、不匯出操作列、Continue 單次轉送 |

JS 的檔名前綴均為 moonshine/moonshine. 。CSS 路徑相對本目錄。卡片沿用共用詳情與縮圖。

這是日後 UI 修改的主要入口。2026-11-01綜合修復更新：201尊重hidden／16px padding；catalog用途映射與014／015／032／033原位修正。Compendium維持垂直Grid、主工具／導航Circle、Back pill；不得強蓋switch／segment／卡面。套用 SVG／元件母板前先讀 [UI 母板使用規則](../design/UI_MASTER_RULES.md)（2026-11-01 Button 寬度／Main Menu 契約）。狀態：`ACTIVE`＝仍在維護的現有元件；`LEGACY`＝尚未重設計；`REDESIGNING`＝視覺重建中；`APPROVED`＝新版已驗收；`COMPATIBILITY`＝Native 共存／來源轉換專用。2026-10-31 起，共用按鈕依使用者提供的 SVG 進入第一輪 `REDESIGNING`；尚未標為藝術驗收 `APPROVED`。

以下路徑相對本目錄。JS 路徑相對 `SYNODIC/`，表內 `component.*`／`view.*` 均為 `moonshine/moonshine.<名稱>.cjs` 的縮寫；它們是真實檔案，不是建議的新模組。主要 selector 是搜尋錨點，不能單憑名稱判斷可刪除。`MOONSHINE-source-*` 是既有模板格式，最後經 style_adapter 轉為 owned selector；`data-ms-class`／`data-ms-id` 是呈現資料別名。

## 共用依賴與搜尋順序

1.1.0 的頁面按 [MSD 直向適配規範](../design/UI_MASTER_RULES.md#moonshine-ui-110-by-msd--mobile-viewport-adaptation)
實裝。可見高度及頂端偏移來自 `view.workspace`／`view.runtime`，安全區 token
在 [200](compatibility/200-runtime-layout.css)。201 的文字按鈕讀既有
`--stg-prose-scale`，高度以 SVG 為下限，由內容決定何時增加行數。
下拉元件讀同一文字比例，專用的標頭與選項由 [202](components/202-dropdown.css) 繪製。
一般 MOONSHINE 捲動區的外觀由 [203](components/203-scrollbar.css) 提供。
Settings 與遊戲內 Options 的滑桿共用 [204](components/204-slider.css)，
以 `data-ms-slider` 查軌道及原生滑塊，用 `data-ms-slider-marks` 查刻度中心。
006 進階設定的等寬軌道與兩種讀數字級在 [032](screens/032-settings.css)，
以 `data-ms-slider-auto` 定位 Auto 的文字樣式。

新增或擴充選項面板時，先查 [Adaptive 布局規範](../design/UI_MASTER_RULES.md#選項面板的-adaptive-布局)。
模組共用控制項由 [元件庫](../moonshine-components/CATALOG.md) 查找，按對應的呈現與操作模式接入。

一般模板畫面共用 [viewport Tokens](tokens/010-viewport-typography.css)、[mobile base](foundation/011-mobile-base.css)、[Native 字體覆蓋](compatibility/012-native-typography.css)、[viewport shell](compatibility/013-viewport-shells.css)。所有 owned 元件使用的 logical font roles 來自 `component.fonts`；色票見 [tokens/README.md](tokens/README.md)。後置 [runtime layout](compatibility/200-runtime-layout.css) 可能再次覆蓋 template／primitives；不能只改第一個命中的 CSS。

要改一個畫面：先讀本表的**所有 CSS 來源** → 對照 JS 建構與動態狀態 → 讀共用依賴 → 按 [css-order.txt](css-order.txt) 找前後覆蓋 → 執行 Local Host 對應 scenario。原61個片段及後續201（共62個）的原始出處與大小在 [SOURCE_INVENTORY.md](SOURCE_INVENTORY.md)；inline styles、class／變數寫入和 stylesheet 注入在 [DYNAMIC_STYLES.md](DYNAMIC_STYLES.md)。

## 019–026 直向組裝入口

- 019 依 `view.game_chrome` 的角色選擇器和 018 CSS 接入，圖示由共用 `component.symbols` 提供。
- 020–022 由 `view.story`、`component.chrome`、`view.game_chrome`、`view.actions` 與 `component.popups` 分別管理持久節點、CG、行動與提示；相關布局見 038、042、080。
- 023–025 的 Story HUD、Profile、Deck／Upgrades、Options、Giantess 和 Collected Data 由 `component.chrome`、`view.game_chrome`、`component.card_panel`、`view.settings`、`view.collected_data` 接入既有介面；以 [畫面規則](../design/UI_MASTER_RULES.md#角色劇情與掃描019026) 決定局部造型。
- 023／025 的 Profile 由 `view.story_hud` 和 028 共用單行頁首、底列及 HP 徽章。023 的姓名由 `location.storyProfile` 解析，卡組和升級沿用 108×140 卡牌及可捲動面板。024 的所有遊戲內入口透過 032 和 037 共用 Audio／Display 外框。
- 026 的 `component.scan` 保留 Scanner 和 Report 節點，`view.scan` 管理選頁、焦點、目標釋放、暫停與 CG 返回。090 配置面板，100 提供共用的 021 全螢幕 CG。進度、完成、Archive 權限與圖像來源交給既有 API。

## 共用動畫入口

按互動用途查現有程式入口，採用同一機制前先確認該畫面的提交、焦點及關閉時點。
[視覺規則](../design/UI_MASTER_RULES.md#元件切換與-accordion-動畫2026-12-08) · [逐步採用規則](../DEVELOPMENT.md#nightly-110-第二輪修正-62026-12-08)

| 動畫用途 | 現有定義 | 目前用法與控制時點 |
| --- | --- | --- |
| 窗口內換頁／淡出淡入 | [animation.components](../moonshine/moonshine.animation.components.cjs) 的 `fade`；[032](screens/032-settings.css) 的 `stg-settings-fade-in`／`-out` | `view.settings:selectTab` 等淡出後替換標題及內文，外框和固定操作列留在原位。008 警告的進場用 [015](components/015-confirm-fullscreen.css)，離場由 `view.dialogs` 呼叫 `fade`。 |
| 開合／浮層 | [032](screens/032-settings.css) 的 `.stg-ms-advanced`、[202](components/202-dropdown.css) 的 `ms-dropdown-in`；`animation.components:overlay` | Settings 的 `disclose` 配合區塊顯示及淡出收合。ACTIONS、Mods、Collected Data、Location 的浮層已有 scrim 與面板聯動，各自保有關閉回呼。 |
| Accordion | [animation.accordion](../moonshine/moonshine.animation.accordion.cjs) 的 `height`／`controller`；[032](screens/032-settings.css) 的 `.stg-ms-scene-entry` | Developer 的 `showScene` 組合淡出、局部高度及配色過場。ACTIONS、Mods、Collected Data 使用共用 controller。各 View 決定何時可確認或執行操作。 |
| 存檔列開合 | [animation.accordion](../moonshine/moonshine.animation.accordion.cjs) 的 `controller`、[036](screens/036-saves.css) | Guide 016 由 `view.saves` 指定可見列，控制器在同一列量測兩端並播放高度動畫。先收合舊列，詳情淡入後啟用新列。017 Mods 使用同一控制器。 |
| 開關 | [032](screens/032-settings.css) 的 `.stg-ms-switch`、`[aria-checked]` 及 `span::before` | Settings 的 Master Sound、Screen Shake 等共用軌道變色與把手位移。`view.settings` 同步有效設定與 ARIA 狀態。 |
| 選中底板／滑桿 | [032](screens/032-settings.css) 的 `.stg-ms-tabs::before`／`.stg-ms-segment-indicator`；[204](components/204-slider.css) 的 `data-ms-slider` | Settings 的頁籤與分段控制滑動底板，Compendium 共用頁籤底板，Deck 的 Y/N 及排序用分段底板。原生 range 的拖曳跟隨 `input`，畫質和 UI Scale 依既有時點提交。後續調整時一併覆核分段底板的 reduced motion。 |

`MOONSHINE_ACCORDION.fadeMs` 也供 Settings 換頁、收合及警告淡出使用，調整時長前先查這些用法。

## 基礎與共用元件

| 元件／狀態 | 全部專屬 CSS 來源；主要 selector | JS／DOM 建立入口 | 依賴、Native 共存與動態內容 |
| --- | --- | --- | --- |
| Viewport／基礎 `COMPATIBILITY` | [010](tokens/010-viewport-typography.css)、[011](foundation/011-mobile-base.css)、[012](compatibility/012-native-typography.css)、[013](compatibility/013-viewport-shells.css)、[030](compatibility/030-existing-phone-profiles.css)、[200](compatibility/200-runtime-layout.css)；`.MOONSHINE-document-html`、`#MOONSHINE-root` | `view.workspace:viewport`、`view.game_chrome:updateMode`、`view.display`、`view.runtime` | scope、safe area、zoom 和既有 A35／landscape overrides；不是新模式適配。JS 動態寫 viewport／scale，不搬動宣告的 scope。 |
| 純 UI primitives `ACTIVE` | [050](components/050-primitives.css)、[200 後置對應規則](compatibility/200-runtime-layout.css)；`[data-ms-pure="true"][data-ms-component="button/panel/card/pill/slider/number/symbol/scroll"]` | `component.catalog:create` | 元件可指定 `--ms-*`；button、panel、pill 等在目前仍同一連續片段，避免為分類改順序。無遊戲判定。 |
| 共用 SVG 按鈕 `REDESIGNING` | [201](components/201-buttons.css)，位於 runtime-layout 的200之後；`[data-ms-button]`／`data-ms-button-size/shape/tone` | `component.catalog:button/create/projectedButton`；`component.actions:button`、`component.chrome:button`、`component.combat:button`、`component.card_panel:create`、`component.run_report:button` | 唯一樣本為 [Affinity SVG](<../design/MD3 svg Files/SYNODIC-Mobile-CSS-Element-Buttons.svg>)，以最新保存版為準。四尺寸、pill／round、solid／20% translucent／outline、Default／Hover／Pressed／Disabled 共用幾何與狀態規則。Regular／Large 為 intrinsic minimum，只有明確布局的 `--ms-button-layout-width` 能 Fill；Compact／XLarge 60／144px 固定、round 不讀 Fill。Noto Sans 字級8／10.667／13.333／16px。面板的 Regular 標籤依 [018](<../design/MD3 - Page Guides/018-Buttons Formatting.svg>) 對齊，配色由 `appearance: panel` 提供。十個 family 源色仍取未改的 `MOONSHINE_THEME.familyColors`；Scan、Upgrade、Report Save、danger／menu-primary／Mods status 保持既有語義色，必要的 ink／surface 明暗由共同規則推導。只加呈現 metadata，沒有新 listener、量測、命令、buffer／生命週期。手牌／卡面、ACTIONS／Mods 內部 accordion controls、tabs／segmented choices／Save row heads 保留專屬形狀。 |
| 字體／色票 `ACTIVE` | [010](tokens/010-viewport-typography.css)、[012](compatibility/012-native-typography.css)、[200](compatibility/200-runtime-layout.css) 與各元件內原有色彩宣告 | `component.fonts` 建立 `MOONSHINE-font-roles`；`component.theme` 提供 `familyColors` | logical roles、font-face 由 LUNAR 既有資源提供；ACTIONS／HUD／卡面有不同呈現變體，不能統一改色。完整十個 family 值見 tokens 索引。 |
| 確認／Alert／Fullscreen `ACTIVE` | [015](components/015-confirm-fullscreen.css)、[200](compatibility/200-runtime-layout.css) · `stg-confirm-modal`、`stg-fs-prompt` | `view.dialogs:fullscreen/confirm` | Guide 014 的普通與危險版共用 256×160 外框、可捲動正文和 32px 底列。原版保有各回呼與全螢幕手勢。 |
| Owned text/password prompt `ACTIVE` | [041](components/041-text-prompt.css) · `.MOONSHINE-text-prompt-*` | `component.text_prompt:open/retry` | 010 Passkey 使用紅色變體，017 Mods Search 使用 Lavender。共用焦點、Tab、Escape 和 viewport 適配。 |
| 通知 Popup `ACTIVE` | [045](components/045-popups.css)；`#MOONSHINE-popups`、`.MOONSHINE-popup`、`data-tone`、`data-sign` | `component.popups:show/clear`、`updates.subscribeStatistics` | 022 自適應堆疊共用陰影及點擊淡出，戰鬥時清空停用。Reset 版型用於 009 教程及 010 圖鑑重設。 |
| 卡牌詳情／獲得／移除 `ACTIVE` | [034](components/034-card-detail.css)、[044](components/044-card-removed.css)、[200 popover](compatibility/200-runtime-layout.css)；`stg-md-card`、`stg-md-cost`、`cards.detailBackdrop` | `view.card_detail:enhance/loadArtwork`、`input.actions` | 013 標頭為費用與次數。標題換行，效果與引文捲動。保留原版回執數量與繼續回呼。 |
| 升級詳情 `ACTIVE` | [035](components/035-upgrade-detail.css) 與共用 034；`stg-md-upgrade` | `component.upgrades:cardSymbolForTitle`、`view.card_detail` | 013 的扳手標誌、金色卡框和母板插圖，仍消費原版資料。ACTIONS 的商店及報告預覽沿既有入口。 |
| 卡牌縮略 `ACTIVE` | [120](components/120-card-thumbnail.css)，戰鬥內覆蓋 [130](screens/130-combat.css)；`.MOONSHINE-card-thumbnail*` | `component.card_thumbnail:create/update/resource`；`component.upgrades:cardSymbol` | 共用 108×140 母板與卡名側欄、費用／次數。未發現卡使用灰階，不帶圖片或動作。各消費者決定可用寬度。 |
| 地點／附近資訊 `ACTIVE` | [063](components/063-location.css)、[062 anchor 相容](compatibility/062-map-header.css)、[200](compatibility/200-runtime-layout.css)；`#MOONSHINE-location-root`、`.MOONSHINE-location-*`、`.MOONSHINE-symbol-slot` | `component.location:menu/patch`、`component.symbols`、`view.location:open` | 獨立 root、動態 hud anchor／digits／背景暫停、legend／角色數值；資料只經 LUNAR。063 內還包含 location 專用 symbol slot，不能誤當所有圖示的全域樣式。 |
| 畫質 Slider `ACTIVE` | [170](components/170-graphics-quality.css)；`.MOONSHINE-graphics-quality*` | `component.graphics_quality:create`、`view.graphics_quality` | Settings／Ingame Options 共用；draft、選中檔位、commit／遮罩保持既有生命週期，六檔規則仍在原來的 API。 |
| CG Inspection `ACTIVE` | [100](components/100-inspection.css)；`.MOONSHINE-inspection-*` | `component.inspection:create/mount/destroy` | 021 共用圖片、Fit／返回、手勢及載入失敗狀態。各入口提供自己的返回回呼。 |
| Loading／Scene curtain `ACTIVE` | [000](components/000-loading.css)、[064](compatibility/064-background-shake.css)、[065](compatibility/065-persistent-chrome.css) · `#MOONSHINE-loading`、`#MOONSHINE-scene-transition`、`#MOONSHINE-root-guard` | `bootstrap.loading.cjs`、`view.loading`、`view.scene_transition`、`view.root_guard` | 015 Major 在中心 20 幀／10 FPS，Minor 在右下 20 幀／20 FPS。字標採母板轉曲、CSS steps。遮罩與 readiness 由原 Loading owner 控制。 |

## 畫面與狀態

| 畫面／狀態 | 全部專屬 CSS 來源；主要 selector | JS／DOM 建立入口 | 依賴、Native 共存與動態內容 |
| --- | --- | --- | --- |
| Main Menu／水印 `REDESIGNING` | [014](screens/014-main-menu.css)、[201 button](components/201-buttons.css)、[061](screens/061-main-menu-watermark.css)、[064 原背景抑制](compatibility/064-background-shake.css) · `stg-mobile-main-menu`、`#MOONSHINE-main-menu-watermark` | `view.main_menu`、`view.main_menu_watermark`、`component.mods:launcher` | 001／002 Edit 1 的 300×40 基準選項、置中 cover 背景、75% 黑色遮罩、細斜體副標題、15% 字標及 48px 插件入口。首頁外框對齊可見尺寸，短視窗可使用多欄。既有 STG 存檔判定供應五／七項選項。 |
| 18+ 警告 `REDESIGNING` | [共用閱讀面板](components/016-reading-panel.css)、[016](screens/016-age-consent.css)、[200 高度](compatibility/200-runtime-layout.css) · `stg-consent-*`、`stg-mobile-reading-*` | `view.dialogs:age` | Guide 003。保留原始警告與接受／拒絕。Remember My Consent 在原 Accept 前，透過既有原版 checkbox port 設定選擇。 |
| Credits `REDESIGNING`／Dev Features `LEGACY` | [017](legacy/017-credits-developer.css)、[共用閱讀面板](components/016-reading-panel.css)、[200 高度](compatibility/200-runtime-layout.css) · `stg-mobile-credits-panel`、`stg-mobile-dev-panel` | `view.dialogs:tallPanel/restoreTallPanel/fitDevLabels` | Guide 004 的 Credits 使用閱讀面板、30% 遮罩及原版 Close。Dev Features 保留 tall shell 與原版動作。 |
| Character Select `ACTIVE` | [018](screens/018-character-select.css)、[064](compatibility/064-background-shake.css)；`stg-mobile-character-*`、`stg-mobile-character-card-shake` | `view.game_chrome:ensureCharacterCarousel` | 原版角色／locked／選擇回呼；動態 carousel、shake；CSS 內 keyframe 保留原名與順序。 |
| Map／Lab／Rest／Blessing 舊 shell `COMPATIBILITY` | [019](compatibility/019-map-rest-upgrade-shells.css)、[062](compatibility/062-map-header.css)、[030](compatibility/030-existing-phone-profiles.css)、[065](compatibility/065-persistent-chrome.css)、[067](compatibility/067-lab-story-background.css) | `view.game_chrome`、`view.updates`、`component.upgrades`，LUNAR 供來源格式 | 來源 SVG／劇情／交易 callback 仍由原版；抑制已搬到 owned chrome 的標題／legend，保留 Native 計算 geometry。不要為 CSS 分類刪除。 |
| Owned Map `ACTIVE` | [160](screens/160-map.css) ＋前一列相容 shell；`.MOONSHINE-map-canvas/node/edge*` | `component.map`、`component.map_visuals`、`view.map`、`input.map` | 節點／邊狀態、player marker、pan/scroll、viewport inline geometry；LUNAR 提供原版圖與 callback，CSS 不生成新路線。 |
| Story／正文／背景 `ACTIVE` | [020](screens/020-story-native-shell.css)、[038](screens/038-story-shell.css)、[039](compatibility/039-story-hud-overrides.css)、[065](compatibility/065-persistent-chrome.css)、[067](compatibility/067-lab-story-background.css)、[068](components/068-story-capsules.css)、[200](compatibility/200-runtime-layout.css)；`#MOONSHINE-story-box`、`#MOONSHINE-persistent-chrome`、`stg-story-*`、`data-ms-story-choice` | `component.chrome:create`、`view.story`、`view.story_phase`、`view.background`、`component.prose`、`animation.prose` | 038 的 `--ms-story-copy-*` 控制含休息區在內的 020 正文，字級隨 Font Size。原版敘事與判定由 LUNAR 提供。保留 Story Box、正文與翻譯節點。 |
| HUD／Tiny Information `ACTIVE` | [024](components/024-hud-source.css)、[026](compatibility/026-combat-hud.css)、[027](components/027-shared-hud.css)、[028](screens/028-tiny-information.css)、[039](compatibility/039-story-hud-overrides.css)、[066](components/066-hud-geometry.css)、[068](components/068-story-capsules.css)、[200](compatibility/200-runtime-layout.css)；`#MOONSHINE-top-hud`、`stg-mobile-top-hud-*`、`stg-mobile-tiny-*` | `component.chrome:create`、`view.story`、`view.game_chrome:ensureMobileTopHud/openMobileTinyInformation` | font roles、glyph、HP/DATA/alignment、installed upgrades；動態值與 geometry 原地 patch。028 中的 flexible upgrades 高度與 safe area 不可單獨拆成全域規則。 |
| Deck Browser `ACTIVE` | [029](screens/029-deck-browser.css)、[120](components/120-card-thumbnail.css)；`stg-mobile-deck` 來源別名 | `view.deck`，部分入口使用 `view.card_panel` | Compendium 樣式／卡牌縮略與牌組資料；原版 deck 權威不變。舊 deck 與語意 Card Panel 入口同時存在，改版先確認進入路徑。 |
| Story CG Viewer `ACTIVE` | [031](screens/031-cg-viewer.css)、[042](screens/042-cg-controls.css)、[100](components/100-inspection.css)；`#MOONSHINE-stg-mobile-cg-viewer` | `view.game_chrome`、`view.story:art`、`component.inspection` | 既有 art command 提供進出意圖。021 在解碼後淡入，在原畫面前淡出。Fit、觸控手勢及 CG 幾何屬元件。 |
| Settings `ACTIVE` | [014](screens/014-main-menu.css)、[015](components/015-confirm-fullscreen.css)、[032](screens/032-settings.css)、[061](screens/061-main-menu-watermark.css)、[170](components/170-graphics-quality.css)；`stg-mobile-settings-ui`、`stg-ms-*` | `view.settings:mount/render/selectTab/showScene`、`view.dialogs`、`component.symbols:outlined`、`animation.components:fade`、`animation.accordion:height` | 005–009 固定直向窗口和底列，分頁內容與警告用 opacity 交接。032 擁有選中底板、006 進階控制、008 長短場景列的呈現。原版 Developer 警告與場景 action key 沿既有路徑。Story Box alpha 的相容範圍在 038／`view.story`。 |
| Ingame Options `ACTIVE` | [037](screens/037-ingame-options.css)、[170](components/170-graphics-quality.css)、[200](compatibility/200-runtime-layout.css)；`stg-mobile-ingame-options`、`stg-ig-*` | `view.settings` 第二個 IIFE：`STG_MOBILE_INGAME_OPTIONS.open` | 024 共用遊戲內 Menu、Settings 和 Sound 的入口，以及頁首、底列、切頁、存讀檔和確認。 |
| Compendium `ACTIVE` | [032 共用面板與分頁](screens/032-settings.css)、[033](screens/033-compendium.css)、[041 Passkey](components/041-text-prompt.css)、[120 小卡](components/120-card-thumbnail.css)；`stg-mc-shell/content` | `view.compendium:render/switchPage/showOptions` | 010–012 共用穩定外框與兩欄捲動。分類與排序 Apply 提交。Passkey 進出、卡牌詳情、Close 沿既有原版路徑。 |
| Save／Load／Rename `ACTIVE` | [036](screens/036-saves.css)、[015 Prompt](components/015-confirm-fullscreen.css)、[021](compatibility/021-settings-save-controls.css)、[200](compatibility/200-runtime-layout.css) · `[data-ms-library-panel]`、`stg-msave-*` | `view.saves:render`、`view.dialogs:confirm` | 016 共用面板及列首內距。癖好徽章以 48×24px 為基準，讀數距各徽章右緣 8px。改名使用 015 的欄位、2px 底線及原版文字選取。動作列使用 201 的 `appearance: 'panel'`，標籤依 018。原版掌管存檔條件、slot、匯入／匯出與刪除。 |
| ACTIONS／Upgrade offers `ACTIVE` | [080](screens/080-actions.css)、[050](components/050-primitives.css)、[120 rest offer](components/120-card-thumbnail.css)；`#MOONSHINE-actions-root`、`[data-ms-action-window]`、`[data-ms-action-kind]`、`.MOONSHINE-upgrade-*` | `component.actions:row/offer/preview/updateRow`、`view.actions`、`input.story_actions`、`animation.accordion` | 020 使用母板 Accordion。LOVE 需求的 Affinity 圖示與數字和說明在同一組樣式內定義。入口與動畫保留故事選項的展開、確認和條件顯示。 |
| Scanner `ACTIVE` | [022 舊來源](compatibility/022-scanner-source.css)、[090](screens/090-scan.css)、[100](components/100-inspection.css)；`#MOONSHINE-scan-root`、`.MOONSHINE-scan-*` | `component.scan:create/patch`、`view.scan`、`input.scan` | 026 Scanner／Report 在同一窗口切換；可見時才擺放 target。進度、Freeze 和 View CG gate 由原版介面提供。 |
| Collected Data `ACTIVE` | [110](screens/110-collected-data.css)、[100](components/100-inspection.css)；`#MOONSHINE-collected-root` | `component.collected_data`、`view.collected_data` | list/grid／條目 report／inspection、讀取狀態與總數，無自創收集機制。 |
| Combat `ACTIVE` | [023 舊 combat source](compatibility/023-combat-source.css)、[026](compatibility/026-combat-hud.css)、[130](screens/130-combat.css)、[120](components/120-card-thumbnail.css)；`#MOONSHINE-combat`、`.MOONSHINE-combat-*` | `component.combat`、`component.combat_symbols`、`view.combat`、`input.combat`、`animation.card_hand` | hand selection／PLAY／modal／enemy art、hover/lift、piles、stat pills；資料／出牌規則不搬至 CSS。130 內既有色彩變數與重複覆蓋完整保留。 |
| Combat Result／Reward `ACTIVE` | [140](screens/140-result.css)、[120](components/120-card-thumbnail.css)；`#MOONSHINE-result` | `component.result`、`view.result`、`input.result` | 原版 victory／reward 資料及 callback；語意 result 與 card receipt 不同入口。 |
| Card Panel／Rest 選牌 `ACTIVE` | [150](components/150-card-panel.css)、[130 共用 hand](screens/130-combat.css)、[120](components/120-card-thumbnail.css)；`#MOONSHINE-card-overlay/panel` | `component.card_panel:create`、`view.card_panel`、`input.card_panel`、`animation.card_hand` | rest／deck／shift 選牌、確認／取消、selection／hand scrolling；LUNAR 原交易語義不變。 |
| Lab notices／Embark `ACTIVE` | [070](components/070-lab-notice.css)；`#MOONSHINE-lab-notice`、`.MOONSHINE-lab-notice-*` | `view.lab_notice` 經 API 標準 notice 資料 | Coming Soon／Embark 共用 owned notice；confirmLabel 去箭頭、one-shot callback 及 backdrop/pause 保持。 |
| Mods／Logger export `ACTIVE` | [051](screens/051-mods.css)、[036 共用外框](screens/036-saves.css)、[032 Toggle](screens/032-settings.css)、[202 Dropdown](components/202-dropdown.css)、[041 Search](components/041-text-prompt.css) · `#MOONSHINE-mods-root` | `component.mods`、`view.mods`、`input.mods`、`animation.accordion` | 017 展開列以 120px 為預設，三行說明可獨立捲動。底列與搜尋使用 201 的 `appearance: 'panel'`。篩選與排序由 Apply 提交，模組狀態、重啟生效和 previous log 匯出沿用原 API。 |
| Recovery／Acknowledgment `ACTIVE` | [180](screens/180-recovery.css)；`#MOONSHINE-recovery`、`#MOONSHINE-recovery-acknowledgment` | `view.recovery:mount/fallback` | 自有緊急 DOM、popover／export／restart、`translate=no`；fallback 的極小 inline CSS 仍在 JS，不能依賴普通 renderer 才可見。 |
| Run Report／Demo end／Coming Soon `ACTIVE` | [190](screens/190-run-report.css)、[120 deck thumbnail](components/120-card-thumbnail.css)；`#MOONSHINE-run-report`、`.MOONSHINE-report-*` | `component.run_report:create`、`view.run_report`、`view.report_export` | report／notice variant、background fade、capsule alignment bars、long PNG export 的 canvas 畫法仍在 JS；不改 native settlement。 |
| Intermission／舊 combat overlays `LEGACY` | [043](legacy/043-intermission.css)、[023](compatibility/023-combat-source.css)、[025](compatibility/025-illustrations.css)；`stg-atk-overlay`、`stg-ov-*` | LUNAR 提供原版 intermission 樣式／節點資料，`view.workspace`／`view.runtime` 轉換 | 低頻來源介面未重設計；保留顏色、圖片、原版順序與 font-role 適配，不因缺少獨立 component 檔案而刪除。 |
| 原版隱藏來源 geometry `COMPATIBILITY` | [040](compatibility/040-source-geometry.css)、[060](compatibility/060-native-visibility.css)、[064](compatibility/064-background-shake.css)、[065](compatibility/065-persistent-chrome.css) | `view.style_adapter`／`view.workspace`／`view.runtime`；LUNAR `bridge.native:sourceSheet` | Native DOM 技術債 TD-001 維持；visibility／pointer-events 與尺寸來源有用途，不能把隱藏改成全域 display:none。 |

## Cascade 跨元件關係

- 204 統一滑桿外框、把手與刻度區間。032 定義 UI Scale 的非等距刻度及 UI Layout
  灰階，037 定義遊戲內尺寸，170 保留 Graphics Quality 的標籤排版。
- 032 為 Settings 指定 `data-ms-dropdown` 實例寬度。202 共用標頭與清單接合、
  選項配色和縱向捲動。`view.settings:picker` 產生標記及選項，標頭與選項會略過
  `component.catalog:projectedButton` 的通用藥丸樣式。
- 203 放在 runtime-layout 末端，跟隨 `[data-MOONSHINE-owned]`。個別畫面負責
  自身捲動區的尺寸、方向和裁切，手勢平移等專用畫面的隱藏樣式優先。
- 034 的卡面基礎 → 035 升級 → 044 移除標題；它們原本就在 source styles 的不同位置，仍依原順序組回同一個 target。
- 027 HUD → 039 glyph overrides → runtime 的066幾何／068 HP/LOVE → 後置200；同一 selector 跨片段不是重複注入。
- 033 Compendium 共用 032 的分頁、標頭及開關。029 Deck 仍使用 033 的既有 Grid、工具列及篩選樣式。
- 050 primitives／051 Mods 是原 catalog target 的前後兩段；不能因 Mods 使用 ACTIONS accordion 就把051搬到080之後。
- 000 是早期 shell，200 是 runtime 最後追加；兩者都不能因分類而與一般 styles 一起重排。
- 動態 inline style、Native 來源 stylesheet、font-role style 與 runtime converted CSS 的相對位置本輪保持。未來若需改這些順序，應視為另一項有行為風險的遷移。
