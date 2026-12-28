> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-004 提示詞規格（Step 5：H3 六段式 ＋ Seedance 八段式）

> 蒸餾自 R-005 的 `h3SixSection.md`、`seedanceFormat.md`、`cinematicPromptRules.md` 與 34 輪審計回饋。R 系列的提示詞按此規格寫；更深層的規則可直接查 R-005 的 references。

## 一、逐鏡與參考圖（電影式逐鏡）

- **一鏡一條提示詞**：每個分鏡（`storyboard.shots[i]`）獨立一條 H3 提示詞，檔名 `prompts/<code>.txt`（`A1`＝第一段第一個分鏡、`A2`…；`B1`＝第二段第一個分鏡…）。
- **逐鏡幀數**：該鏡時間跨度 `span` → `frames = 5 + 17 × round((span × 24 − 5) ÷ 17)`（17k+5，最短 5 幀）；`alignedSec = durationSec = frames ÷ 24`。
- **分段（T-007 平均分段）**：最少段數；每段 ≤32 鏡（TELA 單次 storyboard 上限；已移除 60 秒／1440 幀限制，≤32 鏡＝單一段 A 全片）；切點只在分鏡邊界；先最小化最大段長，再最小化平方和；**無 ≥5 秒下限**。段代號 A、B、C…，段內分鏡 A1、A2…／B1、B2…。
- 每鏡 `refs` **0–9 張**（0 張＝純文字 T2VA，僅用於本鏡完全沒有任何已建資產的角色／場景／產品）；提示詞裡的 `<Picture N>` 是**該鏡局部編號**，依 `shots[].refs` 陣列順序（1 起算）。
- **逐鏡 refs，禁止共用「四圖池」**：每鏡只列、只傳本鏡真正用到的參考圖；不得在提示詞寫「Fixed four-image reference pool（C01.PNG, C12.PNG, SC09.PNG, PR01.PNG…）」或列出未使用圖名——T-007 會把每鏡 `refs` 寫入同一 storyboard job 的 `shots[].refs`，各鏡用自己那組，互不共用；若所有鏡被塞同一組四圖池，路人／背景人物就會套用主角臉。
- **角色鎖（CHARACTER LOCK，硬規則，v3.7.0；男女主與所有 `Cxx` 強制）**：每個含 `Cxx` 角色的鏡，`refs` 必須同時有 `Cxx.PNG`（基準參考）＋`Cxx_FACE.PNG`（R-004 專用正面臉部錨定參考），排前段；`h3.cn`、`h3.en`、`promptFile` 必須有角色鎖行且同一角色全片逐字一致（CN `角色鎖（Cxx）：<assets.json characterLock.cn 原文>；全程同一張固定角色臉，不換臉、不變臉、五官不漂移、髮型不變。`；EN `CHARACTER LOCK (Cxx): <characterLock.en 原文>; the same fixed character face throughout, no face morph, no identity drift, no face swap, no mid-shot face change.`）；`detailed_description` 必須有固定角色臉身份句（臉部以 `<Picture N>`（`Cxx_FACE.PNG`）與 `<Picture M>`（`Cxx.PNG`）為唯一身份錨定，不突然變臉；EN 同步）。缺任一即 `r-check-prompts.mjs` Z5-G14 FAIL，T-007 生成前也會拒生成。詳見 R-005 角色鎖硬規則。
- **路人／背景人物規則（硬規則，2026-12-24 用戶定；2026-12-27 更新）**：含路人、群眾、店員群、同伴等背景人物的鏡頭，**本鏡 refs 不得包含主角參考圖**，不得與主角鏡共用同一組 refs；不使用主角參考圖的路人鏡 `refs: []`（純文字），同一段仍由 T-007 整段一個 storyboard job 的 `shots[].refs` 逐鏡獨立傳入（只有 T-008 審計後個別問題鏡才單鏡重抽）；每個路人必須有**各自獨立的文字人物描述**（年齡、臉型、髮型、身高體型、衣著顏色款式、配件、舉止），明寫 `ordinary anonymous unrelated faces`、`not resembling any referenced character`，禁止「a queue of plain-clothed people」「staff queue」「crowd」「bystanders」等含糊群體描述；負面詞必須針對性禁止 `background extras cloned from reference faces`、`lead face duplicated on any extra`、`background people resembling C01/C12`、`crowd wearing white aprons copied from character sheets` 等。
- `<Subject N>` 在該鏡內固定不換號；同一張參考圖在同一鏡只掛一個編號。
- 參考圖取捨優先：① 該鏡出場角色 ② 該鏡主要場景（主視角） ③ 產品 `PR01` ④ 關鍵道具 ⑤ 次要道具；沒有已建資產又純文字可生成的鏡頭可 0 張，但仍須寫完整文字錨點。

