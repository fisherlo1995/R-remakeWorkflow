---
name: R-remakeWorkflow
version: 3.14.1
description: R 系列唯一技能（五步一體，已整合原 r0-remakeWorkflow／r2-videoTeardown／r3-swapPlan／r4-remakeProduction／r5-promptOptimize，並蒸餾 short-drama-teardown 扒劇引擎至 R-001 高精度拆解通道：雙通道門禁、人物同人歸併／稱謂鎖名／逐句嘴型綁定、OS-VO 四維、防漏字、三段式逐字稿／還原劇本／骨架卡）。當用戶要把別人的抖音爆款視頻拆解、套用成自己產品／店舖的改編視頻時使用：①拆解＋抽取原片角色／場景／道具資產圖（R-001）→ ②替換方案（A／B／C／ABC… 完整版本方案＋總概括＋推薦，交用戶選擇／說「通過」寫 approval 才繼續，R-002）→ ③劇本＋完整演出台詞（沿用原視頻鏡號／時間碼／鏡長；只按已通過版本方案的內容換；只出 script，不出分鏡、不出資產提示詞；**R-003 不設台詞預審 Gate，寫完 check PASS 即直接入 Step 4**，R-003）→ ④分鏡＋資產卡提示詞（沿用原視頻結構＋逐鏡構圖鎖 compositionLock；進入 Step 4 後所有設定圖按提示詞自動用 seedream 5.5 生成；產品先查 P-001：有產品資產圖直接用、只有產品圖才自動生成、兩樣都無先問用戶提供；角色先查之前有無指定參考人像：有就用並生成 9:16 角色形象圖後立即自動生成 R-004 角色設定圖，無就問用戶，若用戶說「直接生成」則不用參考圖直接生成；提示詞只存檔、不在對話中主動發送，只有生成失敗時才單獨發失敗資產的提示詞，R-004）→ ⑤提示詞＋TELA assets（留在本技能內完成，R-005；寫提示詞前後先過六雷區合規與 **Fast Preflight 生成前預檢**〔A–F＋十道硬門〕，結果寫入 `optimizationLog.json` 的 `preflight`／`complianceReview`；完成後直接進入已合併 T-007／T-008／T-009 的單一 T 技能 `T-telaPipeline`，不再詢問用戶是否進入 T 技能；**R 系列首輪一采後直接進入 T-008 逐鏡審計（不套用 G 技能 Step 1Z 台詞審閱版，不做 --skipAuditGate 合成）：一采全片完成 → T-008 逐鏡審計全部 PASS → 合成完整一采 `master_first.mp4` → v0-sync → 立即以 RichMediaCard 發完整一采 MP4 給用戶（Gate 1）；用戶明確「通過」後才 --approve first 進入二采 → Gate 2 → 超分 → Gate 3 → T-009。台詞審閱（首輪一采 MP4＋逐鏡台詞表）只適用 G 技能**）。每個步驟的產物分開一個目錄保存；每步都要有文檔＋可離線 HTML；每一步開始前 pull、完成後 commit＋push GitHub Projects。每一步的退出碼 PASS 才算完成。當用戶問「R 系列怎麼用／下一步／這一步做什麼」時也用此技能。
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
triggers:
  - R 系列
  - R系列
  - R-remakeWorkflow
  - 爆款改編
  - 複製爆款
  - 爆款複製
  - 改編流程
  - 替換方案
  - 資產卡
metadata:
  license: MIT
  series: R-series
  step: 0
  category: workflow
  replaces: r0-remakeWorkflow,r2-videoTeardown,r3-swapPlan,r4-remakeProduction,r5-promptOptimize
---

# R-remakeWorkflow — 爆款改編流水線（R 系列唯一技能）

> **帶鏡號審閱副本（2026-12-30 用戶定，R 系列適用）**：T 技能所有交付給用戶的 MP4 都係**帶鏡號副本**（畫面左上角燒錄該鏡鏡號 `A1`／`A8B`…）：Gate 1 `T-007\delivery\master_first_labeled.mp4`、Gate 2 `T-007\delivery\master_second_labeled.mp4`、Gate 3 `T-007\delivery\master_upscale_labeled.mp4`、T-009 `T-009\final_master_labeled.mp4`。乾淨母版 `master_*.mp4`／`final_master.mp4` 保持乾淨，只作審計／二采／超分來源／`shotQueue --approve` 的 SHA 校驗；`shotConcat --stage first|second|upscale --segment all` 完成後自動生成對應帶鏡號副本，`gate.mjs deliver` 自動生成／核對 final 副本並把 `displayFile`／`displaySha256` 記入 `deliveryState.json`；`gate.mjs status` 會顯示副本名及失效狀態（母版變／副本缺失／對不上母版 → 舊交付失效）。**R 系列不設劇本／台詞審閱版 Step 1Z、不用 `--skipAuditGate`**：一采完成 → 直接 T-008 逐鏡審計 → 全部 PASS → 合成一采母版（帶鏡號副本）→ Gate 1 發帶鏡號副本。

> 原 `r0-remakeWorkflow`／`r2-videoTeardown`／`r3-swapPlan`／`r4-remakeProduction`／`r5-promptOptimize` 已合併成本技能，舊 5 個 R 技能已移除。
> 本技能包辦 Step 1～Step 5；Step 5 完成後**直接進入**已合併 T-007／T-008／T-009 的單一 T 技能：`T-telaPipeline`（無須再詢問用戶是否進入 T 技能）。
> 開工前先讀本文件；細節看 `references/`（`assetCardSpec.md`、`promptSpec.md`、`teardownGuide.md`、`swapGuide.md`、`optimizationDimensions.md`、`preflightAndCompliance.md`、`htmlReport.md`、各 `*Template.md`）。

---

## 五步一覽（每步各自一個產物文件夾）

| 步 | 目錄 | 名稱 | 做乜 | 人工 Gate |
|---|---|---|---|---|
| 前置 | `P-001/` | 產品分解 | 用 P 技能 `P-productAnalysis` 完成（本技能不重複做） | — |
| **1** | `R-001/` | 拆解＋原片資產圖 | 抖音鏈接→`source/source.mp4`→rea-video 拆解→`teardown`→抽原片角色／場景／道具資產圖 `originalAssets/` | — |
| **2** | `R-002/` | 替換方案 | 列**完整版本方案＋每版總概括**（A／B／C／ABC…：一句講清用什麼取代原片什麼，再列改什麼）＋保留鎖；通過時寫 `selectedBundle`＋`approval.status="approved"` | ⛔ **必須交用戶選擇／說「通過」**，未 approved 不得去 Step 3 |
| **3** | `R-003/` | 劇本＋演出台詞 | **只出劇本**：逐鏡沿用原視頻鏡號／時間碼／鏡長；每鏡台詞、speaker、語氣、表情、動作走位、畫面文字；**不出分鏡、不出 compositionLock、不出資產提示詞** | ▶ **不設 Gate**：`script.approval` 保持 `pending`，check PASS 即直接入 Step 4（R 系列首輪一采後直接 T-008 審計，無 G 式台詞審閱版） |
| **4** | `R-004/` | 分鏡＋資產卡（提示詞→生成） | 先寫 `storyboard.json`（逐鏡 `compositionLock`）＋`assets.json` 提示詞（只列重點資產；提示詞只存檔、不在對話中主動發送，生成失敗才單獨發失敗資產的提示詞）；進入 Step 4 後場景／改動道具／角色形象圖＋角色設定圖按提示詞自動用 **seedream 5.5** 生成（角色形象圖生成後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才自動生成、都無先問用戶提供；角色之前無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成 | ⛔ **R-003 劇本齊（`r-check-script` PASS；pending 即可，唔等台詞通過）**；**角色參考／產品圖缺失時先問用戶，不要擅自生成**；全部生成後交用戶確認才進 R-005 |
| **5** | `R-005/` | 提示詞＋TELA assets | H3 六段式／Seedance 提示詞＋`telaAssets/` 逐鏡素材包＋優化記錄（**留在 R 技能，不交給 T 技能**） | Step 5 PASS＋sync 後**直接進入 T 技能**（`T-telaPipeline`），不須再問用戶 |
| 之後 | T 技能（`T-telaPipeline`） | T 技能（T-007→T-008→T-009 合併） | **直接使用合併的 T 技能**讀 `R-005/telaAssets/`：**R 首輪一采（`shotQueue --stage first --auto`）→ 直接 T-008 逐鏡逐幀審計 → 全部 PASS → 合成 `master_first.mp4` → v0-sync → 立即發完整一采的帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 到對話（Gate 1）→ 用戶明確「通過」→ `--approve first` → 二采 → Gate 2 → 超分 → Gate 3 → T-009 後期**。R 系列不套用 G 技能 Step 1Z 台詞審閱版、不用 `--skipAuditGate`、不要求在 T-008 前先等用戶審台詞。 | R 首輪一采完成並 T-008 全 PASS 後發完整一采 `master_first.mp4` 等 Gate 1 確認；之後 T 技能三個人工 Gate 都要當次發母版並等用戶明確「通過」 |

**v3.12.0 白模 previz 產物位置**：`R-001/whitebox/`（原片白模影片：`previz.json`、`clips/<鏡號>.mp4`、`whitebox_master.mp4`、`whitebox_manifest.json`、`whiteboxAudit.json`、`previz.md`）；`R-004/whitebox/`（分鏡白模影片：`previz.json`、`clips/<code>.mp4`、`whitebox_master.mp4`、`whitebox_manifest.json`、`whiteboxAudit.json`、`previz.md`）。兩個 `whitebox/` 都只放在所屬步驟目錄內，永不混放；白模 clip 不進 `refs/`、不進 `telaAssets/refs/`。

**每步輸出目錄分開，永不混放**：`R-001`、`R-002`、`R-003`、`R-004`、`R-005` 各自成一個文件夾；子目錄（`source/`、`rea/`、`originalAssets/`、`assets_src/`、`refs/`、`telaAssets/`）只放在所屬步驟目錄內。`R-003` 只有劇本檔（`script.json/md/html`）；分鏡 `storyboard.*` 與資產提示詞 `assets.*` 一律放 `R-004`，不可偷步寫進 `R-003`。

---

> **v3.5.0 新增（2026-12-24 用戶明確要求）**：① R-004 資產新增 **角色人聲（Voice）音頻資產**（`type:"voice"`，綁定 `characterId`，一角色一條）；② 產品全程帶 **使用三態 `usagePhases`**（`beforeUse` 使用前／`inUse` 使用中／`afterUse` 使用後，源頭＝P-001 1b.2b，R-002 寫入 → R-004 產品卡照抄 → R-005 按鏡階段寫鎖句）。詳見全局鐵律 16、17。
>
> **v3.6.0＋2026-12-27 最新用戶口徑（R 技能）**：**R-003 不設台詞預審 Gate**。R-003 寫完 `script.*`＋`r-check-script.mjs` PASS 後直接進 R-004 → R-005 → T 技能（`T-telaPipeline`）首輪一采；**R 系列首輪一采完成後直接進入 T-008 逐鏡逐幀審計（不做 G 式 Step 1Z 台詞審閱版，不先合成 `--skipAuditGate` 母版，不在審計前等用戶審台詞）**；T-008 全部 PASS → 合成完整一采 `master_first.mp4` → v0-sync → 立即把完整一采的帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 發給用戶（Gate 1），等用戶明確回覆「通過」後才 `--approve first` → 二采 → Gate 2 → 超分 → Gate 3 → T-009。若用戶在任何時候提出修改，改齊三層提示詞並只重抽受影響鏡，重跑 T-008 全 PASS 後再發完整一采。**G 技能除外：只有 G 技能保留首輪一采先出台詞審閱版（MP4＋逐鏡台詞表，任何修改版都成套交付）核對台詞，修改後才做 T-008 審計。**
>
> **v3.8.0 新增（2026-12-24 用戶明確要求，角色鎖硬門）**：**角色鎖（CHARACTER LOCK）是 R-004／R-005／T 技能的強制規則，男女主與所有 `Cxx` 角色一律適用，不是可選項**。① **R-004**：每張 `type:"character"` 資產卡必須有 `characterLock: { cn, en }`（8 項臉部錨點：臉型／劉海髮型／眼眉／鼻／唇／膚色／妝容／年齡＋不換臉不變臉句）與 `faceRef:"Cxx_FACE.PNG"`；`promptPack.roleImage.promptCN` 必須包含 `characterLock.cn` 原文；角色形象圖／設定圖生成後，由正面臉部**裁切**（不可 AI 重畫臉）出 `refs/Cxx_FACE.PNG`（長邊 ≥512px、雙眼完整、無遮擋、中性表情）並用 `<RichMediaCard>` 發用戶；Z4-G10 硬門缺任一即 FAIL。② **R-005**：每個含 `Cxx` 的鏡頭 `refs` 必須同時有 `Cxx.PNG` 基準圖＋`Cxx_FACE.PNG` 專用臉部錨定參考；`videoPrompts.json` 的 `h3.cn` 與 `h3.en`、`telaAssets/prompts/<code>.txt` 必須有**同一角色全片逐字一致**的角色鎖段（`角色鎖（Cxx）：…`／`CHARACTER LOCK (Cxx): …`），`detailed_description` 有固定角色臉身份句，負面詞加入 `face morph／identity drift／face swap／mid-shot face change`；Z5-G14 硬門缺任一即 FAIL，T-007 生成前亦會拒生成。③ **T-008** 必須逐鏡對 `Cxx_FACE.PNG`＋同角色跨鏡並排比對臉，臉一變即 S1/S0 FAIL；詳見 R-004／R-005 角色鎖規格與 T-008 步驟 3.7。
>
> **v3.9.0 新增（2026-12-25 用戶明確要求）**：**合規與預檢蒸餾入 R 技能**。`references/preflightAndCompliance.md` 收錄 **Fast Preflight**（A–F 白話預檢＋包絡／模型可見載荷／冷啟動／2.5 段級執行合同／導演化／拓撲與 CUT／CUT 本體／容量因果／表演反轉／聲音衛生十道硬門；逐鏡 H3 Ref2VA 不適用項寫 N/A＋原因）＋**六雷區合規審核**（極限詞／行業越界與超範圍功效／虛構人設與官媒背書／公域站外導流／畫面字幕隱私與 AI 標識／搬運未核實數據與爭議引戰）。R-002 做六雷區初篩、R-003 逐句查台詞與畫面文字、R-004 查分鏡文字與資產提示詞合規、**R-005 入 T 前完整跑一次並把 `preflight`／`complianceReview` 寫入 `optimizationLog.json` 與 `optimizationReport.html`**；第一次 PASS 即停，FAIL 集中修一次只復跑失敗項＋包絡硬門；`r-check-prompts.mjs` PASS＋sync 後才可入 T。**此為 R 技能自身的生成前預檢，不代表把任何「優化技能」併入 Z；亦唔取代 T 技能入口預檢（v1.10.0）：`T-telaPipeline` 在 T-007 前會按實際 R-005 提示詞與 TELA assets 再跑一次 T 入口版，R 與 T 兩邊都要 PASS／FIXED。**

>
> **v3.10.0 新增（2026-12-25 用戶明確要求）**：**扒劇引擎（short-drama-teardown V3.1）蒸餾入 R-001**，新增 `references/shortDramaTeardown.md`。當原片無字幕／字幕殘缺／`rea-video` 的說話人或角色名錯亂，或用戶明講「扒劇／還原劇本／骨架分析」時，在 `rea-video` 後、寫 `teardown.json` 前跑扒劇補強通道：① 進場雙通道門禁（A 連結／B 裸片）先聲明；② 通道 B 三把鎖（全片同人歸併／台詞稱謂反向鎖唯一名／逐句時間碼中點 1:1 綁畫面嘴型）；③ 防漏字雙軌（≥3.5s 斷層查打鬥或漏句、ASR 碎句回聽合併）＋OS/VO 四維；④ 三段交付（逐字稿／還原劇本／骨架卡）；⑤ 修正後回填 `teardown.*`，唯一名寫入 `cast[]`；骨架卡存 `R-001/teardownExtra/skeleton.md`。**唔改**原片鏡號／時間碼／鏡長，**唔改** existing Z2-G1…G7 門檻；`rea-video` 照跑，扒劇係補強唔係取代。
>
> **v3.11.0 新增（2026-12-26 用戶鐵律，G／R／T 全技能適用）**：**角色參考人像只可採「臉型＋五官」，其餘一律保留**。R-004 有 `generation.userRef` 的角色，必須以原角色圖／原設定＋參考人像做雙層參考，**只改臉型與五官**；原有髮型、髮色、髮長、服飾、頭飾、八字鬍／長鬚、疤痕、痣、紋身、年齡感、體型、姿態、道具、背景、構圖全部保留，不得因參考人像而剪短髮、改髮型、剃鬚、去疤、換服裝或重造整套造型（除非用戶明確指定改某項）。`promptPack.roleImage.promptCN` 要寫明「只採參考圖臉型與五官；保留原髮型／服飾／鬚髮／疤痕等」＋負面列「短髮、無鬚、剃鬚、改髮型、改服飾」；`generation.referenceScope:"face_shape_and_features_only"`、`generation.editScope` 寫清只改臉型五官其餘保留；`characterLock` 保留原鬚髮、疤痕、髮型、年齡感等錨點。Z4-G11 機檢。

>
> **v3.12.0 新增（2026-12-27 用戶定｜白模 previz 入正式流程）**：**先白模、後渲染**。① **R-001 拆解＋原片資產圖之後**新增必做「**原片白模影片**」（`R-001/whitebox/`）：用 T 技能的共用工具 `T-telaPipeline\scripts\whiteboxPreviz.mjs`（Blender Workbench 灰盒）按 `teardown.json` 的 `shots[]` 逐鏡生成 `clips/<鏡號>.mp4`＋`whitebox_master.mp4`＋`whitebox_manifest.json`＋`whiteboxAudit.json`（見 Step 1 第 6C 步）；② **R-004 資產圖全部生成並獲用戶明確通過之後、R-005 之前**新增必做「**分鏡白模影片**」（`R-004/whitebox/`）：按 `R-004/storyboard.json` 逐鏡 `compositionLock` 逐鏡渲染，`shots[].code`／`frames` 與之後 R-005 `segments.json` 逐字一致；先看白模確認機位／走位／時序，再進 R-005 整理素材（見 Step 4「E. 分鏡白模影片」）；③ **R-005 提示詞**每鏡必須加白模參考句提及 `<Video 1>`（`h3.cn`／`h3.en`／`telaAssets/prompts/<code>.txt`），`np.txt` 加禁照抄灰模色／灰盒造型負面詞；白模 clip 不入 `telaAssets/refs/`，由 T-007 `shotPlanLib` 自動把 `R-004/whitebox/clips/<code>.mp4` 接入該鏡 refs＝TELA `<Video 1>`（不佔 9 張圖片名額）；④ 規範全文：`D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\references\whitebox-previz.md`。**已廢止的 360° 白模環視影片／equirect 全景不在本條範圍，繼續禁用。**

>
> **v3.14.0 新增（2026-12-31 用戶定｜動作類＝TELA 武戲預設）**：用戶講「**打斗戏／打鬥戲／動作戲／动作戏／武戏／武戲**」＝R-005 完成後入 T 技能（`T-telaPipeline`）生成時，**T-007 一采、二采、重抽全部用 TELA 武戲預設 `--scene action`**（一采 `er_sde`／`steps 15`／`cfg 1`＋固定 knots；二采 `er_sde`／3 步／`denoise 0.75`）。`shotQueue.mjs`／`telaGenerate.mjs` 的 `--scene` 默認 `balanced`，**一定要顯式寫 `--scene action`**：`shotQueue.mjs --folder "<branch>" --stage first --auto --scene action`、二采 `--stage second … --scene action`、重抽 `--stage first --code <鏡> --force --scene action`。R-004 分鏡（`action`）與 R-005 提示詞照動作場面寫，入 T 後唔好漏傳 `--scene action`。

