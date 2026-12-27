> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-005 提示詞優化維度（D1–D8）

每條 finding 都要指向 `segId` 與 `shotId`，`dimension` 只用以下代號。

| 代號 | `dimension` 值 | 名稱 |
| --- | --- | --- |
| D1 | `realism` | 真人感 |
| D2 | `cinematic` | 電影感 |
| D3 | `dialogue` | 台詞逐字 |
| D4 | `dialect` | 方言 |
| D5 | `dialogueFlow` | 對話 |
| D6 | `physics` | 物理規則 |
| D7 | `productConsistency` | 產品一致 |
| D8 | `compliance` | 合規與平台 |

---

## D1 真人感（realism）

**檢查**（每段 `detailed_description` 與風格句）

- [ ] 風格句有寫皮膚質感（毛孔、細絨毛、油脂反光）與布料纖維
- [ ] 有自然不對稱與微瑕疵（不對稱嘴角、一側頭髮翹起）
- [ ] 眼神有濕潤反光與清晰焦點；會眨眼；呼吸起伏可見
- [ ] 手部：五指、指甲、關節、握持時手指壓痕
- [ ] 負向詞有 `plastic skin / airbrushed / waxy / CG / 3D render / digital human`
- [ ] 沒有「完美對稱」「無瑕肌膚」「電影級磨皮」這類反真人描述

**補句詞庫（CN）**

> 真實皮膚紋理，毛孔與細絨毛可見，自然不對稱與微小瑕疵，眼神有濕潤反光並保持焦點，說話時自然眨眼與呼吸起伏，手指關節與壓痕清楚，非CG、非塑料皮膚、非過度磨皮。

**補句詞庫（EN）**

> realistic skin texture with visible pores and fine peach fuzz, natural asymmetry and small imperfections, moist eye catchlights and steady focus, natural blinking and breathing, visible knuckles and fingertip pressure, not CG, not plastic skin, not airbrushed.

**負向詞**：`plastic skin, airbrushed skin, waxy skin, porcelain doll, digital human, uncanny valley, CG character, 3D render, illustration, over-smoothed`

---

## D2 電影感（cinematic）

**檢查**（每鏡）

- [ ] 運鏡有動機（為什麼推／為什麼跟），不是「鏡頭晃動」式炫技
- [ ] 有前景分層（前景虛化遮擋）或空間層次（前中後景）
- [ ] 有動態交互光（光斑／陰影落在人物與場景上，而不是平光）
- [ ] 有微動作（先看再動、先吸氣再開口、手指先摸到再按）
- [ ] 有動態焦點或焦點轉移
- [ ] 切點在動作中段（cut on action）
- [ ] 對話鏡有 180° 軸線意識（同側／越肩）
- [ ] 有聲音設計（環境音＋物理聲）
- [ ] 沒有「慢動作」「濾鏡感」「鏡頭旋轉」等空洞詞

**補句詞庫（CN）**

> 前景有一層虛化的遮擋物（門框／杯沿）形成景深；側後方自然光形成動態光斑，隨人物動作在臉頰與肩膀滑動；人物先吸氣、視線先到，手才動作；焦點由前景轉到主體眼睛。

**補句詞庫（EN）**

> a soft blurred foreground occluder frames the shot; a motivated side-back light casts moving highlights across the cheek and shoulder; the subject inhales and glances before the hand moves; focus racks from foreground to the eyes.

**刪除**：`camera shakes wildly`, `slow motion`, `cinematic filter`, `lens flare spam`

---

## D3 台詞逐字（dialogue）

**檢查**

- [ ] 每個 `<d>…</d>` 的文字 === R-003 `dialogueMap` 的 `to`（一字不差）
- [ ] 每個 `<d>` 有語言標籤：`[Mandarin]`／`[Cantonese]`／`[Sichuanese]`／`[English]`…
- [ ] 說話人標對：`<Subject N>（S1）說`／`<Subject N> (S1) says`
- [ ] 畫外音有寫「畫外」／`off-screen`，並寫嘴唇不開合
- [ ] `<d>` 成對，無嵌套
- [ ] 有寫口型：CN「嘴唇動作與台詞節奏一致」／EN `lip movement matches the line`
- [ ] 沒有把台詞寫進 `summary` 或 `retention_analysis`

**修法**：直接照 R-003 `dialogueMap.to` 複製；不要自行改錯字、加語氣詞、改順序。

---

## D4 方言（dialect）

**檢查**

- [ ] 原片是方言（粵語／川話／東北話／台灣腔…）→ 提示詞的語言標籤是對應方言，不是一慨 `[Mandarin]`
- [ ] 台詞保留方言口語詞（粵語：唔／係／嘅／咗／啲／睇／揸；川話：巴適／要得／啥子）
- [ ] 語氣描述有寫方言語感（不是「標準普通話」）
- [ ] 全局語言句有寫口音：`全局語言：地道粵語（廣東話）…`／`Global language: authentic Cantonese…`
- [ ] 沒有把方言詞「翻譯」成普通話書面語

