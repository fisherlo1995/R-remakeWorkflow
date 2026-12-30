#!/usr/bin/env node
// R-remakeWorkflow Step 5 提示詞與 TELA assets 質量門（零依賴）
// 用法：node r-check-prompts.mjs <R-005 目錄>

import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const SIX = ['subject_definitions:', 'summary:', 'retention_analysis:', 'detailed_description:', 'overall_soundscape:', 'non_diegetic_music:'];
const str = v => typeof v === 'string' && v.trim().length > 0;
const num = v => typeof v === 'number' && Number.isFinite(v);
const arr = v => Array.isArray(v);

// 角色鎖（CHARACTER LOCK，2026-12-24 用戶定）：R-005 必須逐鏡鎖定男女主／所有 Cxx 的臉
function extractLockLine(text, cid, lang) {
  const re = lang === 'cn'
    ? new RegExp(`角色鎖\\s*[（(]\\s*${cid}\\s*[）)]\\s*[：:]\\s*([^\\n]+)`, 'i')
    : new RegExp(`CHARACTER\\s+LOCK\\s*\\(\\s*${cid}\\s*\\)\\s*[:：]\\s*([^\\n]+)`, 'i');
  const hit = String(text || '').match(re);
  return hit ? hit[1].trim() : '';
}
function lockAnchorCount(line, lang) {
  const patterns = lang === 'cn'
    ? [/臉型|臉廓/, /劉海|髮際線|髮型|髮長/, /眼型|眼距|眉眼|眉形|眼/, /鼻/, /唇/, /膚色|膚質/, /妝/, /年齡/]
    : [/face\s*shape|jawline/i, /bangs|hairline|hairstyle|hair\s*length/i, /eye|brow/i, /nose/i, /lip/i, /skin\s*tone|skin\s*texture|fair\s*skin|\bskin\b/i, /makeup/i, /age|twenties|thirties|forties/i];
  return patterns.filter(re => re.test(line)).length;
}
function refIdOf(raw) {
  return String(raw || '').trim().replace(/\.(png|jpe?g|webp|gif)$/i, '').split(/[\s（(：:]/)[0].toUpperCase();
}

function alignFrames(frames) { return 5 + 17 * Math.max(0, Math.round((frames - 5) / 17)); }
const FPS = 24, MIN_FRAMES = 5, MAX_SEGMENT_SHOTS = 32; // 2026-12-27 用戶定：已移除 60 秒（1440 幀）分段限制，只保留 TELA 單次 storyboard ≤32 鏡上限
function alignFramesSec(span) {
  const raw = Math.round(Number(span) * FPS);
  return Math.max(MIN_FRAMES, MIN_FRAMES + 17 * Math.round((raw - MIN_FRAMES) / 17));
}
function isPerShot(seg) { return Boolean(seg && (seg.mode === 'perShot' || (Array.isArray(seg.shots) && seg.shots.length))); }
function segmentLetter(index) {
  let n = index; let s = '';
  do { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0);
  return s;
}
// 平均分段（2026-12-27 起已移除 <60 秒限制）：最少段數、每段 ≤32 鏡（TELA 單次 storyboard 上限）、切點只在分鏡邊界、先最小化最大段長再最小化平方和；≤32 鏡＝單一段 A（全片一個 job）
function partitionFrames(frames) {
  const n = frames.length;
  const prefix = [0];
  for (let i = 0; i < n; i++) prefix.push(prefix[i] + frames[i]);
  const sum = (a, b) => prefix[b] - prefix[a];
  const dp = Array(n + 1).fill(null);
  dp[0] = { segs: 0, max: 0, sq: 0, cuts: [] };
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (!dp[j]) continue;
      if (i - j > MAX_SEGMENT_SHOTS) continue;
      const s = sum(j, i);
      const cand = { segs: dp[j].segs + 1, max: Math.max(dp[j].max, s), sq: dp[j].sq + s * s, cuts: [...dp[j].cuts, [j, i]] };
      const cur = dp[i];
      if (!cur || cand.segs < cur.segs || (cand.segs === cur.segs && cand.max < cur.max)
        || (cand.segs === cur.segs && cand.max === cur.max && cand.sq < cur.sq)) dp[i] = cand;
    }
  }
  return dp[n] ? dp[n].cuts : null;
}

