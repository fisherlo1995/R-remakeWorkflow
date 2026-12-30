# 構圖鎖（Step 4）與資產卡（Step 4）規格

本文件是新 R 技能 `R-remakeWorkflow` 專用規格，權威版本以本文件為準；`r-check-script.mjs`、`r-check-storyboard.mjs` 與 `r-check-assets.mjs` 會逐項檢查。

---

## 0. Step 3：劇本＋演出台詞 `script.json`（schema：`z-remake-script.v1`）

- `R-003` **只出劇本**，不出分鏡、不出 `compositionLock`、不出資產提示詞。
- 每鏡欄位：`id`／`startSec`／`endSec`／`scene`／`subject`／`action`／`performance`（必填演出指示：表情、語氣、停頓、手勢、走位、節奏）／`dialogue`／`speaker`／`speakerName`／`tone`／`onScreenText`。
- 頂層有 `selectedBundle` 與 `selectedSummary`（取自 R-002 該版 `oneLine` 總概括）；**R 系列不設台詞審閱版（2026-12-27 最新口徑）**：R-003 寫完時 `approval.status` 保持 `pending`（`pendingReason:"r_series_no_dialogue_pregate"`）即直接入 R-004；R 首輪一采後直接 T-008 逐鏡審計，全 PASS 後完整一采 `master_first.mp4` 交用戶 Gate 1；台詞審閱版只屬 G 技能 Step 1Z。
- `r-check-script.mjs` 驗證 R-002 approved、鏡數／時間碼對帳、台詞對已通過 `dialogueMap.to`、每鏡有演出指示。

---

## 1. Step 4：分鏡 `storyboard.json` 的構圖鎖（compositionLock）

> **先決條件**：`R-003/script.json` 存在且 `r-check-script.mjs` PASS；`approval.status` 可為 `pending`（R 系列不設台詞預審 Gate）或 `approved`。分鏡**沿用原視頻**：鏡號、時間碼、鏡長、景別、運鏡、構圖全部鎖定；**只按用戶已通過的 R-002 版本方案替換內容**（角色／場景／道具／產品／台詞／畫面文字）。

`storyboard.json` schema：`z-remake-storyboard.v1`。

每鏡（`shots[]`）必填：

| 欄位 | 說明 |
|---|---|
| `id` | 原片鏡號（與 `R-001/teardown.json`、`R-002/swapPlan.shotCards[].shot` 一致，如 `S01`） |
| `startSec`／`endSec` | 原片時間碼（秒，與 `swapPlan.shotCards` 誤差 ≤0.02） |
| `shotSize`／`camera` | 景別／運鏡（與 `swapPlan.shotCards[].keep` 完全一致） |
| `compositionLock` | **構圖鎖**（見下） |
| `subject` | 本鏡主體（已替換後，例：`C01 女主`） |
| `scene` | 場景（已替換後，例：`SC01 客廳`） |
| `action` | 已替換後的動作描述 |
| `dialogue` | 台詞（無台詞用 `""`）；有 `dialogueMap.to` 時必須逐字相同 |
| `speaker` | 說話者 ID（有台詞時必填） |
| `assets` | 本鏡引用資產 ID 陣列（可選） |

### `compositionLock` 必填子欄位（`locked: true`）

```json
"compositionLock": {
  "locked": true,
  "shotSize": "特寫",
  "camera": "固定",
  "angle": "平視／正面",
  "subjectPosition": "女主居中，胸部以上特寫，略偏左",
  "layers": { "foreground": "畫面下緣椅背剪影", "midground": "女主面部", "background": "青藍色虛化光斑" },
  "eyeline": "直視鏡頭",
  "negativeSpace": "右上角留白給標題文字",
  "headroom": "頭頂留白約 10%",
  "axis": "180° 軸線：鏡頭在主角前方，不越軸",
  "lens": "85mm 特寫感"
}
```

硬性檢查（`r-check-storyboard.mjs`）：
- 每鏡必須有 `compositionLock` 且 `locked === true`；
- `shotSize`、`camera`、`angle`、`subjectPosition`、`eyeline` 非空；
- `layers` 為非空字串，或 `{foreground, midground, background}` 三項非空；
- `compositionLock.shotSize === shot.shotSize`、`compositionLock.camera === shot.camera`。

