> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-001 視頻拆解輸出模板

## 一、`teardown.md` 模板

```markdown
# R-001 爆款拆解報告｜【videoSlug】

- 來源：<原始鏈接>
- 標題：<title>　作者：<author>　時長：<durationSec> 秒　比例：<aspect>　解析度：<resolution>
- 生成了什麼：<live／ai／mixed／3d／code／unknown>
- 拆解工具：rea-video（rea/）＋ 人工看圖核對

## 0. 摘要
- 一句話爆點：
- 核心公式：Hook → 痛點 → 展示 → 反轉 → CTA
- 鏡數：N　平均鏡長：X 秒
- 最高風險不可照搬項：

## 1. 爆款結構時間軸
| 段 | 名稱 | 起止 | 作用 | 描述 |
| --- | --- | --- | --- | --- |
| P1 | Hook | 0–3s | 抓注意 | |

## 2. 逐鏡表
| 鏡 | 起止 | 秒 | 景別 | 運鏡 | 畫面 | 動作 | 台詞 | 說話人 | 畫面文字 | 音效 | 生成方式 | 轉場 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | 0–1.2 | 1.2 | 特寫 | 推近 | | | | | | | live | 硬切 |

## 3. 台詞逐字稿
| 時間 | 說話人 | 台詞（逐字） | 語氣 | 方言／口音 |
| --- | --- | --- | --- | --- |

## 4. 角色／場景／道具／產品
| ID | 類型 | 名稱 | 描述（具體到能畫） | 出場鏡 |
| --- | --- | --- | --- | --- |
| C01 | character | | | S01 |
| SC01 | scene | | | |
| P01 | prop | | | |
| PR01 | product | | | |

## 5. 包裝
- 字幕：
- 花字／標題：
- 貼紙／圖形：
- 備註：

## 6. 聲音
- 人聲：
- BGM：
- 音效：

## 7. 可複製 DNA
1. …

## 8. 不可照搬
1. …

## 9. 待確認
- …
```

## 二、`teardown.json` schema（`z002-teardown.v1`）

```json
{
  "schema": "z002-teardown.v1",
  "source": {
    "url": "", "awemeId": "", "videoSlug": "",
    "title": "", "author": "",
    "durationSec": 0, "aspect": "9:16", "resolution": "",
    "stats": { "likes": 0, "comments": 0, "shares": 0, "collects": 0 }
  },
  "summary": { "hook": "", "formula": "", "productionMode": "", "aiShare": "" },
  "structure": [
    { "id": "P1", "name": "Hook", "startSec": 0, "endSec": 3, "role": "抓注意", "description": "" }
  ],
  "shots": [
    {
      "id": "S01", "startSec": 0, "endSec": 1.2, "durationSec": 1.2,
      "shotSize": "", "camera": "", "visual": "", "action": "",
      "dialogue": "", "speaker": "", "onScreenText": "",
      "sfx": "", "production": "live", "transition": "硬切"
    }
  ],
  "dialogue": [
    { "startSec": 0, "endSec": 1.2, "speaker": "", "text": "", "tone": "", "dialect": "" }
  ],
  "cast": [
    { "id": "C01", "type": "character", "name": "", "description": "", "shots": ["S01"] }
  ],
  "packaging": { "subtitles": "", "styledText": "", "stickers": "", "notes": "" },
  "audio": { "voice": "", "bgm": "", "bgmBpm": 0, "sfx": [""] },
  "dna": ["..."],
  "doNotCopy": ["..."],
  "pending": ["..."]
}
```

### 欄位約束（`r-teardown.mjs check` 會查）

- `source.durationSec` > 0；`source.videoSlug` 非空。
- `shots` ≥1；每鏡有 `id`、`startSec`、`endSec`、`visual`、`production`；`production` ∈ `live` / `ai` / `mixed` / `3d` / `code` / `unknown`；`durationSec` 與 `endSec - startSec` 差 ≤0.05。
- 鏡頭時間連續（相鄰差 ≤0.15 秒），首鏡 `startSec` ≈ 0，末鏡 `endSec` ≈ `durationSec`（±0.6 秒）。
- `structure` ≥1，首段由 0 起、末段到 `durationSec`（±0.6 秒）。
- `cast` ≥1，每項有 `id`、`type`（`character`／`scene`／`prop`／`product`／`animal`）、`name`、`description`。
- `dna` ≥3；`doNotCopy` ≥1；`pending` 是陣列。
- `source/source.mp4` 必須存在且 ≥1KB（視頻已下載到本地），`rea/` 目錄亦要存在。
- `teardown.html` 必須存在（見 `references/htmlReport.md`）。

## 三、`teardown.html`（必做）

按 `references/htmlReport.md` 產出單檔離線 HTML：`<header>`（R-001 視頻拆解＋標題／作者／videoSlug／日期）、`<video controls playsinline src="source/source.mp4"></video>`（本地視頻）、摘要、結構時間軸、逐鏡表、台詞逐字稿、cast、包裝、聲音、DNA、不可照搬、待確認。≥2KB，內容與 `teardown.md`／`teardown.json` 一致；質量門 Z2-G7 會檢查。