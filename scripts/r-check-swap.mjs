#!/usr/bin/env node
// R-remakeWorkflow Step 2 替換方案質量門（零依賴）
// 用法：node r-check-swap.mjs <productSlug>/<videoSlug>/R-002/swapPlan.json

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const str = v => typeof v === 'string' && v.trim().length > 0;
const num = v => typeof v === 'number' && Number.isFinite(v);
const arr = v => Array.isArray(v);

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法：node r-check-swap.mjs <swapPlan.json 或 R-002 目錄>'); process.exit(2); }
  let file = arg;
  try { if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'swapPlan.json'); } catch { /* ignore */ }
  if (!existsSync(file)) { console.log(`FAIL: 找不到 ${file}`); process.exit(1); }
  let d;
  try { d = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { console.log(`FAIL: JSON 解析失敗：${e.message}`); process.exit(1); }

  const fails = [], pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);

  chk('Z3-G1', d.schema === 'z003-swap-plan.v1' && str(d.productSlug) && str(d.videoSlug), 'schema／productSlug／videoSlug');

  const kl = d.keepLock || {};
  chk('Z3-G2', arr(kl.shotIds) && kl.shotIds.length >= 1 && str(kl.statement) && num(kl.totalDurationSec) && kl.totalDurationSec > 0,
    `keepLock.shotIds／statement／totalDurationSec（shots=${(kl.shotIds || []).length}）`);

  const cards = arr(d.shotCards) ? d.shotCards : [];
  const ids = arr(kl.shotIds) ? kl.shotIds : [];
  const sameOrder = cards.length === ids.length && cards.every((c, i) => c && c.shot === ids[i]);
  const fieldsOk = cards.length >= 1 && cards.every(c => c && str(c.subject) && str(c.scene) && str(c.action) && typeof c.dialogue === 'string' && c.keep && str(c.keep.shotSize) && str(c.keep.camera));
  chk('Z3-G3', sameOrder && fieldsOk, `shotCards 與 shotIds 同長同序、欄位齊（cards=${cards.length}，sameOrder=${sameOrder}）`);

  // Z3-G4：與 R-001 對帳
  const z2file = join(dirname(dirname(file)), 'R-001', 'teardown.json');
  let g4 = true, g4msg = '未見 R-001/teardown.json（略過時間碼對帳）';
  if (existsSync(z2file)) {
    try {
      const z2 = JSON.parse(readFileSync(z2file, 'utf8'));
      const zshots = arr(z2.shots) ? z2.shots : [];
      const sameCount = zshots.length === cards.length;
      let timeOk = sameCount;
      for (let i = 0; i < Math.min(zshots.length, cards.length); i++) {
        if (Math.abs((zshots[i].startSec ?? -1) - (cards[i].startSec ?? -2)) > 0.01) timeOk = false;
        if (Math.abs((zshots[i].endSec ?? -1) - (cards[i].endSec ?? -2)) > 0.01) timeOk = false;
      }
      g4 = sameCount && timeOk;
      g4msg = `shotCards 與 R-001 逐鏡時間碼一致（z2Shots=${zshots.length}，cards=${cards.length}，timeOk=${timeOk}）`;
    } catch (e) { g4 = false; g4msg = `讀 R-001 失敗：${e.message}`; }
  }
  chk('Z3-G4', g4, g4msg);

  const ch = arr(d.characters) ? d.characters : [];
  const sc = arr(d.scenes) ? d.scenes : [];
  const pr = arr(d.props) ? d.props : [];
  const chOk = ch.length >= 1 && ch.every(c => c && str(c.name) && str(c.identity) && str(c.appearance) && str(c.wardrobe) && str(c.tone) && str(c.reason));
  const scOk = sc.length >= 1 && sc.every(s => s && str(s.name) && str(s.place) && str(s.layout) && str(s.reason));
  const prOk = pr.length >= 1 && pr.every(p => p && str(p.name) && str(p.description) && str(p.reason));
  chk('Z3-G5', chOk && scOk && prOk, `characters／scenes／props 各 ≥1 且欄位齊（${ch.length}/${sc.length}/${pr.length}）`);

  const prod = d.product || {};
  const ad = arr(prod.actionAdaptations) ? prod.actionAdaptations : [];
  const adOk = ad.length >= 1 && ad.every(a => a && str(a.shot) && ['same', 'adapt', 'drop'].includes(a.status) && str(a.now ?? a.source ?? ''));
  chk('Z3-G6', str(prod.to) && adOk, `product.to 非空、actionAdaptations ≥1 且 status 合法（${ad.length}）`);

  const dm = arr(d.dialogueMap) ? d.dialogueMap : [];
  const dmShots = new Set(dm.filter(x => x && str(x.to)).map(x => x.shot));
  const needDm = cards.filter(c => str(c.dialogue)).map(c => c.shot);
  const dmOk = needDm.every(s => dmShots.has(s));
  chk('Z3-G7', dmOk, `非空 dialogue 的鏡都有 dialogueMap（需 ${needDm.length}，有 ${dmShots.size}）`);

  chk('Z3-G8', arr(d.risks) && arr(d.pending), 'risks／pending 為陣列');

  // Z3-G9：HTML 報告（必做）
  const htmlFile = join(dirname(file), 'swapPlan.html');
  let g9 = false, g9note = '缺 swapPlan.html';
  if (existsSync(htmlFile)) {
    const st = statSync(htmlFile);
    const t = readFileSync(htmlFile, 'utf8');
    const lt = t.toLowerCase();
    const keys = ['替換', '保留鎖', '逐鏡', '台詞'];
    const hit = keys.filter(k => t.includes(k));
    g9 = st.size >= 2000 && lt.includes('<html') && lt.includes('</html>') && hit.length === keys.length;
    g9note = `size=${st.size}，關鍵字 ${hit.length}/${keys.length}${hit.length < keys.length ? `（缺 ${keys.filter(k => !t.includes(k)).join('、')}）` : ''}`;
  }
  chk('Z3-G9', g9, `swapPlan.html 存在、≥2KB、含關鍵字（${g9note}）`);

  // Z3-G10：versionBundles（A／B／C／ABC 四個完整版本＋明確推薦）
  const vb = arr(d.versionBundles) ? d.versionBundles : [];
  const vbIds = vb.map(v => v && v.id);
  const vbHas4 = ['A', 'B', 'C', 'ABC'].every(id => vbIds.includes(id));
  const vbFieldsOk = vb.length >= 4 && vb.every(v => v && str(v.name) && str(v.oneLine) && v.changes && typeof v.changes === 'object' && Object.keys(v.changes).length >= 3 && str(v.why));
  const recCount = vb.filter(v => v && v.recommended === true).length;
  chk('Z3-G10', vbHas4 && vbFieldsOk && recCount === 1, `versionBundles：A／B／C／ABC 四個完整版本方案（每版 oneLine 總概括）＋明確推薦 1 個（found=${vbIds.join(',') || '無'}，recommended=${recCount}）`);

  // Z3-G11：assetGenerationPolicy 重點資產原則＋文字錨點
  const ap = d.assetGenerationPolicy || {};
  const genOnly = arr(ap.generateOnly) ? ap.generateOnly.map(String) : [];
  const genAssets = arr(ap.generateAssets) ? ap.generateAssets : [];
  const gaIds = genAssets.map(x => x && String(x.id));
  const apOk = genOnly.length >= 1 && genAssets.length === genOnly.length && genOnly.every(id => gaIds.includes(id))
    && arr(ap.rules) && ap.rules.length >= 1 && str(ap.principle)
    && arr(ap.textOnlyAssets) && arr(ap.textOnlyDressing)
    && ch.every(c => c && typeof c.needGenerate === 'boolean' && arr(c.anchors) && c.anchors.length >= 3)
    && sc.every(s => s && typeof s.needGenerate === 'boolean' && arr(s.anchors) && s.anchors.length >= 3)
    && ch.filter(c => c.needGenerate).map(String).length + sc.filter(s => s.needGenerate).map(String).length > 0;
  // 所有 needGenerate 的角色／場景都要在 generateOnly 內；generateOnly 內的資產要對得上角色／場景／產品
  const needSet = [...ch.filter(c => c.needGenerate).map(c => String(c.fromId || c.id)), ...sc.filter(s => s.needGenerate).map(s => String(s.fromId || s.id))];
  const allGenIncluded = genOnly.every(id => needSet.includes(id) || id === 'PR01' || /^AN/.test(id));
  chk('Z3-G11', apOk && allGenIncluded, `assetGenerationPolicy：generateOnly=${genOnly.join('、') || '無'}，generateAssets=${gaIds.join('、') || '無'}，所有角色／場景有 needGenerate＋anchors≥3`);

  // Z3-G12：真實拍攝（禁止不插牆／手持機身假裝充電；充電鏡動作要插入插座或排插）
  const allStrings = [];
  (function walk(v) {
    if (typeof v === 'string') allStrings.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  })(d);
  const badCharge = /不插[牆墙]|不上[牆墙]插|不插在[牆墙]|手持(?:充電器|機身)[^。；]{0,24}(?:充電|接手機)|(?:店員|主角)?手持[^。；]{0,12}(?:接手機|連手機)/;
  const badHits = allStrings.filter(s => badCharge.test(s));
  const chargeActs = ad.filter(a => /充電符號|充电符号|充電中|充电中/.test(a.now || a.source || ''));
  const plugOk = chargeActs.every(a => /插座|排插|插牆|插墙|插入/.test(a.now || ''));
  chk('Z3-G12', badHits.length === 0 && plugOk, `真實拍攝：無不插牆／手持機身假裝充電寫法；充電鏡動作需插入插座或排插（充電鏡=${chargeActs.length}，bad=${badHits.length}）`);

  // Z3-G13：版本方案總概括（每版 oneLine 必須講清楚「用什麼取代原片什麼」；不設 masterVersion）
  const g13notes = [];
  let g13 = vb.length >= 4 && vb.every(v => v && str(v.oneLine) && v.oneLine.trim().length >= 12);
  if (!g13) g13notes.push('有版本缺 oneLine 總概括或過短');
  if (d.masterVersion) { g13 = false; g13notes.push('不應再寫 masterVersion（總版本欄位已取消）'); }
  if (d.approval?.status === 'approved' && !str(d.approval.selectedBundle || d.selectedBundle)) { g13 = false; g13notes.push('approved 但缺 selectedBundle'); }
  const selVb = vb.find(v => v && v.id === (d.approval?.selectedBundle || d.selectedBundle));
  if (d.approval?.status === 'approved') {
    if (d.approval.selectedSummary && selVb && str(selVb.oneLine) && d.approval.selectedSummary.trim() !== selVb.oneLine.trim()) { g13 = false; g13notes.push('approval.selectedSummary≠所選版本 oneLine'); }
  }
  chk('Z3-G13', g13, `版本方案總概括 oneLine（每版一句講清取代原片什麼；不設 masterVersion；${g13notes.join('；') || 'ok'}）`);

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

main();