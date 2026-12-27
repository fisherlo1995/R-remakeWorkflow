> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-002 替換分析（替換方案）輸出模板

## 一、`swapPlan.md` 模板

```markdown
# R-002 替換方案｜【videoSlug】→【我的產品】

- 產品：<產品名>（PR01）
- 參考視頻：<videoSlug>（總長 <totalDurationSec> 秒，<N> 鏡）
- 店舖：<店名／定位>
- 日期：YYYY-MM-DD

## 0. 摘要
- 保留：全部鏡頭結構不變（N 鏡、總長 X 秒）
- 換了：角色 N 個、場景 N 個、道具 N 個、台詞 N 句
- 動作適配：same N／adapt N／drop N
- 資產生成（重點資產原則）：只生成 N 項 16:9 資產卡（例：C01 記者、C12 店員、SC09 店鋪、PR01 產品）；其餘路人／場景／道具只寫文字＋錨點
- 最大風險：

## 0.5 方案版本（只選一個版本；A／B／C／ABC 四個完整版本＋明確推薦）
| 版本 | 名稱 | 推薦 | 一句話 | 改什麼（逐項具體寫） | 為什麼 |
| --- | --- | --- | --- | --- | --- |

> 交給用戶時只展示這張表＋一個明確推薦；`options[]` 細項只作對照，不要叫用戶逐組選。用戶回「<版本> 版本，通過」才寫 approved。

## 1. 保留鎖
- 總時長：X 秒
- 鏡號：S01…SN
- 鎖定項：鏡號／時間碼／鏡長／景別／運鏡／剪輯節奏／段結構／轉場
- 聲明：R-004／R-005 不得改動上述項目

## 2. 角色替換
| 原 | 新角色 | 身份 | 外貌 | 服裝 | 語氣 | 與產品／店舖關係 | 對應人群 | 理由 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 3. 場景替換
| 原 | 新場景 | 位置 | 佈局 | 光線 | 陳設 | 理由 |
| --- | --- | --- | --- | --- | --- | --- |

## 4. 道具替換
| 原 | 新道具 | 描述 | 理由 |
| --- | --- | --- | --- |

## 5. 產品替換與動作適配
- 原產品 → 我的產品（PR01），引用 P-001 錨點與使用狀態
- 使用狀態必看：…
| 鏡 | 原動作 | 判定 | 新動作 | 為什麼 |
| --- | --- | --- | --- | --- |

## 6. 台詞替換
| 鏡 | 原句（僅對照） | 新句 | 原字數 | 新字數 | 語氣 | 方言 | 備註 |
| --- | --- | --- | --- | --- | --- | --- | --- |

## 7. 畫面文字替換
| 鏡 | 原文字 | 新文字 | 備註 |
| --- | --- | --- | --- |

## 8. 逐鏡改編卡
| 鏡 | 起止 | 保留（景別／運鏡） | 主體 | 場景 | 道具 | 產品 | 動作 | 台詞 | 備註 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 9. 風險與待確認
- 風險：
- 待確認：
```

## 二、`swapPlan.json` schema（`z003-swap-plan.v1`）

