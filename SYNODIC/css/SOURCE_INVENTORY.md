# CSS 來源盤點（遷移基準）

2026-10-31：使用者SVG按鈕實裝另加 `components/201-buttons.css`，接於
runtime-layout的200之後；現行共62片段。以下61片段的原始遷移盤點保持封存意義，
沒有因新視覺元件而重新排列。201 owner／相依和 scope 見 COMPONENT_MAP 的按鈕列。

本表記錄 2026-10-30 純結構遷移；原始行號是封存基準，不是未來定位依據。現行路徑與 JS owner 以 COMPONENT_MAP 為準。

原始 **17 份 CSS / 286,178 bytes**，另有 `moonshine.view.layout.cjs` 中 **6,445 bytes** 靜態 CSS 字串。合計 **292,623 bytes**，分為 **61 份** canonical CSS 片段。所有字元、註解、空白、規則順序與載入位置保留。

## 原始獨立來源

| 原始邏輯產物（已退休實體 CSS） | Bytes | `!important` 字面數 | Media | Supports | Keyframes |
| --- | ---: | ---: | ---: | ---: | ---: |
| `moonshine/moonshine.view.loading.css` | 5138 | 6 | 2 | 0 | 3 |
| `moonshine/moonshine.view.source_styles.css` | 188142 | 1024 | 5 | 0 | 4 |
| `moonshine/moonshine.component.catalog.css` | 8711 | 0 | 1 | 0 | 0 |
| `moonshine/moonshine.view.runtime.css` | 18320 | 62 | 0 | 0 | 0 |
| `moonshine/moonshine.view.lab_notice.css` | 1555 | 0 | 0 | 0 | 0 |
| `moonshine/moonshine.view.actions.css` | 12589 | 2 | 2 | 0 | 0 |
| `moonshine/moonshine.view.scan.css` | 4771 | 1 | 1 | 0 | 0 |
| `moonshine/moonshine.component.inspection.css` | 1855 | 0 | 0 | 0 | 0 |
| `moonshine/moonshine.view.collected_data.css` | 4075 | 2 | 1 | 0 | 0 |
| `moonshine/moonshine.component.card_thumbnail.css` | 3454 | 7 | 0 | 0 | 0 |
| `moonshine/moonshine.component.combat.css` | 14894 | 4 | 2 | 0 | 0 |
| `moonshine/moonshine.component.result.css` | 2569 | 2 | 0 | 0 | 0 |
| `moonshine/moonshine.component.card_panel.css` | 1635 | 1 | 0 | 0 | 0 |
| `moonshine/moonshine.component.map.css` | 3626 | 22 | 0 | 0 | 0 |
| `moonshine/moonshine.component.graphics_quality.css` | 1720 | 0 | 0 | 0 | 0 |
| `moonshine/moonshine.view.recovery.css` | 2566 | 0 | 0 | 0 | 0 |
| `moonshine/moonshine.component.run_report.css` | 10558 | 9 | 2 | 0 | 1 |

沒有原始獨立 CSS 被 minify 或重新格式化。重複 selector／相同 media 的後置 overrides 仍全部保留；Chrome CSSOM 的有效規則數與順序比較結果在 builds 遷移報告。HECATE 的 `hecate/hecate.panel.tools.css` 是可選模組獨立來源，未搬入 Core。

Chrome 156 的18組CSSOM比較共 **1,311條遞迴規則記錄**（含group／keyframe），同target／條件scope內有 **9次重複selector出現**；拆分前後的序列與序列化內容完全相同。這個數字不是去重目標，也不代表跨media的同selector可以合併。

## 完整片段來源