---

## 2. Step 4：資產卡 `assets.json`（schema：`z-remake-assets.v1`）

> **只有資產卡需要生成**。角色形象圖一律 **9:16 豎幅全身**，角色設定圖／場景／產品等其餘生成圖一律 **16:9**；提示詞格式沿用 **R-004 資產卡規格**（見 `references/promptSpec.md` 的資產卡段落／`references/promptSpec.md` 的資產卡提示詞規格）。

### 2.0 重點資產原則（硬性，2026-12-23 起）

> **資產圖的目的＝固定角色、場景、產品的核心視覺，不是把所有出場物都生成。**

- 每個 R-002 必須有 `assetGenerationPolicy.generateOnly[]`，只列**重點資產**：主要角色／關鍵店員／核心場景／產品（例：`["C01","C12","SC09","PR01"]`）。
- `R-004/assets.json` 的 `assets[]` **只包含 `generateOnly[]` 所列的核心資產**（＋如適用的必要改動道具）。
- 只出現一個鏡頭的路人、次要場景、原片自帶／不改動的普通道具與特效：**不放入 R-004 assets.json、不生成圖**；只在 `R-002/swapPlan.json` 的 `textOnlyAssets[]`／`textOnlyDressing[]` 及 `R-003` 劇本／`R-004` 分鏡 notes／後續提示詞中，以 `detailedDescription`＋≥3 個 `anchors` 文字固定。
- 例外：若某路人／次要場景經用戶明確指定要生成，才加入 `generateOnly[]`；不可默認全生成。
- `r-check-assets.mjs` 的 Z4-G8 會讀 `../R-002/swapPlan.json` 的 `assetGenerationPolicy.generateOnly[]` 核對：`assets.json` 內需要生成的資產 ID 必須與之完全一致（不可多、不可少）。

### 2.0.1 配色與真實拍攝原則（硬性，2026-12-23 起）

- **視覺分離**：黑色／深色產品不可放在全黑角色＋全黑背景前。場景資產卡與角色資產卡要用白牆、白圍裙等大面積淺色底分離黑色產品；產品雙黑 CMF 只局部用在門口門框、展示貨櫃櫃體、櫃台檯面／層板等點題位置，不全店全黑。提示詞要明確寫背景牆顏色、人物服裝主色與產品對比關係。
- **真實拍攝**：牆插充電器展示充電時，必須係兩片插腳完全插入牆上插座或排插（機身垂直、插腳完全沒入）之後才用 Type-C 線接手機；不可用手拿著機身接線就當充電。角色卡／場景卡／產品卡提示詞要按 `R-002` 已通過的 `usagePhases` 寫實際使用狀態（插牆、拔下、展示插腳分開描述）——`beforeUse` 使用前＝單品未接線未插電、`inUse` 使用中＝插腳完全沒入＋唯一線材、`afterUse` 使用後＝受電端手機屏幕顯示充電中；三態不得混。產品四宮格圖只畫使用前（`beforeUse`）外觀，三態以文字鎖句抄進產品卡供 R-005 按鏡引用。

### 2.0.2 五類完整提示詞與圖生圖規則（硬性，2026-12-24 起）

> **提示詞交付規則（v3.2.9，2026-12-24 用戶明確要求）：完整中文（CN）提示詞只保存在 `assets.json`／`assets.md`／`assets.html`，不在對話中主動發送；只有某個資產生成失敗或報錯時，才在對話中單獨發送該失敗資產的完整中文提示詞（保留 Markdown code block、只發 CN，不連成功資產的提示詞一併發）；除非用戶有實質指令明確要求你發提示詞。**提示詞本身**只存 CN，不列 EN**；反向提示詞按 R-004 規格**併入每條提示詞末尾的「負面：」段**，不另設獨立負面區塊。

`assets.json` 每張需要生成的資產必須有 `promptPack`，按類型分以下五類：