## 二、H3 官方六段式（順序固定，缺段／改名／重複＝FAIL）

```text
subject_definitions:
summary:
retention_analysis:
detailed_description:
overall_soundscape:
non_diegetic_music:
```

### 2.1 `subject_definitions`

- 第一行寫全局語言：
  - CN：`全局語言：現代標準中文（繁體用語），語速自然、吐字清晰、句尾收乾脆，不誇張舞台腔。`
  - EN：`Global language: Modern Standard Mandarin (Traditional Chinese usage), natural pace, clear articulation, crisp line endings, no theatrical accent.`
- 之後每個主體一行：`<Subject N> 是【身份】，由 <Picture N> 定義：【可核對外型錨點】`；場景寫 `<Picture N> 定住【場景名】的空間布局與光位`。
- **角色鎖行（`Cxx` 角色必加，緊接該主體行）**：CN `角色鎖（C01）：<characterLock.cn 原文>；全程同一張固定角色臉，不換臉、不變臉、五官不漂移、髮型不變。`；EN `CHARACTER LOCK (C01): <characterLock.en 原文>; the same fixed character face throughout, no face morph, no identity drift, no face swap, no mid-shot face change.`。同一角色全片所有鏡逐字一致，不可改寫。`detailed_description` 內再加固定角色臉身份句（臉部以 `<Picture N>`（`C01_FACE.PNG`）與 `<Picture M>`（`C01.PNG`）為唯一身份錨定，全程同一張固定角色臉、不突然變臉；EN `Face identity locked to <Picture N> and <Picture M>; the same fixed character face ... no face morph, no identity drift, no face swap, no mid-shot face change.`）。
- 只寫能畫出來的東西；不寫性格與心理。
- 寫明聲線分配：`<Subject 1>→S1、<Subject 2>→S2`（不同角色不共用 S 編號）。

### 2.2 `summary`

- 以 `[reference generation]` 開頭。
- 先寫「本鏡秒數、1 鏡」，再寫本鏡內容摘要（自然語言，不是分鏡編號的堆疊）。
- 例：`[reference generation] 6.583 秒 1 鏡：店內櫃檯，店員用新產品示範單手操作，最後一句反轉收尾。`

### 2.3 `retention_analysis`

- 每個 `<Subject N>` 至少兩行：
  - `fully_preserved`：不可變錨點（臉型、髮型、膚色、服裝、產品外形與文字）
  - `partially_preserved`：本鏡會變的狀態（汗、衣濕、頭髮亂、產品使用後）；沒有變化也要寫「本鏡無狀態變化」。
- 場景 `<Picture N>` 也要一行 `fully_preserved`。

### 2.4 `detailed_description`

1. 第一句風格句：媒介、機身、焦段、畫幅、色溫、質感、避免什麼。
2. 逐鏡：
   - **本鏡只有 `[Shot 1]`，不帶時間碼**。
   - **不得出現 `[Shot 2]` 或 `At 00:xx.xxx` 時間碼**（一鏡一條；`r-check-prompts.mjs` Z5-G4 會 FAIL）。
   - 順序：參考圖錨定 → 景別角度 → 運鏡 → 光線 → 動作／微表情／肢體 → 台詞 → 環境反應。
3. 台詞格式：
   - CN：`<Subject N>（S1）說，<d>[Mandarin] 台詞原文</d>`
   - EN：`<Subject N> (S1) says, <d>[Mandarin] 台詞原文</d>`
   - 方言：`[Cantonese]`、`[Sichuanese]`…（按 R-003 `dialect`）。
   - 畫外音：CN `<Subject N>（S1，畫外）說`／EN `<Subject N> (S1, off-screen) says`，並寫明嘴唇不開合。
4. **一鏡一主體**：每鏡只寫一個主體（說話者或反應者）；不得出現另一角色 ID 或「兩人／並肩／雙人」；聽者反應另起一鏡。
5. **越肩構圖**：對話鏡寫「越肩構圖，前景邊緣為虛化肩影，焦點落在主體面孔」／`over-the-shoulder framing with a blurred foreground shoulder, focus on the subject's face`。
6. **電影感八要素**（每鏡至少意識到）：動機式運鏡、前景分層、動態交互光（光照到人身上）、人物微動作（先看再動、最後接觸）、動態焦點、動作中段切、空間軸線、聲音設計。
7. **產品使用狀態鎖句（按使用三態分流）**：含產品／關鍵道具的鏡頭先判本鏡屬哪一態（`before_use`／`in_use`／`after_use`，對應 `R-002` `product.usagePhases` 與 P-001 1b.2b），只寫該態的結果導向鎖句並帶量化詞，**三態不得混**：
   - `before_use`（使用前）：「產品單獨、未接線、未插電」——單獨直立／平放、插腳可見、無線材、無插座、單件；負面加「線材、插座、插頭插入」；此鏡不得出現線材或牆插／排插。
   - `in_use`（使用中）：插腳完全沒入牆插／排插、外露金屬 0、零縫隙、接口面朝外、唯一 Type-C 線插入接口、單件（P-001 `inUseDescriptionCN`／`EN`）。
   - `after_use`（使用後）：線另一端受電設備（手機）＋屏幕顯示充電中（閃電符號／百分比／「充電中」）＋屏幕朝上可見＋線走向；負面加「屏幕無充電顯示、無充電符號、電量下降」。
