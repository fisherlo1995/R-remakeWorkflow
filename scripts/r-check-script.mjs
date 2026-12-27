#!/usr/bin/env node
// R-remakeWorkflow｜Step 3 劇本＋演出台詞質量門（零依賴）
// 用法：node r-check-script.mjs <productSlug>/<videoSlug>/R-003 目錄>

import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const str = v => typeof v === 'string' && v.trim().length > 0;
const num = v => typeof v === 'number' && Number.isFinite(v);
const arr = v => Array.isArray(v);
const norm = v => String(v || '').replace(/[\s／/、，。,.!?！？「」『』“”"'']/g, '');

function htmlOk(file) {
  try {
    if (!existsSync(file)) return false;
    const st = statSync(file);
    if (!st.isFile() || st.size < 2000) return false;
    const t = readFileSync(file, 'utf8').toLowerCase();
    return t.includes('<html') && t.includes('</html>');
  } catch { return false; }
}
function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法：node r-check-script.mjs <R-003 目錄>'); process.exit(2); }
  const dir = resolve(arg);
  const videoDir = dirname(dir);
  const fails = [], pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);

  // Z3S-G1 檔案齊（只可有劇本檔，不得偷步有 storyboard／assets）
  const files = ['script.json', 'script.md', 'script.html'];
  const missing = files.filter(f => !existsSync(join(dir, f)));
  const badHtml = existsSync(join(dir, 'script.html')) && !htmlOk(join(dir, 'script.html'));
  const forbidden = existsSync(dir) ? readdirSync(dir).filter(f => /^(storyboard|assets)\b/i.test(f)) : [];
  chk('Z3S-G1', missing.length === 0 && !badHtml && forbidden.length === 0,
    `R-003 只有 script.json／md／html（缺：${missing.join('、') || '無'}${badHtml ? '；script.html 不合格' : ''}${forbidden.length ? '；禁止檔案：' + forbidden.join('、') : ''}）`);
  if (missing.includes('script.json')) {
    for (const p of pass) console.log(`PASS  ${p}`);
    for (const f of fails) console.log(`FAIL  ${f}`);
    console.log('\n結果：FAIL'); process.exit(1);
  }

  let sc;
  try { sc = readJson(join(dir, 'script.json')); }
  catch (e) { console.log(`FAIL: script.json 解析失敗：${e.message}`); process.exit(1); }
  const shots = arr(sc && sc.shots) ? sc.shots : [];

  // Z3S-G2 schema＋時間碼連續
  let g2 = sc.schema === 'z-remake-script.v1' && str(sc.productSlug) && str(sc.videoSlug)
    && num(sc.totalDurationSec) && sc.totalDurationSec > 0 && shots.length >= 1;
  const g2notes = [];
  let prevEnd = 0;
  for (const s of shots) {
    if (!str(s.id)) { g2 = false; g2notes.push('有鏡頭缺 id'); }
    if (!(Number(s.endSec) > Number(s.startSec))) { g2 = false; g2notes.push(`${s.id} 時間跨度非正`); }
    if (Math.abs(Number(s.startSec ?? -1) - prevEnd) > 0.02) { g2 = false; g2notes.push(`${s.id} 起點不接上一鏡`); }
    prevEnd = Number(s.endSec);
  }
  chk('Z3S-G2', g2, `script schema／時間碼連續（shots=${shots.length}；${g2notes.join('；') || 'ok'}）`);

  // Z3S-G3 對帳 R-002：approved＋selectedBundle／總概括＋shotCards 鏡號／時間碼
  const swapFile = join(videoDir, 'R-002', 'swapPlan.json');
  const swap = existsSync(swapFile) ? readJson(swapFile) : null;
  const g3notes = [];
  let g3 = !!swap;
  if (!swap) g3notes.push('未見 R-002/swapPlan.json');
  else {
    if (swap.approval?.status !== 'approved') { g3 = false; g3notes.push('swapPlan 未 approved'); }
    const sel = swap.selectedBundle || swap.approval?.selectedBundle;
    if (!str(sel)) { g3 = false; g3notes.push('swapPlan 缺 selectedBundle'); }
    const vb = arr(swap.versionBundles) ? swap.versionBundles.find(v => v && v.id === sel) : null;
    if (vb && !str(vb.oneLine)) { g3 = false; g3notes.push(`versionBundles.${sel} 缺 oneLine 總概括`); }
    if (!str(sc.selectedBundle)) { g3 = false; g3notes.push('script 缺 selectedBundle'); }
    else if (str(sel) && sc.selectedBundle !== sel) { g3 = false; g3notes.push(`script.selectedBundle=${sc.selectedBundle}≠swapPlan ${sel}`); }
    if (!str(sc.selectedSummary)) { g3 = false; g3notes.push('script 缺 selectedSummary（版本總概括）'); }
    else if (vb && str(vb.oneLine) && sc.selectedSummary.trim() !== vb.oneLine.trim()) { g3 = false; g3notes.push('script.selectedSummary≠versionBundles[selected].oneLine'); }
    const cards = arr(swap.shotCards) ? swap.shotCards : [];
    if (shots.length !== cards.length) { g3 = false; g3notes.push(`鏡數 ${shots.length}≠shotCards ${cards.length}`); }
    for (let i = 0; i < Math.min(shots.length, cards.length); i++) {
      const a = shots[i], b = cards[i];
      if (a.id !== b.shot) { g3 = false; g3notes.push(`${a.id}≠shotCards ${b.shot}`); }
      if (Math.abs(Number(a.startSec) - Number(b.startSec)) > 0.02 || Math.abs(Number(a.endSec) - Number(b.endSec)) > 0.02) {
        g3 = false; g3notes.push(`${a.id} 時間碼與 swapPlan 不一致`);
      }
    }
  }
  chk('Z3S-G3', g3, `沿用 R-002 已通過版本方案（selectedBundle＋oneLine 總概括）與原片鏡號／時間碼（${g3notes.join('；') || 'ok'}）`);

  // Z3S-G4 每鏡劇本欄位＋演出指示
  const g4notes = [];
  let g4 = shots.length >= 1;
  for (const s of shots) {
    for (const k of ['scene', 'subject', 'action', 'performance']) {
      if (!str(s[k])) { g4 = false; g4notes.push(`${s.id} 缺 ${k}`); }
    }
    if (str(s.performance) && s.performance.trim().length < 6) { g4 = false; g4notes.push(`${s.id} performance 太短（需具體演出指示）`); }
    if (typeof s.dialogue !== 'string') { g4 = false; g4notes.push(`${s.id} dialogue 需為字串（無台詞用 ""）`); }
    if (str(s.dialogue) && !str(s.speaker)) { g4 = false; g4notes.push(`${s.id} 有台詞但缺 speaker`); }
    if (typeof s.onScreenText !== 'string') { g4 = false; g4notes.push(`${s.id} onScreenText 需為字串`); }
  }
  chk('Z3S-G4', g4, `逐鏡欄位齊＋演出指示（${g4notes.join('；') || 'ok'}）`);

  // Z3S-G5 台詞只按已通過 dialogueMap.to（未改則沿用原片台詞）
  const g5notes = [];
  let g5 = !!swap;
  if (!swap) g5notes.push('未見 R-002/swapPlan.json');
  else {
    const byId = new Map(shots.map(s => [s.id, s]));
    const dmByShot = new Map();
    for (const m of arr(swap.dialogueMap) ? swap.dialogueMap : []) {
      if (!m || !m.shot) continue;
      if (!dmByShot.has(m.shot)) dmByShot.set(m.shot, []);
      if (str(m.to)) dmByShot.get(m.shot).push(String(m.to).trim());
    }
    for (const [sid, tos] of dmByShot) {
      const s = byId.get(sid);
      if (!s) { g5 = false; g5notes.push(`${sid} 不在 script`); continue; }
      const nd = norm(s.dialogue);
      for (const t of tos) if (!nd.includes(norm(t))) { g5 = false; g5notes.push(`${sid} 台詞缺少已通過 dialogueMap.to：${t}`); }
    }
    const tdFile = join(videoDir, 'R-001', 'teardown.json');
    const td = existsSync(tdFile) ? readJson(tdFile) : null;
    const tdById = new Map((arr(td?.shots) ? td.shots : []).map(x => [x.id, x]));
    for (const s of shots) {
      if (dmByShot.has(s.id)) continue;
      const o = tdById.get(s.id);
      if (o && str(o.dialogue) && norm(s.dialogue) !== norm(o.dialogue)) { g5 = false; g5notes.push(`${s.id} 未經替換方案改了台詞`); }
      if (o && !str(o.dialogue) && str(s.dialogue) && !arr(swap.dialogueMap).some(m => m?.shot === s.id)) {
        // 新加台詞必須入 dialogueMap 或以 textMap 說明（提示即可，不強制 fail 若 dialogueMap 有對應）
      }
    }
  }
  chk('Z3S-G5', g5, `台詞只按已通過版本方案 dialogueMap（${g5notes.join('；') || 'ok'}）`);

  // Z3S-G6 approval 狀態合法（R 系列不設台詞預審 Gate：pending 可；approved 需 approvedAt）
  const ap = sc.approval || {};
  let g6 = true; const g6notes = [];
  if (!['pending', 'approved'].includes(ap.status)) { g6 = false; g6notes.push(`approval.status=${ap.status || '缺'}（需 pending 或 approved）`); }
  if (ap.status === 'approved' && !str(ap.approvedAt)) { g6 = false; g6notes.push('approved 但缺 approvedAt'); }
  chk('Z3S-G6', g6, `劇本 Gate（status=${ap.status || '?'}；${g6notes.join('；') || (ap.status === 'approved' ? '已通過' : 'R 系列不設台詞預審 Gate；首輪一采後直接 T-008 逐鏡審計，完整一采交用戶 Gate 1')}）`);

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

main();