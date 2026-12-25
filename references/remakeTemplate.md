> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：Z-001 拆解｜Z-002 替換方案（完整版本方案＋總概括 Gate）｜Z-003 劇本＋演出台詞（唔設 Gate；台詞審閱移至 T 首輪一采後）｜Z-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 T-004 設定圖）；產品先查 T-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜Z-005 提示詞＋TELA assets。

# Z-004 改編生成輸出模板（電影式逐鏡版）

## 1. `script.md`

```markdown
# Z-004 改編劇本｜【videoSlug】｜【產品名】

- 總時長：63.792 秒｜9:16｜24 鏡｜2 段（A：A1–A12、B：B1–B12；每段 <60 秒）
- 鎖定：鏡號／時間碼／鏡長／景別／運鏡＝Z-003 keepLock

## A 段（0–30.125 秒；A1–A12；對齊 31.542 秒）
### S01（A1）｜00:00.000–00:06.583｜特寫｜推近
- 場景：SC01 店內櫃檯
- 畫面：…
- 動作：…
- 台詞：C01 店員：「…」（粵語）
- 音效：…
- 畫面文字：（無）

### S02（A2）｜…
…

## B 段（30.125–63.792 秒；B1–B12）
…
```

## 2. `storyboard.json`

```json
{
  "schema": "z004-storyboard.v1",
  "productSlug": "",
  "videoSlug": "",
  "aspect": "9:16",
  "totalDurationSec": 63.792,
  "shots": [
    {
      "id": "S01", "code": "A1", "segment": "A",
      "startSec": 0, "endSec": 6.583, "durationSec": 6.583,
      "frames": 158, "alignedSec": 6.583,
      "shotSize": "特寫", "camera": "推近",
      "scene": "SC01", "subjects": ["C01"], "props": ["P01"], "product": "PR01",
      "action": "", "performance": "",
      "dialogue": "", "speaker": "C01",
      "onScreenText": "", "sfx": "", "transition": "硬切",
      "firstFrame": "", "lastFrame": ""
    }
  ]
}
```

> `code`／`segment`／`frames`／`alignedSec` 可按 Step 4 計算後回填；`id`／`startSec`／`endSec`／`shotSize`／`camera` 必須與 Z-003 一致。

## 3. `assets.md` ＋ `assets.json`

```markdown
# Z-004 資產卡

## C01 店員小美（character）
- 外觀錨點：…
- 參考圖：refs/C01.PNG
### 中文提示詞（CN，負面詞已併入末尾「負面：」段）
```
…
```
> 只交 CN；不列 EN，不另設獨立負面區塊。

## SC01 店內櫃檯（scene）
…

## P01 收銀台（prop）
…

## PR01 我的產品（product）
- 外觀錨點（照抄 T-001 immutable）：…
- 使用狀態鎖句（CN／EN）：…

## 缺口清單
- （無 / 列 missing 的資產與建議補法）
```

```json
{
  "schema": "z004-assets.v3",
  "userApproval": {
    "status": "approved",
    "approvedAt": "YYYY-MM-DDTHH:mm:ss+08:00",
    "note": "用戶確認劇本／分鏡／資產卡通過原文或摘要",
    "generateAssets": true,
    "generateScope": ["characters", "scenes"],
    "generationNote": "用戶回答是否需要生成資產的原文或摘要"
  },
  "assets": [
    {
      "id": "C01", "type": "character", "name": "店員小美",
      "anchors": ["…"],
      "promptCN": "…\n負面：文字，水印，品牌標誌，塑料皮膚，過度磨皮，多餘手指…",
      "refFile": "C01.PNG", "status": "ready", "source": "generated",
      "generation": {
        "userRef": "assets_src/C01_user_ref.png",
        "baseFile": "assets_src/C01_base_v1.png",
        "finalFile": "telaAssets/refs/C01.PNG",
        "basePrompt": "用戶圖作參考＋角色 prompt（第一步）",
        "sheetPrompt": "以 baseFile 為參考生成角色設定圖（第二步）",
        "attempts": 1,
        "generatedAt": "YYYY-MM-DDTHH:mm:ss+08:00"
      }
    },
    {
      "id": "SC01", "type": "scene", "name": "店內角落",
      "anchors": ["…"], "sceneAnchors": ["…"],
      "promptCN": "…\n負面：文字，水印，品牌標誌，塑料皮膚，過度磨皮，多餘手指…",
      "refFile": "SC01.PNG", "status": "ready", "source": "generated",
      "generation": {
        "mode": "main_view_direct",
        "finalFile": "telaAssets/refs/SC01.PNG",
        "prompt": "主視角實拍空景 prompt",
        "attempts": 1,
        "generatedAt": "YYYY-MM-DDTHH:mm:ss+08:00"
      }
    }
  ]
}
```