8. **正面禁用誘導詞**：`prong on top`、`upside-down`、`matchstick`、`flame on a stick` 只寫進反向詞。
9. **末鏡主動態結尾**：最後一鏡落在可見的持續狀態（呼吸、滑行、手停在半空…），不寫「靜止定格後黑屏」。
10. **負面約束寫在後段**：用「不得…」句；不另開第七段。
11. 禁止抽象情緒詞（悲傷／憤怒／緊張）——寫可見的身體訊號（指節發白、呼吸急促、退半步）。
12. 不用 `@ImageN`、`<refN>`、`<Image N>`；主語一律 `<Subject N>`。

### 2.5 `overall_soundscape`

只寫本鏡環境音與物理聲，按近、中、遠三層；持續底噪寫「持續」，偶發聲寫「一記／一聲」。

### 2.6 `non_diegetic_music`

寫畫外配樂（樂器、速度、進入與收束）；本片無 BGM → 固定 `N/A`（大小寫一致）。

### 2.7 EN 版規則

- 除 `<d>` 台詞、`<Subject N>`／`<Picture N>` 標籤外，全英文、半角標點。
- 必須以 `subject_definitions:` 開頭；其後第一行 `Global language:`；`[reference generation]` 前綴相同；`fully_preserved` 等 token 相同。
- 與 CN 版同鏡頭、同內容、同台詞；同樣只有 `[Shot 1]`、無時間碼。

## 三、逐鏡 Seedance 八段格式（全中文，只供人核對）

```text
時長：6.583秒
風格：真人實拍電影質感，9:16 豎屏，30fps，ARRI Alexa 35，35mm／50mm定焦，f/1.8–f/2.8，1/48快門，ISO 800，真實皮膚毛孔與布料纖維，非CG非插畫
全局語言：現代標準中文（繁體用語），語速自然、吐字清晰、句尾收乾脆，不誇張舞台腔
參考：@Image1 C01 角色名；@Image2 SC01 場景名；@Image3 PR01 產品名
鏡頭1：運鏡（起點→路徑→終點→速度）；動作與表演（可見身體訊號）；空間與光；台詞：說話人（情緒、語速）「逐字台詞」；聽者反應：…；聲音：近／中／遠音效；鎖鏡：燈光、身份、站位、朝向、機位側
約束：無字幕、無水印、無logo、無時間碼、無畫面文字；不換臉、不換服裝、不改產品包裝、不出現第二件商品
```

硬規則：

- 首行 `時長：` 等於該鏡 `alignedSec`（frames/24，例 6.583 秒）。
- 每鏡只有一條 Seedance 提示詞、只有 `鏡頭1：`（一鏡一條，不分鏡頭 2+）；鏡頭區塊內不寫絕對秒數。
- 台詞逐字照抄，用「」包住；無台詞寫「本鏡無台詞」。
- 表演寫行為，不寫抽象情緒詞。
- 每個 `鏡頭1` 寫清：動機式運鏡、前景分層、動態交互光、微動作、動態焦點、動作中段切、固定軸線、聲音。
- `約束` 補「正常曝光、無膠片濾鏡」。

## 四、全局反向提示詞（CN／EN）

至少包含：

- 畫面類：字幕、水印、logo、品牌字、畫面文字、時間碼、箭頭、數據卡、UI、全息面板、分鏡格線、透視變形、鏡像背面。
- 人物類：換臉、變臉、五官漂移、臉部突變、角色造型漂移、同角色不同臉、髮型變化、`face morph`、`identity drift`、`face swap`、`mid-shot face change`、`facial feature pop`、`character change`、`face suddenly changes`、`different face between shots`、多餘人物、多餘手指、肢體穿模、手遮擋接口或印字、塑料皮膚、過度磨皮、數字人、遊戲 CG、插畫感、3D 渲染；**背景人物類（必加）**：`background extras cloned from reference faces`、`background people resembling C01 or C12`、`lead face duplicated on any extra`、`reference character face reused on passerby`、`crowd wearing white aprons copied from character sheets`、`uniformed crowd copied from character sheet`、`repeated identical faces`、`duplicated faces`、`cloned people`、`background extras wearing KUFEISHA badge`、`random white-apron staff`、`unknown recurring mascot`、`crowd faces copied from <Picture 1>`。
- 產品類：第二件商品、改動產品包裝、新增產品文字、改動接口或配件（按 P-001 調整）。
- 合規類：P-001 `bannedWords` 的英文對應（絕對化用語、未確認規格）。
- P-001 `aiRisks[].negativePrompt` 全部合併進來。