**修法示例**

| 改前 | 改後 |
| --- | --- |
| `全局語言：現代標準中文…` | `全局語言：地道粵語（廣東話），自然語速、口語化、句尾收乾脆…` |
| `<d>[Mandarin] 這個插得很穩</d>` | `<d>[Cantonese] 呢個插得好穩</d>` |

---

## D5 對話（dialogueFlow）

**檢查**

- [ ] 一鏡只有一個說話人（同鏡不得出現兩個 `<d>` 由不同人說）
- [ ] 聽者反應寫成下一鏡（或同鏡「不開口」的肢體反應），不搶說話人的鏡
- [ ] 對話鏡有越肩構圖（`over-the-shoulder framing`）
- [ ] 無台詞的鏡沒有硬加台詞
- [ ] 問→答的順序與 R-003 `dialogueMap` 一致
- [ ] 有寫「其他人閉嘴／不開口」的約束（多人同框時）

**修法**：若同鏡出現兩人對話 → 刪掉非說話者的 `<d>`，改成「聽者不開口，只點頭／挑眉」；不要新增或拆鏡。

---

## D6 物理規則（physics）

**檢查**

- [ ] 每個接觸動作有寫「接觸面」與「接觸結果」（手落在哪、產品貼在哪、有沒有空隙）
- [ ] 有重量與支撐（放在桌面就寫桌面；拿在手裡就寫手指握持）
- [ ] 有陰影／倒影／反射（產品在桌面上的影子、金屬反光）
- [ ] 有因果順序（先按 → 再亮；先插 → 再亮燈）
- [ ] 沒有穿模、懸空、漂浮、多餘肢體
- [ ] 液體／粉末／煙霧（如有）有寫地心引力方向

**補句詞庫（EN）**

> firm contact with the surface, a soft shadow directly beneath, zero gap; the body rests on the palm with visible fingertip pressure; the indicator lights up only after the press.

**負向詞**：`floating, levitating, clipping, intersecting geometry, gravity-defying, extra limbs, wrong shadow`

---

## D7 產品一致（productConsistency）

**檢查**

- [ ] 每段 `subject_definitions` 有 `<Subject PR01>` 並連 `<Picture N>`
- [ ] 每段 `retention_analysis` 有 `fully_preserved` 列 P-001 `immutable` 錨點
- [ ] 每個含產品的鏡頭有「使用狀態鎖句」，且按本鏡階段只寫對應一態（`before_use` 單品未接線未插電／`in_use` 插腳沒入＋單線／`after_use` 受電端屏幕顯示充電中，對應 P-001 `usagePhases` 與 R-002 `product.usagePhases`）；三態不混
- [ ] 每段 `np.txt` 已合併 P-001 全部 `aiRisks[].negativePrompt`
- [ ] 有寫「單件」「只此一件」／`single unit only`
- [ ] 沒有正面誘導詞（`prong on top`、`upside-down`、`extra cable`）
- [ ] 產品的接口／按鈕／文字位置每鏡一致

**修法**：把 P-001 錨點一字不差貼進 `fully_preserved` 與對應鏡頭；把 `aiRisks[].prevention` 的鎖句補進該鏡。

---

## D8 合規與平台（compliance）

**檢查**

- [ ] 台詞、畫面文字、提示詞中無 P-001 `bannedWords`（第一／唯一／最／頂級／100%／保證／永不／國家級…）
- [ ] 無未確認的規格宣稱（瓦數、快充、認證、醫療功效）
- [ ] 負向詞必有：`text, subtitle, watermark, logo, timestamp, arrows`（除 R-004 `textMap` 指定要的畫面文字外）
- [ ] 無原視頻品牌／商標／角色名
- [ ] 無「教師、醫生、專家」等未授權身份背書
- [ ] 無醫療／療效對比（治療前後）

**修法**：直接刪；或改成可證事實（例「30W」→ 只寫「快充」並註 `[待確認]`）。

---

## 外部 SKILL 加掛規則

若環境中出現以下名稱／描述的 SKILL，先讀並按其檢查表跑一次，再回來本檔：

- 「真人感」「realism」「human feel」→ D1
- 「電影感」「cinematic」「film look」→ D2
- 「台詞」「口型」「lip sync」→ D3／D5
- 「方言」「dialect」「粵語」→ D4
- 「對話」「conversation」「dialogue」→ D5

外部 SKILL 的每條 finding 用同一 schema 寫進 `optimizationLog.json`，`source` 填該 SKILL 名；`externalSkillsUsed` 記下名字列表。