// 電影式逐鏡模式（shots[]／mode:"perShot"）
function checkPerShot(dir, tela, seg, chk) {
  const shots = (Array.isArray(seg.shots) ? seg.shots : []).slice().sort((a, b) => Number(a.startSec ?? 0) - Number(b.startSec ?? 0));

  // Z5-G1
  chk('Z5-G1', ['z004-tela-assets.v1', 'z004-tela-assets.v2'].includes(seg.schema) && seg.mode === 'perShot'
    && str(seg.aspect) && num(seg.totalDurationSec) && seg.totalDurationSec > 0 && shots.length >= 1,
    `segments.json schema／mode=perShot／aspect／totalDurationSec／shots（shots=${shots.length}）`);

  // Z5-G2 逐鏡 17k+5 對齊（無 ≥5 秒下限）＋ 分段 ≤32 鏡（已移除 60 秒限制；切點只在分鏡邊界）
  let g2 = shots.length >= 1;
  const g2notes = [];
  let prevEnd = 0;
  for (const s of shots) {
    const span = Number(s.endSec ?? 0) - Number(s.startSec ?? 0);
    if (!(span > 0)) { g2 = false; g2notes.push(`${s.shotId || s.code} 時間跨度非正`); }
    if (Math.abs(Number(s.startSec ?? -1) - prevEnd) > 0.01) { g2 = false; g2notes.push(`${s.shotId || s.code} 起點不接上一鏡`); }
    if (s.timelineDurationSec !== undefined && Math.abs(Number(s.timelineDurationSec) - span) > 0.02) { g2 = false; g2notes.push(`${s.shotId || s.code} timelineDurationSec≠span`); }
    const expect = alignFramesSec(span);
    if (Number(s.frames) !== expect) { g2 = false; g2notes.push(`${s.shotId || s.code} frames=${s.frames}≠${expect}`); }
    const dur = Number((Number(s.frames) / FPS).toFixed(3));
    if (Math.abs(Number(s.durationSec ?? dur) - dur) > 0.03) { g2 = false; g2notes.push(`${s.shotId || s.code} durationSec≠frames/24`); }
    if (s.alignedSec !== undefined && Math.abs(Number(s.alignedSec) - dur) > 0.03) { g2 = false; g2notes.push(`${s.shotId || s.code} alignedSec≠frames/24`); }
    if (!/^[A-Z]+\d+$/.test(String(s.code || ''))) { g2 = false; g2notes.push(`${s.shotId || '?'} code 無效（需 A1、A2…）`); }
    prevEnd = Number(s.endSec);
  }
  if (shots.length && Math.abs(Number(shots[0].startSec) - 0) > 0.01) { g2 = false; g2notes.push('首鏡不是 0 起'); }
  if (shots.length && Math.abs(prevEnd - Number(seg.totalDurationSec)) > 0.15) { g2 = false; g2notes.push('末鏡 endSec 與 totalDurationSec 不一致'); }

  const cuts = shots.length ? partitionFrames(shots.map(s => Number(s.frames))) : null;
  let groups = [];
  if (!cuts) { g2 = false; g2notes.push('無法平均分段（每段需 ≤32 鏡）'); }
  else {
    groups = cuts.map(([a, b], segIdx) => ({
      id: segmentLetter(segIdx),
      shotCodes: shots.slice(a, b).map((_, k) => `${segmentLetter(segIdx)}${k + 1}`),
      shotIds: shots.slice(a, b).map(s => s.shotId),
      frames: shots.slice(a, b).reduce((x, s) => x + Number(s.frames), 0),
      startSec: Number(shots[a].startSec), endSec: Number(shots[b - 1].endSec),
      alignedSec: Number((shots.slice(a, b).reduce((x, s) => x + Number(s.frames), 0) / FPS).toFixed(3)),
    }));
    groups.forEach((g, segIdx) => {
      shots.slice(cuts[segIdx][0], cuts[segIdx][1]).forEach((s, k) => {
        if (s.code !== g.shotCodes[k]) { g2 = false; g2notes.push(`${s.shotId || '?'} code=${s.code} 應為 ${g.shotCodes[k]}`); }
        if (s.segment !== undefined && s.segment !== g.id) { g2 = false; g2notes.push(`${s.shotId || '?'} segment=${s.segment} 應為 ${g.id}`); }
      });
    });
  }
  if (Array.isArray(seg.segments) && seg.segments.length) {
    if (groups.length && seg.segments.length !== groups.length) { g2 = false; g2notes.push(`segments 數=${seg.segments.length}≠計算值 ${groups.length}`); }
    seg.segments.forEach((sg, i) => {
      const g = groups[i];
      if (!g) return;
      const sid = String(sg.id ?? sg.segId ?? '');
      if (sid !== g.id) { g2 = false; g2notes.push(`segments[${i}] id=${sid}≠${g.id}`); }
      if (arr(sg.shotCodes) && sg.shotCodes.join(',') !== g.shotCodes.join(',')) { g2 = false; g2notes.push(`段 ${g.id} shotCodes 不一致`); }
      if (arr(sg.shotIds) && sg.shotIds.join(',') !== g.shotIds.join(',')) { g2 = false; g2notes.push(`段 ${g.id} shotIds 不一致`); }
      const sf = Number(sg.frames ?? 0);
      if (sf && sf !== g.frames) { g2 = false; g2notes.push(`段 ${g.id} frames=${sf}≠${g.frames}`); }
      const sd = Number(sg.durationSec ?? sg.alignedSec ?? 0);
      if (sd && Math.abs(sd - g.alignedSec) > 0.03) { g2 = false; g2notes.push(`段 ${g.id} durationSec=${sd}≠${g.alignedSec}`); }
    });
  } else {
    g2notes.push('未提供 segments[]（自動分段摘要可由 shots 推導）');
  }
  chk('Z5-G2', g2, `逐鏡 17k+5 對齊（無 ≥5 秒下限）、A1…/B1… 命名、每段 ≤32 鏡（已移除 60 秒限制）（${g2notes.join('；') || 'ok'}）`);

  // Z5-G3 逐鏡覆蓋 storyboard
  let g3 = shots.length >= 1 && shots.every(s => str(s.shotId));
  const g3notes = [];
  const ids = shots.map(s => s.shotId);
  if (new Set(ids).size !== ids.length) { g3 = false; g3notes.push('shotId 重複'); }
  const sb004 = join(dirname(dir), 'R-004', 'storyboard.json');
  const sb003 = join(dirname(dir), 'R-003', 'storyboard.json');
  const sbPath = existsSync(sb004) ? sb004 : sb003;
  const sb = existsSync(sbPath) ? readJson(sbPath) : undefined;
  if (sb && arr(sb.shots)) {
    if (shots.length !== sb.shots.length) { g3 = false; g3notes.push(`鏡數 ${shots.length}≠storyboard ${sb.shots.length}`); }
    sb.shots.forEach((x, i) => {
      const s = shots[i];
      if (!s) return;
      if (s.shotId !== x.id) { g3 = false; g3notes.push(`第${i + 1}鏡 id=${s.shotId}≠${x.id}`); }
      if (Math.abs(Number(s.startSec) - Number(x.startSec)) > 0.02 || Math.abs(Number(s.endSec) - Number(x.endSec)) > 0.02) { g3 = false; g3notes.push(`${x.id} 時間碼不一致`); }
    });
  } else g3notes.push('未見 storyboard.json（略過逐鏡對帳）');
  chk('Z5-G3', g3, `逐鏡 shotId 覆蓋 storyboard 不重不漏（${g3notes.join('；') || 'ok'}）`);

  // Z5-G4 每鏡 promptFile 六段式、只有 [Shot 1]、無時間碼
  let g4 = shots.length >= 1;
  const g4notes = [];
  for (const s of shots) {
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    if (!pf || !existsSync(pf)) { g4 = false; g4notes.push(`${s.code} 缺 promptFile`); continue; }
    const text = readFileSync(pf, 'utf8');
    if (!sixOk(text)) { g4 = false; g4notes.push(`${s.code} 六段式不符`); continue; }
    if (!text.includes('[Shot 1]')) { g4 = false; g4notes.push(`${s.code} 無 [Shot 1]`); }
    if (/\[Shot\s+(?:[2-9]|\d{2,})\]/.test(text)) { g4 = false; g4notes.push(`${s.code} 出現 [Shot 2+]（應一鏡一條）`); }
    if (/\bAt\s+\d{2}:\d{2}\.\d{3}/.test(text)) { g4 = false; g4notes.push(`${s.code} 出現時間碼`); }
  }
  chk('Z5-G4', g4, `每鏡 promptFile 存在且含 H3 六段式＋單一 [Shot 1]（${g4notes.join('；') || 'ok'}）`);

  // Z5-G5 逐鏡 refs 0–9（只列本鏡實際使用；路人鏡可 0 張；禁止四圖池／未使用圖名）、檔案存在、<Picture N> 對得上
  let g5 = shots.length >= 1; const g5notes = [];
  const negTextOf = s => {
    const nf = s.negativePromptFile ? basename(String(s.negativePromptFile)) : '';
    const p = nf ? join(tela, 'prompts', nf) : '';
    return existsSync(p) ? readFileSync(p, 'utf8') : '';
  };
  for (const s of shots) {
    const refs = arr(s.refs) ? s.refs : [];
    if (refs.length > 9) { g5 = false; g5notes.push(`${s.code} refs=${refs.length}（上限 9）`); }
    if (new Set(refs).size !== refs.length) { g5 = false; g5notes.push(`${s.code} refs 重複`); }
    for (const rf of refs) if (!existsSync(join(tela, 'refs', rf))) { g5 = false; g5notes.push(`${s.code} 缺 refs/${rf}`); }
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    if (existsSync(pf)) {
      const text = readFileSync(pf, 'utf8');
      const crowd = /\b(crowd|queue|passerby|passersby|pedestrian|pedestrians|bystander|bystanders|extras?|staff|companion|路人|群眾|人群|店員群|同伴)\b/i.test(text);
      const poolLine = /Fixed four-image reference pool|四圖參考池|four-image reference pool/i.test(text);
      if (poolLine && (crowd || refs.length === 0)) {
        g5 = false; g5notes.push(`${s.code} 出現四圖池句（會令路人套用主角參考圖）`);
      }
      const pics = [...text.matchAll(/<Picture\s+(\d+)>/g)].map(m => Number(m[1]));
      if (!refs.length && pics.length) g5 = false, g5notes.push(`${s.code} refs=0 但提示詞引用 <Picture ${Math.max(...pics)}>（應純文字 T2VA）`);
      if (pics.length && Math.max(...pics) > refs.length) { g5 = false; g5notes.push(`${s.code} <Picture ${Math.max(...pics)}> > refs(${refs.length})`); }
      const dOpen = (text.match(/<d>/g) || []).length, dClose = (text.match(/<\/d>/g) || []).length;
      if (dOpen !== dClose) { g5 = false; g5notes.push(`${s.code} <d> 不成對`); }
      // 含路人／群眾／店員群／同伴的鏡：必須有 Background extras lock 與逐人文字描述；有 ref 的鏡不得把路人寫成模糊群體
      if (crowd) {
        if (!/Background extras lock|背景人物鎖|路人鎖/.test(text)) { g5 = false; g5notes.push(`${s.code} 含路人／群眾但缺 Background extras lock`); }
        if (/queue of plain-clothed people|plain-clothed staff|blurred shoulders of the crowd|nearby pedestrians/i.test(text)) {
          g5 = false; g5notes.push(`${s.code} 仍有含糊群體描述（需逐個路人獨立外貌描述）`);
        }
        const noExtras = /no extra people|no additional people|no other people|only .* is visible|only .* appears/i.test(text);
        if (!noExtras && !/anonymous|unrelated faces|not resembling/i.test(text)) { g5 = false; g5notes.push(`${s.code} 路人描述未明寫 anonymous unrelated faces`); }
      }
      // 路人主體鏡零污染（2026-12-24 二次退回）：台詞主體是年輕情侶／兩名路人 → refs 必須 []、prompt 明寫 none、無 <Picture>、專屬 negative 含禁項
      const passerbyMain = /two (ordinary |young )?passersby|two ordinary young passersby|young couple|路人主體|情侶.*路人|路人.*情侶/i.test(text)
        || (/two passersby/i.test(text) && /<d>/.test(text));
      if (passerbyMain) {
        if (refs.length) { g5 = false; g5notes.push(`${s.code} 路人主體鏡 refs=${refs.length}（必須 []，不得傳主角參考圖）`); }
        if (!/Reference images supplied for this shot:\s*none/i.test(text)) { g5 = false; g5notes.push(`${s.code} 路人主體鏡缺 Reference images supplied for this shot: none`); }
        if (/<Picture\s+\d+>/.test(text)) { g5 = false; g5notes.push(`${s.code} 路人主體鏡不得引用 <Picture N>`); }
        const nt = negTextOf(s);
        if (!nt) { g5 = false; g5notes.push(`${s.code} 路人主體鏡缺專屬 negativePromptFile`); }
        else if (!/cloned from (C01|C12|reference)|lead face duplicated|copied from character sheets|passed.*cloned|passersby cloned|background extras with lead actor faces/i.test(nt)) {
          g5 = false; g5notes.push(`${s.code} 路人主體鏡 negative 未禁主角參考臉污染`);
        }
      }
      if (crowd && !passerbyMain) {
        const nt = negTextOf(s);
        if (nt && !/cloned from reference|lead face duplicated|duplicated faces|cloned people|background people resembling/i.test(nt)) {
          g5 = false; g5notes.push(`${s.code} 含路人鏡 negative 未禁背景人物套參考臉`);
        }
      }
    }
  }
  chk('Z5-G5', g5, `每鏡 refs 0–9（逐鏡只列本鏡使用）、檔案存在、<Picture N> 對得上、路人鏡有獨立描述＋Background extras lock、路人主體鏡 refs=[]＋專屬 negative（${g5notes.join('；') || 'ok'}）；`);

  // Z5-G6 負向詞（含針對路人套用參考臉的禁令）
  const np = join(tela, 'prompts', 'np.txt');
  const npText = existsSync(np) ? readFileSync(np, 'utf8') : '';
  const npOk = npText.trim().length > 0;
  const crowdNegOk = /cloned from reference|duplicated faces|cloned people|background people resembling|extras cloned|路人.*參考|複製人|重複.*臉/i.test(npText);
  if (!crowdNegOk) g5notes.push('np.txt 缺路人／背景人物參考圖污染負面詞');
  const ng = seg.globalNegativePrompt || {};
  chk('Z5-G6', npOk && crowdNegOk && str(ng.cn) && str(ng.en), `np.txt 非空且含針對路人套參考臉／複製臉的負面詞（${crowdNegOk ? 'ok' : '缺'}）、globalNegativePrompt CN／EN 非空`);

  // Z5-G13 爆炸／粉霧吞沒鏡四鎖（2026-12-24 用戶退回後新增）
  let g13 = true; const g13notes = [];
  for (const s of shots) {
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    if (!existsSync(pf)) continue;
    const text = readFileSync(pf, 'utf8');
    const hasBoom = /\bBOOM(S)?\b|explosion BOOM/i.test(text);
    const explosive = hasBoom && /(explosion|detonat|blast|erupt)/i.test(text) && !/\bNO explosion\b/i.test(text);
    if (!explosive) continue;
    const hasDialogue = /<d>/i.test(text);
    const isContinuation = /CONTINUITY LOCK/i.test(text);
    if (hasDialogue && !isContinuation) {
      if (!/TIMING LOCK/i.test(text)) { g13 = false; g13notes.push(`${s.code} 缺 TIMING LOCK（台詞→停頓→爆炸）`); }
      if (!/DISAPPEARANCE LOCK/i.test(text)) { g13 = false; g13notes.push(`${s.code} 缺 DISAPPEARANCE LOCK（角色完全消失）`); }
      if (!/half-beat|half beat/i.test(text)) { g13 = false; g13notes.push(`${s.code} 缺停半拍描述`); }
    }
    if (isContinuation) {
      if (!/CONTINUITY LOCK/i.test(text)) { g13 = false; g13notes.push(`${s.code} 延續鏡缺 CONTINUITY LOCK`); }
      if (!/no clean|NO clean|smoke-free|no smoke-free/i.test(text)) { g13 = false; g13notes.push(`${s.code} 延續鏡未禁乾淨首幀`); }
    }
    if (!hasDialogue && !isContinuation) {
      if (!/no people|NO people|no human|no couple|no man, no woman/i.test(text)) { g13 = false; g13notes.push(`${s.code} 無人物爆炸鏡未明寫 no people`); }
    }
    const nt = negTextOf(s);
    if (!nt) { g13 = false; g13notes.push(`${s.code} 爆炸鏡缺專屬 negativePromptFile`); }
    else if (!/still visible inside smoke|body remaining after explosion|silhouette inside smoke|character not erased|smoke-free opening frame|person still visible/i.test(nt)) {
      g13 = false; g13notes.push(`${s.code} 爆炸鏡 negative 未禁角色殘留煙中／乾淨重置`);
    }
  }
  chk('Z5-G13', g13, `爆炸／粉霧吞沒鏡四鎖齊（TIMING／DISAPPEARANCE／BOOM／CONTINUITY）＋專屬 negative（${g13notes.join('；') || 'ok'}）`);

  // Z5-G7 videoPrompts.json（逐鏡 shots[]）
  let g7 = true; const g7notes = ['未見 videoPrompts.json（略過）'];
  const vpFile = join(dir, 'videoPrompts.json');
  if (existsSync(vpFile)) {
    const vp = readJson(vpFile);
    g7notes.length = 0;
    g7 = Boolean(vp) && arr(vp.shots) && vp.shots.length === shots.length;
    if (g7) {
      vp.shots.forEach((v, i) => {
        const s = shots[i];
        if (v.code !== s.code || v.shotId !== s.shotId) { g7 = false; g7notes.push(`index${i} code／shotId 不一致`); }
        if (!str(v.seedance) || !v.seedance.trimStart().startsWith('時長：')) { g7 = false; g7notes.push(`${v.code} seedance 首行非「時長：」`); }
        if (!v.h3 || !sixOk(v.h3.cn) || !sixOk(v.h3.en)) { g7 = false; g7notes.push(`${v.code} h3.cn/en 六段式不符`); }
        if (!arr(v.dialogueFlow)) { g7 = false; g7notes.push(`${v.code} 缺 dialogueFlow`); }
        if (!str(v.content)) { g7 = false; g7notes.push(`${v.code} 缺 content`); }
      });
    } else g7notes.push('vp.shots 數量／結構不符（逐鏡模式需 shots[]）');
  }
  chk('Z5-G7', g7, `videoPrompts.json 逐鏡對應（${g7notes.join('；') || 'ok'}）`);

  // Z5-G14 角色鎖（CHARACTER LOCK，男女主／所有 Cxx 強制；2026-12-24 用戶定）
  let g14 = true; const g14notes = [];
  const vpForLock = existsSync(vpFile) ? readJson(vpFile) : null;
  const vpByCode = new Map((vpForLock?.shots || []).map(v => [String(v.code), v]));
  const sbByShot = new Map((sb?.shots || []).map(x => [String(x.id), x]));
  const lockSeen = new Map();
  const lockConflict = new Set();
  const ngLock = seg.globalNegativePrompt || {};
  if (!/換臉|變臉|五官漂移|臉部突變/.test(String(ngLock.cn || ''))) { g14 = false; g14notes.push('globalNegativePrompt.cn 缺換臉／變臉／五官漂移／臉部突變'); }
  if (!/face morph/i.test(String(ngLock.en || '')) || !/identity drift/i.test(String(ngLock.en || '')) || !/mid-shot face change/i.test(String(ngLock.en || ''))) {
    g14 = false; g14notes.push('globalNegativePrompt.en 缺 face morph／identity drift／mid-shot face change');
  }
  if (!/face morph/i.test(npText) || !/identity drift/i.test(npText) || !/mid-shot face change/i.test(npText)) {
    g14 = false; g14notes.push('np.txt 缺 face morph／identity drift／mid-shot face change');
  }
  for (const s of shots) {
    const code = String(s.code);
    const isPasserby = /two (ordinary |young )?passersby|two ordinary young passersby|young couple|路人主體/i.test(String(s.promptFile || '')) || false;
    const refs = arr(s.refs) ? s.refs : [];
    const refIds = refs.map(refIdOf);
    const chars = new Set();
    refIds.forEach(id => { const hit = id.match(/^C(\d{2})(?:_|$)/); if (hit) chars.add(`C${hit[1]}`); });
    const sbShot = sbByShot.get(String(s.shotId));
    const sbChars = sbShot?.characters ?? sbShot?.subjects;
    const sbAssetRefs = arr(sbShot?.assetRefs) ? sbShot.assetRefs : [];
    const extraRefs = [...(arr(s.assetRefs) ? s.assetRefs : []), ...sbAssetRefs];
    [...extraRefs, ...(arr(sbChars) ? sbChars : [])].forEach(c => {
      const id = String(c || '').match(/(?:^|[^A-Za-z0-9])(C\d{2})(?=$|[^0-9])/);
      if (id) chars.add(id[1]);
    });
    const v = vpByCode.get(code);
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    const enPrompt = existsSync(pf) ? readFileSync(pf, 'utf8') : '';
    [String(v?.h3?.cn || ''), String(v?.h3?.en || ''), enPrompt].forEach(text => {
      for (const m of text.matchAll(/(?:角色鎖\s*[（(]\s*(C\d{2})\s*[）)]|CHARACTER\s+LOCK\s*\(\s*(C\d{2})\s*\))/gi)) chars.add(String(m[1] || m[2]).toUpperCase());
    });
    if (!chars.size) continue;
    for (const cid of [...chars].sort()) {
      const hasBase = refs.some(r => refIdOf(r) === cid);
      const hasFace = refs.some(r => refIdOf(r) === `${cid}_FACE` || refIdOf(r).startsWith(`${cid}_FACE_`));
      if (!hasBase) { g14 = false; g14notes.push(`${code} refs 缺 ${cid}.PNG 基準參考圖`); }
      if (!hasFace) { g14 = false; g14notes.push(`${code} refs 缺 ${cid}_FACE.PNG 專用臉部錨定參考`); }
      const hCn = String(v?.h3?.cn || '');
      const hEn = String(v?.h3?.en || '');
      if (!existsSync(pf)) { g14 = false; g14notes.push(`${code} 缺 promptFile（無法驗角色鎖 EN）`); }
      const cnLine = extractLockLine(hCn, cid, 'cn');
      const enLine = extractLockLine(hEn, cid, 'en');
      const pfLine = extractLockLine(enPrompt, cid, 'en');
      if (!cnLine) { g14 = false; g14notes.push(`${code} h3.cn 缺角色鎖（${cid}）：…`); }
      if (!enLine) { g14 = false; g14notes.push(`${code} h3.en 缺 CHARACTER LOCK (${cid}): …`); }
      if (!pfLine) { g14 = false; g14notes.push(`${code} promptFile 缺 CHARACTER LOCK (${cid}): …`); }
      if (enLine && pfLine && enLine.replace(/\s+/g, ' ').trim() !== pfLine.replace(/\s+/g, ' ').trim()) {
        g14 = false; g14notes.push(`${code} h3.en 與 promptFile 的 ${cid} 角色鎖不一致`);
      }
      if (cnLine) {
        const n = lockAnchorCount(cnLine, 'cn');
        if (n < 5) { g14 = false; g14notes.push(`${code} CN ${cid} 角色鎖僅 ${n}/8 臉部錨點`); }
        if (!/不換臉/.test(cnLine) || !/不變臉/.test(cnLine)) { g14 = false; g14notes.push(`${code} CN ${cid} 角色鎖缺不換臉／不變臉`); }
        const norm = cnLine.replace(/\s+/g, ' ').trim();
        const key = `${cid}|cn`;
        if (!lockSeen.has(key)) lockSeen.set(key, { code, line: norm });
        else if (lockSeen.get(key).line !== norm && !lockConflict.has(key)) {
          lockConflict.add(key); g14 = false; g14notes.push(`${cid} CN 角色鎖跨鏡不一致（${lockSeen.get(key).code} vs ${code}）`);
        }
      }
      if (enLine) {
        const n = lockAnchorCount(enLine, 'en');
        if (n < 5) { g14 = false; g14notes.push(`${code} EN ${cid} 角色鎖僅 ${n}/8 臉部錨點`); }
        ['no face morph', 'no identity drift', 'no face swap', 'no mid-shot face change'].forEach(p => {
          if (!enLine.toLowerCase().includes(p)) { g14 = false; g14notes.push(`${code} EN ${cid} 角色鎖缺「${p}」`); }
        });
        const norm = enLine.replace(/\s+/g, ' ').trim();
        const key = `${cid}|en`;
        if (!lockSeen.has(key)) lockSeen.set(key, { code, line: norm });
        else if (lockSeen.get(key).line !== norm && !lockConflict.has(key)) {
          lockConflict.add(key); g14 = false; g14notes.push(`${cid} EN 角色鎖跨鏡不一致（${lockSeen.get(key).code} vs ${code}）`);
        }
      }
      const cnDetailOk = /固定角色臉|臉部(?:身份)?鎖定|同一張.*臉/.test(hCn) && /不突然變臉|不換臉|不變臉|不漂移/.test(hCn);
      const enDetailOk = /fixed character face|face identity locked|face identity lock/i.test(hEn) && /no face morph|no identity drift|no face swap/i.test(hEn)
        && /fixed character face|face identity locked|face identity lock/i.test(enPrompt) && /no face morph|no identity drift|no face swap/i.test(enPrompt);
      if (!cnDetailOk) { g14 = false; g14notes.push(`${code} h3.cn 缺固定角色臉身份句（同一張臉、不突然變臉）`); }
      if (!enDetailOk) { g14 = false; g14notes.push(`${code} h3.en／promptFile 缺固定角色臉身份句`); }
    }
  }
  chk('Z5-G14', g14, `角色鎖（CHARACTER LOCK，男女主強制）：每鏡 refs 有 Cxx＋Cxx_FACE、H3 CN/EN 與 promptFile 角色鎖逐字一致、固定角色臉身份句、全局負面詞齊（${g14notes.join('；') || 'ok'}）`);

  // Z5-G8 storyboard vs R-003
  let g8 = true; const g8notes = [];
  if (sb && arr(sb.shots)) {
    const swapFile = join(dirname(dir), 'R-002', 'swapPlan.json');
    if (existsSync(swapFile)) {
      const sw = readJson(swapFile);
      const cards = arr(sw?.shotCards) ? sw.shotCards : [];
      g8 = sb.shots.length === cards.length;
      for (let i = 0; i < Math.min(sb.shots.length, cards.length); i++) {
        const a = sb.shots[i], b = cards[i];
        if (a.id !== b.shot || Math.abs(a.startSec - b.startSec) > 0.01 || Math.abs(a.endSec - b.endSec) > 0.01) { g8 = false; g8notes.push(`${a.id} 時間碼不一致`); }
        if (a.shotSize !== b.keep?.shotSize || a.camera !== b.keep?.camera) { g8 = false; g8notes.push(`${a.id} 景別／運鏡不一致`); }
      }
    } else g8notes.push('未見 R-002 swapPlan.json（略過鎖定對帳）');
    // storyboard 時間碼以原片為準；segments 另有 17k+5 對齊，totalDuration 只作寬鬆提醒\n    if (Math.abs((sb.totalDurationSec ?? -1) - seg.totalDurationSec) > 2) { g8notes.push('提示：storyboard totalDuration 與 segments 相差 >2 秒（對齊差異）'); }
  } else g8notes.push('未見 storyboard.json（略過）');
  chk('Z5-G8', g8, `storyboard 與 R-002 鎖定一致（${g8notes.join('；') || 'ok'}）`);

  // Z5-G9 assets.json
  let g9 = true; const g9notes = ['未見 assets.json（略過）'];
  const assetsFile = join(dirname(dir), 'R-004', 'assets.json');
  if (existsSync(assetsFile)) {
    const a = readJson(assetsFile);
    const list = arr(a?.assets) ? a.assets : [];
    // 2026-12-31 修正：voice／audio 資產用 voicePromptCN／refFile，無 image promptCN「負面：」，不納入圖像 prompt 檢查
    const isAudioAsset = (x) => ['voice', 'audio'].includes(String(x?.type || '').toLowerCase()) || /^VO/i.test(String(x?.id || ''));
    g9 = list.length >= 1 && list.every(x => x && str(x.id) && str(x.type) && str(x.name) && (isAudioAsset(x) || (str(x.promptCN) && x.promptCN.includes('負面：'))));
    g9notes.length = 0;
    for (const x of list) {
      // 2026-12-31 修正：音頻資產（如 VO01 的 audio/VO01_voice.wav）相對 R-004 根目錄，不一定在 refs/ 下
      if (x.status === 'ready' && x.refFile && !existsSync(join(dirname(dir), 'R-004', 'refs', x.refFile)) && !existsSync(join(dirname(dir), 'R-004', x.refFile))) { g9 = false; g9notes.push(`${x.id} refFile 缺檔 ${x.refFile}`); }
    }
  }
  chk('Z5-G9', g9, `assets.json 資產欄位與 refFile（${g9notes.join('；') || 'ok'}）`);

  // Z5-G12 用戶確認 Gate（Step 4 資產卡通過）— 只做狀態核對；詳細 lineage 由 r-check-assets.mjs 負責
  let g12 = true; let g12notes = ['未見 assets.json（略過）'];
  if (existsSync(assetsFile)) {
    const a = readJson(assetsFile);
    const ua = a?.userApproval;
    g12notes.length = 0;
    g12 = Boolean(ua && ua.status === 'approved' && str(ua.approvedAt) && ua.characterApproved === true);
    if (!g12) g12notes.push('缺 assets.json.userApproval（需 status:"approved"、approvedAt、characterApproved:true）');
  }
  chk('Z5-G12', g12, `Step 4 用戶確認 Gate（${g12notes.join('；') || 'ok'}）`);

  // Z5-G10 人讀檔（R-005 目錄）
  let g10 = true; let g10msg = '（非 R-005 目錄，略過）';
  if (basename(dir) === 'R-005') {
    const need = ['h3Prompts.md', 'videoPrompts.json'];
    const missing = need.filter(f => !existsSync(join(dir, f)));
    g10 = missing.length === 0;
    g10msg = missing.length ? `缺 ${missing.join('、')}` : 'h3Prompts.md／videoPrompts.json 存在';
  }
  chk('Z5-G10', g10, g10msg);

  // Z5-G11 HTML 報告
  const baseDir = basename(dir);
  if (baseDir === 'R-004') {
    const htmls = ['script.html', 'storyboard.html', 'assets.html', 'h3Prompts.html', 'videoPrompts.html'];
    const notes = []; let g11 = true;
    for (const f of htmls) {
      const p = join(dir, f);
      if (!existsSync(p)) { g11 = false; notes.push(`缺 ${f}`); continue; }
      const st = statSync(p); const t = readFileSync(p, 'utf8').toLowerCase();
      if (st.size < 2000 || !t.includes('<html') || !t.includes('</html>')) { g11 = false; notes.push(`${f} 太細或唔係完整 HTML（${st.size}B）`); }
    }
    chk('Z5-G11', g11, `R-004 五份 HTML 齊（${notes.join('；') || 'ok'}）`);
  } else if (baseDir === 'R-005') {
    const htmls = ['optimizationReport.html', 'h3Prompts.html'];
    const notes = []; let ok = true;
    for (const f of htmls) {
      const p = join(dir, f);
      if (!existsSync(p)) { ok = false; notes.push(`缺 ${f}`); continue; }
      const st = statSync(p); const t = readFileSync(p, 'utf8').toLowerCase();
      if (st.size < 2000 || !t.includes('<html') || !t.includes('</html>')) { ok = false; notes.push(`${f} 太細或唔係完整 HTML（${st.size}B）`); }
    }
    chk('Z5-H1', ok, `R-005 HTML 齊（optimizationReport.html／h3Prompts.html）（${notes.join('；') || 'ok'}）`);
  }
}