`telaAssets/prompts/np.txt` 用 **EN** 版（逗號分隔）。

## 五、自檢（`r-check-prompts.mjs` 覆蓋大部分）

- 逐鏡：`shots[]` 每鏡 17k+5、A1…／B1… 命名；平均分段每段 ≤32 鏡（已移除 60 秒限制；≤32 鏡＝單一段 A 全片）、切點只在分鏡邊界、無 ≥5 秒下限。
- 六段齊、順序對、段名前無散落文字；EN 以 `subject_definitions:` 開頭後 `Global language:`。
- **只有 `[Shot 1]` 且無時間碼**；不得有 `[Shot 2+]` 或 `At 00:xx.xxx`。
- `<Subject N>`／`<Picture N>` 每鏡一致；`<d>` 成對且含語言標籤。
- `retention_analysis` 覆蓋每個 `<Subject N>` 並帶 `fully_preserved`／`partially_preserved`。
- **背景人物鎖**：含路人／群眾的鏡在 `detailed_description` 加 `Background extras lock:`，逐一列明每個路人的獨立外貌、衣著與位置，並寫「與任何參考角色無關、不得套用主角臉／白圍裙／KUFEISHA 徽章」；同鏡不得重複同一張臉。
- 一鏡一主體、越肩構圖、產品鎖句、鏡尾主動態。
- EN 版無中文（除台詞與標籤）、無全角標點。
- 每鏡 `refs` 0–9 張（圖片；白模 `<Video 1>` 另計 1 支），`<Picture N>` 對得上；無 `<Picture N>` 的鏡 refs 必須為 0；不得出現「四圖參考池」或未使用圖名；同段各鏡 refs 可以不同，T-007 會以同一 storyboard job 的 `shots[].refs` 逐鏡傳入，不再退回逐鏡 job。
- **角色鎖（Z5-G14）**：含 `Cxx` 的鏡 refs 有 `Cxx.PNG`＋`Cxx_FACE.PNG`；`h3.cn`／`h3.en`／`promptFile` 角色鎖行逐字一致且≥5 項臉部錨點、不換臉／不變臉（EN 四個 no face morph／identity drift／face swap／mid-shot face change）；`detailed_description` 有固定角色臉身份句；`np.txt`／`globalNegativePrompt` 含相關負面詞。


## 六、白模預演參考句（`<Video 1>`，2026-12-27 用戶定，v3.12.0 每鏡必寫）

> 來源：`R-004/whitebox/clips/<code>.mp4`（R-004「E. 分鏡白模影片」）；T-007 一采時由 `shotPlanLib` 自動接入該鏡 refs＝TELA `<Video 1>`（影片獨立編號，不佔 9 張圖片名額；圖片仍 `<Picture 1..N>`）。白模 mp4 不寫入 `refs[]`、不進 `telaAssets/refs/`。規範：`D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\references\whitebox-previz.md`。

- 每鏡 `h3.cn`／`h3.en`／`telaAssets/prompts/<code>.txt`／`videoPrompts.json` 必須含一行（同一句全片一致）：
  - EN：`WHITEBOX PREVIZ REFERENCE: <Video 1> is a low-poly gray-box blocking previz for this shot only — follow its camera angle, lens/framing, subject blocking, screen direction and action timing; do NOT copy its clay colors, primitive shapes or lighting; final look comes from <Picture N> references and the description below.`
  - CN：`白模預演參考：<Video 1> 僅為本鏡灰盒走位預演——鏡位、焦段構圖、主體走位、螢幕方向與動作時序一律跟 <Video 1>；不得照抄其白模顏色、幾何造型或燈光；最終質感以 <Picture N> 資產參考與以下描述為準。`
- `telaAssets/prompts/np.txt`＋`globalNegativePrompt` 加：`copying whitebox previz clay colors, gray-box placeholder look, low-poly mannequin shapes, sculpted mannequin body, clay joint doll, previz overlay text`。
- 純文字路人鏡（`refs: []`）同樣有本鏡白模 clip（T 端自動接），白模句照寫；`<Picture N>` 仍只代表該鏡 `refs[]` 圖片順序。