>
> **v3.15.0 新增（2027-01-01 用戶定｜原片對位＝一模一樣照原片）**：用戶：「我需要根据原视频，基本上是一模一样地按照原视频这样生成出来，只不过换了角色和场景，以及最后的两镜，其他的基本上包括运镜、构图等都需要一模一样。」R 系列重製**除用戶指明例外鏡（例：最後兩鏡 S28／S29 產品展示照新設計）外，每一鏡都要對齊 `R-001/source/source.mp4` 原鏡**：鏡別時長（同幀數 ±1 幀）／鏡頭大小／機位高低角度（平視／仰拍／俯拍）／焦距 mm／運鏡路徑同速度／主體喺畫面位置同高度佔比／朝向／進出畫方向／背景構圖元素／光線色調；**只換角色（Cxx）同場景（SCxx）**，唔改鏡序、唔併鏡拆鏡、唔加原片冇嘅主體。做法：① 逐鏡讀 `R-001/rea/breakdown.json`＋`R-001/rea/shots/shot_XXX.jpg`＋原片逐幀抽格量度（主體高度比例／位置／鏡頭走向）；② **R-004 `whitebox/previz.json` 照 `R-001/whitebox/previz.json` 同名鏡（Sxx）嘅 `camera.keys`／`lensKeys`／`cast[].p`／`anim`／`sets`／`setItems` 改寫**（唔准自己創作機位；缺嘅背景元素用 `setItems` 內聯加，唔好刪）；③ R-004 `storyboard.json` 該鏡 `shotSize／camera／angle／subjectPosition／lens／action` 同 R-005 提示詞（`h3Prompts` 中英＋`telaAssets/prompts/<code>.txt`）要逐項寫實原片構圖＋運鏡；④ 改完白模照 T 鐵則 19③ 重渲＋重審 `whiteboxAudit.json`＋`storyboardCoverageCheck --scope production` PASS 先入 T-007；⑤ T-008 逐鏡審計加「原片對位核對」（`auditFindings.json.originalAlignment`），構圖／運鏡／主體佔比偏離原鏡＝FAIL（唔准 PASS＋limitation）。⚠ 教訓（`douyin-7721735556439085647` A4／A13）：只照自己改寫過嘅分鏡文字做白模同 prompt，A4 變純黑虛空俯視齒輪陣（原片：極近背影→急速拉遠升高→高位俯視深藍殿宇同心環→緩推）、A13 變白底一支青銅火柱（原片：五指山形巨岩山＋火海＋悟空背影喺下中佔高 28%、低機位仰望）＝偏離原片即 FAIL。**全片 29 鏡都要對位**（2027-01-01 用戶定：「整個影片每一個鏡頭都需要和原視頻一模一樣」，唔係只改被 flag 嘅鏡）；T-008 要出 `T-008/originalAlignment_<stage>.json` 全片逐鏡報告（附原片 vs take 3 格對照圖），有一鏡 FAIL 即整體 FAIL。**所有要重做嘅鏡合併成同一個 shotQueue 任務**（`shotQueue.mjs --stage first --code A2,A3,… --force`，逗號串埋＝一個 storyboard job）；唯一例外＝武戲（`--scene action`）同文戲（`--scene balanced`）分兩個任務，各自把所有同類鏡合併。

---

## 專案根目錄與環境

- **Projects 根**＝`fisherlo1995/projects` 倉庫；本機預設 `E:\projects`（`Z_PROJECTS_DIR`／`T_PROJECTS_DIR` 可覆蓋）。
- 目錄：`<Projects>/<productSlug>/P-001/`（產品級）、`<Projects>/<productSlug>/<videoSlug>/R-001…R-005`（視頻級）。
- 技能本體：`D:\Los-TELA-WebUI-Windows\skills\R-remakeWorkflow\`（repo：`fisherlo1995/R-remakeWorkflow`）。
- 本機鏡像：`C:\Users\USER\.agents\skills\r-remakeworkflow\`、`C:\Users\USER\AppData\Local\Doubao\User Data\Profile 1\.doubao\agent_mode\workspace\.user_skills\r-remakeworkflow\`（細寫目錄名）。
- 環境變數：`Z_PROJECTS_DIR`、`Z_PROJECTS_REPO`、`Z_PROJECTS_REMOTE`。

### 每一步開始必做（pull）＋完成必做（sync）

```powershell
# 開始本步前：拉 GitHub 最新版（回傳 ok:true 才開始）
node D:\Los-TELA-WebUI-Windows\skills\R-remakeWorkflow\scripts\r-sync.mjs pull

