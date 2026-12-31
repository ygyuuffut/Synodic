# MOONSHINE CSS 工程導航

設計施工及交接先讀 [MSD 指南](../design/MSD_DESIGN_GUIDE.md)，核對目標版本及有效修正後再查下列實裝位置。

2026-11-01 後續綜合修復沿原有 014／015／032／033／201 owner 修改，
維持 62 片段／18 target 的組裝順序。按鈕共用 16px 水平 padding、
獨立 hidden 狀態；Settings 保留複合控制，Compendium 保留兩欄 Grid／
垂直捲動並恢復圓形工具。範圍及證據見
[本輪報告](../diagnostics/BUILD_REPORTS.md#builds-ui-consolidated-nightly-2026-11-01)。

母板套用另查 [UI_MASTER_RULES](../design/UI_MASTER_RULES.md)。2026-11-01 的
按鈕寬度／Main Menu 修正只在原 [201](components/201-buttons.css) 和
[014](screens/014-main-menu.css) 及 catalog metadata，未加片段或改組裝順序。
Normal 360×800 主選單不捲動，低高度先自動多欄再用最後備援捲動。

2026-10-31：第一個使用者 SVG 實裝為 [201 按鈕](components/201-buttons.css)，狀態
`REDESIGNING`；當時使用獨立按鈕圖，現行來源見 [M-BTN](../design/MSD_DESIGN_INDEX.md#m-btn)。
它追加於原 runtime-layout 末尾，未重新排列前61個片段。版本維持1.0.0，無推送。
本機測試及來源對照見 [存留報告](../diagnostics/BUILD_REPORTS.md#builds-button-svg-nightly-2026-10-31)。

先讀 [COMPONENT_MAP.md](COMPONENT_MAP.md)，以畫面／元件找到**全部** CSS 片段、DOM 建立入口與動態樣式，再修改。這一輪只有工程遷移，版本仍為 1.0.0；沒有元件因此取得新版藝術驗收。

- `tokens/`：既有 viewport／字體變數；[tokens/README.md](tokens/README.md) 索引其他仍留在原規則中的 Tokens 和卡牌色票。
- `foundation/`：既有手機呈現根基礎規則。
- `components/`：共用或獨立呈現元件。
- `screens/`：特定畫面、ACTIONS、戰鬥、設定等。
- `compatibility/`：來源別名、Native 共存、後置覆蓋與既有手機 profile；不可任意縮減 specificity 或移動順序。
- `legacy/`：Credits／Developer tall shell、intermission 舊外觀；仍完整參與組裝，不能因未重設計而刪除。

檔名前面的數字記錄遷移時的位置，**不決定載入順序**。只有 [css-order.txt](css-order.txt) 決定片段組裝；同一元件可以在多個位置有覆蓋規則，不能按元件名稱重新排序。

改一個元件前，檢查地圖中的共用字體、色票、primitives、來源相容規則、後置 layout、JS 寫入的 class／變數、動畫及關閉／暫停行為。散落來源已列於 [SOURCE_INVENTORY.md](SOURCE_INVENTORY.md)，動態來源於 [DYNAMIC_STYLES.md](DYNAMIC_STYLES.md)。

[BUILD.md](BUILD.md) 說明 `python3 build_css.py --check`、組裝產物、正式注入與 THEIA 契約。修改後使用常駐 Local Host 回歸；`file://` 驗收仍暫停。日後的 Affinity Designer SVG 樣本須先對應元件、狀態和本索引，再另行實裝；本目錄沒有預先加入 MD3 或 SVG 圖示替換。