| Canonical source | 原始來源與行號 | Bytes |
| --- | --- | ---: |
| [components/000-loading.css](components/000-loading.css) | `moonshine/moonshine.view.loading.css:1–46` | 5138 |
| [tokens/010-viewport-typography.css](tokens/010-viewport-typography.css) | `moonshine/moonshine.view.source_styles.css:1–13` | 538 |
| [foundation/011-mobile-base.css](foundation/011-mobile-base.css) | `moonshine/moonshine.view.source_styles.css:14–51` | 1720 |
| [compatibility/012-native-typography.css](compatibility/012-native-typography.css) | `moonshine/moonshine.view.source_styles.css:52–90` | 2258 |
| [compatibility/013-viewport-shells.css](compatibility/013-viewport-shells.css) | `moonshine/moonshine.view.source_styles.css:91–146` | 2448 |
| [screens/014-main-menu.css](screens/014-main-menu.css) | `moonshine/moonshine.view.source_styles.css:147–293` | 6705 |
| [components/015-confirm-fullscreen.css](components/015-confirm-fullscreen.css) | `moonshine/moonshine.view.source_styles.css:294–432` | 7681 |
| [screens/016-age-consent.css](screens/016-age-consent.css) | `moonshine/moonshine.view.source_styles.css:433–571` | 6923 |
| [legacy/017-credits-developer.css](legacy/017-credits-developer.css) | `moonshine/moonshine.view.source_styles.css:572–702` | 5907 |
| [screens/018-character-select.css](screens/018-character-select.css) | `moonshine/moonshine.view.source_styles.css:703–926` | 11187 |
| [compatibility/019-map-rest-upgrade-shells.css](compatibility/019-map-rest-upgrade-shells.css) | `moonshine/moonshine.view.source_styles.css:927–978` | 2595 |
| [screens/020-story-native-shell.css](screens/020-story-native-shell.css) | `moonshine/moonshine.view.source_styles.css:979–1037` | 2731 |
| [compatibility/021-settings-save-controls.css](compatibility/021-settings-save-controls.css) | `moonshine/moonshine.view.source_styles.css:1038–1133` | 3845 |
| [compatibility/022-scanner-source.css](compatibility/022-scanner-source.css) | `moonshine/moonshine.view.source_styles.css:1134–1334` | 8220 |
| [compatibility/023-combat-source.css](compatibility/023-combat-source.css) | `moonshine/moonshine.view.source_styles.css:1335–1489` | 7193 |
| [components/024-hud-source.css](components/024-hud-source.css) | `moonshine/moonshine.view.source_styles.css:1490–1565` | 3715 |
| [compatibility/025-illustrations.css](compatibility/025-illustrations.css) | `moonshine/moonshine.view.source_styles.css:1566–1586` | 815 |
| [compatibility/026-combat-hud.css](compatibility/026-combat-hud.css) | `moonshine/moonshine.view.source_styles.css:1587–1655` | 3110 |
| [components/027-shared-hud.css](components/027-shared-hud.css) | `moonshine/moonshine.view.source_styles.css:1656–1894` | 12806 |
| [screens/028-tiny-information.css](screens/028-tiny-information.css) | `moonshine/moonshine.view.source_styles.css:1895–2052` | 5957 |
| [screens/029-deck-browser.css](screens/029-deck-browser.css) | `moonshine/moonshine.view.source_styles.css:2053–2131` | 3648 |
| [compatibility/030-existing-phone-profiles.css](compatibility/030-existing-phone-profiles.css) | `moonshine/moonshine.view.source_styles.css:2132–2236` | 5207 |
| [screens/031-cg-viewer.css](screens/031-cg-viewer.css) | `moonshine/moonshine.view.source_styles.css:2237–2327` | 3852 |
| [screens/032-settings.css](screens/032-settings.css) | `moonshine/moonshine.view.source_styles.css:2328–2609` | 10163 |
| [screens/033-compendium.css](screens/033-compendium.css) | `moonshine/moonshine.view.source_styles.css:2610–2941` | 12072 |
| [components/034-card-detail.css](components/034-card-detail.css) | `moonshine/moonshine.view.source_styles.css:2942–3202` | 10738 |
| [components/035-upgrade-detail.css](components/035-upgrade-detail.css) | `moonshine/moonshine.view.source_styles.css:3203–3255` | 2248 |
| [screens/036-saves.css](screens/036-saves.css) | `moonshine/moonshine.view.source_styles.css:3256–3587` | 20938 |
| [screens/037-ingame-options.css](screens/037-ingame-options.css) | `moonshine/moonshine.view.source_styles.css:3588–3661` | 4945 |
| [screens/038-story-shell.css](screens/038-story-shell.css) | `moonshine/moonshine.view.source_styles.css:3662–3739` | 7600 |
| [compatibility/039-story-hud-overrides.css](compatibility/039-story-hud-overrides.css) | `moonshine/moonshine.view.source_styles.css:3740–3780` | 2063 |
| [compatibility/040-source-geometry.css](compatibility/040-source-geometry.css) | `moonshine/moonshine.view.source_styles.css:3781–3788` | 391 |
| [components/041-text-prompt.css](components/041-text-prompt.css) | `moonshine/moonshine.view.source_styles.css:3789–3838` | 3337 |
| [screens/042-cg-controls.css](screens/042-cg-controls.css) | `moonshine/moonshine.view.source_styles.css:3839–3852` | 3237 |
| [legacy/043-intermission.css](legacy/043-intermission.css) | `moonshine/moonshine.view.source_styles.css:3853–3855` | 352 |
| [components/044-card-removed.css](components/044-card-removed.css) | `moonshine/moonshine.view.source_styles.css:3856–3874` | 997 |
| [components/050-primitives.css](components/050-primitives.css) | `moonshine/moonshine.component.catalog.css:1–11` | 2081 |
| [screens/051-mods.css](screens/051-mods.css) | `moonshine/moonshine.component.catalog.css:12–56` | 6630 |
| [compatibility/060-native-visibility.css](compatibility/060-native-visibility.css) | `moonshine/moonshine.view.runtime.css:1–8` | 674 |
| [screens/061-main-menu-watermark.css](screens/061-main-menu-watermark.css) | `moonshine/moonshine.view.runtime.css:9–20` | 1357 |
| [compatibility/062-map-header.css](compatibility/062-map-header.css) | `moonshine/moonshine.view.runtime.css:21–29` | 1890 |
| [components/063-location.css](components/063-location.css) | `moonshine/moonshine.view.runtime.css:30–77` | 5842 |
| [compatibility/064-background-shake.css](compatibility/064-background-shake.css) | `moonshine/moonshine.view.runtime.css:78–91` | 1200 |
| [compatibility/065-persistent-chrome.css](compatibility/065-persistent-chrome.css) | `moonshine/moonshine.view.runtime.css:92–111` | 2313 |
| [components/066-hud-geometry.css](components/066-hud-geometry.css) | `moonshine/moonshine.view.runtime.css:112–138` | 2607 |
| [compatibility/067-lab-story-background.css](compatibility/067-lab-story-background.css) | `moonshine/moonshine.view.runtime.css:139–149` | 1228 |
| [components/068-story-capsules.css](components/068-story-capsules.css) | `moonshine/moonshine.view.runtime.css:150–158` | 1209 |
| [components/070-lab-notice.css](components/070-lab-notice.css) | `moonshine/moonshine.view.lab_notice.css:1–12` | 1555 |
| [screens/080-actions.css](screens/080-actions.css) | `moonshine/moonshine.view.actions.css:1–99` | 12589 |
| [screens/090-scan.css](screens/090-scan.css) | `moonshine/moonshine.view.scan.css:1–39` | 4771 |
| [components/100-inspection.css](components/100-inspection.css) | `moonshine/moonshine.component.inspection.css:1–14` | 1855 |
| [screens/110-collected-data.css](screens/110-collected-data.css) | `moonshine/moonshine.view.collected_data.css:1–33` | 4075 |
| [components/120-card-thumbnail.css](components/120-card-thumbnail.css) | `moonshine/moonshine.component.card_thumbnail.css:1–32` | 3454 |
| [screens/130-combat.css](screens/130-combat.css) | `moonshine/moonshine.component.combat.css:1–32` | 14894 |
| [screens/140-result.css](screens/140-result.css) | `moonshine/moonshine.component.result.css:1–16` | 2569 |
| [components/150-card-panel.css](components/150-card-panel.css) | `moonshine/moonshine.component.card_panel.css:1–10` | 1635 |
| [screens/160-map.css](screens/160-map.css) | `moonshine/moonshine.component.map.css:1–27` | 3626 |
| [components/170-graphics-quality.css](components/170-graphics-quality.css) | `moonshine/moonshine.component.graphics_quality.css:1–12` | 1720 |
| [screens/180-recovery.css](screens/180-recovery.css) | `moonshine/moonshine.view.recovery.css:1–17` | 2566 |
| [screens/190-run-report.css](screens/190-run-report.css) | `moonshine/moonshine.component.run_report.css:1–71` | 10558 |
| [compatibility/200-runtime-layout.css](compatibility/200-runtime-layout.css) | `moonshine/moonshine.view.layout.cjs:2–37` | 6445 |

