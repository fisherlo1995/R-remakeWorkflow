#!/usr/bin/env node
// R-remakeWorkflow：檢查 R 系列五步流水線狀態並給出下一步建議（零依賴）
// 用法：node r-status.mjs <Projects>/<productSlug>/<videoSlug>（或 <Projects>/<productSlug>）

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const NEXT = {
  'P-001': '用 P-productAnalysis 完成產品分解（productDecomposition.md＋productReport.html）',
  'R-001': 'Step 1 拆解＋原片資產提取：r-teardown.mjs（resolve→download→decompose→check）→ 寫 teardown.md/json/html → r-extract-assets.mjs 抽原片角色／場景／道具圖 → sync',
  'R-002': 'Step 2 替換方案：寫 swapPlan.md/json/html＋完整版本方案（每版有 oneLine 總概括）＋推薦 → 交用戶選擇／說「通過」寫 approval=approved＋selectedBundle → r-check-swap.mjs → sync',
  'R-003': 'Step 3 劇本＋演出台詞：只寫 script.json/md/html（無分鏡／無資產提示詞）→ r-check-script.mjs → 直接進 Step 4（不再在此等台詞通過；台詞審閱移至 T-007 一采之後：一采完成不做 T-008 審計 → 合成 master_first → 發 MP4＋逐鏡台詞表 → 用戶修改）',
  'R-004': 'Step 4 分鏡＋資產卡：寫 storyboard.*（compositionLock）＋assets.* 提示詞 → r-check-storyboard＋r-check-assets --prompts-only → 問用戶索取參考影像（上傳或 AI 直接生成）→ 角色卡生成→用戶通過→其餘資產卡 → r-check-assets → sync',
  'R-005': 'Step 5 提示詞＋TELA assets：寫 videoPrompts.json/html、h3Prompts.md/html、telaAssets/（segments.json＋prompts＋refs）＋優化記錄 → r-check-prompts.mjs → sync',
  'T-007': 'T-telaPipeline：讀 R-005/telaAssets 做分段 storyboard 生成。Z 首輪一采＝台詞審閱版（不做 T-008 審計）：一采完成 → shotConcat --stage first --segment all --skipAuditGate → 發 master_first.mp4＋逐鏡台詞表 → 等用戶修改／通過；通過後寫 script.approval=approved → 回 T-008 審計 → Gate 1 → 二采 → Gate 2 → 超分 → Gate 3',
  'T-008': 'T-telaPipeline：逐鏡逐幀審計（聯繫表＋zoom crop＋18 類 QC）',
  'T-009': 'T-telaPipeline：BGM＋混音＋封面＋發布文案（後期；發布用 S-socialPublish）',
  DONE: '全部完成：可交付 T-007/master_upscale.mp4、封面與 BGM 報告',
};

const has = (dir, ...files) => files.filter(f => existsSync(join(dir, f)));
const htmlOk = f => {
  try {
    const st = statSync(f);
    if (st.size < 2000) return false;
    const t = readFileSync(f, 'utf8').toLowerCase();
    return t.includes('<html') && t.includes('</html>');
  } catch { return false; }
};
const readJson = f => { try { return JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } };

