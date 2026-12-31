# SYNODIC 推送目錄指南

生效：2026-10-24。本指南是往後同步／合併到 ygyuuffut/Synodic 的公開檔案範圍與操作規則。

## 推送頻率：永不自動推送

- 只有使用者明確提出本次「推送」或「合併到GitHub」的要求，才執行對應遠端寫入。
- 一般開發、修正、測試通過、版本調整、目錄整理或發行準備，均不自動push、merge、寫main、建立遠端commit或建立／更新tag。
- 一次推送的授權只適用該次核准內容，不是往後持續推送的授權。不得建立自動push排程、hook或workflow代替明確要求。
- 使用者本次允許直接寫main；日後推送仍先取得當次明確要求，並依當次指定的分支／合併方式執行。
- 不把推送源碼解讀為發布Release、替換已發布檔案、上傳SYNODIC-RELEASE或公開私人模組的授權。

## 1.2.0 核心同步

本次依使用者的發行準備要求更新公開原始碼、Readme.md、CHANGELOG.md、RELEASE_NOTES.md 和標籤 1.2.0。保留 Readme.md 原有檔名、橫幅及已知問題。此例外限於本次指定的文件和標籤。上傳 GitHub Release 由使用者負責。沒有啟用自動發布或靜態鏡像。

以 1.1.0 清單為基礎，依模組、樣式順序與字體清單納入 23 個新增依賴。完整清單共 265 份 Core 檔案。未列出的歷史根目錄檔案保持原狀。現行注入入口為 SYNODIC/inject_mobile.py。

## 維護中的公開結構

```text
Synodic/
├── Readme.md                 GitHub固定資產，保留原內容及大小寫
├── Images/                   GitHub固定資產，保留原內容及大小寫
├── .github/FUNDING.yml       保留既有設定
├── LICENSE                  保留既有授權
├── .gitignore               公開同步排除規則
├── PUSH_GUIDE.md             本指南
└── SYNODIC/
    ├── build_css.py         注入時使用的有序CSS組裝器
    ├── css/                 必要樣式片段、順序清單和元件索引
    ├── inject_mobile.py
    ├── bootstrap.loading.cjs
    ├── modules.json
    ├── display-config.js
    ├── synodic.build.toml
    ├── COPYING
    ├── THIRD-PARTY-NOTICES.txt
    ├── lunar/               僅必要的公開API／bridge／adapter／buffer／設定
    ├── moonshine/           僅必要的UI組件／view／樣式／設定
    └── assets/fonts/        注入器實際使用的WOFF2及授權
```

正式Core的同步位置是SYNODIC/。舊根目錄的既有檔案未在這次推送中清除；它們是先前上傳的存量，不能當作目前的Core同步入口。沒有明確整理授權，不順帶刪除未列入的遠端檔案。不要保留第二套作為現行實作的源碼來維護。

本地工程的SYNODIC/<相對路徑>對應GitHub同名路徑。本地PUSH_GUIDE.md在工程根目錄管理，推送到GitHub根目錄PUSH_GUIDE.md；它與root .gitignore是Core清單以外的推送規則檔。

## 允許推送的內容

- modules.json列出的公開Core模組、樣式、核心組件metadata、必要bootstrap與configuration。
- 公開注入器inject_mobile.py直接讀取的圖片變體登記、字體、授權及上述配置。
- COPYING、THIRD-PARTY-NOTICES.txt與明確核准的推送規則文件。
- 現行Core清單為265檔，完整路徑在本指南末尾。目錄名稱或萬用字元不是無差別上傳的許可。
- 未來新增／移除組件時，先依實際Core依賴核對並同步這份清單；清單更新本身不觸發推送。超出核准結構的檔案另向使用者確認。

