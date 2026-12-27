> ℹ️ 本檔沿用自舊 R 技能參考資料；新流程步驟目錄以 `SKILL.md` 為準：R-001 拆解｜R-002 替換方案（完整版本方案＋總概括 Gate）｜R-003 劇本＋演出台詞（唔設台詞預審 Gate；R 首輪一采後直接 T-008 審計，全 PASS 後完整一采交用戶 Gate 1）｜R-004 分鏡＋資產卡提示詞→進入 Step 4 按提示詞自動用 seedream 5.5 生成場景／改動道具／角色形象圖＋角色設定圖（形象圖後立即自動圖生圖生成 R-004 設定圖）；產品先查 P-001：有產品資產圖直接用、只有產品圖才生成、都無先問用戶；角色無指定參考人像先問用戶，說「直接生成」就不用參考圖直接生成｜R-005 提示詞＋TELA assets。

# R-005 輸出模板

## 1. `optimizationLog.json`（`z005-optimization-log.v2`，逐鏡）

```json
{
  "schema": "z005-optimization-log.v2",
  "mode": "perShot",
  "productSlug": "",
  "videoSlug": "",
  "generatedAt": "YYYY-MM-DD",
  "dimensionsChecked": ["realism", "cinematic", "dialogue", "dialect", "dialogueFlow", "physics", "productConsistency", "compliance"],
  "externalSkillsUsed": [],
  "findings": [
    {
      "id": "F01",
      "dimension": "realism",
      "severity": "medium",
      "code": "A5",
      "shotId": "S05",
      "issue": "風格句沒有皮膚紋理，人物偏塑膠感",
      "fix": "風格句補真實皮膚紋理、毛孔、細絨毛；負向詞補 plastic skin",
      "status": "fixed"
    }
  ],
  "changes": [
    {
      "id": "C01",
      "dimension": "realism",
      "code": "A5",
      "shotId": "S05",
      "before": "……",
      "after": "……",
      "reason": "……"
    }
  ],
  "summary": { "findings": 1, "fixed": 1, "unchanged": 0 }
}
```

`severity` ∈ `high`／`medium`／`low`；`status` ∈ `fixed`／`kept`／`wontfix`。`code`＝A1、A2…／B1…（與 `shots[]` 對應）。

## 2. `optimizationLog.md` 模板

```markdown
# R-005 提示詞優化紀錄

- 影片：<videoSlug>｜鏡數 N（A 段 x 鏡／B 段 y 鏡）｜日期
- 檢查維度：D1 真人感、D2 電影感、D3 台詞、D4 方言、D5 對話、D6 物理、D7 產品一致、D8 合規
- 外部 SKILL：
- 總結：findings N；已修 N；保留 N

| 代碼 | 維度 | 段 | 鏡 code | shotId | 問題 | 改法 | 狀態 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | realism | A | A5 | S05 | | | fixed |

## 主要改動（before → after）
### C01｜realism｜A5 S05
- 改前：…
- 改後：…
- 原因：…
```

## 3. `promptDiff.md` 模板

```markdown
# R-005 逐鏡提示詞 diff（R-004 → R-005）

## A5（prompts/A5.txt）
```diff
- …
+ …
```
```

用 `diff -u R-004/telaAssets/prompts/A5.txt R-005/telaAssets/prompts/A5.txt` 直接產生每鏡的 diff（沒有改動就寫「無改動」）；一鏡一條、只有 `[Shot 1]`、無時間碼。

## 4. `githubDelivery.json`

```json
{
  "schema": "z005-github-delivery.v1",
  "repo": "owner/repo",
  "branch": "main",
  "target": "<videoSlug>/R-005",
  "commit": "abc1234",
  "url": "https://github.com/owner/repo/tree/main/<videoSlug>/R-005",
  "files": 12,
  "pushedAt": "YYYY-MM-DDTHH:mm:ssZ"
}
```

## 5. 複檢

```bash
node R-remakeWorkflow/scripts/r-check-prompts.mjs <productSlug>/<videoSlug>/R-005
node R-remakeWorkflow/scripts/r-sync.mjs sync --path <productSlug>/<videoSlug>/R-005 --message "R-005 提示詞＋telaAssets"
```