function stepStatus(videoDir, step, productDir) {
  if (step === 'P-001') {
    const base = join(productDir, 'P-001');
    if (!existsSync(base)) return { state: 'missing', note: '未做' };
    const ok = existsSync(join(base, 'productDecomposition.md')) || readdirSync(base).some(n => /^productDecompositionV\d+\.md$/.test(n));
    const html = existsSync(join(base, 'productReport.html')) || readdirSync(base).some(n => /^productReportV\d+\.html$/.test(n));
    if (ok && html) return { state: 'done', note: '產品分解已備' };
    return { state: ok || html ? 'partial' : 'missing', note: '未完成產品分解' };
  }
  if (step === 'T-007' || step === 'T-008' || step === 'T-009') {
    const f = { 'T-007': 'report.html', 'T-008': 'auditReport.html', 'T-009': 'bgmCoverReport.html' }[step];
    const p = join(videoDir, step, f);
    return existsSync(p) ? { state: 'done', note: `${f} 已存在` } : { state: 'missing', note: `未有 ${step}/${f}` };
  }
  const dir = join(videoDir, step);
  if (!existsSync(dir)) return { state: 'missing', note: '未做' };
  if (step === 'R-001') {
    const hit = has(dir, 'teardown.json', 'teardown.md', 'teardown.html').length;
    const src = existsSync(join(dir, 'source', 'source.mp4')) && statSync(join(dir, 'source', 'source.mp4')).size >= 1024;
    const oa = existsSync(join(dir, 'originalAssets.json'));
    if (hit === 3 && src && oa) return { state: 'done', note: '拆解＋原片資產圖已備' };
    return { state: 'partial', note: `缺：${[hit < 3 && 'teardown 三件套', !src && 'source/source.mp4', !oa && 'originalAssets.json'].filter(Boolean).join('、')}` };
  }
  if (step === 'R-002') {
    const need = ['swapPlan.json', 'swapPlan.md', 'swapPlan.html'];
    if (need.some(f => !existsSync(join(dir, f)))) return { state: 'partial', note: `缺 ${need.filter(f => !existsSync(join(dir, f))).join('、')}` };
    const plan = readJson(join(dir, 'swapPlan.json'));
    if (plan?.approval?.status !== 'approved') return { state: 'partial', note: '替換方案已備；等用戶選擇／說「通過」寫入 approval' };
    return { state: 'done', note: '替換方案已通過（approval=approved）' };
  }
  if (step === 'R-003') {
    const need = ['script.json', 'script.md', 'script.html'];
    const miss = need.filter(f => !existsSync(join(dir, f)));
    if (miss.length) return { state: 'partial', note: `缺 ${miss.join('、')}` };
    const sc = readJson(join(dir, 'script.json'));
    // 台詞審閱已移至 T-007 一采之後：script 齊（pending 可）即當呢步完成，可進 Step 4
    if (sc?.approval?.status === 'approved') return { state: 'done', note: '劇本＋演出台詞已通過（script approval=approved）' };
    if (['pending', undefined].includes(sc?.approval?.status)) return { state: 'done', note: '劇本＋演出台詞已備（台詞審閱移至 T-007 一采後：一采完成不審計，發 MP4＋逐鏡台詞）' };
    return { state: 'partial', note: `script.approval.status=${sc?.approval?.status} 無效（需 pending 或 approved）` };
  }
  if (step === 'R-004') {
    const need = ['storyboard.json', 'storyboard.md', 'storyboard.html', 'assets.json', 'assets.md', 'assets.html'];
    const miss = need.filter(f => !existsSync(join(dir, f)));
    if (miss.length) return { state: 'partial', note: `缺 ${miss.join('、')}` };
    const a = readJson(join(dir, 'assets.json'));
    const ua = a?.userApproval || {};
    if (ua.status !== 'approved') {
      const mode = a?.referencePolicy?.mode || 'pending';
      return { state: 'partial', note: `分鏡＋資產提示詞已備；參考影像=${mode}；角色卡 Gate characterApproved=${ua.characterApproved === true}，status=${ua.status || '缺'}` };
    }
    return { state: 'done', note: '分鏡＋資產卡＋用戶通過已備' };
  }
  if (step === 'R-005') {
    const need = ['videoPrompts.json', 'h3Prompts.md', 'telaAssets/segments.json', 'optimizationReport.html'];
    const miss = need.filter(f => !existsSync(join(dir, f)));
    if (miss.length) return { state: 'partial', note: `缺 ${miss.join('、')}` };
    if (!htmlOk(join(dir, 'optimizationReport.html'))) return { state: 'partial', note: 'optimizationReport.html 不合格' };
    return { state: 'done', note: '提示詞＋TELA assets 已備' };
  }
  return { state: 'missing', note: '' };
}

function findRoot(dir) {
  let p = resolve(dir);
  for (let i = 0; i < 8; i++) {
    if (existsSync(join(p, '.git'))) return p;
    const up = resolve(p, '..');
    if (up === p) break;
    p = up;
  }
  return null;
}

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法：node r-status.mjs <Projects>/<productSlug>/<videoSlug>'); process.exit(2); }
  const target = resolve(arg);
  let productDir = target, videoDir = target;
  // 如果傳 product 目錄（有 P-001 但無 R-001），找其下唯一的 videoSlug
  const children = existsSync(target) ? readdirSync(target, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name) : [];
  if (existsSync(join(target, 'P-001')) && !existsSync(join(target, 'R-001')) && !existsSync(join(target, 'R-002'))) {
    const vids = children.filter(n => !/^T-00\d$/.test(n) && !n.startsWith('.'));
    if (vids.length === 1) { videoDir = join(target, vids[0]); console.log(`\n（自動進入 video：${vids[0]}）`); }
  } else {
    productDir = resolve(target, '..');
    if (!existsSync(join(productDir, 'P-001'))) productDir = resolve(target, '..');
  }
  const steps = ['P-001', 'R-001', 'R-002', 'R-003', 'R-004', 'R-005', 'T-007', 'T-008', 'T-009'];
  console.log(`\n📁 ${videoDir}`);
  let next = 'DONE';
  for (const s of steps) {
    const st = stepStatus(videoDir, s, productDir);
    const icon = st.state === 'done' ? '✅' : st.state === 'partial' ? '🟡' : '⬜';
    console.log(`${icon} ${s}：${st.note}`);
    if (next === 'DONE' && st.state !== 'done') next = s;
  }
  console.log(`\n👉 下一步：${next} — ${NEXT[next]}`);
  const root = findRoot(videoDir);
  if (root) {
    try {
      const dirty = execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }).trim();
      if (dirty) console.log('\n⚠ GitHub 同步：有未 commit 變更 → 執行 node R-remakeWorkflow/scripts/r-sync.mjs sync --path <productSlug>/<videoSlug>/<步驟目錄>');
    } catch { /* ignore */ }
  }
}

main();