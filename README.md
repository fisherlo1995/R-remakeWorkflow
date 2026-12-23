# R-remakeWorkflow

複製爆款帶貨視頻、拆解分析，再套用到自己產品與店舖的獨立技能（R 系列）。

> **R 系列已整合為一個技能：`R-remakeWorkflow`**（五步一體）。原 `z0-remakeWorkflow`／`z2-videoTeardown`／`z3-swapPlan`／`z4-remakeProduction`／`z5-promptOptimize` 已合併並移除。
> 本倉庫獨立於 `fisherlo1995/videoSkills`（T 系列：`t0`～`t9`，從零原創）；生成、審計、後期用已合併 T-007／T-008／T-009 的 `T-telaPipeline`，產品分析用 `P-productAnalysis`。
> 產物放另一個倉庫：**`fisherlo1995/projects`**（Windows 本機 `E:\projects`）。每步一個目錄：`Z-001`／`Z-002`／`Z-003`／`Z-004`／`Z-005`／`T-007`／`T-008`／`T-009`；**每完成一步就 commit＋push**。修改技能本體亦要 push。
>
> - 技能本體：`D:\Los-TELA-WebUI-Windows\skills\R-remakeWorkflow`（GitHub：`fisherlo1995/R-remakeWorkflow`）
> - 本機鏡像：`C:\Users\USER\.agents\skills\r-remakeworkflow`

## 技能一覽

| 技能 | 用法 | 產出 |
| --- | --- | --- |
| **R-remakeWorkflow** | 五步一體：① 拆解＋原片資產圖 → ② 替換方案（列選項，用戶通過才繼續）→ ③ 劇本分鏡（沿用原視頻＋逐鏡構圖鎖）→ ④ 資產卡（唯一生成步：16:9、T-004 提示詞、角色卡用戶通過後才生成其餘）→ ⑤ 提示詞＋TELA assets（留在 R 技能） | `Z-001`～`Z-005` 各自目錄 |

### 五步流程

```text
P-productAnalysis（P 技能）產品分析 → T-001/
  ↓
Step 1  Z-001/  拆解＋原片資產圖：抖音鏈接→source/source.mp4→rea-video→teardown → originalAssets/（角色／場景／道具）
  ↓
Step 2  Z-002/  替換方案：逐項列選項 → ⛔ 用戶選擇／說「通過」→ approval.status="approved"
  ↓
Step 3  Z-003/  劇本分鏡：沿用原視頻鏡號／時間碼／鏡長／景別／運鏡／構圖（compositionLock）；只按已通過方案換內容
  ↓
Step 4  Z-004/  資產卡（唯一生成步）：T-004 提示詞 → 先自動生成角色卡 → ⛔ 用戶通過 → 才生成其餘資產卡；16:9；只改動道具才生成
  ↓
Step 5  Z-005/  提示詞＋TELA assets（留在 R 技能）：videoPrompts／h3Prompts／telaAssets／優化記錄
  ↓
T-telaPipeline（讀 Z-005/telaAssets：T-007 生成 → T-008 審計 → T-009 後期）
```

## 產物目錄（`fisherlo1995/projects`，本機 `E:\projects`）

```text
<productSlug>/
  T-001/                     ← 產品分析（P 技能）
  <videoSlug>/
    Z-001/                   ← source/source.mp4｜rea/｜teardown.md/json/html｜originalAssets/＋originalAssets.json/.md
    Z-002/                   ← swapPlan.md/json/html（含選項 options[]＋approval）｜shopProfile.md
    Z-003/                   ← script.md/html｜storyboard.json/html（逐鏡 compositionLock）
    Z-004/                   ← assets.md/json/html｜assets_src/｜refs/（16:9 生成圖）
    Z-005/                   ← videoPrompts.json/html｜h3Prompts.md/html｜optimizationLog.*｜optimizationReport.html｜telaAssets/
    T-007/ T-008/ T-009/     ← T-telaPipeline 產物
```

## 腳本（`R-remakeWorkflow/scripts/`）

| 腳本 | 用途 |
| --- | --- |
| `z-sync.mjs` | Projects pull／sync／new-product／new-video／sync-skills／list-skills |
| `z-status.mjs` | 查五步狀態＋下一步建議 |
| `z-teardown.mjs` | resolve／download／decompose／check（Step 1） |
| `z-extract-assets.mjs` | 由 `rea/shots` 抽原片角色／場景／道具資產圖 → `originalAssets/` |
| `z-check-swap.mjs` | Step 2 質量門（Z3-G1…G9） |
| `z-check-script.mjs` | Step 3 質量門（Z-003 劇本檔齊全、台詞對帳） |
| `z-check-storyboard.mjs` | Step 3 質量門（構圖鎖、保留鎖、台詞對帳） |
| `z-check-assets.mjs` | Step 4 質量門（資產卡、16:9、道具規則、用戶 Gate） |
| `z-check-prompts.mjs` | Step 5 質量門（逐鏡提示詞、telaAssets、refs、HTML） |

## 參考（`R-remakeWorkflow/references/`）

`assetCardSpec.md`（構圖鎖＋資產卡規格）｜`promptSpec.md`｜`teardownGuide.md`＋`teardownTemplate.md`｜`swapGuide.md`＋`swapTemplate.md`｜`remakeTemplate.md`｜`optimizationDimensions.md`＋`optimizeTemplate.md`｜`htmlReport.md`

> **時域去拖影（Temporal Latent Upscaler）**：TELA 0.5.26 已接入、預設關閉；僅作 **T-008 審計檢出殘影／拖影或動作過快變形** 的單鏡修復工具，不是流水線階段；詳見 `t7-tela-generate/SKILL.md`「時域去拖影」章節。

<!-- autoSyncTest -->