2026-10-30 Nightly CSS遷移：舊moonshine/*.css實體移出白名單，改列css/的61個canonical片段、順序清單、索引指南及build_css.py；原邏輯產物名保持在modules.json。這是正式注入所需來源，不包含builds/css生成物。白名單更新不授權推送。

2026-12-16 Build 2001 依 modules.json、CSS 順序與字體清冊補齊 5 個樣式片段、Popup 與 Story HUD、Google Sans Flex 字型及授權。保留所有未列入清單的遠端存量。

Logger／Recovery程式屬必要組件，保留；排除的是它們產生的日誌與事故紀錄，不是移除診斷／恢復功能。

## 不進入SYNODIC公開同步的內容

- IG／TESTFLIGHT 的整個 `testflight/`、`Handover/`、`SYNODIC-Handover.md`、歷史 `tests/qa1016/` 與原始審計證據。私有工單、索引、對照表、媒體與存檔均不進入公開同步。本機封包另依 BUILD.md 的發布隔離規則。
- HECATE/、舊SYNODIC/hecate/及lunar/lunar.api.hecate.cjs等私人模組專用實作。
- 整個SYNODIC-RELEASE/，包括ZIP、manifest、校驗、發行文件、鏡像與catalog。
- builds/、tests/、diagnostics/、design/、測試報告／截圖／紀錄、Dev_log、crash log、快取及臨時編碼檔。
- 不在最小Core依賴內的開發文檔、資產重建、文字處理與發行工具。開發規則、指南、測試與其他工作資料完整保留本地；不上傳不代表刪除。
- 原版STG、已注入／工坊HTML、備份、外部圖像素材及獨立THEIA工程。

HECATE是獨立模組，只透過SYNODIC/LUNAR完成相應操作；其實體拆分和外部安裝入口另行驗證，不因本次Core推送視為已完成。公開Core沒有私人模組實作仍須能正常注入。不要因配置中提到optional模組而把私人檔案加入，也不要按HECATE關鍵字亂刪通用MOD支援。

## 每次收到明確推送要求時

1. 重新讀取目前遠端分支與完整tree，不拿舊snapshot覆蓋GitHub的新內容。
2. 使用下面的Core白名單與明確核准的規則文件；核對依賴、內容差異與私人檔排除。不以git add .或整個工作區上傳代替選檔。
3. 保留當時Readme.md、Images/、FUNDING及root LICENSE的原始Git blob。其他未授權路徑不改動、不刪除。
4. 完成適用檢查，確認最小選檔可供注入器使用；源碼有功能改動時另依開發規範執行測試，不能以目錄檢查冒充遊戲回歸。
5. 以讀取到的head作parent，使用expected head與非force的快轉更新；遠端有新commit先重新核對，不強推覆寫。
6. 推送後重讀main與tree，確認Core blob、固定資產及排除範圍，回報實際commit。保留本地操作紀錄，但不把紀錄再上傳。

## 現行265檔Core白名單

以下是相對GitHub存儲庫根目錄的完整路徑，不包含私人API、測試、紀錄或Release。

```text
SYNODIC/COPYING
SYNODIC/THIRD-PARTY-NOTICES.txt
SYNODIC/assets/fonts/Google-Sans-Flex-LICENSE.txt
SYNODIC/assets/fonts/JetBrains-Mono-LICENSE.txt
SYNODIC/assets/fonts/Material-Symbols-LICENSE.txt
SYNODIC/assets/fonts/Noto-Emoji-LICENSE.txt
SYNODIC/assets/fonts/Noto-Sans-LICENSE.txt
SYNODIC/assets/fonts/Noto-Symbols-LICENSE.txt
SYNODIC/assets/fonts/Noto-Symbols2-LICENSE.txt
SYNODIC/assets/fonts/emoji.woff2
SYNODIC/assets/fonts/loading-mono.woff2
SYNODIC/assets/fonts/loading-moons.woff2
SYNODIC/assets/fonts/menu.woff2
SYNODIC/assets/fonts/mono.woff2
SYNODIC/assets/fonts/symbol.woff2
SYNODIC/assets/fonts/symbol2.woff2
SYNODIC/assets/fonts/ui.woff2
SYNODIC/bootstrap.loading.cjs
SYNODIC/build_css.py
SYNODIC/css/BUILD.md
SYNODIC/css/COMPONENT_MAP.md
SYNODIC/css/DYNAMIC_STYLES.md
SYNODIC/css/README.md
SYNODIC/css/SOURCE_INVENTORY.md
SYNODIC/css/compatibility/012-native-typography.css
SYNODIC/css/compatibility/013-viewport-shells.css
SYNODIC/css/compatibility/019-map-rest-upgrade-shells.css
SYNODIC/css/compatibility/021-settings-save-controls.css
SYNODIC/css/compatibility/022-scanner-source.css
SYNODIC/css/compatibility/023-combat-source.css
SYNODIC/css/compatibility/025-illustrations.css
SYNODIC/css/compatibility/026-combat-hud.css
SYNODIC/css/compatibility/030-existing-phone-profiles.css
SYNODIC/css/compatibility/039-story-hud-overrides.css
SYNODIC/css/compatibility/040-source-geometry.css
SYNODIC/css/compatibility/060-native-visibility.css
SYNODIC/css/compatibility/062-map-header.css
SYNODIC/css/compatibility/064-background-shake.css
SYNODIC/css/compatibility/065-persistent-chrome.css
SYNODIC/css/compatibility/067-lab-story-background.css
SYNODIC/css/compatibility/200-runtime-layout.css
SYNODIC/css/components/000-loading.css
SYNODIC/css/components/015-confirm-fullscreen.css
SYNODIC/css/components/016-reading-panel.css
SYNODIC/css/components/024-hud-source.css
SYNODIC/css/components/027-shared-hud.css
SYNODIC/css/components/034-card-detail.css
SYNODIC/css/components/035-upgrade-detail.css
SYNODIC/css/components/041-text-prompt.css
SYNODIC/css/components/044-card-removed.css
SYNODIC/css/components/045-popups.css
SYNODIC/css/components/050-primitives.css
SYNODIC/css/components/063-location.css
SYNODIC/css/components/066-hud-geometry.css
SYNODIC/css/components/068-story-capsules.css
SYNODIC/css/components/070-lab-notice.css
SYNODIC/css/components/100-inspection.css
SYNODIC/css/components/120-card-thumbnail.css
SYNODIC/css/components/150-card-panel.css
SYNODIC/css/components/170-graphics-quality.css
SYNODIC/css/components/201-buttons.css
SYNODIC/css/components/202-dropdown.css
SYNODIC/css/components/203-scrollbar.css
SYNODIC/css/components/204-slider.css
SYNODIC/css/components/205-menu-info.css
SYNODIC/css/css-order.txt
SYNODIC/css/foundation/011-mobile-base.css
SYNODIC/css/legacy/017-credits-developer.css
SYNODIC/css/legacy/043-intermission.css
SYNODIC/css/screens/003-synodic-credits.css
SYNODIC/css/screens/014-main-menu.css
SYNODIC/css/screens/014-tutorial-notice.css
SYNODIC/css/screens/016-age-consent.css
SYNODIC/css/screens/018-character-select.css
SYNODIC/css/screens/020-story-native-shell.css
SYNODIC/css/screens/028-tiny-information.css
SYNODIC/css/screens/029-deck-browser.css
SYNODIC/css/screens/031-cg-viewer.css
SYNODIC/css/screens/032-clip-marker.css
SYNODIC/css/screens/032-settings.css
SYNODIC/css/screens/033-compendium.css
SYNODIC/css/screens/036-saves.css
SYNODIC/css/screens/037-ingame-options.css
SYNODIC/css/screens/038-story-shell.css
SYNODIC/css/screens/042-cg-controls.css
SYNODIC/css/screens/043-tutorial.css
SYNODIC/css/screens/051-mods.css
SYNODIC/css/screens/061-main-menu-watermark.css
SYNODIC/css/screens/080-actions.css
SYNODIC/css/screens/090-scan.css
SYNODIC/css/screens/110-collected-data.css
SYNODIC/css/screens/130-combat.css
SYNODIC/css/screens/140-result.css
SYNODIC/css/screens/150-neura.css
SYNODIC/css/screens/151-choice.css
SYNODIC/css/screens/160-map.css
SYNODIC/css/screens/180-recovery.css
SYNODIC/css/screens/190-run-report.css
SYNODIC/css/tokens/010-viewport-typography.css
SYNODIC/css/tokens/README.md
SYNODIC/display-config.js
SYNODIC/inject_mobile.py
SYNODIC/lunar/lunar.adapter.actions.cjs
SYNODIC/lunar/lunar.adapter.cards.cjs
SYNODIC/lunar/lunar.adapter.chrome.cjs
SYNODIC/lunar/lunar.adapter.collected_data.cjs
SYNODIC/lunar/lunar.adapter.combat.cjs
SYNODIC/lunar/lunar.adapter.data.cjs
SYNODIC/lunar/lunar.adapter.game.cjs
SYNODIC/lunar/lunar.adapter.images.cjs
SYNODIC/lunar/lunar.adapter.lab_notice.cjs
SYNODIC/lunar/lunar.adapter.location.cjs
SYNODIC/lunar/lunar.adapter.map.cjs
SYNODIC/lunar/lunar.adapter.menu.cjs
SYNODIC/lunar/lunar.adapter.mods.cjs
SYNODIC/lunar/lunar.adapter.run_report.cjs
SYNODIC/lunar/lunar.adapter.saves.cjs
SYNODIC/lunar/lunar.adapter.scan.cjs
SYNODIC/lunar/lunar.adapter.shop.cjs
SYNODIC/lunar/lunar.adapter.story_actions.cjs
SYNODIC/lunar/lunar.adapter.story_choices.cjs
SYNODIC/lunar/lunar.api.moonshine.cjs
SYNODIC/lunar/lunar.assets.core.cjs
SYNODIC/lunar/lunar.assets.manifest.json
SYNODIC/lunar/lunar.assets.quality.cjs
SYNODIC/lunar/lunar.assets.variants.json
SYNODIC/lunar/lunar.bridge.action_copy.cjs
SYNODIC/lunar/lunar.bridge.actions.cjs
SYNODIC/lunar/lunar.bridge.card_panel.cjs
SYNODIC/lunar/lunar.bridge.cards.cjs
SYNODIC/lunar/lunar.bridge.choice.cjs
SYNODIC/lunar/lunar.bridge.chrome.cjs
SYNODIC/lunar/lunar.bridge.collected_data.cjs
SYNODIC/lunar/lunar.bridge.combat.cjs
SYNODIC/lunar/lunar.bridge.compendium.cjs
SYNODIC/lunar/lunar.bridge.development.cjs
SYNODIC/lunar/lunar.bridge.effects.cjs
SYNODIC/lunar/lunar.bridge.game.cjs
SYNODIC/lunar/lunar.bridge.interfaces.cjs
SYNODIC/lunar/lunar.bridge.lab_notice.cjs
SYNODIC/lunar/lunar.bridge.location.cjs
SYNODIC/lunar/lunar.bridge.main_menu.cjs
SYNODIC/lunar/lunar.bridge.map.cjs
SYNODIC/lunar/lunar.bridge.mods.cjs
SYNODIC/lunar/lunar.bridge.native.cjs
SYNODIC/lunar/lunar.bridge.neura.cjs
SYNODIC/lunar/lunar.bridge.pause.cjs
SYNODIC/lunar/lunar.bridge.port.cjs
SYNODIC/lunar/lunar.bridge.resources.cjs
SYNODIC/lunar/lunar.bridge.run_report.cjs
SYNODIC/lunar/lunar.bridge.saves.cjs
SYNODIC/lunar/lunar.bridge.scan.cjs
SYNODIC/lunar/lunar.bridge.settings.cjs
SYNODIC/lunar/lunar.bridge.shop.cjs
SYNODIC/lunar/lunar.bridge.spent_chat.cjs
SYNODIC/lunar/lunar.bridge.story.cjs
SYNODIC/lunar/lunar.bridge.story_choices.cjs
SYNODIC/lunar/lunar.bridge.updates.cjs
SYNODIC/lunar/lunar.buffer.actions.cjs
SYNODIC/lunar/lunar.buffer.exchange.cjs
SYNODIC/lunar/lunar.buffer.game.cjs
SYNODIC/lunar/lunar.buffer.shop.cjs
SYNODIC/lunar/lunar.buffer.store.cjs
SYNODIC/lunar/lunar.buffer.story.cjs
SYNODIC/lunar/lunar.fonts.core.cjs
SYNODIC/lunar/lunar.fonts.manifest.json
SYNODIC/lunar/lunar.graphics_quality.toml
SYNODIC/lunar/lunar.logger.api.cjs
SYNODIC/lunar/lunar.logger.core.cjs
SYNODIC/lunar/lunar.logger.quotes.toml
SYNODIC/lunar/lunar.logger.storage.cjs
SYNODIC/lunar/lunar.manifest.toml
SYNODIC/lunar/lunar.recovery.core.cjs
SYNODIC/lunar/lunar.transitions.core.cjs
SYNODIC/lunar/lunar.transitions.toml
SYNODIC/modules.json
SYNODIC/moonshine/moonshine.animation.accordion.cjs
SYNODIC/moonshine/moonshine.animation.card_hand.cjs
SYNODIC/moonshine/moonshine.animation.components.cjs
SYNODIC/moonshine/moonshine.animation.effects.cjs
SYNODIC/moonshine/moonshine.animation.prose.cjs
SYNODIC/moonshine/moonshine.assets.tutorial.cjs
SYNODIC/moonshine/moonshine.component.actions.cjs
SYNODIC/moonshine/moonshine.component.card_panel.cjs
SYNODIC/moonshine/moonshine.component.card_thumbnail.cjs
SYNODIC/moonshine/moonshine.component.catalog.cjs
SYNODIC/moonshine/moonshine.component.chrome.cjs
SYNODIC/moonshine/moonshine.component.collected_data.cjs
SYNODIC/moonshine/moonshine.component.combat.cjs
SYNODIC/moonshine/moonshine.component.combat_symbols.cjs
SYNODIC/moonshine/moonshine.component.fonts.cjs
SYNODIC/moonshine/moonshine.component.graphics_quality.cjs
SYNODIC/moonshine/moonshine.component.inspection.cjs
SYNODIC/moonshine/moonshine.component.location.cjs
SYNODIC/moonshine/moonshine.component.map.cjs
SYNODIC/moonshine/moonshine.component.map_visuals.cjs
SYNODIC/moonshine/moonshine.component.menu_info.cjs
SYNODIC/moonshine/moonshine.component.mods.cjs
SYNODIC/moonshine/moonshine.component.popups.cjs
SYNODIC/moonshine/moonshine.component.prose.cjs
SYNODIC/moonshine/moonshine.component.result.cjs
SYNODIC/moonshine/moonshine.component.run_report.cjs
SYNODIC/moonshine/moonshine.component.scan.cjs
SYNODIC/moonshine/moonshine.component.symbols.cjs
SYNODIC/moonshine/moonshine.component.text_prompt.cjs
SYNODIC/moonshine/moonshine.component.theme.cjs
SYNODIC/moonshine/moonshine.component.upgrades.cjs
SYNODIC/moonshine/moonshine.input.actions.cjs
SYNODIC/moonshine/moonshine.input.card_panel.cjs
SYNODIC/moonshine/moonshine.input.combat.cjs
SYNODIC/moonshine/moonshine.input.map.cjs
SYNODIC/moonshine/moonshine.input.mods.cjs
SYNODIC/moonshine/moonshine.input.pager.cjs
SYNODIC/moonshine/moonshine.input.result.cjs
SYNODIC/moonshine/moonshine.input.scan.cjs
SYNODIC/moonshine/moonshine.input.story_actions.cjs
SYNODIC/moonshine/moonshine.layout.map.cjs
SYNODIC/moonshine/moonshine.main_menu_watermark.toml
SYNODIC/moonshine/moonshine.manifest.toml
SYNODIC/moonshine/moonshine.view.actions.cjs
SYNODIC/moonshine/moonshine.view.background.cjs
SYNODIC/moonshine/moonshine.view.card_detail.cjs
SYNODIC/moonshine/moonshine.view.card_panel.cjs
SYNODIC/moonshine/moonshine.view.choice.cjs
SYNODIC/moonshine/moonshine.view.clip_marker.cjs
SYNODIC/moonshine/moonshine.view.collected_data.cjs
SYNODIC/moonshine/moonshine.view.combat.cjs
SYNODIC/moonshine/moonshine.view.compendium.cjs
SYNODIC/moonshine/moonshine.view.deck.cjs
SYNODIC/moonshine/moonshine.view.dialogs.cjs
SYNODIC/moonshine/moonshine.view.display.cjs
SYNODIC/moonshine/moonshine.view.encounter_assets.cjs
SYNODIC/moonshine/moonshine.view.game_chrome.cjs
SYNODIC/moonshine/moonshine.view.geometry.cjs
SYNODIC/moonshine/moonshine.view.graphics_quality.cjs
SYNODIC/moonshine/moonshine.view.lab_notice.cjs
SYNODIC/moonshine/moonshine.view.layout.cjs
SYNODIC/moonshine/moonshine.view.loading.cjs
SYNODIC/moonshine/moonshine.view.location.cjs
SYNODIC/moonshine/moonshine.view.main_menu.cjs
SYNODIC/moonshine/moonshine.view.main_menu_watermark.cjs
SYNODIC/moonshine/moonshine.view.map.cjs
SYNODIC/moonshine/moonshine.view.mods.cjs
SYNODIC/moonshine/moonshine.view.neura.cjs
SYNODIC/moonshine/moonshine.view.presentation.cjs
SYNODIC/moonshine/moonshine.view.recovery.cjs
SYNODIC/moonshine/moonshine.view.report_export.cjs
SYNODIC/moonshine/moonshine.view.result.cjs
SYNODIC/moonshine/moonshine.view.root_guard.cjs
SYNODIC/moonshine/moonshine.view.run_report.cjs
SYNODIC/moonshine/moonshine.view.runtime.cjs
SYNODIC/moonshine/moonshine.view.saves.cjs
SYNODIC/moonshine/moonshine.view.scan.cjs
SYNODIC/moonshine/moonshine.view.scene_transition.cjs
SYNODIC/moonshine/moonshine.view.settings.cjs
SYNODIC/moonshine/moonshine.view.story.cjs
SYNODIC/moonshine/moonshine.view.story_hud.cjs
SYNODIC/moonshine/moonshine.view.story_phase.cjs
SYNODIC/moonshine/moonshine.view.style_adapter.cjs
SYNODIC/moonshine/moonshine.view.synodic_credits.cjs
SYNODIC/moonshine/moonshine.view.tutorial.cjs
SYNODIC/moonshine/moonshine.view.tutorial_notice.cjs
SYNODIC/moonshine/moonshine.view.updates.cjs
SYNODIC/moonshine/moonshine.view.workspace.cjs
SYNODIC/synodic.build.toml
```