## 隔離 HTML 的 Style 區塊

基準測試 HTML 是現有 STG-SYNODIC.Deck 的位元組相同副本。以下只列區塊身份與大小，不複製遊戲內容。原版 stylesheet／原版 JS 的 style template 留在外部輸入，沒有搬進 SYNODIC CSS。

| HTML style ID | UTF-8 bytes | Ownership |
| --- | ---: | --- |
| `MOONSHINE-loading-style` | 12961 | SYNODIC generated |
| `(no id)` | 61406 | STG Native input |
| `style-init-screen` | 1541 | STG Native input |
| `style-font` | 17424 | STG Native input |
| `style-core` | 4433 | STG Native input |
| `style-core-display` | 134 | STG Native input |
| `style-core-passage` | 487 | STG Native input |
| `style-core-macro` | 827 | STG Native input |
| `style-ui-dialog` | 2620 | STG Native input |
| `style-ui` | 3775 | STG Native input |
| `style-ui-bar` | 3234 | STG Native input |
| `style-ui-debug` | 4452 | STG Native input |
| `LUNAR-font-resources` | 201300 | SYNODIC generated |
| `MOONSHINE-source-css` | 188143 | SYNODIC generated |
| `MOONSHINE-moonshine.component.catalog` | 8712 | SYNODIC generated |
| `MOONSHINE-moonshine.view.runtime` | 18321 | SYNODIC generated |
| `MOONSHINE-moonshine.view.lab_notice` | 1556 | SYNODIC generated |
| `MOONSHINE-moonshine.view.actions` | 12590 | SYNODIC generated |
| `MOONSHINE-moonshine.view.scan` | 4772 | SYNODIC generated |
| `MOONSHINE-moonshine.component.inspection` | 1856 | SYNODIC generated |
| `MOONSHINE-moonshine.view.collected_data` | 4076 | SYNODIC generated |
| `MOONSHINE-moonshine.component.card_thumbnail` | 3455 | SYNODIC generated |
| `MOONSHINE-moonshine.component.combat` | 14895 | SYNODIC generated |
| `MOONSHINE-moonshine.component.result` | 2570 | SYNODIC generated |
| `MOONSHINE-moonshine.component.card_panel` | 1636 | SYNODIC generated |
| `MOONSHINE-moonshine.component.map` | 3627 | SYNODIC generated |
| `MOONSHINE-moonshine.component.graphics_quality` | 1721 | SYNODIC generated |
| `MOONSHINE-moonshine.view.recovery` | 2567 | SYNODIC generated |
| `MOONSHINE-moonshine.component.run_report` | 10559 | SYNODIC generated |
| `twine-user-stylesheet` | 406304 | STG Native input |

LUNAR-font-resources 與早期 Loading face 由既有字體 registry／內嵌 WOFF2 編譯；不是新增 CSS CDN。HTML 完整輸出前後 SHA-256 相同，因此 Native style 區塊、script、inline style template 也保持原字元。運行期追加的 style 見 DYNAMIC_STYLES。