`type` ∈ `character`／`scene`／`prop`／`product`／`animal`；`status` ∈ `ready`／`missing`；`source` ∈ `user`／`existing`／`generated`／`missing`。
`userApproval` 必填：`status:"approved"`、`approvedAt`、`note`、`generateAssets`（布林）；未經用戶同意生成的角色不可有 `generation` 或 `source:"generated"`；角色 `refFile` 必須指向第二步生成的角色設定圖，不可指向 `assets_src/` 基礎圖。

## 4. `videoPrompts.json`（逐鏡）

```json
{
  "schema": "z004-video-prompts.v2",
  "mode": "perShot",
  "productSlug": "",
  "videoSlug": "",
  "aspect": "9:16",
  "totalDurationSec": 63.792,
  "shots": [
    {
      "code": "A1", "shotId": "S01", "segment": "A",
      "startSec": 0, "endSec": 6.583,
      "frames": 158, "alignedSec": 6.583, "durationSec": 6.583,
      "content": "本鏡內容摘要…",
      "dialogueFlow": ["台詞 1"],
      "refs": ["C01.PNG", "SC01.PNG", "P01.PNG"],
      "seedance": "時長：6.583秒\n風格：…\n全局語言：…\n參考：…\n鏡頭1：…\n約束：…",
      "h3": {
        "cn": "subject_definitions:\n全局語言：…\n…\nsummary:\n[reference generation] 6.583 秒 1 鏡：…\nretention_analysis:\n…\ndetailed_description:\n…[Shot 1] …\noverall_soundscape:\n…\nnon_diegetic_music:\nN/A",
        "en": "subject_definitions:\nGlobal language: …\n…\nsummary:\n[reference generation] 6.583 seconds, 1 shot: …\nretention_analysis:\n…\ndetailed_description:\n…[Shot 1] …\noverall_soundscape:\n…\nnon_diegetic_music:\nN/A"
      }
    }
  ],
  "segments": [
    {
      "id": "A", "segId": "A",
      "shotCodes": ["A1", "A2"],
      "shotIds": ["S01", "S02"],
      "startSec": 0, "endSec": 30.125,
      "frames": 757, "alignedSec": 31.542,
      "content": "A 段摘要…（供舊工具相容）",
      "dialogueFlow": []
    }
  ],
  "globalNegativePrompt": { "cn": "…", "en": "…" }
}
```

> 逐鏡 H3 提示詞只有 `[Shot 1]`、無 `At 00:xx.xxx`；`seedance` 首行 `時長：<alignedSec>秒`；`refs` 1–9。

## 5. `telaAssets/segments.json`（逐鏡 v2）

