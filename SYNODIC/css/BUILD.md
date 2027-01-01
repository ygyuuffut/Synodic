# CSS 組裝與交付

1.2.1-0001 的 18 個輸出共 446974 bytes。變更 014 復原視窗和 031 戰鬥樣式。原摘要見 build121_0001OriginTargets。

1.2.0-0007 的 18 個輸出共 445269 bytes。014 存檔對話框及 016 磁碟按鈕採用當前規範，前值保存在 build120_0007OriginTargets。

1.2.0-0006 的 18 個輸出共 441806 bytes。016 存檔版本與 005 開發者轉入改用現行設定頁，先前值見 build120_0006OriginTargets。

1.2.0-0005 的 18 個輸出共 442028 bytes。source_styles 與 runtime-layout 變更，保留 build120_0005OriginTargets 對照。

1.2.0-0004 的 18 個輸出共 450335 bytes。只有 card_thumbnail 變動，舊值保留於 tests/fixtures/css-migration-baseline.json 的 build120_0004OriginTargets。

1.2.0-0003 保留 18 個輸出，共 449480 bytes。更新 source_styles、card_thumbnail 和 run_report。前值保存在 tests/fixtures/css-migration-baseline.json 的 build120_0003OriginTargets。

1.2.0-0001 的 18 個輸出共 445523 bytes。詳見 tests/fixtures/css-migration-baseline.json 的 build120_0001OriginTargets 及[測試結果](../diagnostics/1.2.0-0001/static.txt)。

1016 保持 18 個輸出，共 445021 bytes。只有 runtime-layout 因 043 變更，原摘要留於 m10Build1016OriginTargets。

1015 共 18 個輸出、444310 bytes。source_styles、run_report、runtime-layout 三個位置更新，原摘要留在 m10Build1015OriginTargets。

1014 保留 18 個樣式輸出，共 441456 bytes。source_styles 套用兩種首頁的四個入口，runtime-layout 含 205 視窗、003 與 043。原摘要在 m10Build1014OriginTargets。

1013 保留 18 個輸出，共 418704 bytes。source_styles 更新母子卡，runtime-layout 增加 041 專用片段。前版摘要留於 m10Build1013OriginTargets。

1012 維持 18 個輸出，410365 bytes。更新 source_styles 與 actions，1011 摘要留在 m10Build1012OriginTargets。

1011 維持 18 個輸出、405673 bytes。更新 actions、combat 和 card_panel。1010 摘要保留在 m10Build1011OriginTargets。

1010 維持 18 個輸出，401856 bytes。更新 source_styles、runtime、actions、map，1009 指紋保留於 m10Build1010OriginTargets。

1009 沿用 18 個輸出並更新 lab_notice、actions、card_panel 與 map。原摘要在 m10Build1009OriginTargets。039 的路線規則和文字動態高度驗收見[局部測試](../diagnostics/1.1.0-1009/README.md)。

1008.01 更新 lab_notice、actions、card_panel 三個現有輸出，原摘要見 m10Build1008_01OriginTargets。未新增位置或改變片段順序。

1008 沿用 18 個位置。source_styles、lab_notice、actions、card_panel 四個輸出有變更。037 在 lab_notice 接入 screens/150-neura.css，036 在 card_panel 接入 screens/151-choice.css。舊摘要見 m10Build1008OriginTargets。