| # | promptPack key | 類型 | 生成方式 | 提示詞規則 |
|---|---|---|---|---|
| 1 | `roleImage` | 角色形象圖 | text_to_image／有參考人像時 image_to_image（原角色圖＋參考人像雙層參考） | 完整角色外觀／服裝／表情／光線描述；輸出 9:16 豎幅全身基礎角色形象圖（頭頂到鞋底完整入鏡），供下一步圖生圖。**有參考人像時只可採其臉型與五官**，必須明寫「保留原髮型／服飾／鬚髮／疤痕等」；`referenceScope:"face_shape_and_features_only"` |
| 2 | `roleSheet` | 角色設定圖 | **image_to_image** | **不得包含任何角色外貌／服裝／身份描述**；只寫嚴格以角色形象圖為唯一依據、保持一致、R-004 16:9 四欄模板（正面全身無頭／側面 90° 無頭／背面全身有頭／右上頭部正面／右下 45° 臉部特寫）、背景光線質感。**無頭頸部規則（v3.13.0，2026-12-31 用戶定，硬性）**：左一／左二無頭但唔係假人台——頸部只保留頸根一小截（約 5cm 短頸，由衣領向上直直一截、垂直直立唔好前伸後仰），自然膚色（同角色面部同膚色）、真實頸部皮膚紋理（毛孔／細紋／淡頸紋）、頸肌線條微現、鎖骨上方淡陰影，頸頂邊緣柔和淡出融入灰背景；負面詞必列：假人台、人體模型、假人、塑膠頸部、膠質頸座、木頸座、模型切口、切口、斷面、血、傷口、長頸、頸部前伸、耳仔、加「左一／左二頸部模糊暈開」；側面左二禁止出現頭／臉／下顎／下巴／喉嚨／耳／頭髮／眼／鼻／嘴／帽／頭飾／耳機。必須 `containsSubjectDescription:false` |
| 3 | `sceneMainView` | 場景主視角 | text_to_image | 完整場景描述、空間布局、配色、光線；16:9 空場景主視角。**若場景內包含產品（如展台上的充電器），必須用 PR01 單件產品參考圖做視覺參考局部生成，確保場景中的產品與 PR01 完全一致，不得只靠文字描述純文生圖。** **2026-12-27 r15 用戶定（只 A／B 兩角位）**：場景走「場景資產新流程」——Space Map → 在 `R-004/whitebox/previz.json` 的 `sets` 建真實尺寸 3D 盒模型 → `node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --clay --out "<branch>\R-004\sceneAssets"` 同源導出 施工圖 `SCxx_PLAN_TOPDOWN.png`（正交俯視，只作布局母版、不入 refs）＋標注圖 `SCxx_PLAN_annot.png`（CAM_A＝俯視圖左上角/西北→右下/東南；CAM_B＝右下角/東南→左上/西北＋站位 marks）＋clay `SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png`（人眼 1.5m、水平、HFOV≈84°、16:9 2048×1152 幾何真值，不入 refs）→ 以 clay A／B 為第一參考圖餵 image_edit 按本行提示詞（`promptPack.sceneMainView`）渲 `refs/SCxx_CAM_A.png`／`refs/SCxx_CAM_B.png` 寫實空景錨圖（16:9、2048×1152、純空景無人物、清晰豎直牆角線、窗只嵌轉角後側牆）→ 寫 `sceneAssetAudit.json` ＋ `sceneAssetAuditCheck.mjs --folder <branch>` exit 0；**只 A／B 兩張入 refs**；wide 主視角→反打 OTS 派生鏈、逐分鏡角度圖一律已廢止**
| 4 | `propOrPetSheet` | 道具或寵物設定圖 | **image_to_image** | 僅用於改動道具或寵物重點資產；**不重述參考圖主體描述**，只寫保持參考圖一致＋設定圖排版。未改動道具仍 text-only 不生成 |
| 5 | `productSheet` | 產品設定圖 | **image_to_image** | **不得包含任何產品外觀／顏色／尺寸／材質／接口／插腳描述**；只寫嚴格以產品參考圖（P-001 產品圖或使用者圖）為唯一依據、保持一致、多視圖排版、背景光線質感。必須 `containsSubjectDescription:false` |

