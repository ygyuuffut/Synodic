# 現有 Tokens 與色票位置

本輪保留既有變數的宣告作用域與覆蓋位置，沒有把所有 hardcoded 顏色轉成新 Tokens。

2026-10-31 SVG 按鈕第一輪：`components/201-buttons.css` 新增僅作用於
`[data-ms-button]` 的 `--ms-button-*` tokens。Lavender 的色值／20% alpha 直接取自
使用者 SVG；其餘 family 源色仍取下表，沒有改寫 theme。幾何和狀態規則只定義一次。
非 Lavender 實心按鈕使用既有深紫 `#171320` 作文字對比色；半透明表面必要的亮化
只作用於文字，保留源 accent／描邊色。Mods inactive 深紅另有受控明暗推導。
原 `options.theme.color` 仍可傳入既有來源色，不被預設 Lavender 蓋掉。

| 資料 | 目前來源／使用者 |
| --- | --- |
| `--stg-mobile-vh`、`--stg-mobile-pad-*`、`--stg-mobile-font` | `010-viewport-typography.css` 提供預設，`view.workspace`／`view.runtime` 發布實際可見高度，來源 shell 共用 |
| `--SYNODIC-font-ui/mono/emoji/symbol/symbol2` | `lunar/lunar.fonts.manifest.json` 經 API 交給 `moonshine.component.fonts.cjs` 建立 `MOONSHINE-font-roles`；不移動資源解析所有權 |
| `--ms-font/color/panel/hud-*/safe-*` | `compatibility/200-runtime-layout.css` 的既有 root 規則；包含同一規則中的幾何宣告，不能拆出宣告後改其 cascade |
| `--ms-visual-top/bottom`、`--ms-native-scale` | runtime 發布可見區與布局視窗的垂直偏移；chrome 發布原生縮放比例。HUD、Story、CG 和視窗依需要取用 |
| `--action-color`、`--action-affiliation-color` | `screens/080-actions.css`：狀態和陣營宣告保留原順序，收合／展開採不同規則 |
| `--ms-card-color`、`--ms-cost-scale`、`--ms-uses-scale` | `components/120-card-thumbnail.css`、`screens/130-combat.css` 及 card_thumbnail 元件的 inline style；依原本陣營和數字字寬設定 |
| `--combat-vh`、`--hud-*`、`--digits`、`--ms-view-height` | 各自 combat／location／actions view 局部寫入，完整寫入位置見 DYNAMIC_STYLES |

MOONSHINE 現有統一陣營色的權威位置為 `moonshine/moonshine.component.theme.cjs` 的 `families`／`familyColors`，卡面和報告元件取用這份呈現色票。本輪值逐項保留：

| Family | Color |
| --- | --- |
| Chaos | `#ff8878` |
| Grace | `#a0c0e8` |
| Worship | `#e85aa0` |
| Harmony | `#50c060` |
| Instinct | `#e8932c` |
| Balance | `#c8a8f0` |
| Logic | `#f4d878` |
| Item | `#c080e8` |
| Condition | `#c08848` |
| Alpha | `#c9c9d4` |

ACTIONS、Native 來源、HUD／報告還有各自既有色彩變體與對比色；它們不是可隨意併入這十色的重複值。本輪沒有重新映射或減少任何一項。

2026-11-01 Button width：`--ms-button-layout-width` 是具體布局提供的寬度意圖，
只有 Regular／Large 使用；預設 max-content、最小88／120px。Compact／XLarge
各固定60／144px，Circular固定直徑，不消費該 Fill 變數。幾何／字級／色票／
四狀態仍共用201。完整母板契約：`../../design/UI_MASTER_RULES.md`。
