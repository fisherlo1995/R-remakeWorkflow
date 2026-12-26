#!/usr/bin/env node
// R-remakeWorkflow｜Step 4 分鏡（構圖鎖）質量門（零依賴）
// 用法：node r-check-storyboard.mjs <productSlug>/<videoSlug>/R-004 目錄>

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const str = v => typeof v === 'string' && v.trim().length > 0;
const num = v => typeof v === 'number' && Number.isFinite(v);
const arr = v => Array.isArray(v);

function htmlOk(file) {
  try {
    if (!existsSync(file)) return false;
    const st = statSync(file);
    if (!st.isFile() || st.size < 2000) return false;
    const t = readFileSync(file, 'utf8').toLowerCase();
    return t.includes('<html') && t.includes('</html>');
  } catch { return false; }
}

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法：node r-check-storyboard.mjs <R-004 目錄>'); process.exit(2); }
  const dir = resolve(arg);
  const fails = [], pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);

  // Z3-G1 檔案齊（文檔＋HTML）＋R-003 劇本已 approved
  const files = ['storyboard.json', 'storyboard.md', 'storyboard.html'];
  const missing = files.filter(f => !existsSync(join(dir, f)));
  const htmlMissing = ['storyboard.html'].filter(f => existsSync(join(dir, f)) && !htmlOk(join(dir, f)));
  chk('Z3-G1', missing.length === 0 && htmlMissing.length === 0,
    `R-004 分鏡檔案齊（缺：${[...missing, ...htmlMissing].join('、') || '無'}）`);
  if (missing.includes('storyboard.json')) { for (const p of pass) console.log(`PASS  ${p}`); for (const f of fails) console.log(`FAIL  ${f}`); console.log('\n結果：FAIL'); process.exit(1); }

  // Z3-G0 先驗：R-003 劇本已備（台詞審閱移至 V-007 一采之後：R-003 可為 pending「待一采台詞審閱」，approved 亦可）
  const scriptFile = join(dirname(dir), 'R-003', 'script.json');
  let sc = null;
  try { sc = existsSync(scriptFile) ? JSON.parse(readFileSync(scriptFile, 'utf8').replace(/^\uFEFF/, '')) : null; } catch {}
  const scShotById = new Map((arr(sc?.shots) ? sc.shots : []).map(x => [x.id, x]));
  const g0Status = sc?.approval?.status || '';
  const g0Ok = !!sc && ['pending', 'approved'].includes(g0Status) && (g0Status !== 'approved' || str(sc.approval?.approvedAt));
  chk('Z3-G0', g0Ok,
    `R-003 劇本已備（${sc ? `status=${g0Status || '?'}` : '未見 script.json'}；台詞審閱移至 V-007 一采之後，不在此等通過）`);

  let sb;
  try { sb = JSON.parse(readFileSync(join(dir, 'storyboard.json'), 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { console.log(`FAIL: storyboard.json 解析失敗：${e.message}`); process.exit(1); }
  const shots = arr(sb && sb.shots) ? sb.shots : [];

  // Z3-G2 基本結構＋時間碼連續
  let g2 = str(sb.schema) && shots.length >= 1 && num(sb.totalDurationSec) && sb.totalDurationSec > 0;
  const g2notes = [];
  let prevEnd = 0;
  for (const s of shots) {
    if (!str(s.id)) { g2 = false; g2notes.push('有鏡頭缺 id'); }
    if (!(Number(s.endSec) > Number(s.startSec))) { g2 = false; g2notes.push(`${s.id} 時間跨度非正`); }
    if (Math.abs(Number(s.startSec ?? -1) - prevEnd) > 0.02) { g2 = false; g2notes.push(`${s.id} 起點不接上一鏡`); }
    prevEnd = Number(s.endSec);
  }
  chk('Z3-G2', g2, `storyboard schema／shots 時間碼連續（shots=${shots.length}；${g2notes.join('；') || 'ok'}）`);

  // Z3-G3 與已通過的 R-002 swapPlan.shotCards 對帳（沿用原片結構）
  let g3 = true; const g3notes = [];
  const swapFile = join(dirname(dir), 'R-002', 'swapPlan.json');
  const swap = existsSync(swapFile) ? JSON.parse(readFileSync(swapFile, 'utf8').replace(/^\uFEFF/, '')) : null;
  if (swap) {
    if (swap.approval?.status !== 'approved') { g3 = false; g3notes.push('swapPlan 未 approved'); }
    const sel = swap.selectedBundle || swap.approval?.selectedBundle;
    if (!str(sel)) { g3 = false; g3notes.push('swapPlan 缺 selectedBundle'); }
    if (sc && str(sel) && sc.selectedBundle && sc.selectedBundle !== sel) { g3 = false; g3notes.push('script selectedBundle≠swapPlan selectedBundle'); }
    const cards = arr(swap.shotCards) ? swap.shotCards : [];
    g3 = shots.length === cards.length && cards.length >= 1;
    if (!g3) g3notes.push(`鏡數 ${shots.length}≠shotCards ${cards.length}`);
    for (let i = 0; i < Math.min(shots.length, cards.length); i++) {
      const a = shots[i], b = cards[i];
      if (a.id !== b.shot) { g3 = false; g3notes.push(`${a.id}≠shotCards ${b.shot}`); }
      if (Math.abs(Number(a.startSec) - Number(b.startSec)) > 0.02 || Math.abs(Number(a.endSec) - Number(b.endSec)) > 0.02) { g3 = false; g3notes.push(`${a.id} 時間碼與 swapPlan 不一致`); }
      if (a.shotSize !== b.keep?.shotSize || a.camera !== b.keep?.camera) { g3 = false; g3notes.push(`${a.id} 景別／運鏡與保留鎖不一致`); }
    }
  } else g3notes.push('未見 R-002/swapPlan.json（略過鎖定對帳）');
  chk('Z3-G3', g3, `storyboard 與 R-002 保留鎖一致（${g3notes.join('；') || 'ok'}）`);

  // Z3-G4 每鏡必須有構圖鎖（compositionLock）且欄位齊
  const g4notes = [];
  let g4 = shots.length >= 1;
  const layerOk = v => str(v) || (v && typeof v === 'object' && ['foreground', 'midground', 'background'].every(k => str(v[k])));
  for (const s of shots) {
    const cl = s.compositionLock;
    if (!cl || typeof cl !== 'object') { g4 = false; g4notes.push(`${s.id} 缺 compositionLock`); continue; }
    if (cl.locked !== true) { g4 = false; g4notes.push(`${s.id} compositionLock.locked≠true`); }
    for (const k of ['shotSize', 'camera', 'angle', 'subjectPosition', 'eyeline']) {
      if (!str(cl[k])) { g4 = false; g4notes.push(`${s.id} 缺 compositionLock.${k}`); }
    }
    if (!layerOk(cl.layers)) { g4 = false; g4notes.push(`${s.id} 缺 compositionLock.layers（前/中/背景）`); }
    if (cl.shotSize && cl.shotSize !== s.shotSize) { g4 = false; g4notes.push(`${s.id} compositionLock.shotSize 與 shotSize 不一致`); }
    if (cl.camera && cl.camera !== s.camera) { g4 = false; g4notes.push(`${s.id} compositionLock.camera 與 camera 不一致`); }
  }
  chk('Z3-G4', g4, `逐鏡構圖鎖 compositionLock 齊（${g4notes.join('；') || 'ok'}）`);

  // Z3-G5 每鏡核心欄位＋與 R-003 已通過劇本台詞一致
  let g5 = shots.length >= 1; const g5notes = [];
  const normD = v => String(v || '').replace(/[\s／/、，。,.!?！？「」『』“”"'']/g, '');
  for (const s of shots) {
    if (!str(s.subject)) { g5 = false; g5notes.push(`${s.id} 缺 subject`); }
    if (!str(s.scene)) { g5 = false; g5notes.push(`${s.id} 缺 scene`); }
    if (!str(s.action)) { g5 = false; g5notes.push(`${s.id} 缺 action`); }
    if (typeof s.dialogue !== 'string') { g5 = false; g5notes.push(`${s.id} dialogue 需為字串（無台詞用 ""）`); }
    if (!str(s.speaker) && str(s.dialogue)) { g5 = false; g5notes.push(`${s.id} 有台詞但缺 speaker`); }
    const ss = scShotById.get(s.id);
    if (ss && normD(s.dialogue) !== normD(ss.dialogue)) { g5 = false; g5notes.push(`${s.id} 分鏡台詞≠R-003 已通過劇本台詞`); }
  }
  chk('Z3-G5', g5, `逐鏡 subject／scene／action／dialogue／speaker 且對齊 R-003 劇本（${g5notes.join('；') || 'ok'}）`);

  // Z3-G6 台詞只按已通過 dialogueMap.to（沒有改寫則沿用原片台詞）
  const norm = v => String(v || '').replace(/[\s／/、，。,.!?！？「」『』“”"'']/g, '');
  let g6 = true; const g6notes = [];
  if (swap) {
    if (swap.approval?.status !== 'approved') { g6 = false; g6notes.push('swapPlan 未 approved'); }
    const dm = arr(swap.dialogueMap) ? swap.dialogueMap : [];
    const byId = new Map(shots.map(s => [s.id, s]));
    const tdFile = join(dirname(dir), 'R-001', 'teardown.json');
    const td = existsSync(tdFile) ? JSON.parse(readFileSync(tdFile, 'utf8').replace(/^\uFEFF/, '')) : null;
    const tdById = new Map((arr(td?.shots) ? td.shots : []).map(x => [x.id, x]));
    const dmByShot = new Map();
    for (const m of dm) {
      if (!m || !m.shot) continue;
      if (!dmByShot.has(m.shot)) dmByShot.set(m.shot, []);
      if (str(m.to)) dmByShot.get(m.shot).push(String(m.to).trim());
    }
    for (const [sid, tos] of dmByShot) {
      const s = byId.get(sid);
      if (!s) { g6 = false; g6notes.push(`${sid} 不在 storyboard`); continue; }
      const nd = norm(s.dialogue);
      for (const t of tos) if (!nd.includes(norm(t))) { g6 = false; g6notes.push(`${sid} 台詞缺少已通過 dialogueMap.to：${t}`); }
    }
    for (const s of shots) {
      if (dmByShot.has(s.id)) continue;
      const o = tdById.get(s.id);
      if (o && str(o.dialogue) && norm(s.dialogue) !== norm(o.dialogue)) { g6 = false; g6notes.push(`${s.id} 未經替換方案改了台詞`); }
    }
  } else g6notes.push('未見 R-002/swapPlan.json（略過台詞對帳）');
  chk('Z3-G6', g6, `台詞只按已通過替換方案（${g6notes.join('；') || 'ok'}）`);

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

main();