- **場景座向鎖（v3.13.0，2026-12-31 用戶定，硬性）**：`sceneMainView.promptCN` 唔可以只寫「按 clay 幾何」——必須逐件家具／道具寫明座向並同 clay 一致：① 邊件靠邊幅牆（例：電腦桌貼後牆格窗正下方、唔可以貼左／右牆）；② 顯示器／電視／檯面物件「屏幕／正面朝邊個方向、鏡頭見唔見到屏幕」（例：屏幕朝南＝面對鏡頭，必須見到遊戲畫面）；③ 角色坐向／面向（例：坐桌前背對鏡頭面向北打機）；④ 相鄰檯燈／小几／櫃／床位置；⑤ `negativeMerged` 負面詞加相反座向（例：「電腦桌靠左牆，顯示器背對鏡頭」）。**clay 出圖後先自檢**：對照原片／分鏡逐件核對位置與朝向，發現模型貼錯牆（例如 desk／monitor 嵌入牆身）、朝向反轉或懸空，先改 `previz.json`（模型語義見 `T-telaPipeline/references/whitebox-previz.md`）重出 clay，再餵 image_edit；唔好直接用錯 clay 渲圖。`generation.layoutFix` 記低修正內容。
- 角色生成順序：先查之前有沒有指定參考人像 → 有：**只採其臉型與五官**，以原角色圖／原設定＋參考人像做雙層參考，原髮型、服飾、鬚髮、疤痕、飾物、年齡感、姿態、背景全部保留；生成 `roleImage`（9:16 全身）→ `assets_src/<id>-role-image.png`（寫 `generation.userRef`、`referenceScope:"face_shape_and_features_only"`、`editScope`）→ **立即自動**以該圖圖生圖跑 `roleSheet`（R-004 16:9 四欄無頭模板；無頭頸部＝真人短頸一截、自然膚色＋紋理＋鎖骨淡陰影、頸頂柔和淡出，**禁假人台／人體模型／塑膠或木質頸座／切口**，見上面 `roleSheet` 行 v3.13.0 規則；頸部唔可以「模糊暈開」喺負面詞）→ `refs/<refFile>`；沒有：先問用戶提供參考人像，若用戶說「直接生成」則不用參考圖直接生成 `roleImage`，生成後同樣立即自動生成 `roleSheet`。**`roleSheet` 生成後，由正面頭部裁切 `refs/<id>_FACE.PNG`（只裁切、不可 AI 重畫；正面、雙眼完整、無遮擋、中性表情、長邊 ≥512px）並以 `<RichMediaCard>` 發用戶，回填 `faceRef`**。**`roleSheet` 出圖後自檢（2026-12-31 用戶定）**：① 逐格放大頸部睇——有無假人台質感／平切面／木質膠質反光／耳仔或下巴殘影／頸向前伸；② 三個全身格有無多出頭部、帽、耳機；③ 「短頸＋頸頂柔和淡出」寫法比「長頸」穩定，第一版已用短頸寫法；「頸部邊緣柔和淡出」要保留膚色紋理（唔可以寫成朦朧暈開）；④ 唔合格就重出（語義 drift 就退回只用角色形象圖做單一輸入），唔好將唔合格版寫入 `refs/`。全部生成後交用戶確認（`characterApproved=true`）。
- **角色鎖（硬性，v3.7.0）**：每個 `type:"character"` 卡必須有 `characterLock: { cn, en }` 與 `faceRef:"Cxx_FACE.PNG"`；`roleImage.promptCN` 必須包含 `characterLock.cn` 原文。`characterLock.cn`／`en` 各含至少 5 項（建議 8 項）臉部錨點：臉型／劉海髮型／眼眉／鼻／唇／膚色／妝容／年齡；cn 加「不換臉、不變臉」，en 加 `no face morph, no identity drift, no face swap, no mid-shot face change`。Z4-G10 缺任一即 FAIL。
- **角色參考人像只採臉型五官、其餘保留（硬性，v3.11.0，Z4-G11）**：有 `generation.userRef`／`referencePolicy.perCharacter[id]:"user_upload"` 的角色，`generation.referenceScope`／`promptPack.roleImage.referenceScope` 或 `referencePolicy.scope` 必須係 `face_shape_and_features_only`；`roleImage.promptCN` 必須明寫「只採參考圖臉型與五官；保留原髮型／服飾／鬚髮／疤痕等」；`generation.editScope` 寫清只改臉型五官其餘原樣保留。**只採臉型同五官；原有髮型、髮色、髮長、服飾、頭飾、八字鬍／長鬚、疤痕、痣、紋身、年齡感、體型、姿態、道具、背景全部保留**，不得因參考人像而剪短髮、改髮型、剃鬚、去疤、換服裝或重造整套造型（除非用戶明確指定）。`characterLock` 要保留原鬚髮、疤痕、髮型、年齡感等錨點。
- 產品生成：以 `assets_src/PR01-product-ref.png`（從 P-001 產品圖複製）或使用者上傳產品圖作圖生圖輸入 → `promptPack.productSheet` → `refs/<refFile>`。
- `promptPack` 每條包含：`label`／`mode`（`text_to_image` 或 `image_to_image`）／`aspect`（`roleImage` 為 `"9:16"`，其餘為 `"16:9"`）／`promptCN`（**末尾已併入「負面：」段**）／`language:"zh-CN"`／`negativeMerged:true`；圖生圖另需 `inputFile`／`outputFile`／`containsSubjectDescription:false`。**只保存 CN，不設 `promptEN`／`negativeEN`**。

