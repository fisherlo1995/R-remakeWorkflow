> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# HTML 報告規範（R 系列共用）

> **每一步（t1 產品分解、R-remakeWorkflow 的 R-001～R-005、t7～t9）除了 `.md`／`.json` 文件文檔，都必須同時產出一份可離線打開的 HTML 報告。**
> 本檔是 R 系列共用的 HTML 規格；各技能 `SKILL.md` 列出「本步必需的 HTML 檔名」。
> 質量門（P-001 的 `P-productAnalysis` 報告自檢、`r-check-swap.mjs`、`r-check-storyboard.mjs`、`r-check-assets.mjs`、`r-check-prompts.mjs`、t7 的 `report.html` 自動產生、t8／t9 各自報告，以及 `r-status.mjs`）都會檢查 HTML 是否存在。

## 1. 硬性規則（質量門會檢查）

1. **單一 `.html` 檔**（UTF-8）：開頭 `<!DOCTYPE html>`，`<html lang="zh-Hant">`，含 `<meta charset="utf-8">` 與 `<meta name="viewport" content="width=device-width, initial-scale=1">`。
2. **CSS 全部內嵌**在 `<style>`；不引用 CDN、外部字體、外部 JS。可加少量內嵌 JS（tab／複製按鈕／篩選），冇 JS 都要睇得明。
3. **圖片、影片用相對路徑**（同一個步驟目錄內）：
   - `<img src="assets/product-front.png">`
   - `<img src="telaAssets/refs/C01.PNG">`
   - `<video controls src="source/source.mp4"></video>`
   - `<img src="shots/A1_upscale/sheet.jpg">`
   - 唔用本機絕對路徑（`/Users/...`）；唔好淨係貼網絡 URL（可同時附外部連結）。
4. **內容與同目錄 `.md`／`.json` 一致**：HTML 係畀人睇嘅總覽，唔係另一份數據。上游數據改咗就同步重生 HTML。
5. `<header>` 必須有：技能編號＋名稱（例 `R-004 改編生成`）、產品 slug、videoSlug（如適用）、生成日期 `YYYY-MM-DD`。
6. **繁體中文、手機可讀**：`max-width: 1100px` 居中、字體 `system-ui`、表格外包 `overflow-x:auto`、卡片式區塊、可用 `<details>` 摺疊長文。
7. 頁尾註明對應技能名（例「由 R-remakeWorkflow 產生」）與資料來源（上游檔案名）。
8. 檔案大小 **≥ 2KB**（真報告，唔係空殼）；內文一定要有對應步驟嘅關鍵字（例 P-001 要有「產品分析」）。
9. **位置與同步**：HTML 放在該步目錄（Projects 倉庫 `fisherlo1995/projects`：`<productSlug>/<videoSlug>/<步驟目錄>/`，R-001～R-005 用各自目錄；P-001 為 `<productSlug>/P-001/`，T-007～T-009 在 `<productSlug>/<videoSlug>/T-00x/`；本機預設 `D:\projects`）。HTML 出齊、質量門 PASS 之後，要用 `node R-remakeWorkflow/scripts/r-sync.mjs sync --path <該步目錄>` commit＋push；未同步唔算完成。HTML 內容唔可以出現本機絕對路徑。

## 2. 各步必需 HTML 檔名（放在該步目錄根）

| 步驟 | 必需 HTML 檔 | 必須包含 |
| --- | --- | --- |
| P-001 | `productReport.html` | 產品基本資料、目標人群、高頻使用場景、簡單賣點、外觀錨點卡、使用步驟＋使用狀態鎖句、AI 風險表、禁用詞 |
| R-002 | `teardown.html` | 本地 `<video controls src="source/source.mp4">`、摘要、結構時間軸、逐鏡表、台詞逐字稿、cast、包裝、聲音、DNA、不可照搬、待確認 |
| R-003 | `swapPlan.html` | 保留鎖、角色／場景／道具／產品替換對照、動作適配、台詞對照、畫面文字、逐鏡改編卡、風險 |
| R-004 | `script.html`、`storyboard.html`、`assets.html`、`h3Prompts.html`、`videoPrompts.html` | 見下方「R-004 五份 HTML」 |
| R-005 | `optimizationReport.html`、`h3Prompts.html` | 8 維檢查結果、findings、changes 前後對照、diff、複檢、GitHub 交付；優化後 H3 全文 |
| T-007 | `report.html`（最新一份，另存 `T-007-report-<jobId>.html`） | 分段 storyboard 三階段狀態表（段／鏡號 code A1…／frames／一采・二采・超分各自 state／jobId／sourceJobId／檔案）、整段母版與逐鏡 `<video controls>`、`skipped` 與失敗原因、Gate（`approvals.first`／`approvals.second`）狀態、拼接來源（0 幀重疊） |
| T-008 | `auditReport.html` | 總覽表、逐鏡 `T-008/shots/<code>[_second|_upscale]/` verdict＋findings、證據幀縮圖（相對路徑）、問題鏡重抽紀錄（只重抽該鏡該階段）、Gate 狀態、`T-007/master_upscale.mp4` `<video controls>`、邊界圖 |
| T-009 | `bgmCoverReport.html` | BGM 推薦卡（證據連結、heatVerified、授權提醒）、封面畫廊（`covers/...`）、封面文案、檢查表、交付清單 |