```json
{
  "schema": "z004-tela-assets.v2",
  "mode": "perShot",
  "productSlug": "",
  "videoSlug": "",
  "aspect": "9:16",
  "totalDurationSec": 63.792,
  "fps": 24,
  "negativePromptFile": "prompts/np.txt",
  "globalNegativePrompt": { "cn": "…", "en": "…" },
  "shots": [
    {
      "code": "A1", "shotId": "S01", "segment": "A", "orderInSegment": 1,
      "startSec": 0, "endSec": 6.583, "timelineDurationSec": 6.583,
      "frames": 158, "alignedSec": 6.583, "durationSec": 6.583,
      "promptFile": "prompts/A1.txt",
      "negativePromptFile": "prompts/np.txt",
      "refs": ["C01.PNG", "SC01.PNG", "P01.PNG"]
    }
  ],
  "segments": [
    {
      "id": "A", "segId": "A",
      "shotCodes": ["A1", "A2"],
      "shotIds": ["S01", "S02"],
      "startSec": 0, "endSec": 30.125,
      "frames": 757, "alignedSec": 31.542, "durationSec": 31.542
    }
  ],
  "pool": [
    { "file": "C01.PNG", "assetId": "C01", "name": "店員小美", "type": "character", "status": "ready" }
  ]
}
```

### 檔案對應

| 鏡 | prompt 檔 |
| --- | --- |
| A1（A 段第 1 鏡） | `prompts/A1.txt` |
| A2 | `prompts/A2.txt` |
| B1（B 段第 1 鏡） | `prompts/B1.txt` |
| … | `<段字母><段內序號>.txt` |

- `prompts/*.txt` 內是 **逐鏡 H3 EN** 提示詞全文（只有 `[Shot 1]`、無時間碼）。
- `prompts/np.txt` 是 **全局反向提示詞 EN**。
- `refs/` 檔名 = `pool[].file`，**一律用資產 ID**（`C01.PNG`、`C12.PNG`、`SC09.PNG`、`PR01.PNG`…，不用 `1.PNG` 流水號）；每鏡 `refs` 的順序就是該鏡 `<Picture 1..K>` 的順序。
- 每段 `segments[]` 的 `frames` 必須 `< 1440`（<60 秒）；由 T-007 平均分段演算法按分鏡邊界切出（最少段數、先最小化最大段長再最小化平方和、無 ≥5 秒下限）。

## 6. 質量門

```bash
node R-remakeWorkflow/scripts/r-check-prompts.mjs <productSlug>/<videoSlug>/Z-005
```

> 【場景資產圖 16:9＋自動生成＋審計閘門鐵律（2026-12-26 用戶定；T 技能、R 技能、R 技能全部適用）】1) 所有場景圖（場景資產圖：施工圖、wide 主視角、每張反打圖）一律 16:9 橫式（2048×1152）生成，不得用 9:16 直式裁切圖當場景錨圖；9:16 影片鏡頭生成時，16:9 錨圖只作 <Picture N> 參考（不加 --firstFrame）。2) 場景圖由管線自動生成：T-004／Z-004 依「施工圖（室內＝微縮模型圖／戶外＝鳥瞰俯視圖）→ wide 主視角 → 反打圖」同源 image-to-image 自動產出，不必等用戶手動出圖。3) 場景圖生成後必須進行審計：逐張寫入 sceneAssetAudit.json（T 系列：<branch>/T-006/telaAssets/sceneAssetAudit.json；R 系列：<branch>/Z-004/sceneAssetAudit.json），逐項核 16:9、純空景無人物、牆面幾何（反打圖必須畫出兩面牆的豎直牆角線；窗等側牆構件只嵌在所屬側牆上、斜向透視，絕不與床頭牆／主牆共面）、家具位置（床頭櫃貼床頭不漂到床尾）、壁燈亮、牆插空、道具齊、180° 對應；全部 PASS 才可寫入 refs 並進 T-005／T-007／Z-005；任何 FAIL → 自動重生該圖再審。4) 審計硬閘：node skills/videoSkills/t4-assetExtraction/scripts/sceneAssetAuditCheck.mjs --folder <branch>（exit 0 才可入 refs／進下一階段）。