function sixOk(text) {
  if (!str(text)) return false;
  const t = text.replace(/^\uFEFF/, '').trimStart();
  if (!t.startsWith(SIX[0])) return false;
  let last = -1;
  for (const key of SIX) {
    const idx = t.indexOf(key);
    if (idx < 0 || idx <= last) return false;
    last = idx;
  }
  return true;
}

function readJson(file) {
  try { return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { return undefined; }
}

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法：node r-check-prompts.mjs <R-005 目錄>'); process.exit(2); }
  const dir = resolve(arg);
  const tela = join(dir, 'telaAssets');
  const segFile = join(tela, 'segments.json');
  if (!existsSync(segFile)) { console.log(`FAIL: 找不到 ${segFile}`); process.exit(1); }

  const fails = [], pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);

  const seg = readJson(segFile);
  if (!seg) { console.log('FAIL: segments.json 解析失敗'); process.exit(1); }

  // 電影式逐鏡模式（R-004 新格式：mode:"perShot"＋shots[]；舊 15 秒 segments 相容）
  if (isPerShot(seg)) {
    checkPerShot(dir, tela, seg, chk);
    for (const p of pass) console.log(`PASS  ${p}`);
    for (const f of fails) console.log(`FAIL  ${f}`);
    console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
    process.exit(fails.length ? 1 : 0);
  }

  // Z5-G1
  chk('Z5-G1', seg.schema === 'z004-tela-assets.v1' && str(seg.aspect) && num(seg.totalDurationSec) && seg.totalDurationSec > 0 && arr(seg.segments) && seg.segments.length >= 1,
    `segments.json schema／aspect／totalDurationSec／segments（segments=${(seg.segments || []).length}）`);

  const segs = arr(seg.segments) ? seg.segments : [];

  // Z5-G2 時間與 frames
  let g2 = segs.length >= 1;
  const g2notes = [];
  let prevEnd = 0;
  for (const s of segs) {
    const span = (s.endSec ?? 0) - (s.startSec ?? 0);
    if (Math.abs((s.startSec ?? -1) - prevEnd) > 0.01) g2 = false;
    if (Math.abs((s.timelineDurationSec ?? span) - span) > 0.01) g2 = false;
    if ((s.timelineDurationSec ?? 0) < 5 || (s.durationSec ?? 0) < 5) { g2 = false; g2notes.push(`${s.segId} <5s`); }
    const expect = alignFrames(Math.round((s.durationSec ?? 0) * 24));
    if ((s.frames ?? -1) !== expect) { g2 = false; g2notes.push(`${s.segId} frames=${s.frames}≠${expect}`); }
    prevEnd = s.endSec;
  }
  if (segs.length && Math.abs(prevEnd - seg.totalDurationSec) > 0.15) g2 = false;
  if (segs.length && Math.abs((segs[0].startSec ?? -1) - 0) > 0.01) g2 = false;
  chk('Z5-G2', g2, `分段連續、≥5 秒、frames 對齊 17k+5（${g2notes.join('；') || 'ok'}）`);

  // Z5-G3 shot coverage
  const sb = existsSync(join(dirname(dir), 'R-003', 'storyboard.json')) ? readJson(join(dirname(dir), 'R-003', 'storyboard.json')) : undefined;
  const covered = segs.flatMap(s => arr(s.shotIds) ? s.shotIds : []);
  const dup = covered.filter((x, i) => covered.indexOf(x) !== i);
  let g3 = segs.every(s => arr(s.shotIds) && s.shotIds.length >= 1) && dup.length === 0;
  if (sb && arr(sb.shots)) {
    const all = sb.shots.map(x => x.id);
    g3 = g3 && all.length === covered.length && all.every(id => covered.includes(id));
  }
  chk('Z5-G3', g3, `每段 shotIds 非空、全段覆蓋 storyboard 不重不漏（covered=${covered.length}${dup.length ? `，重複：${dup.join(',')}` : ''}）`);

  // Z5-G4 promptFile 六段式
  let g4 = segs.length >= 1;
  const g4notes = [];
  for (const s of segs) {
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    if (!pf || !existsSync(pf)) { g4 = false; g4notes.push(`${s.segId} 缺 promptFile`); continue; }
    const text = readFileSync(pf, 'utf8');
    if (!sixOk(text)) { g4 = false; g4notes.push(`${s.segId} 六段式不符`); continue; }
    if (!text.includes('[Shot 1]')) { g4 = false; g4notes.push(`${s.segId} 無 [Shot 1]`); }
  }
  chk('Z5-G4', g4, `每段 promptFile 存在且含 H3 六段式＋[Shot 1]（${g4notes.join('；') || 'ok'}）`);

  // Z5-G5 refs
  let g5 = true; const g5notes = [];
  for (const s of segs) {
    const refs = arr(s.refs) ? s.refs : [];
    if (refs.length > 9) { g5 = false; g5notes.push(`${s.segId} refs=${refs.length}>9`); }
    for (const rf of refs) if (!existsSync(join(tela, 'refs', rf))) { g5 = false; g5notes.push(`${s.segId} 缺 refs/${rf}`); }
    const pf = s.promptFile ? join(tela, s.promptFile) : '';
    if (existsSync(pf)) {
      const text = readFileSync(pf, 'utf8');
      const pics = [...text.matchAll(/<Picture\s+(\d+)>/g)].map(m => Number(m[1]));
      if (pics.length && Math.max(...pics) > refs.length) { g5 = false; g5notes.push(`${s.segId} <Picture ${Math.max(...pics)}> > refs(${refs.length})`); }
      const dOpen = (text.match(/<d>/g) || []).length, dClose = (text.match(/<\/d>/g) || []).length;
      if (dOpen !== dClose) { g5 = false; g5notes.push(`${s.segId} <d> 不成對`); }
    }
  }
  chk('Z5-G5', g5 && segs.length >= 1, `每段 refs ≤9、檔案存在、<Picture N> 對得上（${g5notes.join('；') || 'ok'}）`);

  // Z5-G6 負向詞
  const np = join(tela, 'prompts', 'np.txt');
  const npOk = existsSync(np) && readFileSync(np, 'utf8').trim().length > 0;
  const ng = seg.globalNegativePrompt || {};
  chk('Z5-G6', npOk && str(ng.cn) && str(ng.en), 'np.txt 非空、globalNegativePrompt CN／EN 非空');

  // Z5-G7 videoPrompts.json
  let g7 = true; const g7notes = ['未見 videoPrompts.json（略過）'];
  const vpFile = join(dir, 'videoPrompts.json');
  if (existsSync(vpFile)) {
    const vp = readJson(vpFile);
    g7 = Boolean(vp) && arr(vp.segments) && vp.segments.length === segs.length;
    g7notes.length = 0;
    if (g7) {
      vp.segments.forEach((v, i) => {
        const s = segs[i];
        if (v.segId !== s.segId) { g7 = false; g7notes.push(`index${i} segId 不一致`); }
        if (!str(v.seedance) || !v.seedance.trimStart().startsWith('時長：')) { g7 = false; g7notes.push(`${v.segId} seedance 首行非「時長：」`); }
        if (!v.h3 || !sixOk(v.h3.cn) || !sixOk(v.h3.en)) { g7 = false; g7notes.push(`${v.segId} h3.cn/en 六段式不符`); }
        if (!arr(v.dialogueFlow)) { g7 = false; g7notes.push(`${v.segId} 缺 dialogueFlow`); }
      });
    } else g7notes.push('segments 數量／結構不符');
  }
  chk('Z5-G7', g7, `videoPrompts.json 對應（${g7notes.join('；') || 'ok'}）`);

  // Z5-G8 storyboard vs R-003
  let g8 = true; const g8notes = [];
  if (sb && arr(sb.shots)) {
    const swapFile = join(dirname(dir), 'R-002', 'swapPlan.json');
    if (existsSync(swapFile)) {
      const sw = readJson(swapFile);
      const cards = arr(sw?.shotCards) ? sw.shotCards : [];
      g8 = sb.shots.length === cards.length;
      for (let i = 0; i < Math.min(sb.shots.length, cards.length); i++) {
        const a = sb.shots[i], b = cards[i];
        if (a.id !== b.shot || Math.abs(a.startSec - b.startSec) > 0.01 || Math.abs(a.endSec - b.endSec) > 0.01) { g8 = false; g8notes.push(`${a.id} 時間碼不一致`); }
        if (a.shotSize !== b.keep?.shotSize || a.camera !== b.keep?.camera) { g8 = false; g8notes.push(`${a.id} 景別／運鏡不一致`); }
      }
    } else g8notes.push('未見 R-002 swapPlan.json（略過鎖定對帳）');
    // storyboard 時間碼以原片為準；segments 另有 17k+5 對齊，totalDuration 只作寬鬆提醒\n    if (Math.abs((sb.totalDurationSec ?? -1) - seg.totalDurationSec) > 2) { g8notes.push('提示：storyboard totalDuration 與 segments 相差 >2 秒（對齊差異）'); }
  } else g8notes.push('未見 storyboard.json（略過）');
  chk('Z5-G8', g8, `storyboard 與 R-002 鎖定一致（${g8notes.join('；') || 'ok'}）`);

  // Z5-G9 assets.json
  let g9 = true; const g9notes = ['未見 assets.json（略過）'];
  const assetsFile = join(dirname(dir), 'R-004', 'assets.json');
  if (existsSync(assetsFile)) {
    const a = readJson(assetsFile);
    const list = arr(a?.assets) ? a.assets : [];
    // 2026-12-31 修正：voice／audio 資產用 voicePromptCN／refFile，無 image promptCN「負面：」，不納入圖像 prompt 檢查
    const isAudioAsset = (x) => ['voice', 'audio'].includes(String(x?.type || '').toLowerCase()) || /^VO/i.test(String(x?.id || ''));
    g9 = list.length >= 1 && list.every(x => x && str(x.id) && str(x.type) && str(x.name) && (isAudioAsset(x) || (str(x.promptCN) && x.promptCN.includes('負面：'))));
    g9notes.length = 0;
    for (const x of list) {
      // 2026-12-31 修正：音頻資產（如 VO01 的 audio/VO01_voice.wav）相對 R-004 根目錄，不一定在 refs/ 下
      if (x.status === 'ready' && x.refFile && !existsSync(join(dirname(dir), 'R-004', 'refs', x.refFile)) && !existsSync(join(dirname(dir), 'R-004', x.refFile))) { g9 = false; g9notes.push(`${x.id} refFile 缺檔 ${x.refFile}`); }
    }
  }
  chk('Z5-G9', g9, `assets.json 資產欄位與 refFile（${g9notes.join('；') || 'ok'}）`);

  // Z5-G10 人讀檔（R-005 目錄）
  let g10 = true; let g10msg = '（非 R-005 目錄，略過）';
  if (basename(dir) === 'R-005') {
    const need = ['h3Prompts.md', 'videoPrompts.json'];
    const missing = need.filter(f => !existsSync(join(dir, f)));
    g10 = missing.length === 0;
    g10msg = missing.length ? `缺 ${missing.join('、')}` : 'h3Prompts.md／videoPrompts.json 存在';
  }
  chk('Z5-G10', g10, g10msg);

  // Z5-G11：R-004 五份 HTML 報告（必做；只在 R-004 目錄檢查）
  const baseDir = basename(dir);
  if (baseDir === 'R-004') {
    const htmls = ['script.html', 'storyboard.html', 'assets.html', 'h3Prompts.html', 'videoPrompts.html'];
    const notes = [];
    let g11 = true;
    for (const f of htmls) {
      const p = join(dir, f);
      if (!existsSync(p)) { g11 = false; notes.push(`缺 ${f}`); continue; }
      const st = statSync(p);
      const t = readFileSync(p, 'utf8').toLowerCase();
      if (st.size < 2000 || !t.includes('<html') || !t.includes('</html>')) {
        g11 = false; notes.push(`${f} 太細或唔係完整 HTML（${st.size}B）`);
      }
    }
    chk('Z5-G11', g11, `R-004 五份 HTML 齊（script／storyboard／assets／h3Prompts／videoPrompts）（${notes.join('；') || 'ok'}）`);
  } else if (baseDir === 'R-005') {
    // R-005 複檢時順便驗 R-005 自己的 HTML 報告
    const htmls = ['optimizationReport.html', 'h3Prompts.html'];
    const notes = [];
    let ok = true;
    for (const f of htmls) {
      const p = join(dir, f);
      if (!existsSync(p)) { ok = false; notes.push(`缺 ${f}`); continue; }
      const st = statSync(p);
      const t = readFileSync(p, 'utf8').toLowerCase();
      if (st.size < 2000 || !t.includes('<html') || !t.includes('</html>')) {
        ok = false; notes.push(`${f} 太細或唔係完整 HTML（${st.size}B）`);
      }
    }
    chk('Z5-H1', ok, `R-005 HTML 齊（optimizationReport.html／h3Prompts.html）（${notes.join('；') || 'ok'}）`);
  }

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

main();