```json
{
  "schema": "z-remake-assets.v1",
  "productSlug": "...",
  "videoSlug": "...",
  "aspect": "16:9",
  "assets": [
    {
      "id": "C01",
      "type": "character",
      "name": "改編後角色名",
      "description": "改編後外觀；來自分鏡與已通過的替換方案",
      "anchors": ["錨點1", "錨點2", "錨點3"],
      "characterLock": {
        "cn": "臉型鵝蛋，空氣劉海長直黑髮，杏眼，鼻樑小巧，唇色淡粉，皮膚白皙，淡妝，二十多歲；全程同一張固定角色臉，不換臉、不變臉、五官不漂移、髮型不變。",
        "en": "oval face shape, airy bangs with long straight black hair, almond eyes, small nose, pale pink lips, fair skin, light makeup, in her twenties; the same fixed character face throughout, no face morph, no identity drift, no face swap, no mid-shot face change."
      },
      "faceRef": "C01_FACE.PNG",
      "promptCN": "…\n負面：文字，水印，品牌標誌，塑料皮膚，過度磨皮，玻璃眼，數字人，遊戲 CG，五官漂移，肢體穿模，多餘手指，場景背景，家具，道具",
      "promptLanguage": "zh-CN",
      "negativeMerged": true,
      "promptPack": {
        "roleImage": { "label": "1. 角色形象圖", "mode": "text_to_image", "outputFile": "assets_src/C01-role-image.png", "aspect": "9:16", "language": "zh-CN", "negativeMerged": true, "promptCN": "…\n負面：文字，水印，品牌標誌，塑料皮膚，過度磨皮，玻璃眼，數字人，遊戲 CG，五官漂移，肢體穿模，多餘手指，場景背景，家具，道具" },
        "roleSheet": { "label": "2. 角色設定圖", "mode": "image_to_image", "inputFile": "assets_src/C01-role-image.png", "outputFile": "refs/C01.PNG", "aspect": "16:9", "containsSubjectDescription": false, "language": "zh-CN", "negativeMerged": true, "promptCN": "…\n負面：文字，水印，品牌標誌，重新設計角色，臉部改變，身份漂移，多餘人物，多餘手指，塑料皮膚，過度磨皮，玻璃眼，數字人，遊戲 CG，五官漂移，肢體穿模，動漫，插畫，3D 渲染，卡通，裁切" }
      },
      "originalRefs": ["R-001/originalAssets/C01_S01.jpg"],
      "changed": true,
      "needGenerate": true,
      "status": "pending",
      "refFile": null,
      "generation": null
    }
  ],
  "userApproval": {
    "status": "pending",
    "characterApproved": false,
    "characterApprovedAt": null,
    "approvedAt": null,
    "note": "",
    "generateAssets": true,
    "generateScope": ["characters", "scenes", "props", "products"]
  }
}
```

### 2.1 資產卡欄位

