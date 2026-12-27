> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-001 視頻拆解指南（Step 1）

## 一、rea-video 輸出在哪、怎麼讀

`rea-video decompose <video> -o <R-001>/rea --lang zh` 之後，主要產物：

| 檔案 | 用途 | 怎麼讀 |
| --- | --- | --- |
| `rea/VIDEO.md` | 拆片包入口：卡片＋概覽＋地圖 | **先讀這個**，約 2k token；多数問題看完就懂 |
| `rea/video/timeline.md` | 一行一鏡 | 逐鏡表的直接來源 |
| `rea/video/shots/<編號>.md` | 單鏡細節（frame、台詞、包裝） | 需要核實才開；配 `frames/` 截圖看 |
| `rea/video/structure.md` 或 `content.md` | 敘事線（每鏡的作用） | 寫 `structure` 段落用 |
| `rea/video/audio.md` | 人聲／BGM／音效 | 寫 `audio` 用 |
| `rea/video/packaging.md` | 字幕時間軸、花字、貼紙、常駐字 | 寫 `packaging` 用 |
| `rea/video/rhythm.md` | 節奏、轉場、關鍵幀 | 寫 `structure`／節奏 DNA 用 |
| `rea/video/look.md` | 取景／機位／打光／調色（實拍） | 拍攝方案參考 |
| `rea/video/cast.md` | 角色／場景／道具 | 寫 `cast` 用 |
| `rea/storyboard.jpg` | 整片故事板 | **一定要看**，建立整體印象 |
| `rea/video/shots/shot_XXX.jpg` | 單鏡首中尾聯繫表 | 核對生成方式與細節 |
| `rea/stems/` | 人聲／配樂／音效分軌 | 聽一下再寫 audio（可選） |
| `rea/breakdown.json` | 完整資料（很大） | 不要整份貼進回覆；需要時用 node 取欄位 |

> rea-video 的輸出可能因版本略有不同；以 `VIDEO.md` 的地圖為準（它列了每個檔案的 token 數與內容）。找不到某個檔案時，先看地圖再決定讀哪個。

## 二、生成方式（production）怎麼填

| 值 | 意思 |
| --- | --- |
| `live` | 實拍（含手機實拍、口播、桌拍） |
| `ai` | AI 生成視頻 |
| `mixed` | 實拍＋AI 加工（換臉、換背景、風格化）或混合片 |
| `3d` | 3D 渲染 |
| `code` | 代碼模板／MG 動畫 |
| `unknown` | 判斷不了（要寫依據在 `productionEvidence`） |

原則：

- **看畫面**（storyboard／shots）＋看 rea-video 的 `summary` 判斷；不要只信工具的單一判斷。
- 不確定就寫 `unknown`，不要瞎猜。
- `production` 是為了讓我們決定「用 TELA 生成，還是照拍」；不影響後面 Step 3～5 的鎖定結構。

## 三、逐鏡表（shots）怎麼填

每鏡一行，欄位：

- `id`：`S01`、`S02`…（按時間順序，從 1 開始）
- `startSec`／`endSec`／`durationSec`：時間碼；從 0 開始、前後相接、最後一鏡 end = 總時長。
- `shotSize`：景別（大特寫／特寫／近景／中景／中全景／全景／遠景）
- `camera`：運鏡（固定／緩推／跟拍／手持／甩鏡／俯拍…）
- `visual`：畫面內容一句話（誰、在哪、做什麼、看到什麼）
- `action`：主體動作（可見的身體訊號）
- `dialogue`：本鏡台詞逐字（沒有寫空字串）
- `speaker`：說話人（沒有寫空字串）
- `onScreenText`：畫面文字／字幕／花字（沒有寫空字串）
- `sfx`：音效（沒有寫空字串）
- `production`：見上表
- `transition`：轉場（硬切／疊化／甩鏡／遮擋轉場…）

**逐字台詞**：從 `audio.md`／`speech.lines`／字幕（`packaging`）拿；有字幕以字幕為準（字幕可能有錯字，要對照聽感與上下文修）；沒有字幕就按 rea-video 的 ASR 結果，標「機器轉錄，未校對」。

## 四、爆款結構（structure）怎麼切

通常 3–6 段，每段 1–3 句描述：

| 段名示例 | 作用 |
| --- | --- |
| Hook（0–3s） | 抓注意：一句話痛點／反直覺畫面／懸念 |
| 痛點／情境 | 讓目標人群對號入座 |
| 展示／證據 | 產品亮相、使用演示、效果對比 |
| 反轉／峰值 | 打臉、意外結果、情緒最高點 |
| CTA／收尾 | 引導購買、關注、點擊 |

不要硬套：按原視頻實際的敘事節奏切。

## 五、可複製 DNA（dna）怎麼寫

寫「可以在我這邊復用的公式」，不是「這條視頻很好看」：

- ✓「0–3 秒用『你有沒有遇過…』問句開場，第 4 秒直接給反直覺畫面」
- ✓「每 2–3 秒一次景別切換，特寫與全景交替」
- ✓「結尾用一句 5 字 CTA＋產品特寫定格 1 秒」
- ✗「節奏很快」（太籠統）

至少 3 條；最多 8 條。每條最好點出「第幾秒／哪種手法／為什麼有效」。

## 六、不可照搬（doNotCopy）

列原創內容與法律風險：原創角色／肖像、品牌 Logo、BGM、字幕文案逐字、商標包裝設計。至少 1 條。

## 七、常見坑

1. 把 `breakdown.json` 整份貼進回覆 → 太大。只摘重點，寫進 `teardown.json`。
2. 沒看圖就斷定「這是 AI」→ 要寫依據（工具輸出或畫面證據），不確定寫 `unknown`。
3. 時間碼加起來對不上總長 → 以 `endSec` 減 `startSec` 為 `durationSec`，最後一鏡對齊 `source.durationSec`。
4. 忘了記錄 `videoSlug` → 目錄會亂。
5. 把「原視頻的台詞」直接原句照抄到 `teardown.json` 後，Step 2 替換方案會用 dialogueMap 改寫，Step 3 照已通過的 to 寫入。