# 完成本步後（PASS + HTML 出齊）：commit＋push
node D:\Los-TELA-WebUI-Windows\skills\R-remakeWorkflow\scripts\r-sync.mjs sync --path <productSlug>/<videoSlug>/R-00x --message "R 系列：<videoSlug> Step x …"
```

- 新產品：`r-sync.mjs new-product --product <productSlug>`；同產品新參考視頻：`r-sync.mjs new-video --product <productSlug> --video <videoSlug>`。
- 狀態檢查：`node …\scripts\r-status.mjs <Projects>/<productSlug>/<videoSlug>`。
- 技能本體改動後：commit＋push `R-remakeWorkflow`，再把技能內容複製到兩個本機鏡像目錄（`C:\Users\USER\.agents\skills\r-remakeworkflow\` 與 Profile 1 `.user_skills\r-remakeworkflow\`，排除 `.git`）。

---

## 全局鐵律（不可違反）

1. **結構鎖定鐵律**：鏡號、時間碼、鏡長一律照原視頻；景別、運鏡、**構圖**在 R-004 分鏡以 `keepLock`＋`compositionLock` 鎖定；只換內容（角色／場景／道具／產品／台詞／畫面文字）而且只換**用戶已通過版本方案（`selectedBundle`）**的內容。不改鏡數、不加鏡、不刪鏡。
2. **Gate 鐵律**：
   - Step 2 替換方案必須用**完整版本方案（A／B／C／ABC…，每版先寫總概括講清用什麼取代原片什麼，再列明改什麼）＋明確推薦**交用戶挑／講「通過」；用户未明確講「通過」前 `approval.status` 不得寫 `approved`，不得入 Step 3。
   - Step 3 只出劇本＋完整演出台詞；**R 技能不於 R-003 設台詞審閱 Gate**——`r-check-script.mjs` PASS 後直接入 Step 4／Step 5 並由 T 技能跑首輪一采。**R 系列首輪一采後直接做 T-008 逐鏡逐幀審計（不套用 G 技能 Step 1Z 台詞審閱版）**：一采完成 → T-008 全部 PASS → 合成完整一采 `master_first.mp4` → v0-sync → 當次以 `<RichMediaCard>` 發完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 用戶（Gate 1）；用戶明確回覆「通過」後才 `--approve first` 進入二采。若用戶提出修改，改 R-003／R-004／R-005 對應層並只重抽受影響鏡，重跑 T-008 全 PASS 後再發。未有用戶明確「通過」前不得 `--approve first`、不得進二采。
   - Step 4 先寫分鏡＋資產卡提示詞；**進入 Step 4 後所有設定圖按提示詞用 seedream 5.5 自動生成**（場景、改動道具、角色形象圖＋角色設定圖）。產品先查 P-001：有產品資產圖直接使用；只有產品圖才自動生成產品設定圖；兩樣都無先問用戶提供。角色先查之前有沒有指定參考人像：有就用參考生成 9:16 角色形象圖，**生成後立即自動圖生圖生成 R-004 角色設定圖，中間不需要等通過**；沒有就問用戶提供參考人像，若用戶說「直接生成」則不使用參考圖直接文生圖生成，再同樣自動生成設定圖。全部生成後交用戶確認；用戶明確通過角色卡／整體資產卡後寫 `characterApproved=true` 才可進 R-005。
   - 不得替用戶填「通過」；用戶講「通過／可以／ok 生成」才可寫入。
3. **只有資產卡需要生成，而且只生成重點資產**：Step 1 只抽原片參考圖（不生成）；Step 4 才生成資產圖（角色形象圖 9:16 全身；角色設定圖／場景／產品 16:9）；Step 5 只寫提示詞與素材包（不生成）。**資產圖的目的＝固定角色、場景、產品的核心視覺**：R-002 必須寫 `assetGenerationPolicy.generateOnly[]`，只列主要角色／關鍵店員／核心場景／產品；只出現一個鏡頭的路人、次要場景、普通道具（以及原片自帶、不改動的陳設／特效）一律只在 `textOnlyAssets`／`textOnlyDressing` 用詳細文字＋≥3 錨點固定，不生成資產卡，亦不放入 R-004 `assets.json`。
4. **道具規則**：道具不需要多，**只有改動／移動了的道具才生成**（`changed:true`→`needGenerate:true`）；其他道具只寫 `detailedDescription`＋≥3 錨點（`status:"text-only"`）；如道具只是產品本身（PR01），則 `props[]` 只留產品一項，其餘原片道具全部降級為場景陳設文字（`textOnlyDressing`）。
5. **劇本→分鏡分段 Gate（R 技能：R-003 不設台詞預審 Gate）**：`R-003/script.*`（劇本＋演出台詞）與 `R-004/storyboard.*`（分鏡＋`compositionLock`）分開兩步、分開文件夾；兩者都以 `R-001/teardown.json` 與 `R-002/swapPlan.json`（已通過 `approval.status="approved"`＋`selectedBundle`）為唯一基準。**R-003 不卡台詞 approved**：script 檔齊＋`r-check-script.mjs` PASS 就建立 R-004（`script.approval.status="pending"`）；R 首輪一采完成後**直接 T-008 審計 → 全 PASS → 完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1**，不套 G 式 Step 1Z 台詞審閱版。
6. **每步產物分開文件夾**：`R-001`…`R-005` 各自獨立；亦要文檔（`.md`／`.json`）＋**至少一份可離線打開的 HTML**（≥2KB、`<html>`…`</html>`，見 `references/htmlReport.md`）。
7. **不編造**：原片有就有、冇就 `pending`／`risks`；合規（廣告法、不用絕對化詞、醫療功效不誇大、品牌 Logo 不照搬）；R-002～R-005 須過六雷區合規審核（詳見 `references/preflightAndCompliance.md`）。
8. **每一鏡的提示詞唯一來源**：Step 5 的 `telaAssets/prompts/*.txt`＋`videoPrompts.json`；Step 5 留在 R 技能做，不推給 T-007／T-008。
9. **每一步 PASS 才進下一步**：每個 check 腳本最後一行「結果：PASS」。
10. **每一步開始 pull、完成 sync**（見上）。
11. **賣點口語化（預設）**：除非用戶明確要求報具體參數，否則台詞／字幕／賣點**不要用最大功率、電壓、電流的明確數字**（如把產品叫「某瓦數充電器」）；改用通俗易懂的賣點切入，例如「滿功率實標」「不虛標」「說多少就標多少」「國標3C認證」「每一處用料都說真話」。具體電氣參數只留 P-001 內部存檔，不進影片文案。
12. **真實拍攝與視覺分離（2026-12-23 起）**：所有產品動作必須符合物理與真實使用：牆插充電器要充電就必須把兩片插腳完全插入牆上插座或排插，之後才用 Type-C 線接手機；不得「用手拿著機身＋接線」就假裝充電，充電器拔下後才可做手持特寫。深色／黑色產品不可放在全黑人物＋全黑背景前：用白牆、白圍裙等大面積淺色底分離主體，產品雙黑 CMF 只局部用在門口門框、展示貨櫃櫃體、櫃台檯面／層板等點題位置，不全店全黑。
13. **版本方案＋總概括鐵律（2026-12-24 修正）**：R-002 的 A／B／C／ABC，以及未來任何 A／B／C／D／ABC／ABCD 版本，每一版都必須有**總概括 `oneLine`**（直接講清楚「這個版本會用什麼內容取代原片的什麼」），再配合 `changes{}` 逐項列明改什麼、不改什麼、為什麼、適合誰；不是零散選項拼裝。**不需要 `masterVersion`／「總版本」欄位。** 用戶選定哪一版，後續 R-003／R-004／R-005 就只按該版（`selectedBundle`）已通過內容替換原片；修改時更新對應版本內容與 `.md／.html`，`approval.status` 重設 `pending`，等用戶明確通過後再繼續。
14. **R 系列一采後直接 T-008 審計（2026-12-27 用戶最新口徑，取代舊 v3.6.0「R 首輪一采先出台詞審閱版」規則）**：R-003 只寫 `script.json／md／html`（不寫分鏡、不寫資產提示詞），**不在 R-003 先發台詞清單等用戶通過**；`r-check-script.mjs` PASS 後直接入 Step 4 → Step 5 → T 技能。T 技能對 R 系列標準流程：`shotQueue.mjs --folder "<branch>" --stage first --auto` 完成全片一采 → **直接跑 T-008 逐鏡逐幀審計（不做 Step 1Z、不跳審計、不使用 `--skipAuditGate`）** → 全部 PASS 後 `shotConcat.mjs --folder "<branch>" --stage first --segment all` 合成完整一采 `master_first.mp4` → `v0-sync` → **當次以 `<RichMediaCard>` 發完整一采 `master_first.mp4` 給用戶（移動端先 `FileBatchUpload` 取 URL）**，等用戶 Gate 1 明確回覆「通過」。R 系列**不交付逐鏡台詞表作台詞審閱版**（`r-dialogue-list.mjs` 只保留作工具，非 R 流程必經步驟）。若用戶提出修改（台詞或內容）：必須把 `R-003/script.*`（`dialogue`／`speaker`／`onScreenText`／演出）＋ `R-004/storyboard.*`（同鏡 `dialogue`／`action`）＋ `R-005/videoPrompts.json`／`telaAssets/prompts/<code>.txt`／`h3Prompts.*` 三層改齊 → 重跑 `r-check-script`／`r-check-storyboard`／`r-check-prompts` PASS → sync → `shotQueue.mjs --stage first --code <codes> --force` 只重抽受影響鏡（一采一改，保留其他鏡下游）→ 重新 T-008 全 PASS → `shotConcat --stage first --segment all` 重拼完整一采 → 再以 `<RichMediaCard>` 發完整一采 MP4。**只有用戶明確回覆 Gate 1「通過」後才可執行 `shotQueue --approve first` 進入二采；台詞審閱版（MP4＋逐鏡台詞表）只屬於 G 技能 Step 1Z。**
15. **R-004 五類完整提示詞＋圖生圖規則（2026-12-24 用戶明確要求，v3.2.9 更新提示詞交付）**：R-004 資產卡提示詞必須按資產類型分五類保存在 `assets.json` 的 `promptPack`（同步寫入 `assets.md`／`assets.html`；**只保存 CN，不列 EN**；按 R-004 規格把反向提示詞**併入每條提示詞末尾的「負面：」段**，不另設獨立負面區塊）。**提示詞不在對話中主動發送；只有某個資產生成失敗或報錯時，才在對話中單獨發送該失敗資產的完整中文提示詞（保留 Markdown code block 格式，只發 CN；不要連成功資產的提示詞一併發）；除非用戶明確有實質指令要求你發提示詞，否則不要主動貼出：**
   1. `roleImage` 角色形象圖：完整角色描述，文生圖／參考生成 **9:16 豎幅全身**基礎角色形象圖（頭頂到鞋底完整入鏡、不可半身）；
   2. `roleSheet` 角色設定圖：**圖生圖（image_to_image）**，以角色形象圖為唯一輸入；**提示詞不得包含任何角色外貌／服裝／身份描述**，只寫保持參考圖一致與 **R-004 16:9 四欄模板**：左一正面全身無頭／左二側面 90° 無頭／左三背面全身有頭／右欄上頭部正面放大、右欄下 45° 臉部特寫；**無頭頸部規則（2026-12-31 用戶定，硬性）**：左一／左二無頭頸部＝真人頸部（短頸一小截約 5cm、自然膚色同臉、真實頸部皮膚紋理、頸肌／鎖骨淡陰影、頸頂柔和淡出融入灰背景），**唔要假人台／人體模型／塑膠或木質頸座／平切假人頸／切口**；左二側面禁止頭／臉／下顎／耳／頭髮／帽／頭飾／耳機；出圖後逐格放大自檢先入 `refs/`（詳見 `references/assetCardSpec.md` 2.0.2）；
   3. `sceneMainView` 場景主視角（場景提示詞）：完整場景描述，16:9 空場景；**2026-12-27 r15 用戶定（只 A／B 兩角位）：場景資產走新流程（見第 19 條）——Space Map → `R-004/whitebox/previz.json` 的 `sets` 建真實尺寸 3D 盒模型 → `whiteboxPreviz.mjs --clay --out "<branch>\R-004\sceneAssets"` 同源導出 施工圖 `SCxx_PLAN_TOPDOWN.png`（正交俯視）＋標注圖 `SCxx_PLAN_annot.png`（CAM_A＝左上角/西北→右下/東南；CAM_B＝右下角/東南→左上/西北＋站位）＋clay `SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png` → 以 clay A／B 為第一參考圖餵 image_edit 渲 `SCxx_CAM_A.png`／`SCxx_CAM_B.png` 寫實空景錨圖（審計 PASS 才入 refs，只 A／B 兩張入 refs）**；wide→反打 OTS 派生鏈、逐分鏡角度圖已廢止。**場景座向鎖（2026-12-31 用戶定，硬性）**：場景提示詞必須逐件家具／道具寫明「靠邊幅牆＋朝向」（例：電腦桌貼後牆格窗正下方、顯示器屏幕朝南面對鏡頭、角色背對鏡頭面向北打機），負面詞加相反座向；clay 出圖後先對照原片核對位置／朝向／有無嵌牆或懸空，錯就改 `previz.json` 重出 clay 再渲（詳見 `references/assetCardSpec.md` 2.0.2）；
   4. `propOrPetSheet` 道具或寵物設定圖：只有改動道具或寵物重點資產才用；同為圖生圖，不重述參考圖主體描述；未改動道具仍只文字＋錨點、不生成；
   5. `productSheet` 產品設定圖：**圖生圖（image_to_image）**，以 P-001 產品圖或使用者產品參考圖為唯一輸入；**提示詞不得包含任何產品外觀／顏色／尺寸／材質／接口／插腳描述**，只寫保持一致、多視圖排版、背景與光線質感。
   - 角色生成順序（新規則）：先查之前有沒有指定參考人像 → 有：用參考圖生成 `roleImage`（9:16 全身）→ **立即自動**以角色形象圖作輸入跑 `roleSheet`（R-004 16:9 無頭四欄模板），中間不需等用戶通過；沒有：先問用戶提供參考人像，若用戶回覆「直接生成」則不用參考圖直接生成 `roleImage`，生成後同樣立即自動生成 `roleSheet`。全部生成後發圖交用戶確認角色卡／整體資產卡。場景／改動道具按提示詞自動以 seedream 5.5 生成（**場景順序固定：施工圖 `SCxx_PLAN`（室內＝鳥瞰俯視圖／戶外＝微縮模型圖）→ wide 主視角 `SCxx_BLOCKING` → 反打 `SCxx_OTS_*` 由同一施工圖＋wide image-to-image 派生**，見第 19 條）；產品先查 P-001：有分析報告產品資產圖直接用、只有產品圖才自動生成、兩樣都無先問用戶提供。資產 JSON 中圖生圖 prompt 必須寫 `mode:"image_to_image"` 與 `containsSubjectDescription:false`。
   - **所有生成／更新後的圖片（角色形象圖、角色設定圖、場景主視角、道具／寵物設定圖、產品設定圖、使用者提供的資產圖）必須直接在對話中以 `<RichMediaCard>` 圖片形式發給用戶**（用戶使用移動端查看）；不可只提供本地路徑、HTML 檔案或下載連結冒充交付。每張圖生成後立即發圖；角色形象圖生成後立即自動生成角色設定圖（不需要中間 Gate）；全部生成後交用戶確認。
   - **🚨 資產圖移動端全量發圖鐵律（2026-12-31 用戶定，v3.14.0，硬性，全部 R-remakeWorkflow 流程適用）**：**所有資產圖生成完之後，必須把「全部」資產圖（不只新生成那張）逐張／分組用 `<RichMediaCard>` 以圖片訊息發到對話中，等用戶可以在移動端逐張查看；任何一張未發到對話＝未交付，不得講「已交付／已完成／請確認資產 Gate」。** 具體做法：① 每次發圖前先 `manage_environment get_current` 取當前 `project_directory`（每次對話可能不同，例：`C:\Users\USER\Doubao\chats\2026-12-31\new-chat-424`），把每張資產圖**複製**到該目錄並用清楚中文檔名（例：`C01_東海龍王_角色設定圖.png`）；② **必須用 `FileBatchUpload` 上傳該檔取得 `https://aka.doubaocdn.com/s/...` URL，再以該 https URL 字串放入 `<RichMediaCard>`**（2026-12-31 實測：`<RichMediaCard>` 只認 https URL，放本機 absolute path 或中文檔名路徑移動端係睇唔到圖；亦唔好只發 `present_files`／HTML／路徑）。一個 `<RichMediaCard>` 最多 6 個 URL，超出分多個 card（例：角色一組、場景一組、產品一組），每張都要有引言講明係邊張；③ 全量清單＝角色形象圖（9:16）＋角色設定圖（16:9）＋`Cxx_FACE.PNG` 臉部錨定＋場景 `SCxx_CAM_A.png` ＋ `SCxx_CAM_B.png`（兩張都要發，唔可以只發 CAM_A）＋改動道具設定圖＋產品設定圖；④ 生成失敗重抽或修改後重新生成嘅圖，要重新上傳及重新發該張（連同今次更新嘅全部圖）；⑤ 未把全部資產圖以 https URL 圖片訊息發到對話之前，不得叫用戶「確認資產」、不得寫 `userApproval=approved`、不得入 R-004 E 白模 previz／R-005；⑥ 若用戶話「移動端睇唔到圖」，即代表上一次未用 https URL（或漏傳），立即重新 `FileBatchUpload` 全部圖再逐個 `<RichMediaCard>` 重發，唔好叫用戶去睇附件或路徑。
   - **只保存 CN**：`promptPack` 各條只設 `promptCN`（已包含末尾「負面：」段），**不保存 `promptEN`／`negativeEN`**，`.md／.html` 也只顯示中文提示詞，不列 EN 版本或獨立負面區塊。角色類 CN 負面至少包含：塑料皮膚、過度磨皮、玻璃眼、數字人、遊戲 CG、五官漂移、肢體穿模、多餘手指、場景背景、家具、道具。

16. **R-004 角色人聲（Voice）音頻資產（2026-12-24 用戶明確要求，v3.5.0）**：R-004 資產卡新增 `type:"voice"` 音頻資產，**固定每個有台詞角色的音色**，必須綁定角色 ID：
   - 一角色一條 `VO01`…（`characterId` 必填、一對一）；只收 R-003 劇本中有台詞的 speaker；無台詞角色不收。
   - 分流（與角色參考人像同理）：先查有沒有參考人聲（用戶上傳音頻）→ 有：用 `audio_to_audio_plus`（`@音频1` 引用該音色）按 `voicePromptCN` 生成，`voiceSource:"user_upload"`；沒有：**先問用戶上傳參考人聲**，用戶說「直接生成」才用 `text_to_audio_plus`（prompt＝`voicePromptCN`）生成，`voiceSource:"ai_direct_generate"`；用戶未回覆不得擅自生成。
   - 檔案：參考人聲放 `assets_src/<id>-voice-ref.*`；生成音頻放 `audio/VO01_voice.wav`（`refFile`），`status:"ready"`；人聲卡不生成圖。
   - 人聲提示詞只存 CN（`voicePromptCN`＋`promptPack.voiceSample.promptCN`），不設 promptEN／negativeEN；`sampleLine`＝該角色在 R-003 的第一句台詞。
   - 音頻交付用 `present_files`（不是 `<RichMediaCard>`）。
17. **產品使用三態（2026-12-24 用戶明確要求，v3.5.0）**：P-001 1b.2b `usagePhases`（`beforeUse` 使用前／`inUse` 使用中／`afterUse` 使用後）為產品物理狀態的單一真相來源，R 系列全程帶住、**三態不得混**：
   - **R-002**：`swapPlan.product.usagePhases{beforeUse, inUse, afterUse}` 每態 1 句階段鎖句＋負面詞；
   - **R-003**：每鏡標本鏡屬哪一態（`before_use`／`in_use`／`after_use`）；
   - **R-004**：產品卡抄齊 `usagePhases`，不另生成三態圖（四宮格只畫使用前外觀）；
   - **R-005**：含產品／關鍵道具鏡頭的「產品使用狀態鎖句」按該鏡階段只寫對應那一態（`before_use` 單品未接線未插電／`in_use` 插腳完全沒入＋唯一線材／`after_use` 受電端手機屏幕顯示充電中）；負面詞對應。

18. **合規與預檢（2026-12-25 用戶明確要求，v3.9.0；蒸餾自 08_FAST_PREFLIGHT＋compliance-check）**：
   - **R-002**：每版方案的口播／賣點／畫面文字先過六雷區初篩，踩線寫法直接換，不靠後期補救；`risks[]` 記合規風險。
   - **R-003**：逐句查 `dialogue`／`onScreenText`／`performance`；台詞逐字只按已通過 `dialogueMap.to`；極限詞、越界功效、虛構背書、站外導流、隱私／AI 標識、搬運／未核實數據／爭議引戰一律不在劇本出現。
   - **R-004**：分鏡畫面文字、品牌 Logo、功效字幕、對比圖先查六雷區；資產提示詞不得要求照搬原片 Logo／字幕；提示詞只存 CN 的規則不變。
   - **R-005（必做，入 T 前）**：按 `references/preflightAndCompliance.md` 完整跑一次 **Fast Preflight**：A–F 白話預檢 → 十道硬門（包絡／模型可見載荷／冷啟動／2.5 段級執行合同／導演化／拓撲與 CUT／CUT 本體／容量因果／表演反轉／聲音衛生；逐鏡 H3 Ref2VA 不適用項寫 N/A＋原因）→ 機械驗證（`r-check-script`／`r-check-storyboard`／`r-check-assets`／`r-check-prompts` 全 PASS；外部 validate 腳本無則如實記）→ 六雷區合規覆核；把 `preflight`（a_f／hardGates／mechanical／result）與 `complianceReview`（sixAreas／hits／result）寫入 `R-005/optimizationLog.json`，並在 `optimizationLog.md`、`optimizationReport.html` 顯示。第一次 PASS 即記錄並停止；FAIL 集中修一次，只復跑失敗項＋包絡硬門；未 PASS 不得 sync、不得進 T。**R 技能的預檢只寫在 R 技能內；不要把「優化技能」目錄的任何技能併入 Z。**

19. **場景資產新流程（2026-12-27 r15 用戶定；只 A／B 兩角位，R-004／R-005 不可跳）**：需要場景鎖／站位鎖的實拍場景，場景資產一律按以下新流程（不可跳步；**一個 scene 只出 A／B 兩張寫實空景錨圖入 `refs/`**）：
    - **① Space Map＋Blender sets 先行**：R-004 場景卡 Space Map（世界座標）寫死後，在 `R-004/whitebox/previz.json` 的 `sets` 按 Space Map 建真實尺寸 3D 盒模型（地板、牆、牆角線、門窗、傢具、燈位、牆插；一個 `SCxx` 一組 `sets`，單位米、Z 向上，不鏡像）；
    - **② 施工圖 `SCxx_PLAN_TOPDOWN.png`（同源導出）**：`node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --clay --out "<branch>\R-004\sceneAssets"` → 正交俯視（90° 垂直向下、剖切矮牆、+Y 上＝北／+X 右＝東、16:9、2048×1152、純空景無人）；只作布局母版，不入 `refs/`；
    - **③ 標注圖 `SCxx_PLAN_annot.png`（同源導出）**：**CAM_A＝俯視圖左上角（西北角）面向右下（東南）；CAM_B＝俯視圖右下角（東南角）面向左上（西北）**（按人物站位改名時用 `clay.scenes.SCxx.camA／camB` 互換）；自動疊 CAM_A／CAM_B、視野楔線（HFOV≈84°）、C01／C02 站位點＋面向箭頭；只作核對母版，不入 `refs/`；
    - **④ A／B clay 幾何真值 `SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png`（同源導出）**：人眼高度 1.5m、水平平視、水平視場約 84°（36mm 感光 ↔ lens≈20mm）、16:9；家具位置／牆角線／窗牆朝向／透視的幾何真值，不入 `refs/`；
    - **⑤ 渲染 `SCxx_CAM_A.png`／`SCxx_CAM_B.png`（唯一兩張入 refs）**：以 clay A／B 為第一參考圖餵 image_edit（俯視圖＋風格圖輔參），按 `promptPack.sceneMainView` 場景提示詞渲染成寫實空景錨圖：16:9、2048×1152、純空景無人物（不畫主角、站位人形、前景肩背）；主牆與窗牆相互垂直並畫出清晰豎直牆角線，窗只嵌轉角後側牆帶強斜透視、不與主牆共面；家具方位與俯視圖一致不鏡像；反打機位不畫鏡頭後方家具；靠機位一側床頭板／枕貼近前景角落；
    - **⑥ 場景資產審計（入庫前必做）**：逐張寫入 `R-004/sceneAssetAudit.json` ＋跑 `sceneAssetAuditCheck.mjs --folder <branch>` exit 0；逐項核 16:9、純空景無人物、與俯視圖家具一致、A／B 兩圖互為 180° 對角（窗左右對調、壁燈全程亮與位置、牆插在燈下、唯一床頭櫃貼床頭、桌面道具、人物站位朝向）、無鏡像（幾何項註明「同源自 Blender sets／clay」）；全 PASS 才入 `refs/`，否則先改 sets 重導 clay → 重渲該圖再審；
    - **⑦ R-005 套用**：一鏡只用自己機位那張錨圖（A 機位鏡用 `SCxx_CAM_A`、B 機位鏡用 `SCxx_CAM_B`）；施工圖／標注圖／clay 圖不入任何 refs；`assets.json` 場景卡加 `scenePlanPrompt`＋`annotPrompt`＋`clayPromptA/B`＋`sceneAngles[]`（每角度只標 CAM_A／CAM_B 與對應分鏡）；空間大到兩角位覆蓋不了 → 拆多個 `SCxx`（每個仍只兩張）；micro／POV 段不需場景錨圖；wide 主視角→反打 OTS 派生鏈、逐分鏡角度圖、360° 白模視頻、施工圖／clay 各自 AI 生成 一律已廢止。

20. **白模 previz 影片鐵則（v3.12.0，2026-12-27 用戶定；R／G／T 全技能適用）**：**先看白模（機位／走位／時序），再進渲染**。① **R-001 拆解＋原片資產圖之後必做「原片白模影片」**（`R-001/whitebox/`）：按 `teardown.json` 的 `shots[]`（鏡號／startSec／endSec／鏡別／運鏡／走位）用 `whiteboxPreviz.mjs` 逐鏡渲染原片結構白模；② **R-004 資產圖全部生成並獲用戶明確通過之後、R-005 之前必做「分鏡白模影片」**（`R-004/whitebox/`）：按 `R-004/storyboard.json` 逐鏡 `compositionLock`（＋`R-003/script.json` 時間碼）逐鏡渲染，`shots[].code`／`frames` 必須與之後 R-005 `telaAssets/segments.json` 的 `code`／`frames` 逐字一致（`5+17k`、24fps、畫幅＝成片）；先看白模確認機位／走位／時序無誤，再進 R-005 寫提示詞與整理 `telaAssets`；③ 白模審計 `whiteboxAudit.json`（`result:"PASS"|"FIXED"`）同 `whitebox_manifest.json` 一齊留檔，**未 PASS 不得進 R-005**；④ **R-005 每鏡提示詞必須加白模參考句提及 `<Video 1>`**（`h3.cn`／`h3.en`／`telaAssets/prompts/<code>.txt` 與 `videoPrompts.json`；寫法見規範第 6 節），`np.txt`／`globalNegativePrompt` 加禁照抄灰模色／灰盒造型負面詞；白模 clip **不進** `telaAssets/refs/`（那裏只放圖片），由 T-007 `shotPlanLib` 自動把 `R-004/whitebox/clips/<code>.mp4` 接入該鏡 refs 成為 TELA `<Video 1>`（不佔 9 張圖片名額、每鏡只准 1 支影片）；⑤ 白模只做灰盒預演：**不是**成片美術、**不取代**場景錨圖新流程（r15，只 A／B 兩角位）；**已廢止的 360° 白模環視影片／equirect 全景不在本條範圍，繼續禁用**。規範全文：`D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\references\whitebox-previz.md`。

21. **已知退回問題前置避坑（r44，2026-12-27 用戶定；R／G／T 全技能適用）**：把 T-008 曾退回問題＋用戶指出問題（含 `douyin-7720481542534991138` 9:16 充電器短片：T2VA 路人假、爆炸星芒／時序早／殘留／混色、插牆外露／第二件／展示座多件、台詞讀音、畫面文字、場景錨等）蒸餾在 `references/knownIssuesPrevention.md`，並與 T 技能 `references/auditFailureDigest.md` 並讀。**必須在生成前內化，不是等 T-008 退回**：① **R-004 分鏡**（A 第 3.5 步）在 `storyboard.md` 加 `## r44 前置避坑表` 逐鏡填（人物／爆炸目標＋單色＋onset 幀／產品三態位置／道具白名單禁物／台詞易混字拼音／場景錨 A/B 畫幅／風險鎖），未填不得進 R-005；② **R-005 提示詞**逐鏡照 `knownIssuesPrevention.md` §2 八組鎖寫齊——所有含人類鏡（含路人／群演）必寫 `LIVE-ACTION REALISM LOCK`＋逐鏡 `REALISM (CODE)`（無人類鏡不套人類規則）；爆炸鏡用積雲粉霧（禁 radial fan／radially／星芒／花瓣／亮核字眼，正面只寫 rounded billowing cumulus lobes）、每人單一純色表、身體中心起爆、幀級時序、頭到鞋全吞沒、延續殘霧；產品鏡三態鎖＋插腳全沒入／單件／無手機／展示座空（如適用）；台詞易混字拼音＋speech window；smoothness；no-text；scene geometry；正面禁否定句（`no phone / no second charger` 放 negative）；③ **R-005 第 4.5 步 Fast Preflight** 加跑 `knownIssuesPrevention.md` §4.5 逐鏡核，記入 `optimizationLog.json` 的 `preflight.r44KnownIssues`（逐鏡 PASS/FAIL＋evidence）；未 PASS 不得 sync／不得進 T；④ 每次新退回先入該文件、再改本技能規則、再改分鏡／提示詞後重抽。

---
## Step 1 — 拆解＋原片資產圖（`R-001/`）

### 輸入
- 用戶提供的抖音分享鏈接（或本機視頻檔）；產品 `P-001` 已存在（用 P 技能 `P-productAnalysis` 做）。
- 如新視頻：`r-sync.mjs new-video --product <productSlug> --video <videoSlug>` 建目錄。

### 執行流程（工具：`scripts/r-teardown.mjs`、`scripts/r-extract-assets.mjs`）

1. **解析鏈接**：`node …\scripts\r-teardown.mjs resolve "<抖音分享文本或鏈接>"`
2. **下載視頻**（必須落地本地 `R-001/source/source.mp4`，唔可以用 `rea/` 代替）：
   `node …\scripts\r-teardown.mjs download --url <url> --out <Projects>/<productSlug>/<videoSlug>/R-001 [--slug <videoSlug>]`
3. **rea-video 拆解**：
   `node …\scripts\r-teardown.mjs decompose --video <…>/R-001/source/source.mp4 --out <…>/R-001/rea [--vlm] [--lang zh]`
   產出 `R-001/rea/`（`shots/shot_001.jpg`、`video/`、`report.md`、`breakdown.json` …）。
   **3B 扒劇補強（按需，2026-12-25 v3.10.0）**：若無字幕／字幕殘缺／`speaker`、角色名明顯錯亂，或用戶要求「扒劇／還原劇本／骨架分析」，讀 `references/shortDramaTeardown.md` 執行：先聲明通道 A/B → 通道 B 建唯一人物視覺檔（同人特效／戰損歸併）→ 台詞稱謂反向鎖唯一名 → 逐句中點 1:1 綁畫面嘴型 → 防漏字＋OS/VO 四維 → 產《扒劇逐字稿》《還原劇本》《骨架卡》放 `R-001/teardownExtra/`；再把修正後的對白／說話人／`△` 動作／唯一名回填 `teardown.json`。**唔改鏡號、時間碼、鏡長**。
4. **寫 `teardown.json`／`teardown.md`**（模板：`references/teardownTemplate.md`，指南：`references/teardownGuide.md`）：
   - `schema:"z002-teardown.v1"`、`source.durationSec`、`source.videoSlug`、`summary`、`structure`、`shots[]`（`id`／`startSec`／`endSec`／`shotSize`／`camera`／`visual`／`action`／`dialogue`／`speaker`／`onScreenText`／`sfx`／`production`／`transition`）、`dialogue`、`cast[]`（`id`／`type`／`name`／`description`／`shots[]`）、`packaging`、`audio`、`dna`、`doNotCopy`、`pending`。
   - **cast 分類**：`character`（C01…）／`scene`（SC01…）／`prop`（P01…）／`product`（PR01…）／`animal`（AN01…）。
5. **寫 `teardown.html`**（必做，≥2KB，含拆解內容＋`source.mp4` 字樣）。
6. **原片資產圖提取**（Step 1 必做，唔可以留到 Step 4 才做）：
   `node …\scripts\r-extract-assets.mjs <…>/R-001 [--per-asset 3]`
   - 自動由 `R-001/rea/shots/shot_XXX.jpg` 複製每個 cast 的代表鏡頭圖 →
     `R-001/originalAssets/<ID>_<shotId>.jpg`（如 `C01_S01.jpg`、`SC01_S01.jpg`、`P01_S02.jpg`）；
   - 寫 `R-001/originalAssets.json`（`schema:"z-original-assets.v1"`，`assets[]`: `id/type/name/description/shots/files/recommended`）與 `R-001/originalAssets.md`。
   - 抽唔到（`missing`）就要人工補圖或改 `shots` 後重跑；唔可以留空。
6C. **原片白模影片（v3.12.0 新增，必做；R-001 拆解＋原片資產圖之後）**：讀規範 `D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\references\whitebox-previz.md`，在 `R-001/whitebox/` 寫 `previz.json`（schema `whitebox-previz.v1`）：
   - `width/height/fps` 按原片 aspect（9:16＝`1080×1920`、16:9＝`1920×1080`；`fps:24`）；
   - `sets`：每個原片場景一組灰盒布景（地台／牆體或主要家具塊／門窗位置，尺寸米、Z 向上）；
   - `shots[]` 逐鏡對應 `teardown.shots[]`：`code`＝原片鏡號（`S01…`，與 teardown `id` 一致）、`shotId` 同、`frames`＝`round((endSec-startSec)*24)`（最少 1 幀）；`cast[]` 按 `teardown.cast` 角色分色（`char`＝`C01…` 或原片人物代號；頭部十字線／鼻楔＋Y＝臉朝向，`face` 0＝+Y／90＝+X／180＝−Y／270＝−X）；`anim[]` 寫原片主體走位／倒地／消失關鍵幀；`props[]` 原片關鍵道具／產品；`camera.keys` 按 `teardown.shots[].shotSize／camera／production` 寫起止機位、`lensKeys` 做變焦、`handheld` 做手持；`fx[]` 寫原片特效（爆炸／粉霧等）起爆格與持續（`birth`／`grow`／`scale`／`drift`／`endScale`）；
   - 先抽靜格核機位：`node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-001\whitebox\previz.json" --stills "S01:1,24;S02:10"` → 改 spec → `--validate-only`；
   - 正式渲染：`node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-001\whitebox\previz.json" --out "<branch>\R-001\whitebox"` → `clips/S01.mp4…`＋`whitebox_master.mp4`＋`whitebox_manifest.json`；
   - 寫 `R-001/whitebox/whiteboxAudit.json`（`result:"PASS"|"FIXED"`：逐鏡 clip 幀數＝previz frames＝teardown 換算；畫幅／24fps；逐鏡鏡別／機位與原片相符；走位／起爆格時序合理）＋`previz.md`（逐鏡 code｜shotId｜時間碼｜frames｜機位｜走位對照表）；
   - 原片白模係「原片結構預演」，用嚟對照 R-004 分鏡白模；**不可**當成改編後成片白模，亦**不可**放入任何 `refs/`。
7. **質量門 ⛔**：`node …\scripts\r-teardown.mjs check <…>/R-001` → 必須 PASS（Z2-G1…G7）。再自行核對 `R-001/originalAssets.json` 存在且每個 cast 有 `files`。
8. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-001 --message "R-001 拆解＋原片資產圖：<videoSlug>"`

### 輸出（`R-001/`）
```
R-001/
├── source/source.mp4、source/metadata.json
├── rea/…（rea-video 全部產物）
├── teardown.md／teardown.json／teardown.html
├── originalAssets/（C01_S01.jpg、SC01_S01.jpg、P01_…、PR01_…）
├── originalAssets.json／originalAssets.md
└── whitebox／（原片白模影片）previz.json｜clips/S01.mp4…｜whitebox_master.mp4｜whitebox_manifest.json｜whiteboxAudit.json｜previz.md
```

### 自檢
- [ ] `source/source.mp4` 存在 ≥1KB
- [ ] `teardown.json`／`.md`／`.html` 齊
- [ ] `originalAssets.json` 每個 cast 有圖（角色／場景／道具／產品）
- [ ] `r-teardown.mjs check` PASS
- [ ] `R-001/whitebox/` 有 `previz.json`、`clips/<鏡號>.mp4`（逐鏡）、`whitebox_master.mp4`、`whitebox_manifest.json`（`allClipsPresent:true`、`failedCodes:[]`）、`whiteboxAudit.json`（`result:"PASS"|"FIXED"`）、`previz.md`；`clips` 幀數＝previz frames＝teardown 換算；白模檔冇入 `originalAssets/`／`refs/`

---

## Step 2 — 替換方案（`R-002/`）⛔ 用戶選擇 Gate

### 輸入
- `R-001/teardown.json`（＋`originalAssets.json`）、`P-001/productDecomposition.*`、用戶的店舖資料（`shopProfile.md`，如無則問）。

### 輸出（`R-002/`）
```
R-002/
├── swapPlan.md      ← 人讀版（模板：references/swapTemplate.md）
├── swapPlan.json    ← 機器讀版（schema: z003-swap-plan.v1）
├── swapPlan.html    ← HTML 報告（必做；≥2KB；關鍵字：替換／保留鎖／逐鏡／台詞）
└── shopProfile.md   ← 店舖資料（用戶提供或本次補問）
```

### 執行流程（指南：`references/swapGuide.md`）

1. **讀入與對帳**：`R-001` 逐鏡（鏡號／時間碼）為唯一基準。
2. **保留鎖 `keepLock`**：`shotIds[]`、`totalDurationSec`、`statement`（總時長／鏡號／時間碼／鏡長／景別／運鏡／構圖全部不變）。
3. **替換分析＋版本包（必做）**：
   - **先寫 `versionBundles[]`（主決策介面，每版先寫總概括）**：固定提供 **A 版本／B 版本／C 版本／ABC 混合版本** 四個**完整版本方案**；未來可用同一格式出 A／B／C／D／ABC／ABCD 等。**每版必須先有 `oneLine` 總概括：一句/一段講清楚「這個版本會用什麼內容取代原片的什麼」**；之後逐點列明「改了什麼、不改什麼、為什麼、適合誰」，並**必須明確標出推薦哪一個（recommended:true）＋推薦理由**，不可以只丟一堆選項叫用戶自己拼。`selectedBundle` 記用戶選了哪個版本；不需要 `masterVersion`／「總版本」欄位。
   - **`assetGenerationPolicy`（重點資產原則，必做）**：`generateOnly[]` 只列需要生成資產卡的重點資產（主要角色／關鍵店員／核心場景／產品，例：`["C01","C12","SC09","PR01"]`）；`generateAssets[]` 列名稱／類型／aspect；`textOnlyAssets[]` 列只出現一個鏡頭的路人與次要場景；`textOnlyDressing[]` 列原片自帶道具／特效（不生成）；`rules[]` 寫清楚「其餘只寫 detailedDescription＋≥3 錨點」。**資產圖的目的＝固定角色、場景、產品核心視覺，不是把所有出場物都生成。**
   - `characters[]`（原→新、身份、外觀、服裝、語氣、理由；**每個角色至少 2 個可選項**，含「保留原角色」；並標 `needGenerate`／`assetCard`／`anchors[]`≥3）
   - `scenes[]`（原→新、地點、佈局、理由；≥2 選項；並標 `needGenerate`／`assetCard`／`anchors[]`≥3）
   - `props[]`（原→新／不變；理由；**列明哪些道具改動／移動了（`changed:true`）、哪些不變**；≥2 選項；非產品道具若不生成，移到 `textOnlyDressing`）
   - `product`（`to` 目標產品；`actionAdaptations[]`：`shot`／`status: same|adapt|drop`／`now` 或 `source`；賣點口語化規則寫入 `sellingRule`；**`usagePhases{beforeUse, inUse, afterUse}` 使用三態**：照 P-001 1b.2b 每態 1 句階段鎖句＋負面詞，三態不得混）
   - `dialogueMap[]`（`shot`／`from`／`to`；不想改就 `to` 沿用原句；每項至少 2 個寫法選項）
   - `textMap[]`（畫面文字／字幕／標題替換；給選項）
   - `shotCards[]`（逐鏡：`shot`／`startSec`／`endSec`／`subject`／`scene`／`action`／`dialogue`／`keep{shotSize,camera}`／`options[]`（可選替換方案）／`chosen`）
   - `risks[]`、`pending[]`
   - **`options[]` 細項總表**：每個決策點一組選項（`id`／`topic`／`choices[]`／`recommended`／`status:"pending"`）。用戶揀完寫 `status:"chosen"`、`chosen`；之後在 `approval` 記綠。**`options[]` 只作版本包背後的細項對照，交給用戶時以「A／B／C／ABC 版本」為主，不要叫用戶逐組選。**
   - **六雷區合規初篩（v3.9.0）**：每版方案的口播台詞／賣點／畫面文字選項先過六雷區（極限詞、行業越界／超範圍功效、虛構人設／官媒背書、公域站外導流、畫面字幕隱私與 AI 標識、搬運未核實數據／爭議引戰）；踩線寫法直接換成合規講法，唔好留到後期；有疑慮寫入 `risks[]`，詳見 `references/preflightAndCompliance.md`。
4. **HTML `swapPlan.html`**：最前面顯示「方案版本（A／B／C／ABC＋推薦）」＋「資產生成範圍（只生成重點資產）」，其後才是保留鎖、逐鏡表、台詞、細項選項對照。
5. **質量門 ⛔**：`node …\scripts\r-check-swap.mjs <…>/R-002` → PASS（Z3-G1…G12）。check 會對 `R-001/teardown.json` 時間碼，並檢查真實拍攝（禁止不插牆／手持機身假裝充電）。
6. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-002 --message "R-002 替換方案（待用戶選擇）"`。
7. **⛔ 用戶選擇 Gate（必做，不可自動入 Step 3）**：
   - 給用戶的選擇必須**確實化**：用簡短表列清 **A 版本／B 版本／C 版本／ABC 混合版本各自改什麼**，同時給出**明確推薦**（預設推薦你判斷最穩的版本並講明原因；用戶有偏好時以用戶偏好為準），不要一次丟 10 組抽象選項要用戶逐個拼。**每一次 R-002 都必須用這個「版本包＋推薦」格式，不可退回長清單。**
   - 用戶只需回「`<所選版本>` 版本，通過」（或指定其他版本／微調某細項）。**等用戶回覆揀邊個＋講「通過」**。
   - 用戶揀完：更新 `swapPlan.json`（`versionBundles[].selected`／`selectedBundle`／`options[].chosen`／`shotCards[].chosen`／`approvedPayload`），寫：
     ```json
     "approval": { "status": "approved", "approvedAt": "2026-…", "selectedBundle": "C", "selectedSummary": "<C 版 oneLine 總概括>", "note": "用戶於對話中選擇…並說通過", "selectedOptionIds": ["..."] }
     ```
   - **用戶未明確講「通過」前，唔可以寫 `approved`、唔可以入 Step 3。**
   - 用戶提出修改（如資產範圍、配色、只生成某幾項）時：先改 `swapPlan.json`＋`versionBundles` 對應版本＋`.md／.html`，更新該版 `oneLine` 總概括，`approval.status` 保持 `pending`，等用戶看修訂稿後講「通過」才 approved；通過後以新修訂版內容為準，舊版內容不得混入。若新規則屬長期通用（例如「只生成重點資產」），同時寫入 `assetGenerationPolicy` 並更新技能文件。
   - 改完 `swapPlan.json`（＋.md／.html）→ 再跑 `r-check-swap.mjs` PASS → `r-sync.mjs sync --path …/R-002 --message "R-002 用戶已通過替換方案"`。
8. **交接**：`R-002/swapPlan.json`（`approval.status="approved"`＋`selectedBundle`＋`versionBundles[selected].oneLine` 總概括）＋ `R-001`。

### 自檢
- [ ] `swapPlan.json`／`.md`／`.html` 齊，R-002 check 全部 PASS（Z3-G1…G12）
- [ ] `versionBundles[]` 有 A／B／C／ABC 四個完整版本方案，每版有 `oneLine` 總概括＋明確推薦，已用簡短表交用戶（不是只丟 options）
- [ ] `assetGenerationPolicy.generateOnly[]` 只列重點角色／場景／產品；其餘 `textOnlyAssets`／`textOnlyDressing` 有文字＋≥3 錨點
- [ ] 產品動作符合真實拍攝：牆插充電器要插牆／排插才可展示充電，深色產品有白牆／白圍裙等淺色底分離
- [ ] 用戶明確講「通過」才有 `approval.status="approved"`

---

## Step 3 — 劇本＋完整演出台詞（`R-003/`）▶ 不設台詞預審 Gate

> **這一步只出劇本，不出分鏡、不出 `compositionLock`、不出資產提示詞。** **R 系列不設台詞審閱版**——寫完 `script.*`＋`r-check-script.mjs` PASS 就直接入 Step 4 → Step 5 → T 技能首輪一采；**R 首輪一采完成後直接做 T-008 逐鏡逐幀審計**，全部 PASS 後合成完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1（詳見下面第 6 點與「交接」）。`script.approval.status` 在 R-003 保持 `pending`（只表示未經用戶額外書面通過，不阻塞流程）。

### 輸入
- `R-001/teardown.json`、`R-002/swapPlan.json`（必須 `approval.status="approved"`，且有 `selectedBundle` 及該版 `oneLine` 總概括）、`P-001`。

### 輸出（`R-003/`）
```
R-003/
├── script.json        ← 改編後劇本＋演出台詞（schema: z-remake-script.v1）
├── script.md          ← 人讀劇本（逐鏡：鏡號／時間碼／場景／人物／動作／演出指示／台詞／語氣／畫面文字）
└── script.html        ← 劇本 HTML 報告（必做，≥2KB）
```
> 禁止在 `R-003` 放 `storyboard.*` 或 `assets.*`；分鏡與資產提示詞一律留到 `R-004`。

### 執行流程

1. **先驗**：`R-002/swapPlan.json` 的 `approval.status === "approved"`，且有 `selectedBundle` 及該版 `oneLine` 總概括；未通過即停，返 Step 2 等用戶。
2. **寫 `script.json`**（schema `z-remake-script.v1`）：
   ```json
   {
     "schema": "z-remake-script.v1",
     "productSlug": "…", "videoSlug": "…",
     "selectedBundle": "C",
     "selectedSummary": "<R-002 所選版本 oneLine 總概括>",
     "totalDurationSec": 69.133,
     "shots": [
       {
         "id": "S01", "startSec": 0, "endSec": 2.667,
         "scene": "SC01 紅磚商業街廣場",
         "subject": "C01 測評主持小酷",
         "action": "小酷側身朝畫面右側提問，眼神看向受訪者，鏡頭輕移",
         "performance": "語氣好奇帶一點挑釁，側身、眼神鎖定畫外受訪者，尾音微微上揚",
         "dialogue": "听说你们店的充电器，从来不虚标？",
         "speaker": "C01", "speakerName": "小酷", "tone": "好奇追問",
         "onScreenText": "中文字幕（隨台詞）＋英文副字幕"
       }
     ],
     "approval": { "status": "pending", "approvedAt": null, "note": "待用戶修改／通過" }
   }
   ```
   - 鏡號／時間碼／鏡長必須與 `R-001/teardown.json` 及 `R-002/swapPlan.shotCards` 完全一致；不改鏡數、不加戲、不改節奏。
   - 只把**已通過版本方案（`selectedBundle`）**的 `characters`／`scenes`／`props`／`product`／`dialogueMap.to`／`textMap.to` 換入。
   - `performance` 必填：寫清楚表情、眼神、語氣、停頓、手勢、走位／身體節奏等「演出指示」；無台詞鏡也要寫演出／特效節奏。
   - `dialogue` 必須包含已通過 `dialogueMap.to` 的完整台詞（同一鏡多句用「／」串接）；未在 `dialogueMap` 的鏡沿用原片台詞；無台詞用 `""`。
   - `speaker` 有台詞時必填（多人用「C01→C03」）；`onScreenText` 依 `textMap.to`，沒有就用 `""`。
3. **寫 `script.md`／`script.html`**：逐鏡清楚列時間碼、鏡號、場景、人物、動作、**演出指示**、台詞、speaker、語氣、畫面文字；HTML 必做（≥2KB）。
3.5 **六雷區合規逐句預檢（v3.9.0）**：逐句查 `dialogue`／`onScreenText`／`performance` 文案（極限詞與絕對化承諾、行業越界／超範圍功效、虛構人設／官媒背書／無憑證促銷、公域站外導流、隱私與 AI 標識、搬運／未核實數據／爭議引戰）；台詞只按已通過 `dialogueMap.to`，有踩線即場改劇本再落檔；有疑慮記入 `script.json` 對應鏡 `pending` 說明，詳見 `references/preflightAndCompliance.md`。
4. **質量門 ⛔**：`node …\scripts\r-check-script.mjs <…>/R-003` → PASS（Z3S-G1…G6）。
5. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-003 --message "R-003 劇本＋演出台詞（R 首輪一采後直接 T-008 審計）"`。
6. **▶ 直接進 Step 4（不在此等用戶通過）**：
   - `r-check-script.mjs` PASS＋sync 後，**立即繼續 Step 4 → Step 5 → T 技能首輪一采**，不用先發台詞清單、不用等「劇本通過」。`script.json.approval` 保持：
     ```json
     "approval": { "status": "pending", "approvedAt": null, "pendingReason": "r_series_no_dialogue_pregate", "note": "R 技能不設台詞審閱版；首輪一采後直接 T-008 逐鏡審計，完整一采 MP4 交用戶 Gate 1" }
     ```
   - **R 首輪一采後（在 T 技能，不在此）**：`shotQueue --stage first --auto` 完成全片一采 → **直接 T-008 逐鏡逐幀審計**（逐鏡核語意、調度、台詞讀音、口型、手勢、產品用法、站位、跨鏡連續性、首尾錨 bleed；不得以「觀感連貫」放行；**不套用 G 技能 Step 1Z，不做 `--skipAuditGate` 合成**）→ 全部 PASS → `shotConcat --stage first --segment all` 合成完整一采 `master_first.mp4` → `v0-sync` → **立即以 `<RichMediaCard>` 發完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 給用戶（Gate 1）**（移動端先 `FileBatchUpload` 取 URL）。等用戶明確回覆「通過」後才 `shotQueue --approve first`。
   - **用戶提出修改時**（例「S05 改為：……」「A12 台詞換成……」）：**必須三層全部改齊才可重新一采**——改 `R-003/script.json` 對應鏡 `dialogue`／`speaker`／`onScreenText`／`performance`（同步 `script.md／html`）＋ `R-004/storyboard.*`（同鏡 `dialogue`／`action`）＋ `R-005/videoPrompts.json`（同鏡 `dialogueFlow`／`h3`）＋ `R-005/telaAssets/prompts/<code>.txt`（`summary`／`detailed_description` 的 `<d>…</d>` 台詞逐字）／`h3Prompts.*` → 重跑 `r-check-script`／`r-check-storyboard`／`r-check-prompts` PASS → sync → `shotQueue.mjs --folder "<branch>" --stage first --code <codes> --force` **只重抽受影響鏡**（一采一改，保留其他鏡下游）→ 重跑 T-008 受影響鏡並全部 PASS → `shotConcat --stage first --segment all` 重拼完整一采 → 再發最新 `master_first.mp4`。鎖定原鏡號、時間碼、鏡長與分鏡結構不變；若新台詞明顯超出該鏡時長，先向用戶標明超時風險，不可擅自改鏡數或鏡長。
   - **只有用戶明確回覆 Gate 1「通過」後**，才可執行 `shotQueue --approve first` 進入二采 → 二采 T-008 審計 → 重拼 `master_second.mp4`（帶鏡號副本 `T-007\delivery\master_second_labeled.mp4`）→ Gate 2 → 超分 → Gate 3 → T-009；不得未經 Gate 1 明確通過就 --approve first 或進二采。

### 自檢
- [ ] `R-002.approval.status === "approved"`，且有 `selectedBundle` 及該版 `oneLine` 總概括
- [ ] `R-003` 只有 `script.json/md/html`（無 storyboard／assets）
- [ ] 鏡數／時間碼 = `swapPlan.shotCards`
- [ ] 每鏡有 `performance` 演出指示；台詞只按已通過 `dialogueMap.to`
- [ ] **冇在 R-003 等台詞通過**：`script.approval.status="pending"` 即直接進 Step 4；R 系列首輪一采後直接 T-008 審計，不設台詞審閱版
- [ ] `r-check-script.mjs` PASS

---

## Step 4 — 分鏡＋資產卡（`R-004/`）⛔ 角色卡／整體資產確認 Gate

> **R-003 劇本齊（`r-check-script.mjs` PASS，`approval.status="pending"` 即可）後即可啟動。** R 技能不設台詞審閱版：`r-check-script` PASS 後直接 Step 4 → Step 5 → T 首輪一采 → T-008 審計全 PASS → 完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1。先交「分鏡表＋資產卡提示詞」；進入 Step 4 後所有設定圖按提示詞自動用 **seedream 5.5** 生成：場景／改動道具自動生成；產品先查 P-001（有產品資產圖直接用、只有產品圖才自動生成、兩樣都無先問用戶提供）；角色先查之前有沒有指定參考人像（有就生成 9:16 全身角色形象圖後**立即自動**生成 16:9 R-004 角色設定圖；沒有先問用戶，若說「直接生成」則不用參考圖直接生成，再自動生成設定圖）。生成圖 **16:9**（角色形象圖 9:16）；提示詞跟 **R-004 資產卡提示詞規格**；道具只生成改動／移動了的。

### 輸入
- `R-003/script.json`（`r-check-script.mjs` PASS 即可；`approval.status` 可為 `pending`（R 系列未另設預審 Gate）或 `approved`）
- `R-001/originalAssets/`＋`originalAssets.json`（原片資產圖）
- `R-002/swapPlan.json`（approved＋`selectedBundle`：改動後的角色／場景／道具／產品）
- `P-001/productDecomposition.*`（產品錨點）
- 用戶上傳的參考人像（放 `R-004/assets_src/`；如有）／`referencePolicy`（`user_upload` 或經用戶明確授權的 `ai_direct_generate`）
- `P-001` 產品分析報告（先查有沒有現成產品資產圖；有就直接用，只有產品圖才生成）

### 輸出（`R-004/`）
```
R-004/
├── storyboard.json／storyboard.md／storyboard.html   ← 分鏡表（schema: z-remake-storyboard.v1；逐鏡 compositionLock）
├── assets.json／assets.md／assets.html               ← 資產卡＋提示詞（schema: z-remake-assets.v1）
├── assets_src/                                       ← 用戶上傳參考圖（userRef）或 AI 直接生成的基礎圖（baseFile）
├── audio/                                            ← 角色人聲（voice）音頻（VO01_voice.wav…；refFile）
├── refs/                                             ← 生成好的 16:9 資產圖＋角色臉部錨定參考（檔名一律用資產 ID：C01.PNG、C01_FACE.PNG、C12.PNG、SC09.PNG、PR01.PNG…；refFile／faceRef；禁止 1.PNG／2.PNG 流水號）
├── sceneAssets/                                  ← 場景同源母版（2026-12-27 r15；`whiteboxPreviz --clay` 導出）：SCxx_PLAN_TOPDOWN.png／SCxx_PLAN_annot.png／SCxx_clay_CAM_A.png／SCxx_clay_CAM_B.png／clay_manifest.json（只作母版，不入 refs）
└── whitebox/                                        ← 分鏡白模影片（v3.12.0；R-005 之前必做）：previz.json｜clips/<code>.mp4（逐鏡白模 clip＝T-007 一采 <Video 1> 來源）｜whitebox_master.mp4｜whitebox_manifest.json｜whiteboxAudit.json｜previz.md
```

### 執行流程

#### A. 先出分鏡＋資產卡提示詞（未生成圖）
1. **先驗**：`R-003/script.json` 存在且 `r-check-script.mjs` PASS（`approval.status` 可為 `pending`（R 系列未另設預審 Gate）或 `approved`）；**唔使等台詞通過**。
2. **寫 `storyboard.json`／`storyboard.md`**（schema `z-remake-storyboard.v1`）：
   - 鏡號／時間碼／鏡長／景別／運鏡 = 原片與已通過 `swapPlan.shotCards`；鏡數 23 不改。
   - 每鏡必有 **`compositionLock`**（`locked:true`、`shotSize`、`camera`、`angle`、`subjectPosition`、`eyeline`、`layers{foreground,midground,background}`、`negativeSpace`、`headroom`、`axis`、`lens`）；規格見 `references/assetCardSpec.md` §1。
   - `subject`／`scene`／`action`／`dialogue`／`speaker`／`assets[]` 只按 R-003 已通過劇本及 `swapPlan` 所選版本內容；`dialogue` 與劇本一致。
3. **寫 `assets.json`／`assets.md`**（schema `z-remake-assets.v1`）：
   - **只寫 `R-002/swapPlan.json` 的 `assetGenerationPolicy.generateOnly[]` 所列的重點資產**（主要角色／關鍵店員／核心場景／產品）；其餘路人、次要場景、普通道具**不放入 R-004 `assets.json`、不生成圖**，只在 R-002 `textOnlyAssets`／`textOnlyDressing` 及 R-003 劇本／R-004 分鏡用 detailedDescription＋≥3 錨點文字固定。
   - 每個核心資產：`id`／`type`／`name`／`description`／`anchors[]`／`promptCN`（已併入末尾「負面：」段）／`promptPack`／`originalRefs[]`（指向 `R-001/originalAssets/…`）／`changed`／`needGenerate`／`status:"pending"`／`refFile:null`／`generation:null`。只交 CN，不保存 `promptEN`／`negativeEN`。
   - **角色鎖（所有 `type:"character"` 必填，男女主最高優先，v3.8.0 硬門）**：角色卡必須有 `characterLock: { cn, en }`——cn／en 各列 8 項不可變臉部錨點（臉型臉廓、劉海／髮際線／髮長、眼型眼距眉形、鼻樑鼻頭、唇形唇色、膚色膚質、妝容、年齡感），cn 加「全程同一張固定角色臉，不換臉、不變臉、五官不漂移、髮型不變」，en 加 `the same fixed character face throughout, no face morph, no identity drift, no face swap, no mid-shot face change`；`roleImage.promptCN` 必須包含 `characterLock.cn` 原文。角色卡必須有 `faceRef:"Cxx_FACE.PNG"`（例 `C01_FACE.PNG`、`C02_FACE.PNG`），由用戶參考圖或已生成定版角色形象圖／設定圖的正面臉部**裁切**（只裁切，不得 AI 重畫發明臉；長邊 ≥512px、雙眼完整、無遮擋、中性表情），存 `R-004/refs/Cxx_FACE.PNG` 並用 `<RichMediaCard>` 發圖；`assets.md` 同步列角色鎖與臉部錨定參考。**沒有 `characterLock` 或 `Cxx_FACE.PNG` 不得進 R-005／T-007。**
   - **`promptPack` 五類完整提示詞**：角色＝`roleImage`＋`roleSheet`；場景＝`sceneMainView`；改動道具或寵物＝`propOrPetSheet`；產品＝`productSheet`。每條需有 `label`／`mode`／`aspect`（`roleImage` 為 `"9:16"`，其餘為 `"16:9"`）／`promptCN`（**末尾已併入「負面：」段，不另設負面區塊**）；只交 CN，不設 `promptEN`／`negativeEN`；圖生圖還需 `inputFile`／`outputFile`／`containsSubjectDescription:false`。角色設定圖與產品設定圖**絕不可寫入任何角色／產品外觀描述**，只寫嚴格保持參考圖一致＋設定圖排版＋背景光線質感。
   - **提示詞按 R-004 資產卡規格**：電影級實拍、真實皮膚／材質紋理、錨點固定、非 CG、無文字水印、16:9 構圖（細節看 `references/assetCardSpec.md` §2 與 `references/promptSpec.md`）。
   - **道具**：只有 `changed:true`（改動／移動了）的才 `needGenerate:true`；未改動的 `needGenerate:false`、`status:"text-only"`，只寫 `detailedDescription`＋≥3 條 `anchors`；如道具只有產品本身，`assets.json` 只放產品卡，原片道具不入清單。
   - **產品使用三態**：產品卡抄齊 P-001 `usagePhases`（`beforeUse`／`inUse`／`afterUse` 各 1 句階段鎖句＋負面詞）；`productSheet` 四宮格只畫使用前（`beforeUse`）外觀，三態以文字鎖句供 R-005 按鏡引用。
   - **角色人聲（Voice）卡**：`type:"voice"`，`characterId` 綁定角色、一對一、只收有台詞角色（見 D）。
   - 資產卡尚未生成時：`referencePolicy:{mode:"pending"}`, `userApproval:{status:"pending",characterApproved:false}`；角色／場景／產品 `needGenerate:true`。
3.5. **r44 前置避坑表（2026-12-27 用戶定，必填）**：按 `references/knownIssuesPrevention.md` §5，在 `storyboard.md` 寫 `## r44 前置避坑表` 逐鏡填：人物（主角／配角／路人逐人特徵＋是否需要 Cxx_FACE）｜爆炸（目標人＋單一純色＋onset 幀／是否延續殘霧）｜產品三態與位置（牆插全沒入／手持／展示座空）｜道具白名單與禁物（手機、第二件→negative）｜台詞 speaker＋易混字拼音（炸/咋、啦/了、標/不要 等）｜場景錨 CAM_A/B＋畫幅｜風險鎖（REALISM／EXPLOSION／RESIDUAL／WALL-PLUG／PROP／SPEECH-SOUND／SPEECH-WINDOW／LIP-SYNC／SMOOTHNESS／NO-TEXT／SCENE-ANCHOR／FACE-REF）。同時把逐鏡 `riskFlags[]` 寫入 `storyboard.json` 可選欄位；鏡長不够容納「台詞＋半拍＋2–3 幀吞沒」就回 R-003 加長／拆鏡。此表是 R-005 提示詞寫鎖與 T 入口預檢的對帳依據。
4. **寫 `storyboard.html`／`assets.html`**（必做，≥2KB；storyboard.html 顯示構圖鎖欄位）。
5. **提示詞階段質量門與合規預檢 ⛔**：
   - **六雷區預檢（v3.9.0）**：分鏡畫面文字（`onScreenText` 等）、品牌 Logo、功效字幕、前後對比圖、資產提示詞的文字訴求逐項查六雷區（極限詞／行業越界／虛構背書／站外導流／隱私與 AI 標識／搬運未核實數據與爭議引戰）；不得要求照搬原片 Logo／字幕；命中直接改 `storyboard.*`／`assets.*`，再跑下面機檢。
   - `node …\scripts\r-check-storyboard.mjs <…>/R-004` → PASS（Z3-G1…G6；Z3-G0 只驗 R-003 劇本已備（pending／approved 均可，R 系列不設台詞預審 Gate）＋分鏡構圖鎖）
   - `node …\scripts\r-check-assets.mjs <…>/R-004 --prompts-only` → PASS（略過生成／角色 Gate 檢查，只驗提示詞規格、原片參考與重點資產範圍）
6. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-004 --message "R-004 分鏡＋資產卡提示詞（待生成場景／道具／產品；角色如有上傳參考人像才生成形象圖）"`。
7. **提示詞只存檔，不主動發給用戶（v3.2.9，2026-12-24 用戶明確要求）**：完整中文（CN）提示詞只保存在 `assets.json`／`assets.md`／`assets.html`（反向提示詞已併入每條 prompt 末尾的「負面：」段，不另列獨立負面區塊，也不要列 EN 版本）。**進入 Step 4 時不要把提示詞貼在對話中；生成成功的資產不需要發提示詞。只有某個資產生成不了或發生錯誤時，才在對話中單獨發送該失敗資產的完整中文提示詞（Markdown code block，只發 CN，且只發失敗的那一項，不要連同其他成功資產的提示詞一併發）。除非用戶有實質指令明確要求你發提示詞，才可按其要求發。**

#### B. 場景／道具／產品自動生成（seedream 5.5）
8. **場景資產（新流程 r15，只 A／B 兩角位）與改動道具自動生成**：需要場景鎖／站位鎖的實拍場景，**不用 `sceneMainView` 直接文生圖**，一律走鐵律 19 的場景資產新流程——Space Map → `R-004/whitebox/previz.json` 的 `sets` 建真實尺寸 3D 盒模型 → `node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --clay --out "<branch>\R-004\sceneAssets"` 同源導出 `SCxx_PLAN_TOPDOWN.png`／`SCxx_PLAN_annot.png`／`SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png` → 以 clay A／B 為第一參考圖餵 image_edit，按 `promptPack.sceneMainView` 提示詞渲 `R-004/refs/SCxx_CAM_A.png`／`SCxx_CAM_B.png`（16:9、2048×1152、純空景無人物、清晰豎直牆角線、窗在轉角後側牆）→ 寫 `R-004/sceneAssetAudit.json` ＋跑 `sceneAssetAuditCheck.mjs --folder <branch>` exit 0；**只有 CAM_A／CAM_B 兩張入 `refs/`**，施工圖／標注圖／clay 只作母版、不入 refs；**不用等角色 Gate、不用先問用戶**，生成後立即用 `<RichMediaCard>` 發圖。改動道具仍**直接用 seedream 5.5 按 `promptPack.propOrPetSheet` 生成** `refs/<refFile>`（16:9），改動道具依圖生圖用可用參考圖；未改動道具保持 `text-only`。**若場景錨圖畫面內包含產品（例如櫃台上的充電器），必須用 PR01 產品資產圖裁切出的單件產品圖作視覺參考（原場景圖＋產品參考圖局部重生或圖生圖），確保場景內產品外觀、比例、插腳、雙黑材質與 PR01 一致；不得只靠文字描述用純文生圖。**
9. **產品分流（先查 P-001）**：
   - **P-001 分析報告已有產品資產圖**（P-001 產品分析／使用者提供的商品資產圖，例如多角度＋尺寸規格圖）→ **直接拿來用**：複製到 `R-004/refs/<refFile>`，`status:"ready"`、`source:"analysis_product_asset"` 或 `"user_provided"`、`generation.mode:"user_supplied_final"`；**不再生成、不改繪**。
   - **只有產品圖／產品照片、沒有資產圖** → 用 **seedream 5.5** 按 `promptPack.productSheet` 圖生圖**自動生成 16:9 產品設定圖**（提示詞不得含任何產品描述）；生成後立即發圖。
   - **P-001 兩樣都沒有** → **先不要生成產品圖**；在對話中明確問用戶提供產品圖片或產品資產圖，等用戶提供後再按上面規則直接使用或生成。

#### C. 角色分流 → 生成角色形象圖後立即自動生成角色設定圖（無中間 Gate）
10. **角色分流（先查之前有沒有提供／指定參考人像）**：
   - **之前有提供／指定參考人像** → **只採參考人像嘅臉型與五官**；以原角色圖／原設定＋參考人像做雙層參考，原有髮型、髮色、服飾、頭飾、八字鬍／長鬚、疤痕、痣、紋身、年齡感、體型、姿態、道具、背景、構圖全部保留，只改臉型與五官；不得因參考人像而剪短髮、改髮型、剃鬚、去疤、換服裝或重造整套造型（除非用戶明確指定）。用 **seedream 5.5** 按 `promptPack.roleImage` 生成 **9:16 豎幅全身**角色形象圖 → `generation.baseFile`（`assets_src/<id>-role-image.png`），寫入 `generation.userRef`、`generation.referenceScope:"face_shape_and_features_only"`、`generation.editScope`；**生成後立即自動以該角色形象圖作圖生圖輸入，按 `promptPack.roleSheet`（不含任何角色描述、R-004 16:9 四欄無頭模板）生成角色設定圖 → `generation.finalFile`（`refs/<refFile>`）；中間不要停等用戶通過。**
   - **之前沒有提供／指定參考人像** → **先不要生成角色形象圖**；在對話中問用戶提供角色參考人像。若用戶回覆「直接生成」，則不使用參考圖，按 `promptPack.roleImage` 用 **seedream 5.5** 文生圖直接生成 9:16 全身角色形象圖，生成後同樣立即自動生成 `roleSheet`（R-004 16:9 四欄無頭模板）。
   - 角色形象圖必須 **9:16 豎幅全身**（頭頂到鞋底完整入鏡）；角色設定圖必須 **16:9 R-004 四欄模板**（正面全身無頭、側面 90° 無頭、背面全身有頭、右上頭部正面、右下 45° 臉部特寫）。**無頭頸部規則（2026-12-31 用戶定）**：左一／左二無頭頸部＝真人頸部（短頸一小截、自然膚色、皮膚紋理、鎖骨淡陰影、頸頂柔和淡出），禁假人台／人體模型／塑膠木質頸座／切口；出圖後逐格放大自檢頸部（有無假人台質感、平切面、耳仔或下巴殘影、頸前伸、多出頭部／帽／耳機），唔合格就重出、唔好寫入 `refs/`。
   - **角色臉部錨定參考（v3.8.0 必做）**：角色設定圖生成後，由角色形象圖／設定圖的正面頭部（或用戶上傳原參考人像）**裁切**出 `refs/<id>_FACE.PNG`（只裁切，不可 AI 重畫；正面、雙眼完整、無遮擋、中性表情、長邊 ≥512px），立刻用 `<RichMediaCard>` 發圖，並在 `assets.json` 回填 `faceRef:"<id>_FACE.PNG"`；所有 `Cxx` 角色都必須有，男女主最高優先。
11. **發圖與確認**：每張圖生成後立即用 `<RichMediaCard>` 發圖（含 `Cxx_FACE.PNG` 角色臉部錨定參考）；全部資產圖生成後交用戶確認角色卡／整體資產卡。
12. **用戶明確通過**角色卡／整體資產卡後寫：`userApproval.characterApproved=true`、`characterApprovedAt`、`status="character_approved"`。
13. **更新 `assets.html`**（必做，含縮圖或「缺圖」標記＋提示詞）。
14. **用戶整體通過**後寫：`userApproval.status="approved"`、`approvedAt`、`note`、`generateAssets:true`、`generateScope:[…]`。
15. **質量門 ⛔**：`node …\scripts\r-check-assets.mjs <…>/R-004` → PASS（Z4-G1…G11；含角色人聲綁定 Z4-G9、角色鎖與 `Cxx_FACE.PNG` Z4-G10、角色參考人像只採臉型五官其餘保留 Z4-G11）。
16. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-004 --message "R-004 資產卡＋生成圖"`。

#### D. 角色人聲（Voice）資產生成（R-004）
17. **列出有台詞的角色**：讀 `R-003/script.json` 的 `shots[].speaker`（該鏡有 `dialogue`），每個 speaker 一條 `VO01`… 人聲卡；無台詞角色不建卡。
18. **查有沒有參考人聲**：在用戶附件、`R-004/assets_src/`、`R-004/audio/` 找該角色（`characterId`）的音頻（`<id>-voice-ref.*`，wav／mp3）。
19. **有參考人聲**：把音頻放 `assets_src/<id>-voice-ref.*`；`voiceSource:"user_upload"`；用 `audio_to_audio_plus`（`audio_reference_url_list` 只放該 1 條參考音頻，prompt 用 `@音频1` 引用該音色並照 `voicePromptCN`）生成 → `audio/<VOxx>_voice.wav`。
20. **沒有參考人聲（與角色形象圖同理）**：**先問用戶上傳該角色參考人聲**；用戶回覆「直接生成」才用 `text_to_audio_plus`（prompt＝`voicePromptCN`）生成，`voiceSource:"ai_direct_generate"`；用戶未回覆不得擅自生成。
21. **回填**：`status:"ready"`、`refFile:"audio/<VOxx>_voice.wav"`、`finalFile` 同 `refFile`、`generation:{tool, promptRef:"voicePromptCN", voiceSource}`；音頻交付用 `present_files` 發用戶。
22. **人聲門**：`r-check-assets.mjs` **Z4-G9** 驗 `characterId` 存在角色卡、一對一、R-003 有台詞 speaker 全有對應人聲卡。

#### E. 分鏡白模影片（R-004，v3.12.0 新增，必做；R-005 之前）

> 時機：**R-004 資產圖全部生成並獲用戶明確通過（`characterApproved=true`）之後、進 R-005 之前**：先看白模確認機位／走位／時序，再整理素材（R-005）。規範：`D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\references\whitebox-previz.md`。

23. **先定逐鏡 `code`＋`frames`（與 R-005 對齊）**：按 `R-003/script.json` 各鏡 `startSec/endSec` 用 `5+17k`（24fps，最接近 24×秒數）定每鏡 `frames`；`code`（`A1、A2…`／`B1…`）按 R-005 平均分段規則（每段 ≤32 鏡（已移除 60 秒限制；≤32 鏡＝單一段 A 全片）、切點只在分鏡邊界）分配。**同一組 `code`／`frames` 寫入 `R-004/whitebox/previz.json`，R-005 `segments.json` 必須逐字沿用**。
24. **寫 `R-004/whitebox/previz.json`**（schema `whitebox-previz.v1`）：`width/height/fps` 按成片 aspect（9:16＝`1080×1920`、16:9＝`1920×1080`；`fps:24`）；`sets` 每個 `SCxx` 場景一組灰盒布景（尺寸／家具位置／門窗／牆角線按 `R-004/storyboard.json` 的 Space Map 世界座標，**不鏡像**）；`shots[]` 每鏡：`code`、`shotId`（＝storyboard 鏡號）、`frames`、`set`、`cast[]`（劇本 `Cxx` 角色 ID＋固定分色，同一角色全片同色；`face` 朝向按 `compositionLock.eyeline／subjectPosition`；`anim[]` 寫走位／進出畫／倒地／遞物／消失關鍵幀）、`props[]`（產品 `PR01` 與改動道具位置／時間；產品／道具一律用 `whitebox-previz.md` §4.2 的精細 `model`（charger／phone／bottle／cup／table／chair…）或 `parts`，唔好只用單一 box；**每次產品建模前必須完整閱讀產品資產卡／全部參考圖（多角度、實際尺寸、接口／插腳／按鍵位置與朝向），按實物比例建模，禁止任何非等比例拉伸／壓扁／缺件變形，出圖後以直立＋平放多角度核對**）、`fx[]`（爆炸／粉霧 `birth` ≥ 台詞結束幀，對齊時序鎖）、`camera`（`keys` 按 `compositionLock` 的 shotSize／camera／angle／lens／subjectPosition 寫起止機位；`lensKeys` 做變焦；`handheld` 做手持）；**反打鏡（機位在另側）不得拍到鏡頭後方家具**。
25. **抽靜格 QA＋改 spec**：`node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --stills "A1:1,28,56;A2:5,40"` → 逐鏡對 `compositionLock`（景別／機位角度／主體在畫面位置／軸線／反打背景）改到滿意；白模靜格／整片可用 `<RichMediaCard>` 發用戶看（白模＝過程預演，唔係成片）。
26. **正式渲染**：`node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --out "<branch>\R-004\whitebox"` → `clips/A1.mp4…`（逐鏡）＋`whitebox_master.mp4`（整片）＋`whitebox_manifest.json`。只改某幾鏡：`--shots A5,A9 --resume`（其餘 clip 略過，自動重拼 master）。渲染期間如 TELA 隊列正忙（GPU 滿載）先等空檔，不得 cancel／kill TELA（T 鐵則 15）。
27. **白模審計（入 R-005 前必過）**：寫 `R-004/whitebox/whiteboxAudit.json`（`result:"PASS"|"FIXED"`）：① 每鏡 `clips/<code>.mp4` 實測幀數＝previz `frames`＝R-005 將用的 `frames`，master 幀數＝Σ；② 畫幅＝成片 aspect、24fps、H.264、無音軌；③ 逐鏡抽首／中／尾 3 格對 `compositionLock`（景別／機位角度／主體位置／軸線／反打）；④ 走位／進出畫／起爆格時序對得上 script；⑤ 角色分色清楚、人台面向（頭部十字線／鼻楔）可辨；⑥ 無 360°／equirect／鏡像／文字／貼圖；⑦ **場景座向核對（2026-12-31 用戶定）**：逐件家具／道具對照原片與 `spaceMap.landmarks`，核對靠邊幅牆、朝向（例：電腦桌貼後牆、顯示器屏幕朝向鏡頭／角色）、有無模型嵌牆、懸空或背對鏡頭；錯就改 `previz.json` 重出 clay，唔好帶住錯座向入 refs。**未 PASS 不得進 R-005**；FAIL → 改 `previz.json` → `--shots <code> --resume` → 重審。
28. **留檔／交下游**：`whitebox/manifest.json`＋`whiteboxAudit.json`＋`previz.md`（逐鏡 code｜shotId｜frames｜機位｜走位／起爆格對照表）留 `R-004/whitebox/`；`clips/<code>.mp4` 即 T-007 該鏡 `<Video 1>` 的來源（**不複製**進 `R-004/refs/`、不進 `R-005/telaAssets/refs/`）；R-005 寫提示詞時每鏡加白模參考句（見 Step 5 第 3.5 點）。

### 自檢
- [ ] `R-003/script.json` 已齊（`r-check-script.mjs` PASS；`pending` 僅表示 R 系列不設台詞預審 Gate，`approved` 亦可）
- [ ] 角色人聲（voice）卡：每個有台詞角色一條 `VOxx`、`characterId` 綁定、一對一；有參考人聲用 `audio_to_audio_plus`、無則先問用戶（「直接生成」才 `text_to_audio_plus`）；音頻在 `audio/VOxx_voice.wav`
- [ ] 產品卡帶 P-001 使用三態 `usagePhases`（使用前／使用中／使用後）
- [ ] `storyboard.json` 每鏡 `compositionLock.locked===true` 且欄位齊，且與 `swapPlan.shotCards` 對帳
- [ ] `assets.json` schema `z-remake-assets.v1`、`aspect:"16:9"`；只包含 `generateOnly[]` 的重點資產
- [ ] 每張卡 promptCN（含末尾「負面：」段）／anchors／originalRefs 齊，不設 promptEN／negativeEN，且有 `promptPack`：
  - [ ] 角色有 `roleImage`（完整描述）＋`roleSheet`（圖生圖、`containsSubjectDescription:false`、無任何角色描述）
  - [ ] 場景走新流程 r15（只 A／B 兩角位入 refs）：`R-004/whitebox/previz.json` 的 `sets` 按 Space Map 建真實尺寸 3D 盒模型 → `whiteboxPreviz.mjs --clay --out "<branch>\R-004\sceneAssets"` 同源導出 `SCxx_PLAN_TOPDOWN.png`（正交俯視施工圖）／`SCxx_PLAN_annot.png`（CAM_A＝左上角/西北→東南、CAM_B＝右下角/東南→西北＋站位）／`SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png`（人眼 1.5m、水平、HFOV≈84°、16:9 2048×1152）→ image_edit 以 clay 為第一參考渲 `SCxx_CAM_A`／`SCxx_CAM_B` 寫實空景錨圖（16:9、2048×1152、純空景無人物、清晰豎直牆角線、窗在轉角後側牆）→ 寫 `R-004/sceneAssetAudit.json` ＋跑 `sceneAssetAuditCheck.mjs --folder <branch>` exit 0；施工圖／標注圖／clay 不入 refs；一鏡只用自己機位嗰張
  - [ ] 改動道具／寵物（如有）有 `propOrPetSheet`（圖生圖、不含主體描述）；未改動道具不生成
  - [ ] 產品有 `productSheet`（圖生圖、`containsSubjectDescription:false`、無任何產品描述）
- [ ] 提示詞只保存在 `assets.json`／`assets.md`／`assets.html`（只存 CN，負面詞已併入每條 prompt 末尾「負面：」）；**沒有在對話中主動發送提示詞**，只有生成失敗或報錯時才單獨發該失敗資產的提示詞；除非用戶有實質指令明確要求發提示詞
- [ ] 場景／改動道具已用 seedream 5.5 按提示詞自動生成；產品先查 P-001：有產品資產圖就直接用、只有產品圖才自動生成、兩樣都無已先問用戶提供
- [ ] 角色先查之前有沒有指定參考人像：有就只採其臉型與五官（原髮型／服飾／鬚髮／疤痕等全部保留）生成 9:16 角色形象圖並立即自動生成 16:9 R-004 角色設定圖；沒有已先問用戶，若用戶說「直接生成」則不用參考圖直接生成
- [ ] 角色設定圖已在角色形象圖生成後立即自動圖生圖生成，無中間 Gate
- [ ] 角色／場景配色符合已通過版本方案（深色產品有淺色背景／服裝分離）；產品卡使用狀態符合真實拍攝
- [ ] **角色鎖（Z4-G10）**：每張 `character` 卡有 `characterLock{cn,en}`（8 項臉部錨點＋不換臉句）、`roleImage.promptCN` 含 `characterLock.cn`、`faceRef:"Cxx_FACE.PNG"`；`refs/Cxx_FACE.PNG` 正面臉部裁切（非 AI 重畫、長邊 ≥512px）已生成並用 `<RichMediaCard>` 發用戶
- [ ] **角色參考人像只採臉型五官（Z4-G11）**：有 `generation.userRef` 的角色已寫 `referenceScope:"face_shape_and_features_only"`＋`editScope`；`roleImage.promptCN` 明寫只採臉型五官、保留原髮型／服飾／鬚髮／疤痕等；原角色髮型、服飾、鬍鬚、疤痕、飾物冇被參考人像覆蓋
- [ ] 未改動道具只有 `detailedDescription`＋錨點（無生成圖）；改動道具已生成 16:9
- [ ] 所有生成／更新後的圖片已直接在對話中以圖片卡（`<RichMediaCard>`）發給用戶，不是只給路徑、HTML 或下載連結；**全部資產圖（角色形象圖、角色設定圖、Cxx_FACE.PNG、場景 CAM_A＋CAM_B、改動道具、產品設定圖）已逐張／分組以圖片訊息發到對話供移動端查看，冇漏任何一張、冇只發一部分**
- [ ] 全部資產圖生成後交用戶確認；用戶明確通過角色卡／整體資產卡後才進 R-005
- [ ] `r-check-storyboard.mjs` PASS；`r-check-assets.mjs --prompts-only` PASS；生成完成後 `r-check-assets.mjs` PASS
- [ ] **r44 前置避坑表**：`storyboard.md` 已有 `## r44 前置避坑表`（人物／爆炸目標＋單色＋onset 幀／產品三態位置／道具白名單禁物／台詞易混字拼音／場景錨 A/B＋畫幅／風險鎖），`storyboard.json` 有 `riskFlags[]`（可選欄位）
- [ ] **分鏡白模影片（v3.12.0，Step 4 E）**：`R-004/whitebox/previz.json`、`clips/<code>.mp4`（逐鏡，code／frames＝之後 R-005 `segments.json` 逐字一致）、`whitebox_master.mp4`、`whitebox_manifest.json`（`allClipsPresent:true`、`failedCodes:[]`）、`whiteboxAudit.json`（`result:"PASS"|"FIXED"`）、`previz.md` 齊；白模 clip 冇入 `refs/`；審計 PASS 先进 R-005

---

## Step 5 — 提示詞＋TELA assets（`R-005/`）

> **提示詞與 TELA assets 留在 R 技能內完成**（不推給 T 技能）。合併後的 T 技能 `T-telaPipeline` 只負責讀 `R-005/telaAssets/` 執行生成、審計與後期。

### 輸入
- `R-004/storyboard.json`、`R-004/assets.json`＋`refs/`、`R-004/whitebox/`（分鏡白模 clips＋`whitebox_manifest.json`＋`whiteboxAudit.json`，`result:"PASS"|"FIXED"`）、`R-002/swapPlan.json`（`selectedBundle`）。

### 輸出（`R-005/`）
```
R-005/
├── videoPrompts.json          ← 逐鏡 shots[]：code／shotId／content／dialogueFlow／seedance／h3{cn,en}／refs
├── videoPrompts.html          ← 視頻提示詞 HTML（必做）
├── h3Prompts.md／h3Prompts.html ← 逐鏡 H3 六段式全文（人讀／HTML 必做）
├── optimizationLog.json／optimizationLog.md／promptDiff.md／optimizationReport.html ← 8 維自檢＋對照（必做）
└── telaAssets/
    ├── segments.json          ← schema v2、mode:"perShot"：shots[]（code、shotId、segment、frames、alignedSec…）＋segments[] 摘要
    ├── prompts/
    │   ├── A1.txt、A2.txt…B1.txt… ← 每鏡一條（只有 [Shot 1]、H3 六段式 EN）
    │   └── np.txt             ← 全局反向提示詞 EN
    └── refs/                  ← 由 R-004/refs 複製的全片素材池（C01.PNG、C01_FACE.PNG、C12.PNG、SC09.PNG、PR01.PNG…，檔名沿用資產 ID；**只放圖片，白模 mp4 不入此目錄**）
```
> 白模影片不入 R-005：留在 `R-004/whitebox/clips/<code>.mp4`，由 T-007 `shotPlanLib` 自動接入該鏡 refs＝`<Video 1>`（見第 3.5 點）。

### 執行流程（規格：`references/promptSpec.md`；維度：`references/optimizationDimensions.md`；模板：`references/remakeTemplate.md`、`references/optimizeTemplate.md`）

1. **逐鏡對齊與平均分段**（T-007 規則，24fps）：
   - 每鏡 `frames = 5 + 17k`（最接近 24×秒數；`alignFramesSec`）；`alignedSec = frames/24`；
   - A1、A2…／B1… 命名：按原順序**平均分段、每段 ≤32 鏡（已移除 60 秒限制；≤32 鏡＝單一段 A 全片）、切點只在分鏡邊界**；
   - `segments.json` `shots[]` 保留 `shotId`＝`R-004/storyboard.json` 鏡號、`code`＝A1…、`startSec/endSec`＝原片時間碼、`timelineDurationSec`、`frames`、`alignedSec`、`durationSec`、`segment`、`orderInSegment`、`promptFile`、`negativePromptFile`、`refs[]`。
2. **寫 `videoPrompts.json`（逐鏡）**：`shots[]` 每鏡：`code`／`shotId`／`content`／`dialogueFlow[]`／`seedance`（首行「時長：」）／`h3{cn,en}`（六段式：`subject_definitions:`／`summary:`／`retention_analysis:`／`detailed_description:`／`overall_soundscape:`／`non_diegetic_music:`）／`refs[]`。
3. **寫 `telaAssets/prompts/<code>.txt`**：每鏡一條 H3 六段式 EN（只有 `[Shot 1]`、無時間碼）；`np.txt` 全局反向詞；把 `R-004/refs` 複製到 `R-005/telaAssets/refs/`。**`refs[]`、`pool[].file`、`telaAssets/refs/` 檔名必須沿用資產 ID（如 `C01.PNG`、`C12.PNG`、`SC09.PNG`、`PR01.PNG`），不得改成 `1.PNG`、`2.PNG` 等流水號；`<Picture N>` 只代表該鏡 `refs[]` 中的第 N 個順序。**
   - **逐鏡 refs（禁止四圖池）**：每鏡只列本鏡實際使用的參考圖（0–9 張）；不得寫「Fixed four-image reference pool（C01.PNG, C12.PNG, SC09.PNG, PR01.PNG…）」或列出未使用圖名；沒有用到任何資產的鏡（典型是路人／群眾／純文字場景鏡）`refs: []`、提示詞不提 `<Picture N>`。
   - **角色鎖硬規則（v3.8.0，男女主與所有 `Cxx` 強制；R-005 同規格）**：每個含 `Cxx` 的鏡頭 `refs` 必須同時有 `Cxx.PNG`（基準參考）＋`Cxx_FACE.PNG`（R-004 臉部錨定參考），兩張排前段；`videoPrompts.json` 的 `h3.cn`／`h3.en` 與 `telaAssets/prompts/<code>.txt` 必須有角色鎖段——CN `角色鎖（Cxx）：<assets.json characterLock.cn 原文>；全程同一張固定角色臉，不換臉、不變臉、五官不漂移、髮型不變。`；EN `CHARACTER LOCK (Cxx): <characterLock.en 原文>; the same fixed character face throughout, no face morph, no identity drift, no face swap, no mid-shot face change.`；**同一角色全片所有鏡逐字一致**（不可每鏡改寫），`detailed_description` 要加固定角色臉身份句（臉部以 `<Picture N>`（`Cxx_FACE.PNG`）與 `<Picture M>`（`Cxx.PNG`）為唯一身份錨定，不突然變臉；EN 同步）；`np.txt`／`globalNegativePrompt` 加入 `face morph, identity drift, face swap, mid-shot face change, facial feature pop, character change, hairstyle change, face suddenly changes, different face between shots`；`r-check-prompts.mjs` **Z5-G14** 硬門 PASS 才可進 T 技能，T-007 生成前亦會再檢，缺角色鎖或 `Cxx_FACE` 直接拒生成。
   - **路人／背景人物（硬規則）**：含路人、群眾、店員群、同伴的鏡頭，**本鏡 refs 只傳本鏡所需、不得包含主角參考圖**；T-007 會把各鏡 refs 寫入同一段一個 storyboard job 的 `shots[].refs` 逐鏡獨立傳入，不再因 refs 不同退回逐鏡 job；只有 T-008 審計後個別問題鏡才單鏡重抽。每個路人要獨立列出年齡／臉型／髮型／身高體型／衣著顏色款式／配件／舉止，寫明 `ordinary anonymous unrelated faces`、`not resembling any referenced character`；`detailed_description` 加 `Background extras lock:`；負面詞加入 `background extras cloned from reference faces`、`lead face duplicated on any extra`、`background people resembling C01 or C12`、`crowd wearing white aprons copied from character sheets`、`duplicated faces` 等；禁止「queue of plain-clothed people」「staff queue」「crowd」「bystanders」等含糊群體詞。
   - **路人主體鏡零污染（2026-12-24 二次退回後定）**：當整鏡主體就是路人（例如年輕情侶說「我今年才二十岁。」、路人排隊、路人特寫、路人爆炸延續鏡），`segments.json` 該鏡 `refs` 必須 `[]`、該鏡 prompt 必須寫 `Reference images supplied for this shot: none. Generate ... purely from the text descriptions ... do not import, copy or approximate any character face, character sheet, clothing, badge, charger or logo from any other shot.`，`<Subject N>` 逐人描述（不得只寫「一對情侶」）；該鏡**專屬** negative（`<code>_negative.txt`）必須列 `passersby cloned from C01 or C12 reference, background extras with lead actor faces, young couple faces copied from character sheets, duplicated faces, repeated identical faces, cloned people`；`segments[].refs` 及 prompt 內不得留 `Fixed four-image reference pool`／`<Picture`，也不得以肯定句引用 C01／C12 外貌（如需提及只能寫 `is NOT C01/C12 and never resembles` 否定句）；T-007 對應 `shotQueue.json` 該鏡 `refs=[]`、`chain=false`。
   - **爆炸／粉霧吞沒鏡五鎖（2026-12-24 用戶退回後定，R-005 必寫）**：① **時序鎖**：角色完整說完最後一字→嘴唇閉合→停半拍 0.15–0.25 秒靜默→爆炸才開始；粉霧／煙塵／金光不得早於台詞結束，BOOM 不得蓋台詞；② **消失鎖**：被炸角色 2–3 幀內被不透明濃粉霧完全吞沒，尾幀完全看不到臉／髮／衣／肩／手／腿／鞋／圍裙／胸背／頭形／剪影，不得只罩頭或只遮半邊；多角色四連爆逐個消失；③ **音效鎖**：`overall_soundscape` 必須在起爆格寫 `one loud punchy explosion BOOM with a deep low-end thump, sharp air blast transient and debris-burst whoosh at the exact burst onset, clearly audible`，不得寫弱悶響／無聲；④ **延續鎖**：下一鏡若同場景延續，第一幀即濃煙／粉霧填滿原地、被炸角色完全不在、同伴與道具延續，禁乾淨無煙首幀或角色重現；⑤ **起爆中心＋積雲形狀＋單色鎖（2026-12-27 r44 更新，取代舊 radial 寫法）**：粉爆必須是**一團實心、100% 不透光、啞光、圓潤翻滾的積雲粉霧**（`one dense 100% opaque matte rounded billowing cumulus powder mass`），從被炸角色**胸／上腹／軀幹正中央、身體軸線上**起爆，向四周翻滾擴散（`detonates at the EXACT CENTER of <Subject N>'s chest/torso on his body axis, billows outward on all sides as rounded cumulus lobes`）；**禁止**在正面寫 `radial fan / radial streaks / radially outward / starburst / spiky rays / petals / pinwheel / bright core / seed core / glowing core / fireball / shockwave` 等星芒或亮核字眼（只准放 negative），並嚴禁從畫面側邊、畫幅邊緣、桌邊、車側、角色背後單向、只有肩背起爆，summary／detailed_description 不得殘留 `screen right`／`beside the table`／`beside the car`／`behind him`／`shoulders and back`。**每人單一純色**（分鏡先寫死角色→顏色表；同一人不得混色、不得彩虹／漸變／多色雲重疊），多人齊爆各自一團分色不混。爆炸鏡專屬 negative 必須包含 `starburst, star-shaped explosion, spiky rays, radial fan, radial streaks, flower petals, pinwheel, bright seed core, glowing core, fireball, flames, sparks, embers, black smoke, translucent powder, shockwave ring, rainbow smoke, colour mixing, multicolour burst, gradient powder, person still visible inside smoke, body remaining after explosion, face visible through powder, silhouette inside smoke, legs or shoes or apron still standing, character not erased, explosion while still speaking, powder before dialogue ends, off-center explosion, side-entry blast, powder entering from frame edge, blast detached from body center, side burst beside body, explosion originating behind the character only, weak muffled pop, no boom, silent explosion, clean smoke-free opening frame, hard jump cut, semi-transparent ghost face lingering inside powder, human arm or sleeve visible beside explosion cloud, body silhouette remaining after explosion, explosion starting after the first clause only`。
   - **r44 前置避坑八組鎖（2026-12-27 用戶定，每鏡按需寫齊；全文模板見 `references/knownIssuesPrevention.md` §2）**：① **所有含人類鏡（含路人／群演／主角，T2VA refs=0 路人鏡最要緊）** 必寫 `LIVE-ACTION REALISM LOCK`＋逐鏡 `REALISM (CODE)`／`LEAD REALISM (CODE)`：每個路人獨立具體特徵（不對稱臉、分區皮紋毛孔、單一眼神光、鞏膜非純白＋虹膜紋、髮束碎髮、衣料織紋褶皺、指節、自然重心／眨眼／呼吸、背景不看鏡、光學散景與運動模糊），禁 `ordinary anonymous face / crowd` 空詞，禁複製主角臉，負面必含 `cloned faces, duplicated faces, background extras cloned from reference, lead face on any extra`；無人類鏡（如純粉雲空鏡）不套人類皮膚眼神規則；有 `Cxx_FACE` 只採臉型五官、保留原髮型年齡服裝、不美顏；② 爆炸／殘霧鏡按上列五鎖＋積雲形狀＋每人單色＋正面禁用黑名單詞；③ 產品鏡三態鎖＋ `in_use` 插腳完全沒入／外露金屬 0／零縫隙機身貼牆／單件／無燈無 logo；牆插鏡不寫橙紅舌片或發光；手持只握單件、插腳貼掌心不朝鏡；展示座於產品拿走后寫 `empty bare display stand, nothing on it`；正面不寫 `no phone / no second charger`（只在 negative 寫 `no smartphone, second charger, duplicate product, extra sample`）；④ 每鏡道具白名單；無關道具不在正面提，只放 negative；⑤ 台詞易混字加 `SPEECH SOUND LOCK`（拼音＋聲調＋近似讀音＋反例，例 炸 zhà／咋 zǎ、啦 lā／了 le、標 biāo／不要）+ `SPEECH WINDOW`（首字 F<a>／末字 F<b>）＋ speaker／addressee／lipSync；非說話者嘴閉、畫外音只拍聽者嘴閉、齊聲用單一 `<d>` 集合主語＋自然微差（不寫 exact synchrony）；⑥ `SMOOTHNESS LOCK`（連續微動作，不寫 freeze／frozen／static／hold still）；⑦ 全片每鏡 negative 含 `subtitles, captions, on-screen text, English overlay text, watermark, brand logo, shop sign lettering, UI, search bar, QR code, price tag, spec badge, end card`；店招／包裝寫 blank unprinted；台詞／畫面無瓦數／快充／PD／氮化鎵／防爆／絕對詞；⑧ 場景錨只 A／B 已審空景，反打不畫鏡後家具、不鏡像、不用施工圖／clay 入 refs；9:16／16:9 與 fps 對齊。正面描述只寫想看到的畫面，所有「不要」統一放 negative／np.txt。
   - **鏡長容量**：爆炸鏡 frames 必須容納「完整台詞＋0.15–0.25 秒停頓＋起爆吞噬」；不足時先加長到最近 `17k+5` 並同步 R-003 時間碼／R-004 分鏡／segments／videoPrompts／shotQueue（並維持 A/B 平均分段，`r-check-prompts` PASS），不可硬塞。
   - **延續鏡錨點（2026-12-24 A10 教訓）**：爆炸後延續鏡（下一鏡同場景仍見濃煙）不可只靠 prompt 的 CONTINUITY LOCK 無錨 T2VA 生成——模型會重置成乾淨首幀並把已炸沒的人重新生成。必須把上一鏡尾幀（全屏濃煙）作 Ref2VA `--firstFrame`＋`--refs` 同一張錨點，prompt 標明 `<Picture 1>` 僅為 continuity smoke frame（無臉無人）、嚴禁把被炸者帶回；拍板驗收第一幀必須已是濃煙全屏、被炸者不在。
   - **ASR 實測台詞時序＋口型同步（T-007/T-008 後期；2026-12-24 音畫錯位教訓）**：爆炸鏡完成後用 faster_whisper 逐字時間戳量 `speech_end`，必須 `blast_sec ≥ speech_end + 0.04s`；**ASR 通過不代表口型同步**。**嚴禁對有出鏡說話人的鏡頭做後期 `atempo`／剪接／平移／變速重組台詞音軌**（A2 以 atempo=1.22 壓縮並提前到 0.18s，導致嘴型與聲音完全對不上而被用戶退回）；時序不足時先改 prompt 加幀級 `TIMING LOCK`（台詞只佔 frames A–B、閉口停頓 frames B+1–C、C+1 才起爆）重抽，必要時加長 frames 並同步更新所有層與分段。**即使純畫外音亦禁止後期 atempo／剪接／移位重整台詞音軌**（A7 二次教訓：atempo 1.40 壓速後語速不對；畫外音時序不足一律加幀級 SPEECH SPEED／TIMING LOCK 重抽，必要時延長 frames）。TELA 原生若仍停頓不足或殘留 8–17 幀，只准 T-007 最小後期補救（① pause-hold：閉嘴幀去胸口亮核後定格 4 幀＝0.167s 插在原生起爆幀前，原生起爆 0–2 幀原封保留；② 起爆+3 幀起以同鏡原生不透明純粉霧覆蓋殘留；台詞音軌全程 passthrough；必須寫 `T-007/postfix/<code>_postfix.json` 記錄 `pauseHoldFrames`／`blastOriginNative`／`tailPatchStartFrame`／`postProcessedDialogueAudio=false`）。口型驗收：有出鏡說話人時逐幀比對嘴唇開合與語音包絡 ±0.08s；後期只可疊加合成 BOOM（低頻 sweep＋低通 noise＋crack，峰值 0.93，RMS 高於台詞段），不可改台詞音軌；改過台詞音軌即 FAIL 重抽。
3.5 **白模參考句（v3.12.0 必做，每鏡）**：R-004 分鏡白模 clip（`R-004/whitebox/clips/<code>.mp4`）在 T-007 一采會由 `shotPlanLib` 自動附到該鏡 refs＝TELA **`<Video 1>`**（影片獨立編號，不佔 9 張圖片名額；圖片仍 `<Picture 1..N>`）。所以每鏡 `videoPrompts.json` 的 `h3.cn`／`h3.en`、`h3Prompts.*`、`telaAssets/prompts/<code>.txt` **必須**加一行白模參考句（同一句全片一致）：
   - EN：`WHITEBOX PREVIZ REFERENCE: <Video 1> is a low-poly gray-box blocking previz for this shot only — follow its camera angle, lens/framing, subject blocking, screen direction and action timing; do NOT copy its clay colors, primitive shapes or lighting; final look comes from <Picture N> references and the description below.`
   - CN：`白模預演參考：<Video 1> 僅為本鏡灰盒走位預演——鏡位、焦段構圖、主體走位、螢幕方向與動作時序一律跟 <Video 1>；不得照抄其白模顏色、幾何造型或燈光；最終質感以 <Picture N> 資產參考與以下描述為準。`
   - `telaAssets/prompts/np.txt`＋`globalNegativePrompt` 加：`copying whitebox previz clay colors, gray-box placeholder look, low-poly mannequin shapes, sculpted mannequin body, clay joint doll, previz overlay text`。
   - **白模 mp4 不寫入 `refs[]`**（`refs[]` 只列圖片，0–9 張）；不複製進 `telaAssets/refs/`；純文字路人鏡（`refs: []`）同樣有本鏡白模 clip（T 端自動接），提示詞白模句照寫。
4. **8 維自檢／優化**（D1–D8：真人感／電影感／台詞（防重複、防漏字）／方言／對話／物理規則／產品一致與使用狀態／廣告法合規）：只改提示詞文字、不改結構；寫 `optimizationLog.json`／`optimizationLog.md`／`promptDiff.md`；重渲 `h3Prompts.md/html`。
4.5 **Fast Preflight 生成前預檢（v3.9.0 必做，入 T 前）**：讀 `references/preflightAndCompliance.md`，按 R-003／R-004／R-005 完整跑一次：
   - **A–F 白話預檢**（A 銜接／B 空間／C 人和物／D 動作／E 戲／F 技術；不適用寫原因）；
   - **十道硬門**（包絡／模型可見載荷／冷啟動／2.5 段級執行合同／導演化／拓撲與 CUT／CUT 本體／容量因果／表演反轉／聲音衛生；逐鏡 H3 Ref2VA 不適用項寫 `N/A`＋原因，2.5 合同／CUT 本體不得硬套）；
   - **機械驗證**：`r-check-script`／`r-check-storyboard`／`r-check-assets`／`r-check-prompts` 全 PASS；外部 validate 腳本本機沒有就如實寫「未提供腳本，人工檢查」，不得聲稱腳本 PASS；
   - **六雷區**合規審核（口播、字幕、畫面、資產卡文字、對外內容一起查）；
   - 寫入 `optimizationLog.json`：`preflight.a_f`、`preflight.hardGates`、`preflight.mechanical`、`preflight.result`（PASS／FIXED）與 `complianceReview.sixAreas`／`hits`／`result`；同步寫入 `optimizationLog.md`，並在 `optimizationReport.html` 新增「生成前預檢與六雷區」摘要；
   - **r44 前置避坑逐鏡核（2026-12-27 用戶定，必做）**：按 `references/knownIssuesPrevention.md` §4.5 逐鏡核：所有含人類鏡真人感鎖齊（無人類鏡 N/A）｜爆炸／殘霧鏡積雲＋單色＋中心＋F<onset> 時序＋吞沒＋BOOM＋延續齊且正面無黑名單詞｜產品三態鎖、插腳全沒入、單件、展示座空（如適用）｜台詞易混字拼音＋speech window＋speaker／lipSync｜refs 含 Cxx 必齊 Cxx＋Cxx_FACE、路人鏡無主角 ref｜no-text／合規詞零命中；結果寫入 `optimizationLog.json` 的 `preflight.r44KnownIssues`（逐鏡 PASS/FAIL＋evidence）。
   - 第一次 PASS 即記錄並停止；FAIL → 集中修一次，只復跑失敗項＋包絡硬門；候選未改不得重跑同一檢查；未 PASS 前不得 sync、不得入 T。
5. **HTML 必做**：`videoPrompts.html`、`h3Prompts.html`、`optimizationReport.html`。
6. **質量門 ⛔**：`node …\scripts\r-check-prompts.mjs <…>/R-005` → PASS（Z5-G1…G14；含角色鎖 Z5-G14）。
7. **sync**：`r-sync.mjs sync --path <productSlug>/<videoSlug>/R-005 --message "R-005 提示詞＋telaAssets"`。
8. **直接進入 T 技能（R 系列首輪一采 → 直接 T-008 審計 → 完整一采 MP4）**：Step 5 PASS＋sync 後，**直接使用** `T-telaPipeline`（已合併 T-007／T-008／T-009）開始生成，**不再詢問用戶是否進入 T 技能**；不得分開叫用 `T-telaPipeline`／`T-telaPipeline`／`T-telaPipeline`。R 系列**不套用 G 技能 Step 1Z 台詞審閱版**。
   - **首輪一采**：`shotQueue.mjs --folder "<branch>" --stage first --auto` 完成全片一采（**動作類影片／用戶講「打斗戏／動作戲」→ 加 `--scene action`，之後二采、重抽同樣帶 `--scene action`**）。
   - **直接 T-008 逐鏡逐幀審計**：逐鏡核語意、調度、台詞讀音、口型、手勢、產品用法、站位、跨鏡連續性、首尾錨 bleed；全部 PASS 後才可合成。
   - **合成完整一采**：`shotConcat.mjs --folder "<branch>" --stage first --segment all`（正式合成，**不加 `--skipAuditGate`**）→ `master_first.mp4` → `v0-sync` 同步 → **當次以 `<RichMediaCard>` 發完整一采 MP4 給用戶（Gate 1）**（移動端先 `FileBatchUpload` 取 URL），等用戶明確回覆「通過」。R 系列不交付台詞審閱版、不要求先核對台詞。
   - **用戶提出修改** → 按 Step 3 第 6 點改齊 R-003／R-004／R-005 三層 → 重跑 check PASS → sync → `shotQueue.mjs --stage first --code <受影響鏡> --force`（一采一改，保留其他鏡下游）→ 重跑 T-008 受影響鏡全部 PASS → `shotConcat.mjs --stage first --segment all` 重拼完整一采 → 再發完整一采 MP4。
   - **用戶明確回覆 Gate 1「通過」後** → `shotQueue --approve first` → 二采 → 二采 T-008 審計 → 重拼 `master_second.mp4`（帶鏡號副本 `T-007\delivery\master_second_labeled.mp4`）→ Gate 2 → 超分 → Gate 3 → T-009。T 技能的三個人工 Gate 均須當次將母版發用戶並等明確「通過」。

### 自檢
- [ ] `segments.json` shots 覆蓋 `R-004/storyboard.json` 不重不漏；17k+5 對齊、每段 <60s
- [ ] 每鏡 promptFile 六段式齊、只有 `[Shot 1]`、無時間碼
- [ ] refs 每鏡 0–9（只列本鏡實際使用）、不得四圖池、不得列未使用圖名；`<Picture N>` 對得上；含路人鏡的 refs 不含主角圖，且逐個路人有獨立描述＋`Background extras lock`＋針對性負面詞；**路人主體鏡 refs=[]、prompt 無四圖池／C01／C12 字樣、專屬 negative 含 passersby cloned from C01 or C12 reference 等、T-007 shotQueue refs=[] chain=false**
- [ ] 爆炸鏡五鎖齊（Speech→半拍→Blast 時序鎖、Total Erasure 消失鎖、Audible BOOM 音效鎖、Post-blast Continuity 延續鎖、Center-of-Body Origin＋積雲形狀＋每人單一純色鎖）＋專屬爆炸 negative（含 off-center／side-entry／frame-edge／starburst/radial/star/petals/bright core 禁項）；鏡長足夠容納完整台詞＋停頓＋起爆
- [ ] **r44 前置避坑**：`storyboard.md` 已填 `## r44 前置避坑表`；所有含人類鏡有 `LIVE-ACTION REALISM LOCK`＋逐鏡 `REALISM`（T2VA 路人逐人具體描述）；正面提示詞零 `radial/radially/starburst/spiky/petals/pinwheel/bright core/seed core/fireball/freeze/frozen/exact synchrony`（只准 negative）；產品三態／插腳全沒入／單件／無手機／展示座空；易混台詞有拼音＋speech window；`preflight.r44KnownIssues` 逐鏡 PASS
- [ ] **母版 A/V 時長同步硬閘**：`ffprobe` 核 master video/audio duration 差 ≤0.05s 且 audio=Σframes/24±0.08s；`concat -c copy` 曾逐鏡累加 AAC padding（本專案 23 鏡漂移 18.485s：影片 72.792s／音軌 91.277s）＝全片音畫錯位真因；差 >0.1s 禁止發用戶／approve／下一階段（已修 shotConcat 逐鏡 atrim/apad 重編碼）。
- [ ] 所有台詞（含畫外音）：原音軌未被 atempo／剪接／移位重組（只可純疊加 BOOM）；有出鏡說話人需口型逐幀對位 ±0.08s；ASR 通過≠口型同步；若用 pause-hold／粉霧尾段補救必須有 `T-007/postfix/<code>_postfix.json` 記錄且台詞音軌 passthrough
- [ ] `np.txt`＋`globalNegativePrompt` 非空（含換臉／變臉／五官漂移／face morph／identity drift／mid-shot face change）
- [ ] **白模參考句（v3.12.0，Step 5 3.5）**：每鏡 `h3.cn`／`h3.en`／`telaAssets/prompts/<code>.txt` 有 `WHITEBOX PREVIZ REFERENCE: <Video 1> …` 白模句；`np.txt`／`globalNegativePrompt` 有禁照抄灰模色／灰盒造型負面詞；`refs[]` 只有圖片（0–9 張、無 mp4）；`R-004/whitebox/whiteboxAudit.json` `result` 為 `PASS`／`FIXED`；`segments.json` 的 `code`／`frames` 與 `R-004/whitebox/previz.json` 逐字一致
- [ ] **角色鎖（Z5-G14）**：每鏡含 `Cxx` 時 refs 有 `Cxx.PNG`＋`Cxx_FACE.PNG`；`h3.cn`／`h3.en`／`promptFile` 有角色鎖段且同一角色全片逐字一致、≥5 項臉部錨點＋不換臉／不變臉句、`detailed_description` 有固定角色臉身份句
- [ ] **合規與預檢（v3.9.0）**：R-002 六雷區初篩、R-003 逐句查、R-004 分鏡文字與資產提示詞查；R-005 已跑 Fast Preflight（A–F、十道硬門逐項 PASS／N-A＋原因、機械驗證四支 z-check PASS），六雷區無踩線；`optimizationLog.json` 已寫 `preflight`（a_f／hardGates／mechanical／result）與 `complianceReview`（sixAreas／hits／result），`optimizationReport.html` 已顯示「生成前預檢與六雷區」；一次 PASS 即停，FAIL 只修一次並只復跑失敗項＋包絡硬門
- [ ] `r-check-prompts.mjs` PASS

---

## 交接（Step 5 之後）

- **直接進入（硬性）**：Step 5 PASS＋sync 後，直接進入 T 技能開始生成，不再詢問「是否進入 T 技能？」。
- **T 技能（`T-telaPipeline`，T-007＋T-008＋T-009 已合併）**：**直接使用本合併技能**，讀 `<Projects>/<productSlug>/<videoSlug>/R-005/telaAssets/`，由同一入口依序完成：
  1. **首輪一采 → 直接 T-008 審計 → 完整一采 MP4**：`shotQueue --stage first --auto` → T-008 逐鏡逐幀審計全部 PASS → `shotConcat --stage first --segment all`（正式合成，不用 `--skipAuditGate`）→ 以 `<RichMediaCard>` 發完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 給用戶（Gate 1；移動端先 `FileBatchUpload`）。不套用 G 式 Step 1Z 台詞審閱版、不附逐鏡台詞表。
  2. 用戶回覆修改 → 改齊 R-003／R-004／R-005 對應三層 → check PASS → sync → `shotQueue --stage first --code <鏡> --force`（只重抽受影響鏡）→ 重跑 T-008 全部 PASS → `shotConcat --stage first --segment all` 重拼完整一采 → 再發完整一采 MP4。
  3. 用戶明確 Gate 1「通過」→ `shotQueue --approve first` → 二采 → 二采 T-008 審計 → `shotConcat --stage second --segment all` 重拼 `master_second.mp4`（帶鏡號副本 `T-007\delivery\master_second_labeled.mp4`）→ Gate 2 → 超分 → 審計 → Gate 3 → 自動接續 T-009 後期。
  **不要分開叫用 t7／t8／t9 原技能。**
- 回退：T-008 發現提示詞問題 → 改 `R-005`（重跑 r-check-prompts）→ 重抽；若替換內容出錯 → 返 `R-002` 重新過用戶 Gate。

| 從 | 到 | 讀什麼 |
|---|---|---|
| Step 1 | Step 2 | `R-001/teardown.json`＋`originalAssets.json` |
| Step 2 | Step 3 | `R-002/swapPlan.json`（`approval.status="approved"`＋`selectedBundle`＋總概括） |
| Step 3 | Step 4 | `R-003/script.json`（`r-check-script` PASS；`approval.status="pending"` 僅表示未另設預審 Gate，R 系列不設台詞審閱版）＋`script.md/html` |
| Step 4 | Step 5 | `R-004/storyboard.json`＋`R-004/assets.json`＋`refs/`＋`R-004/whitebox/`（分鏡白模 clips＋`whitebox_manifest.json`＋`whiteboxAudit.json` PASS） |
| Step 5 | T 技能 | `R-005/telaAssets/`（用 `T-telaPipeline`：R 首輪一采 → 直接 T-008 審計全 PASS → 完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1 → 通過後二采 → Gate 2 → 超分 → Gate 3） |

---

## 回退路由

- 用戶改替換選項 → 返 Step 2 改 `swapPlan.json`（更新版本方案與 `oneLine` 總概括，重設 `approval.status="pending"`）→ 用戶再次明確通過 → 重跑 Step 3～5。
- Step 3 劇本／台詞／演出指示要改（包括用戶看完整一采後回覆的修改）→ 改齊 `R-003/script.*`（同步 `R-004/storyboard.*`、`R-005/videoPrompts.json`、`R-005/telaAssets/prompts/<code>.txt`、`h3Prompts.*`）→ 重跑 check → sync → 已出片就只重抽受影響鏡 `shotQueue --stage first --code <鏡> --force` → 重跑 T-008 全 PASS → `shotConcat --stage first --segment all` 重拼完整一采 → 重發完整一采 MP4；等用戶 Gate 1 明確通過才 `--approve first` 進二采。
- Step 4 分鏡構圖鎖／台詞對唔上 → 修 `R-004/storyboard.*` 再 `r-check-storyboard.mjs`；資產提示詞修 `R-004/assets.*` 再 `r-check-assets.mjs --prompts-only`。
- Step 4 角色卡唔似 → 重生成角色卡；未通過唔可以生成其他資產。
- Step 5 提示詞問題 → 改 `R-005` 提示詞（`videoPrompts.json`＋`telaAssets/prompts/*.txt`＋`h3Prompts.*`）→ `r-check-prompts.mjs` PASS → sync。
- **分鏡走位／機位／時序要改（v3.12.0）**：改 `R-004/whitebox/previz.json` 對應鏡 → `--stills` 核 → `whiteboxPreviz.mjs --spec "…\R-004\whitebox\previz.json" --out "…\R-004\whitebox" --shots <code> --resume` 只重渲染該鏡並重拼 master → 更新 `whiteboxAudit.json` → sync；
  - 只改走位／機位／特效格（`frames` 不變）→ R-005 提示詞對應句照舊（如動作描寫有變則同步改 R-005 並重跑 `r-check-prompts`）；已生成的鏡要重抽：`shotQueue --stage first --code <鏡> --force`（會自動帶新白模 clip）；
  - 改咗 `frames`／`code`／分段 → 必須同步改 R-005 `segments.json`／`videoPrompts.json`／prompts／`h3Prompts.*`（重跑 `r-check-prompts`），再按 T-007 一采流程重抽受影響鏡。
- Step 1 原片理解有誤（原片白模對唔上原片）→ 改 `R-001/whitebox/previz.json` → `--shots <鏡號> --resume` 重渲染 → 更新 `whiteboxAudit.json` → sync。

---

## 檔案地圖（全）

```
<Projects>/<productSlug>/<videoSlug>/
├── R-001/  source/source.mp4｜rea/｜teardown.md/json/html｜originalAssets/＋originalAssets.json/.md｜whitebox/（原片白模 previz.json｜clips/｜whitebox_master.mp4｜whitebox_manifest.json｜whiteboxAudit.json｜previz.md）
├── R-002/  swapPlan.md/json/html｜shopProfile.md
├── R-003/  script.json/md/html（劇本＋演出台詞，無分鏡／資產提示詞）
├── R-004/  storyboard.md/json/html｜assets.md/json/html｜assets_src/｜refs/｜whitebox/（分鏡白模 previz.json｜clips/<code>.mp4｜whitebox_master.mp4｜whitebox_manifest.json｜whiteboxAudit.json｜previz.md）
├── R-005/  videoPrompts.json/html｜h3Prompts.md/html｜optimizationLog.*｜promptDiff.md｜optimizationReport.html｜telaAssets/
├── T-007/  …（T 技能產物）
├── T-008/  …
└── T-009/  …
```

腳本（`R-remakeWorkflow/scripts/`）：`r-sync.mjs`（pull／sync／new-product／new-video／sync-skills／list-skills）、`r-status.mjs`、`r-teardown.mjs`（resolve／download／decompose／check）、`r-extract-assets.mjs`、`r-check-swap.mjs`、`r-check-script.mjs`、`r-check-storyboard.mjs`、`r-check-assets.mjs`、`r-check-prompts.mjs`、`r-dialogue-list.mjs`（工具保留：輸出精簡逐鏡台詞表只兩欄：鏡號 code｜台詞；**僅 G 技能 Step 1Z 劇本審計版使用，R 系列不要求**）。

參考（`R-remakeWorkflow/references/`）：`assetCardSpec.md`（構圖鎖＋資產卡規格）、`promptSpec.md`、`teardownGuide.md`＋`teardownTemplate.md`、`shortDramaTeardown.md`（扒劇引擎→R-001 蒸餾版：雙通道／三把鎖／OS-VO／骨架卡）、`swapGuide.md`＋`swapTemplate.md`、`remakeTemplate.md`、`optimizationDimensions.md`＋`optimizeTemplate.md`、`preflightAndCompliance.md`（Fast Preflight＋六雷區）、`htmlReport.md`。

---

## 自檢清單（全流程）

- [ ] 每一步目錄分開（R-001…R-005），每步有文檔＋HTML
- [ ] 如啟動扒劇補強：通道已聲明、唯一人物表已建（同人變化唔拆名）、逐句中點綁畫面嘴型、OS/VO 已標、≥3.5s 斷層已查、逐字稿／還原劇本／骨架卡在 `R-001/teardownExtra/`，且 `teardown.json` 已回填唯一名與修正對白（原鏡號／時間碼不變）
- [ ] Step 2 每版有 `oneLine` 總概括＋完整 `changes`＋推薦，用戶明確「通過」才 `approved`
- [ ] Step 3 只出劇本＋演出台詞，無分鏡／資產提示詞；R-003 不設台詞預審 Gate（pending 即入 Step 4）；R 首輪一采後直接 T-008 審計全 PASS → 完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1；用戶 Gate 1 明確「通過」才 `--approve first` 進二采
- [ ] Step 4 先分鏡＋五類完整中文提示詞（只存 CN，負面詞併入 prompt 末尾「負面：」；提示詞只保存在檔案、**不在對話中主動發送**，只有生成失敗或報錯時才單獨發失敗資產的提示詞，除非用戶有實質指令要求發提示詞）→ 進入 Step 4 自動用 seedream 5.5 生成：場景／改動道具按提示詞生成；產品先查 P-001（有資產圖直接用、只有產品圖才生成、都無先問用戶）；角色先查之前指定參考人像（有就用並生成 9:16 角色形象圖後立即自動生成 R-004 角色設定圖；無先問用戶，說「直接生成」則不用參考圖直接生成）→ 全部生成後交用戶確認
- [ ] Step 4 每鏡 `compositionLock`；只換已通過版本方案內容
- [ ] Step 4 只有重點資產卡生成；角色形象圖 9:16 全身、其餘 16:9；改動道具才生成；角色設定圖／產品設定圖不得含任何主體描述
- [ ] Step 5 提示詞＋telaAssets 留在 R 技能並 PASS
- [ ] Step 5 已過 Fast Preflight（A–F＋十道硬門＋機械＋六雷區），`optimizationLog.json` 有 `preflight`／`complianceReview`，未 PASS 不入 T
- [ ] **白模 previz（v3.12.0）**：`R-001/whitebox/`（原片白模）＋`R-004/whitebox/`（分鏡白模）各有 `previz.json`、逐鏡 `clips/*.mp4`、`whitebox_master.mp4`、`whitebox_manifest.json`（`allClipsPresent:true`）、`whiteboxAudit.json`（`result:"PASS"|"FIXED"`）、`previz.md`；分鏡白模 `code`／`frames` 與 R-005 `segments.json` 逐字一致；R-005 每鏡提示詞有 `<Video 1>` 白模參考句；白模 mp4 冇入任何 `refs/` 或 `telaAssets/refs/`
- [ ] 每步 `r-sync.mjs` commit＋push 成功

> 【場景資產新流程鐵律（2026-12-27 r15 用戶定；只 A／B 兩角位入 refs；T／R／G／Z 全部技能適用）】**一個 scene 只出 A／B 兩張寫實空景錨圖入 refs**，流程固定、不可跳步：① **Space Map＋Blender sets 先行**：先在 `whitebox/previz.json` 的 `sets` 按 Space Map 世界座標（單位米、Z 向上）建真實尺寸 3D 盒模型（地板、牆、牆角線、門窗、傢具、燈位、牆插；一個 SCxx 一組 sets，不鏡像）→ ② **施工圖 `SCxx_PLAN_TOPDOWN.png`**：同場景正交俯視（90° 垂直向下、剖切矮牆、16:9、2048×1152、純空景無人；+Y 上＝北、+X 右＝東）——由 `whiteboxPreviz.mjs --clay` 同源導出，不再單獨文生圖；戶外同樣用 ortho 俯視（舊 `SCxx_PLAN_MINIATURE.png` 只可選作參考、不入 refs）→ ③ **標注圖 `SCxx_PLAN_annot.png`**：同源導出——**CAM_A＝俯視圖左上角（西北角）面向右下（東南）；CAM_B＝俯視圖右下角（東南角）面向左上（西北）**（按人物站位改名時用 `clay.scenes.SCxx.camA／camB` 互換），圖上自動疊 CAM_A／CAM_B、視野楔線（HFOV≈84°）、C01／C02 站位點＋面向箭頭（`clay.scenes.SCxx.marks` 或 shots.cast 首幀）→ ④ **A／B clay 幾何真值 `SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png`**：同源導出——人眼高度 1.5m、水平平視、水平視場約 84°（36mm 感光 ↔ lens≈20mm）、16:9 → 家具位置／牆角線／窗牆朝向／透視的幾何真值 → ⑤ **渲染寫實空景錨圖**：以 clay A／B 為第一參考圖餵 image_edit（俯視圖＋風格圖輔參），按場景提示詞渲 `SCxx_CAM_A.png`／`SCxx_CAM_B.png`——16:9、2048×1152、**純空景無人物**（不畫主角、站位人形、前景肩背）；主牆與窗牆相互垂直並畫出清晰豎直牆角線，窗只嵌轉角後側牆帶強斜透視、不與主牆共面；家具方位同俯視圖不鏡像；反打機位不畫鏡頭後方家具；靠機位一側床頭板／枕貼近前景角落 → ⑥ **場景資產審計（PASS 才可入 refs）**：寫 `sceneAssetAudit.json`（R：<branch>/R-004/sceneAssetAudit.json；T：<branch>/T-006/telaAssets/sceneAssetAudit.json；G：<branch>/G-004/telaAssets/sceneAssetAudit.json），逐張核 16:9、純空景無人物、與俯視圖家具數量／位置一致、A／B 兩張互為 180° 對角（窗左右對調、壁燈亮與位置、牆插在燈下、唯一床頭櫃貼床頭、桌面道具對應、人物站位朝向）、無鏡像（幾何項註明「同源自 Blender sets／clay」）；跑硬閘 `node skills\T-telaPipeline\scripts\sceneAssetAuditCheck.mjs --folder "<branch>"` exit 0；任何 FAIL → 先改 sets 重導 clay → 重渲該圖再審。
> 【分鏡套用】入 `refs/` 的場景資產圖**只有 A／B 兩張**（`SCxx_CAM_A`／`SCxx_CAM_B`）；一鏡只用自己機位嗰張（A 機位鏡用 CAM_A、B 機位鏡用 CAM_B，登記 `anchorSet.json` `shots{code:錨圖}`）；施工圖、標注圖、clay A／B 一律只作母版、**永不入 refs**；`anchorSet.json` 照記 `plan`／`annot`／`clayA`／`clayB`／`anchorA`／`anchorB`／`diagonalCheck`／`shots`（`anchorA`／`anchorB` 必須同一次 clay 導出後渲出）；16:9 錨圖只作 <Picture N> 參考（不加 --firstFrame），9:16 鏡頭不得用 9:16 裁切圖當錨圖；人物站位靠人物站位鎖＋Space Map 世界座標，場景靠場景鎖。空間大到 A／B 兩角位覆蓋不了（走廊兩端／多房間）→ 拆成多個 SCxx，每個 scene 仍只兩張；微觀／POV 段不算同空間，不需場景錨圖。
> 【已廢止，不得再用】a) wide 主視角 `SCxx_BLOCKING` → 反打 `SCxx_OTS_A`／`SCxx_OTS_B` 的「同源錨圖鏈」派生寫法（不得由 wide 派生反打、不得獨立文生圖、不得由舊片抽格）；b) 逐分鏡角度逐張出圖（每 scene 只 A／B 兩張）；c) 斜視微縮模型當室內施工圖；d) 360° 白模環視視頻（固定中心機位原地旋轉）與 equirect 360° 全景圖；e) 施工圖／標注圖／clay 圖各自單獨 AI 生成、或把佢哋入 refs。



> 【G 技能專用・劇本審計版交付鐵則（2026-12-26 用戶定；2026-12-27 用戶最新口徑）】**只有 G 技能**首輪一采（Step 1Z）每一次交付——包括按用戶修改後重抽重拼嘅任何版本（v1、v2、v3…）——都必須以「MP4 檔 ＋ 逐鏡台詞表」成套交付，並明確標明為「劇本審計版」（第 N 版；供審計劇本／台詞用，未做 T-008 審計）；唔可以只發 MP4、唔可以只發台詞表，亦唔可以只叫「修正版」。**R 技能不適用本鐵則**：R 技能首輪一采後直接做 T-008 逐鏡審計，全 PASS 後把完整一采 `master_first.mp4` 發用戶即可，不要求台詞表。

---

<!-- R45-KNOWN-ISSUES-UPGRADE -->
## 2026-12-27 用戶鐵律｜r45 跨項目問題再蒸餾・R／T 前段前置硬規則（補 r44）

> 全文與完整鎖句：`references/knownIssuesPrevention.md` v2.0（r44＋r45 合訂；§1.H 跨項目新增表、§2.3 牆插修正版、§2.9–2.14 新鎖句、§4.7 前段補強＋Step 1Z 20 項自检、§5.2 r45 避坑表、§6.1 追加 10 問）。來源＝`kuFeiShaCharger/g15sTest` G-15s 劇審版 v1–v5 用戶退回＋v5 抽帧、`alienScience60sV2`／`alienScience60s` T-008 auditFindings、`fullPowerCharger/douyin-7689800214299236303` T-008 auditReport、`auditFailureDigest.md` v1.1。**與 r44 並用；R／T 舊文若寫「bottom port／底部接口／orange port faces out」一律以 §2.3 新句為準。**

**R-003／T-003 劇本分鏡前移**
1. **名牌**：主角逐個首次登場、首登鏡單人主體；同鏡 ≤1 個角色名牌、只在該角色首登鏡出現一次；禁開場全員同框齊報名；`onScreenText` 逐字＝名牌；非首登鏡寫 `no character name labels`。
2. **半句切鏡**：說話人講前半尾音未落即切**純聽者反應鏡**，後半由說話人畫外音補完；聽者鏡零說話人手指／衣袖／袍／道具／影子；聽者閉嘴。
3. **口號 timing**：分拆口號由首字出口到收字全程 ≤5.0 秒；中間最多 1 個同氣勢鏈鏡；唔塞無關鏡、反應鏡、產品鏡、路人。
4. **讀音**：對白含字母／數字／型號（3C、UL94-V0、PC/ABS、USB-C、5V3A）→ `script.json`／`storyboard` 必填 `pronunciation`（例 3C→san-C／三C）；`<d>` 保留原字。
5. **產品三態連續**：每鏡標 `productState`＝`before_use`／`in_use`／`after_use`；插入動作鏡寫 `continuityFromPrev`：「上鏡尾幀手持（插腳可露）→ 轉向→對準插孔→推到底→咔→貼合→插腳全沒入不可見」；禁上鏡手持、下鏡第一句寫「已插實」。
6. **牆插 in_use（r45 新句）**：機身背貼白面板零縫、機身垂直牆面向外伸出、可見只有白面板薄邊＋純黑機身、**朝外端面（USB-C 口面，即插腳正對面）**插白插頭零縫、白線由此朝外端面向外（與牆反方向）再向下彎、腳全沒入不可見、無燈無字無 logo、全畫面一部充電器；**正向唔寫橙紅舌片／orange-red tongue／red-orange dot／prongs／light strip（只放 np）**。
7. **真人感／非人材質**：所有含人類鏡（含背景路人）寫 `LIVE-ACTION REALISM LOCK`＋逐鏡 `REALISM (CODE)`；路人逐人獨立具體特徵、不套主角臉、不望鏡頭；外星人等非人角色寫自身材質（天然皮紋／細絨毛／啞光非瓷器／濕潤真眼），不套人類毛孔；`costumeLock`（高領／披風花紋／髮冠）＋`handOwner`（邊個嘅手＋膚色＋袖口）逐鏡寫。
8. **空間／觀眾／主角**：家具落地貼牆有影、唔畫到床上；反打唔畫鏡後家具；場景只用 `SCxx_CAM_A/B` 寫實空景（微縮模型／白模／施工圖／equirect 永不入 refs）；有銀幕寫 `SCREEN-SIDE LOCK`＋`AUDIENCE DENSITY LOCK`（觀眾背影朝頂部大銀幕，全片一致）；關鍵台詞鏡眼平、面順光、臉夠大、2–3 個識別錨點。
9. **節奏／尾幀**：每鏡 ≥1.0 秒；動作鏡只留必要節拍；最後 0.3–0.5 秒仍有呼吸／眨眼／指節／衣角／重心微動；震驚寫身體反應，唔寫 `frozen`；刪 0.17s 閃切／轉場中間地板鏡。

**R-005／T-005 提示詞前移**
10. **正向只寫要什麼（粉紅象）**：禁色禁物名只入 negative／np（orange-red tongue、prongs、red-orange dot、light strip、fire、flame、smoke、warning triangle、data cards、arrows、infinity symbol、blue glow ring、notification pill、shrunk、miniature people、cloned faces、frozen frame…）。發熱／升溫／阻燃只寫「均勻橙紅白熾輝光＋熱浪折射／熱流粒子＋表面變軟下垂滴落」，正向禁 fire/flame/smoke/arc，熱效果只限芯片局部。
11. **微觀比例／屏幕 UI**：微觀只寫 POV 推近／放大內部結構，主角維持正常比例（前景手肩或畫外音）；禁 shrunk／miniature people／tiny version of hero；同鏡同角色只一次。所有屏幕 UI 一套固定圖示、逐字同款句子（例白電池框＋綠閃電、無藍光環／∞／數據卡／警示三角）；除指定字幕／名牌外零字零 logo。
12. **字幕／名牌／音頻**：名牌在頭頂上方留白、唔遮頭飾／臉／產品；字幕／名牌寫明由 0.2s 起保持到鏡尾，逐字＝`onScreenText`；每鏡 `overall_soundscape` 寫近／中／遠三層，**無台詞鏡也要環境底噪**，不寫 N/A／靜音；音效寫觸發點（推入「咔」、合蓋「啪」、爆炸 F<onset> BOOM 不蓋台詞）；全片 −14 LUFS、≤−1.0 dBTP、無削波、無 >0.3s 非刻意靜音、無突跳。
13. **T-008／R-005 驗收**：T-008 逐鏡按 `knownIssuesPrevention.md` §1.H（G15-01..10、AL-01..22、FP-01..06）＋§2.3／§2.9–2.14 核；T-005 Step 0.5 自检須加 r45 項；R-005 按 `knownIssuesPrevention.md` §4.7 r45 前段補強逐鏡核。**只有 G 技能 Step 1Z 跳 T-008 Gate；R 技能首輪一采必須直接做 T-008 逐鏡審計（不得跳過、不得用 --skipAuditGate），全部 PASS 後完整一采帶鏡號副本 `T-007\delivery\master_first_labeled.mp4` 交用戶 Gate 1。**