| 欄位 | 說明 |
|---|---|
| `id` | 沿用 `R-001` cast ID（`C01`／`SC01`／`P01`／`PR01`／`AN01`） |
| `type` | `character`／`scene`／`prop`／`product`／`animal`／`voice`（角色人聲，見 2.6） |
| `name`／`description`／`anchors` | 改編後的名稱、描述、錨點（角色 ≥3 條、未改動道具 ≥3 條） |
| `characterLock` | **角色卡必填**：`{ cn, en }` 固定臉部鎖（8 項臉部錨點＋不換臉／不變臉；EN `no face morph／no identity drift／no face swap／no mid-shot face change`）；全片同角色逐字沿用，不可每鏡改寫 |
| `faceRef` | **角色卡必填**：`Cxx_FACE.PNG` 專用正面臉部錨定參考（位於 `R-004/refs/`，長邊 ≥512px；由原參考圖／已批准角色圖裁切，不可 AI 重畫臉） |
| `promptCN` | 跟 **R-004 資產卡中文提示詞**相同寫法（電影級實拍、真實皮膚紋理、非 CG、無文字水印、16:9 構圖）；**負面提示詞已併入末尾「負面：」段**，不設 EN 或獨立負面欄位；角色取 `roleImage`（內含 `characterLock.cn` 原文）、場景取 `sceneMainView`、產品取 `productSheet` 為主提示詞 |
| `promptPack` | 五類完整中文提示詞容器（見 2.0.2）：角色 `roleImage`＋`roleSheet`；場景 `sceneMainView`；改動道具／寵物 `propOrPetSheet`；產品 `productSheet`；每條 `promptCN` 已包含「負面：」段 |
| `originalRefs` | 指向 `R-001/originalAssets/…`（拆解步驟已抽好的原片資產圖） |
| `changed` | 相對原片是否需要改動（換人／換景／換產品／改動道具＝`true`） |
| `needGenerate` | 是否需要生成圖片（角色／場景＝`true`；**道具只有 `changed=true` 才可以 `true`**） |
| `detailedDescription` | **未改動道具必填**：詳細外觀描述（要寫得足以讓提示詞固定佢） |
| `status` | `pending`（待生成）／`ready`（圖已備）／`text-only`（未改動道具，不需要圖） |
| `refFile` | 生成後的圖檔名（位於 `R-004/refs/`，**一律用資產 ID 命名**，如 `C01.PNG`、`SC09.PNG`、`PR01.PNG`，禁止 `1.PNG` 流水號；`ready` 時必填） |
| `generation` | 生成 lineage（見 2.3） |

### 2.2 道具規則（硬性）

- **道具不需要多**：只有改動／移動了的道具才需要生成（`changed:true` → `needGenerate:true` → 生成 16:9 圖，`status:"ready"`＋`refFile`）。
- **沒有改動的道具不需要生成**：`needGenerate:false`、`status:"text-only"`、提供 `detailedDescription`＋≥3 條 `anchors`；不得有 `generation.baseFile`／`finalFile`。
- **如果全片道具只有產品本體**：`props[]` 只留產品一項；原片自帶的話筒／杯子／車輛／場景陳設／特效全部放 `textOnlyDressing[]` 作文字描述＋錨點，**不進入 R-004 assets.json**（R-004 只放產品卡）。
- `r-check-assets.mjs` Z4-G5 會核對道具規則；Z4-G8 會核對生成範圍不超出 `assetGenerationPolicy.generateOnly[]`。

### 2.3 生成順序與用戶 Gate（硬性）