```json
{
  "schema": "z003-swap-plan.v1",
  "productSlug": "",
  "videoSlug": "",
  "generatedAt": "YYYY-MM-DD",
  "selectedBundle": "A",
  "versionBundles": [
    { "id": "A", "name": "A 版本｜…", "recommended": true, "selected": true, "oneLine": "…", "changes": { "structure": "…", "cast": "…", "scenes": "…", "props": "…", "productAction": "…", "dialogue": "…", "onScreenText": "…", "endingCta": "…" }, "why": "…" }
  ],
  "assetGenerationPolicy": {
    "principle": "資產圖的目的＝固定角色、場景、產品核心視覺；只生成重點資產，其餘文字＋錨點",
    "generateOnly": ["C01", "C12", "SC09", "PR01"],
    "generateAssets": [{ "id": "C01", "type": "character", "name": "…", "aspect": "16:9" }],
    "textOnlyAssets": ["C02", "SC01"],
    "textOnlyDressing": ["P01"],
    "rules": ["…"]
  },
  "shop": {
    "name": "", "positioning": "", "tone": "", "audience": "",
    "priceBand": "", "scenes": [], "staff": [], "props": [], "cta": ""
  },
  "keepLock": {
    "totalDurationSec": 0,
    "shotIds": ["S01"],
    "locked": ["鏡號", "時間碼", "鏡長", "景別", "運鏡", "剪輯節奏", "段結構", "轉場"],
    "statement": ""
  },
  "characters": [
    {
      "fromId": "C01", "toId": "C01", "name": "", "identity": "",
      "appearance": "", "wardrobe": "", "tone": "", "relation": "",
      "audience": "A1", "reason": ""
    }
  ],
  "scenes": [
    {
      "fromId": "SC01", "toId": "SC01", "name": "", "place": "",
      "layout": "", "light": "", "props": "", "reason": ""
    }
  ],
  "props": [
    { "fromId": "P01", "toId": "P01", "name": "", "description": "", "reason": "" }
  ],
  "product": {
    "from": "", "to": "PR01", "name": "",
    "anchorsRef": "P-001/productDecomposition.md#1b",
    "usageStates": [""],
    "usagePhases": { "beforeUse": "", "inUse": "", "afterUse": "" },
    "actionAdaptations": [
      { "shot": "S01", "source": "", "status": "same", "now": "", "why": "" }
    ]
  },
  "dialogueMap": [
    {
      "shot": "S01", "from": "", "to": "",
      "charCountFrom": 0, "charCountTo": 0,
      "tone": "", "dialect": "", "note": ""
    }
  ],
  "textMap": [
    { "shot": "S01", "from": "", "to": "", "note": "" }
  ],
  "shotCards": [
    {
      "shot": "S01", "startSec": 0, "endSec": 0,
      "keep": { "shotSize": "", "camera": "", "durationSec": 0 },
      "subject": "", "scene": "", "props": [], "product": "PR01",
      "action": "", "dialogue": "", "onScreenText": "", "notes": ""
    }
  ],
  "risks": [""],
  "pending": [""],
  "approval": {
    "status": "approved",
    "approvedAt": "YYYY-MM-DDTHH:mm:ss+08:00",
    "note": "用戶明確說『通過』的原文或摘要"
  }
}
```

> **用戶確認 Gate**：剛完成 swapPlan 時 `approval` 可先寫 `null`；**必須先把方案與可調整選項交給用戶選擇／確認**，用戶只說要調整時保持 `null` 並回改 R-002。只有用戶明確說「通過／確認」才寫入 `approval.status = "approved"`、`approvedAt`、`note`，重新同步 Projects；R-004 只接受 `approval.status === "approved"` 的 swapPlan。

### 欄位約束（`r-check-swap.mjs` 會查）

- `keepLock.shotIds` 非空、`statement` 非空、`totalDurationSec` > 0。
- `shotCards` 與 `keepLock.shotIds` 同長同序；每張 `subject`／`scene`／`action` 非空；`dialogue` 可為空字串但鍵必須存在；`keep.shotSize`／`keep.camera` 非空。
- 若本目錄上一層存在 `R-001/teardown.json`：`shotCards[i].startSec/endSec` 必須與 R-001 的 `shots[i]` 一致（差 ≤0.01）。
- `characters`／`scenes`／`props` 各 ≥1，欄位齊。
- `product.to` 非空；`actionAdaptations` ≥1，`status` ∈ `same`／`adapt`／`drop`。
- 每張 `shotCards` 的非空 `dialogue` 都有對應 `dialogueMap`（`shot` 相同、`to` 非空）。
- `risks`／`pending` 為陣列。