### R-004 五份 HTML

- `script.html`：改編劇本（按時間碼逐鏡：場景／畫面／動作／台詞／音效，同 `script.md`）。
- `storyboard.html`：分鏡表（每鏡卡片或表格列：鏡號、起止秒、鏡長、景別、運鏡、畫面、動作、台詞、資產引用；有圖就放縮圖）。
- `assets.html`：資產圖鑑（每個資產一張卡：ID、類型、名稱、錨點、`promptCN`（已併入末尾「負面：」段，只交 CN）、參考圖縮圖 `telaAssets/refs/…` 或「缺圖 missing」標記）。
- `h3Prompts.html`：H3 逐鏡提示詞（逐鏡 A1、A2…／B1…：段、時間、frames；CN／EN 全文 `<pre>`，六段標題加粗；每鏡只有 `[Shot 1]`）。
- `videoPrompts.html`：逐鏡視頻提示詞（逐鏡：content、dialogueFlow、Seedance、h3、refs）。

## 3. 最小骨架（可照抄改內容）

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>R-004 改編生成｜{{productSlug}}／{{videoSlug}}</title>
<style>
:root{--bg:#0f1115;--card:#171a21;--ink:#e8eaed;--muted:#9aa3af;--line:#2a2f3a;--accent:#f5b301;--ok:#34d399;--bad:#f87171}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 16px 60px}
header{border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:24px}
.badge{display:inline-block;background:var(--accent);color:#111;font-weight:700;border-radius:999px;padding:2px 10px;font-size:12px}
h1{font-size:24px;margin:8px 0}
h2{font-size:19px;margin:32px 0 12px;border-left:4px solid var(--accent);padding-left:10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:12px 0}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{border:1px solid var(--line);padding:8px;vertical-align:top;text-align:left}
th{background:#20242d}
.scroll{overflow-x:auto}
pre{white-space:pre-wrap;word-break:break-word;background:#0b0d11;border:1px solid var(--line);border-radius:8px;padding:12px;font-size:13px}
img{max-width:100%;border-radius:8px}
video{max-width:100%;border-radius:8px}
.muted{color:var(--muted)}
.pass{color:var(--ok);font-weight:700}
.fail{color:var(--bad);font-weight:700}
footer{margin-top:48px;color:var(--muted);font-size:12px;border-top:1px solid var(--line);padding-top:12px}
</style>
</head>
<body>
<main>
<header>
  <span class="badge">R-004 改編生成</span>
  <h1>改編生成報告</h1>
  <p class="muted">產品：<code>{{productSlug}}</code>　視頻：<code>{{videoSlug}}</code>　日期：{{YYYY-MM-DD}}</p>
</header>
<nav class="muted">目錄：<a href="#script">劇本</a> ｜ <a href="#storyboard">分鏡</a> ｜ <a href="#assets">資產</a></nav>
<section id="script"><h2>劇本</h2><div class="card">…</div></section>
<section id="storyboard"><h2>分鏡</h2><div class="scroll"><table>…</table></div></section>
<section id="assets"><h2>資產</h2><div class="card">…</div></section>
<footer>由 R-remakeWorkflow 產生 · 資料來源：script.md／storyboard.json／assets.json／videoPrompts.json</footer>
</main>
</body>
</html>
```

## 4. 交付前自檢

- [ ] 必需 HTML 檔全部存在，每個 ≥ 2KB
- [ ] 用瀏覽器打開睇一次：無亂碼、無爛圖、無絕對路徑
- [ ] 圖片／影片相對路徑對應嘅檔真係存在
- [ ] 同 `.md`／`.json` 內容一致（唔係過期版本）
- [ ] 該步已用 `r-sync.mjs sync` 同步到 GitHub `fisherlo1995/projects`（回傳 `pushed:true`）