1. **場景／改動道具自動生成**：提示詞完成後可用 **seedream 5.5** 按 `promptPack.propOrPetSheet` 生成改動道具 16:9 圖，不用等任何 Gate。**場景（2026-12-27 r15 新流程，只 A／B 兩角位）**：不再用 `sceneMainView` 直接文生圖，按以下順序：① Space Map → `R-004/whitebox/previz.json` 的 `sets` 建真實尺寸 3D 盒模型 → ② `node D:\Los-TELA-WebUI-Windows\skills\T-telaPipeline\scripts\whiteboxPreviz.mjs --spec "<branch>\R-004\whitebox\previz.json" --clay --out "<branch>\R-004\sceneAssets"` 同源導出 施工圖 `SCxx_PLAN_TOPDOWN.png`（正交俯視）＋標注圖 `SCxx_PLAN_annot.png`（CAM_A＝左上角/西北→東南、CAM_B＝右下角/東南→西北＋站位 marks）＋clay `SCxx_clay_CAM_A.png`／`SCxx_clay_CAM_B.png`（人眼 1.5m、水平、HFOV≈84°≈20mm、16:9 2048×1152）→ ③ 以 clay A／B 為第一參考圖餵 image_edit，按 `promptPack.sceneMainView` 提示詞渲 `SCxx_CAM_A`／`SCxx_CAM_B` 寫實空景錨圖（16:9、2048×1152、純空景無人物、清晰豎直牆角線、窗在轉角後側牆）→ ④ 寫 `R-004/sceneAssetAudit.json` ＋跑 `sceneAssetAuditCheck.mjs --folder <branch>` exit 0 → **只有 CAM_A／CAM_B 兩張入 `refs/`**（施工圖／標注圖／clay 只作母版、永不入 refs）；一鏡只用自己機位錨圖；空間大到兩角位覆蓋不了 → 拆多個 `SCxx`（每個仍只兩張）；wide→反打 OTS 派生鏈、逐分鏡角度圖、360° 白模視頻、施工圖/clay 各自 AI 生成 已廢止。
2. **產品分流（先查 P-001）**：P-001 分析報告已有產品資產圖 → 直接複製到 `R-004/refs/<refFile>` 使用（`source:"analysis_product_asset"`／`user_supplied_final`），不得再生成；只有產品圖 → 用 seedream 5.5 按 `promptPack.productSheet` 圖生圖自動生成 16:9 產品設定圖；P-001 兩樣都無 → 先不要生成，先問用戶提供產品圖片或產品資產圖。
3. **角色分流**：先查之前有沒有指定參考人像 → 有：**只採其臉型與五官**，以原角色圖／原設定＋參考人像做雙層參考，原髮型、髮色、服飾、頭飾、八字鬍／長鬚、疤痕、痣、紋身、年齡感、體型、姿態、道具、背景、構圖全部保留；生成 `generation.baseFile`（9:16 全身，寫 `userRef`、`referenceScope:"face_shape_and_features_only"`、`editScope`），**生成後立即自動**以該圖圖生圖生成 `generation.finalFile`（R-004 16:9 四欄無頭模板，= `refs/<refFile>`）；沒有：先問用戶提供參考人像，若用戶回覆「直接生成」則不用參考圖直接生成 `baseFile`，生成後同樣立即自動生成 `roleSheet`。**角色形象圖與角色設定圖之間不要停等通過。** 角色設定圖完成後，立即裁切 `refs/<id>_FACE.PNG`（正面臉部、只裁切不重畫、長邊 ≥512px）並回填 `faceRef`，用 `<RichMediaCard>` 發圖。禁止因參考人像而剪短髮、改髮型、剃鬚、去疤、換服裝或重造整套造型（除非用戶明確指定）。
4. **全部生成後發圖確認**：每張圖生成後立即發圖；全部資產圖生成後交用戶確認角色卡／整體資產卡；用戶明確通過後寫 `userApproval.characterApproved=true`、`characterApprovedAt`、`status="character_approved"`。
5. **整體通過**後寫 `"status": "approved"`、`"approvedAt": "…"`、`"note": "用戶於 … 通過角色卡及整體資產卡"`。
6. 未有用戶通過，不得把 `characterApproved` 或 `status` 寫成 approved／true；`r-check-assets.mjs` Z4-G6／Z4-G7 會擋。

### 2.4 生成 lineage（`generation`）

- 角色（有參考人像時）：`{ "userRef": "assets_src/c01-user-ref.png", "referenceScope": "face_shape_and_features_only", "mode": "user_ref_face_features_only", "editScope": "只採用參考圖嘅臉型與五官；原髮型／服飾／鬚髮／疤痕等一律保留", "baseFile": "assets_src/C01-role-image.png", "finalFile": "refs/C01.PNG", "aspect": "16:9", "roleImageAspect": "9:16", "sheetMode": "image_to_image" }`
- 場景：`{ "mode": "main_view_direct", "model": "seedream 5.5", "finalFile": "refs/SC01.PNG", "aspect": "16:9" }`
- 改動道具／寵物：`{ "mode": "image_to_image", "inputFile": "assets_src/<id>-ref.png", "finalFile": "refs/P01.PNG", "aspect": "16:9" }`
- 產品：分析報告有資產圖 → `{ "mode": "user_supplied_final", "inputFile": "assets_src/PR01-product-sheet.png", "finalFile": "refs/PR01.PNG", "aspect": "16:9" }`；只有產品圖 → `{ "mode": "image_to_image", "model": "seedream 5.5", "inputFile": "assets_src/PR01-product-ref.png", "finalFile": "refs/PR01.PNG", "aspect": "16:9" }`
- 角色形象圖（`baseFile`）必須 **9:16 豎幅全身**，角色設定圖（`finalFile`）及場景／產品／道具圖必須 **16:9**（`r-check-assets.mjs` 會讀 PNG／JPEG 尺寸核對，容忍 2%）。