1007 更新 source_styles、actions 與 combat 三個輸出。既有 18 個組裝位置順序不變，原摘要保留為 m10Build1007OriginTargets。參考[設計](../design/MSD_DESIGN_INDEX.md#fix-1007)。

<a id="layout-shell"></a>
## 舊輸出與現行 CSS 的比對

[繼承對照](../diagnostics/BUILD_INHERITANCE.md#tools)保留遷移依據。舊 before-source 可能不再隨工作區提供。此時仍要校驗 layout 的插槽外殼。在 SYNODIC 根目錄執行下列唯讀檢查。此摘要只涵蓋當時的外殼，若日後正式修改外殼要獨立審核。

```sh
python3 -B - <<'PY'
from pathlib import Path
from hashlib import sha256
from build_css import LAYOUT_MODULE, assemble_css, compile_layout
parts = assemble_css(Path.cwd())
layout = compile_layout(Path(LAYOUT_MODULE).read_text(), parts)
left, content, right = layout.partition(parts["runtime-layout"])
assert content and (len(left), len(right)) == (131, 3)
assert sha256((left + right).encode()).hexdigest() == "e93b32529fc7d3098753a07f57db7280d19d205e27fcc888f2ea5fcb508c67a5"
PY
```

[1.1.0-1006](../diagnostics/1.1.0-1006/README.md) 更新 runtime 與 card_panel 兩項。18 項組裝順序不變，保留 m10Build1006OriginTargets。

[1.1.0-1005.11](../diagnostics/1.1.0-1005.11/README.md) 更新 runtime-layout、component.card_panel、view.recovery。18 項順序不變，前版指紋見 `m10Build1005_11OriginTargets`。

[1005.10](../diagnostics/1.1.0-1005.10/README.md) 沿用 18 項順序，更新 runtime、runtime-layout、component.card_panel。前版指紋見 `m10Build1005_10OriginTargets`。

[1005.09](../diagnostics/1.1.0-1005.09/README.md) 更新 runtime、scan 和 combat，保留 18 項組裝次序。前版指紋見 `m10Build1005_09OriginTargets`。

[1005.08](../diagnostics/1.1.0-1005.08/README.md) 更新 source_styles、runtime、scan、map、actions，18 項組裝順序不變。前版指紋見 `m10Build1005_08OriginTargets`。

[1005.07](../diagnostics/1.1.0-1005.07/README.md) 更新 source_styles、lab_notice 和 actions，保留 18 項組裝順序。前版指紋見 `m10Build1005_07OriginTargets`。

[1005.06](../diagnostics/1.1.0-1005.06/README.md) 更新 source_styles、lab_notice、actions、runtime、map。保留 18 項組裝順序，舊指紋見 `m10Build1005_06OriginTargets`。

[1005.05 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005.05) 更新 runtime 和 actions，18 項組裝順序不變。前版指紋見 `m10Build1005_05OriginTargets`。

[1005.04 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005.04) 更新 source_styles、runtime、actions、map。18 項順序不變，舊指紋見 `m10Build1005_04OriginTargets`。

[1005.03 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005.03) 更新 source_styles 和 runtime（015、064、067）。保留 18 項順序，前版指紋見 `m10Build1005_03OriginTargets`。

[1005.02 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005.02) 更新 source_styles（038）及 runtime-layout（201）。18 項順序不變，原指紋保存在 `m10Build1005_02OriginTargets`。

[1005.01 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005.01) 僅更新 source_styles 與 runtime 兩份指紋，1005 原值保留於 `m10Build1005_01OriginTargets`。組裝順序不變。

[1005 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1005) 更新 source_styles 與 runtime。18 個輸出及次序不變，1004.01 原指紋見 `m10Build1005OriginTargets`。

1.1.0-1004.01 的 [1004.01 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1004.01) 僅更新 source_styles。保留 18 項順序，1004 原指紋見 `m10Build1004_01OriginTargets`。

1.1.0-1004 的 [1004 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1004)更新 source_styles 和 card_thumbnail 兩個輸出，18 項順序不變。1003.01 的原指紋見 `m10Build1004OriginTargets`。

1.1.0-1003.01 的 [1003.01 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1003.01)只變更 source_styles。保留 18 個輸出與原順序，1003 指紋見 `m10Build1003_01OriginTargets`。

1.1.0-1003 的 [1003 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1003)只變更 runtime-layout，18 個輸出順序不變。1002 指紋保存在 `m10Build1003OriginTargets`。

1.1.0-1002 的 [1002 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1002)更新 source_styles、inspection 及 runtime-layout。18 個輸出順序不變，1001 指紋保存在 `m10Build1002OriginTargets`。

1.1.0-1001 的 [1001 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1001)只變更 source_styles、scan、inspection。18 個輸出順序不變，前版指紋保存在 `m10Build1001OriginTargets`。

1.1.0-1000 依 [1000 規則與重測](../diagnostics/BUILD_INHERITANCE.md#v1000) 更新 source_styles、inspection 與 runtime-layout。18 個輸出順序保留，舊指紋見 `m10Build1000OriginTargets`。以 `python3 build_css.py --check` 核對，在 STG 0.3000 上執行 CSS 和注入測試。

1.1.0-0910 依 031 Amendment 2 更新 130 的能量框。僅 combat 輸出變更，0909 指紋保留於 `hotfix0910OriginTargets`。

1.1.0-0909 在 130 限制戰鬥手牌移入時的溢出。僅 combat 輸出變更，原指紋保留於 `hotfix0909OriginTargets`。

1.1.0-0908 將 051 的開關外框修正移至 032 共用開關，並採用母板停用色。
`hotfix0908OriginTargets` 保留兩個舊輸出指紋。其餘 16 個輸出及組裝順序不變。

1.1.0-0907 將 028、080、150 的升級縮圖樣式整合至 120。四個變動前的輸出指紋保存在
`tests/fixtures/css-migration-baseline.json` 的 `hotfix0907OriginTargets`。其餘 14 個輸出及組裝順序不變。

2026-12-15 · 027–032 在現有 18 個組裝位置內更新。tests/fixtures/css-migration-baseline.json
的 m09NightlyOriginTargets 保留變動前的八個輸出指紋。其餘輸出與順序維持原狀。

2026-12-12 的第三輪修正 2 更新 041 與 045。67 個片段和 18 個組裝位置沿用原序。
`compendiumResetNightlyOriginTargets` 保存修正 1 的 source-styles 指紋。

2026-12-12 的第三輪修正 1 更新既有 032／033／034，並在 source-styles 末端加入共用 045 通知。
共 67 個片段、18 個組裝位置。前一版 source-styles 指紋存於 `compendiumPopupsNightlyOriginTargets`。
[本機驗收](../diagnostics/BUILD_REPORTS.md#builds-compendium-popups-nightly-2026-12-12)

2026-12-11 的 Compendium 與卡牌詳情更新既有 032／033／034／035／041／044／120／200。66 個片段與
18 個組裝位置沿用原序。`compendiumNightlyOriginTargets` 保存三個有意更新的產物之舊指紋，分別是
source-styles、card-thumbnail 及 runtime-layout。 [本機驗收](../diagnostics/BUILD_REPORTS.md#builds-compendium-cards-nightly-2026-12-11)

2026-12-08 的 Settings 修正 5 更新 032 的 006 讀數與欄寬。66 個片段及 18 個組裝
位置沿用原序。`settingsSegmentedNightlyOriginTargets` 保存 source-styles 前一版指紋。

2026-12-08 的 Settings 修正 3 在 runtime-layout 末端加入 204，032、037 與 170 保有
原來的組裝位置。共 66 個片段、18 個位置。`settingsSliderNightlyOriginTargets`
保存三個有意更新的組裝位置之修正 2 指紋。

2026-12-08 的 Settings 修正 2 在既有 runtime-layout 末端追加 202／203。
原有樣式順序與 18 個組裝位置沿用，合計 65 個片段。`css-migration-baseline.json`
的 `settingsDropdownNightlyOriginTargets` 保存本輪有意更新的組裝位置之修正 1 指紋。

2026-12-08 的 Settings 修正 1 改動既有 015／032／038 片段。`css-migration-baseline.json`
的 `settingsMotionNightlyOriginTargets` 保存這次有意更新的 source-styles 前一版 SHA-256。

2026-12-07 的 Page Guides 005–009 調整既有 Settings 與相容片段。63 個片段、18 個
組裝位置沿用原序。`css-migration-baseline.json` 的 `settingsPageGuidesNightlyOriginTargets`
保存有意更新的五個組裝產物的前一版 SHA-256。

2026-12-06 的 Page Guides 001–004 在 `source_styles` 既有位置加入共用
`components/016-reading-panel.css`。其餘片段保留原順序，合計 63 個片段和 18 個
組裝位置。三個畫面樣式 target 的新 golden 存在 `css-migration-baseline.json`，
其中 `pageGuidesNightlyOriginTargets` 保存變更前的 SHA-256。

2026-11-01 綜合修復原位修改014／015／032／033／201與必要UI呈現script；18個slot
及62個fragment順序不變。只有source-styles與runtime-layout兩個golden target有意
更新，舊值保存在consolidatedRepairOriginTargets及before-source。LUNAR／THEIA與
單檔HTML編譯流程不變。驗收：[報告文字](../diagnostics/BUILD_REPORTS.md#builds-ui-consolidated-nightly-2026-11-01)。

2026-10-31 SVG按鈕第一輪增加201，仍使用同一18個組裝target；只在runtime-layout
末尾追加新元件，不改舊片段順序。現在的CSS source golden已明確更新此單一target，
原始零視覺變更的遷移證據與全HTML仍封存於2026-10-30 builds，不能混稱新按鈕版
與舊版pixels相同。新視覺基準與測試在builds/button-svg-nightly-2026-10-31/。

## 唯一來源與順序

靜態 CSS 的唯一來源為 `SYNODIC/css/`。`css-order.txt` 的每個 `[target]` 是原有載入位置的**邏輯產物名**，不是舊目錄中的可編輯來源。每行是相對 `css/` 的來源路徑；組裝按列出的順序原樣連接，不補換行、不排序、不改寫選擇器、不最小化。

1. Bootstrap：`moonshine/moonshine.view.loading.css` 仍在 charset／viewport 後、其餘遊戲資源前的 `MOONSHINE-loading-style`。
2. `modules.json.styles` 的 16 個位置保持原順序、style ID 及 STG 注入標記。第一個仍是 `MOONSHINE-source-css`，供 LUNAR 讀取為來源樣式資料。
3. `[runtime-layout]` 只替換 `moonshine/moonshine.view.layout.cjs` 的 `/* SYNODIC-CSS:runtime-layout */` 編譯標記，保持該腳本的載入位置。執行時仍在 `MOONSHINE_STYLE_ADAPTER.convert(api.styles())` **之後**追加 layout；不得把它提前混入前面 16 個樣式區塊。
4. 原版 Native stylesheet、動態 font roles／workspace／runtime style 及可選 HECATE 樣式保持各自既有所有權；詳見 DYNAMIC_STYLES。

## 命令與產物

在 `SYNODIC/` 執行，Python 3.11+，只用標準函式庫。現行正式工具鏈是 Python 注入器，Local Host 的 Node.js 用於 HTTP／瀏覽器驗收；本輪沒有另建 Node CSS 工具鏈。

```sh
python3 build_css.py --check
python3 build_css.py
python3 inject_mobile.py '/absolute/input.html' -o builds/nightly.mobile.html
```

`build_css.py` 的檢查包含目標順序、來源唯一性、漏列檔案、空組、越界／symlink 來源、片段括號／字串／註解邊界及 layout 模板安全性。它不是完整 CSS 規範解析器；有效規則另由 Chrome CSSOM 比較驗證。

獨立組裝供檢閱的結果在 `builds/css/`，保留邏輯產物的相對路徑，另有 `runtime-layout.css`、編譯後的 layout CJS 及 `css-build.json`（順序、來源、大小、SHA-256）。可用 `--output builds/<其他目錄>` 指定另一個 builds 子目錄。這些生成檔不進公開推送，也不應手改。

**正式注入不用先生成檔案。** `inject_mobile.inject()` 直接呼叫同一個 `assemble_css()`，從 canonical sources 在記憶體組裝；所有來源通過檢查後才寫 HTML。因此不存在用到上一次生成 CSS 的路徑。

## SYNODIC／THEIA 整合

`build_release.compile_payload()` 仍呼叫 `inject()`，將組裝完成的 style／script 區塊放進既有 `payload.json`。THEIA 接收的是既有 compiled-core 格式，不讀取分散 CSS，也不需要新增下載或修改 THEIA 功能。單檔 HTML 離線交付方式不變。

Corresponding source 由 `build_release.public_source()` 收入 `build_css.py`、順序清單、全部 CSS 片段及本目錄指南；不要求 `builds/css/` 存在。公開白名單已在 `PUSH_GUIDE.md` 同步，但只有使用者明確要求時才推送。凍結的 1.0.0 發行檔本輪不覆寫；本輪封包驗證在 builds 內進行。

## 新增／移除規則

先在 COMPONENT_MAP 找到元件的所有來源和 cascade 位置。在適當位置建立新片段，或修改原片段，再更新 `css-order.txt` 和索引；不要依數字／檔名自動排序。只有確實需要新載入位置時才調整 `modules.json.styles`，並檢查 style ID、LUNAR sourceSheet 判定和 THEIA block 契約。

刪除前搜尋 CSS、CJS 字串、動態 class／ID／CSS variables、來源格式別名與原版產生的資料。`MOONSHINE-source-*` 可能由 Native 來源轉換而來；沒有字面 JS 命中不表示未使用。Legacy／Compatibility 未完成追蹤前不能刪除。不要把重複選擇器或 `!important` 當成可直接合併的證據。

## 驗證與恢復

```sh
python3 tests/test_css_build.py
STG_GAME_INPUT='../SYNODIC Local Host/STG-SYNODIC.Deck.html' python3 tests/test_inject.py
```

再使用 Local Host 的 `capture:batch`／`quick-entry` 指向隔離生成 HTML，檢查 Story、ACTIONS、HUD、Combat、卡牌與結算。遷移驗收還比較完整 HTML／compiled blocks／CSSOM／PNG；證據與未覆蓋範圍見 [報告文字](../diagnostics/BUILD_REPORTS.md#builds-css-components-nightly-2026-10-30)。

本次隔離入口 ID 是 `stg-0.2001-synodic-1.0.0-css-nightly`；Local Host 指令可給 `-- --game <id>`，不更改原本 active 版本。`npm run test:css-migration -- --capture-run <遷移後batch-id>` 讀封存基準比較CSSOM／PNG，並在獨立 Browser Context 測 Logger footer 與刻意觸發的 Recovery fixture；它不是正常遊戲中的真實崩潰。

組裝失敗時不會寫 HTML；修復清單、檔案或括號後重跑。生成檔可重新產生，不是還原來源的依據。本次遷移前的 CSS、layout CJS、modules／注入器已存於同一 builds 目錄的 `before-source/`。如需完整回退，必須連同 builder 整合、modules 和 source export 一起回退；不能只複製舊 CSS 回去形成第二套來源。原版 STG 與已凍結發行檔不需恢復。

## 2026-11-01 Button width / Main Menu

使用者授權的母板規格修正只改014、201及catalog主選單尺寸metadata。CSS順序
與18個slot不變；`moonshine.view.source_styles.css`及`runtime-layout`兩個golden
target有意更新，其餘16個保持原hash。原始移植／初裝的golden與before-source
仍在各自builds證據目錄，不用舊pixel equality否定明確授權的布局修正。
規格：`../design/UI_MASTER_RULES.md`；證據：[報告文字](../diagnostics/BUILD_REPORTS.md#builds-button-width-nightly-2026-11-01)。