### 2.5 檔案位置

```
R-004/
├── assets.md／assets.json／assets.html   ← 資產卡＋提示詞（人讀／機讀／HTML）
├── assets_src/                           ← 用戶上傳參考圖、第一步基礎角色圖、參考人聲（<id>-voice-ref.*）
├── audio/                                ← 角色人聲（voice）音頻（VO01_voice.wav…；refFile）
└── refs/                                 ← 生成好的 16:9 資產圖＋角色臉部錨定參考（以資產 ID 命名：C01.PNG、C01_FACE.PNG、C12.PNG、SC09.PNG、PR01.PNG…；Step 5 會複製去 R-005/telaAssets/refs/）
```

### 2.6 角色人聲（Voice）資產（`type:"voice"`，v3.5.0）

固定每個**有台詞**角色的音色；**必須綁定角色 ID（`characterId`），一角色一條（`VO01`→`C01`）**。無台詞角色不收。人聲卡只交音頻，不生成圖。

| 欄位 | 必填 | 說明 |
|---|---|---|
| `id` | ✓ | `VO01`… 與角色一一對應 |
| `type` | ✓ | `"voice"` |
| `characterId`／`characterName` | ✓ | 綁定的角色卡 ID（必須存在）與名稱 |
| `description` | ✓ | 一句音色總述（性別＋年齡感＋音色質感） |
| `anchors` | ✓ | 音色錨點 3–5 條（音高／音色質感／語速／口音／情緒基線／說話習慣） |
| `voicePromptCN` | ✓ | 人聲提示詞（CN only，結構：性別＋年齡感＋音高＋音色質感＋語速＋口音＋情緒基線＋說話習慣＋「在安靜室內以自然語氣說：『sampleLine』」＋「單一說話人，無背景音樂，無音效，無混響，吐字清晰」） |
| `promptPack.voiceSample` | ✓ | `{ mode:"text_to_audio"｜"audio_to_audio", promptCN }`（只 CN，不設 promptEN／negativeEN） |
| `sampleLine` | ✓ | 該角色在 R-003 的第一句台詞 |
| `voiceSource` | ✓ | `user_upload`（有參考人聲）／`ai_direct_generate`（用戶說「直接生成」） |
| `status`／`refFile`／`finalFile` | ✓ | `ready`；`audio/VOxx_voice.wav` |
| `generation` | ✓ | `{ tool, promptRef:"voicePromptCN", inputRef?, voiceSource }` |

**生成分流（與角色參考人像同理）**：

1. 先查有沒有參考人聲（用戶上傳音頻，放 `assets_src/<id>-voice-ref.*`）。
2. 有 → `audio_to_audio_plus`：`audio_reference_url_list:[該參考音頻]`，prompt 用 `@音频1` 引用該音色並照 `voicePromptCN`；`voiceSource:"user_upload"`、`generation.tool:"audio_to_audio_plus"`。
3. 沒有 → **先問用戶上傳參考人聲**；用戶明確回覆「直接生成」才用 `text_to_audio_plus`（prompt＝`voicePromptCN`）；`voiceSource:"ai_direct_generate"`、`generation.tool:"text_to_audio_plus"`。用戶未回覆不得擅自生成。
4. 音頻交付用 `present_files`（不是 `<RichMediaCard>`）。
5. 質量門：`r-check-assets.mjs` G3／G6 的 voice 分支＋**Z4-G9**（`characterId` 存在、一對一、R-003 有台詞 speaker 全有對應人聲卡）。

