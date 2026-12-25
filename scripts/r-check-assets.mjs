#!/usr/bin/env node
// R-remakeWorkflow｜Step 4 資產卡質量門（零依賴）
// 用法：node r-check-assets.mjs <productSlug>/<videoSlug>/Z-004 目錄>
//
// 檢查重點：
//  - assets.json schema z-remake-assets.v1、aspect 16:9
//  - 每張卡欄位齊（id/type/name/anchors/promptCN（含併入的「負面：」段）/originalRefs）；只交 CN
//  - 道具規則：只有 changed/needGenerate=true 的道具要生成；未改動道具只需 detailedDescription＋錨點
//  - 生成圖：refFile 存在、尺寸 16:9、角色（userRef→baseFile→finalFile）／場景（main_view_direct）lineage
//  - 用戶 Gate：角色卡生成後用戶通過（characterApproved=true）才生成其餘資產卡（status=approved）
//  - 角色人聲（voice）：VO 卡必須 characterId 綁定角色卡；Z-003 每個有台詞 speaker 都要有人聲卡；refFile 音頻存在
//  - 角色鎖（characterLock）：每個 character 卡必須有 characterLock{cn,en}＋faceRef（Cxx_FACE.PNG）；roleImage.promptCN 含 CN 角色鎖原文；正式生成後 Cxx_FACE.PNG 檔案存在且長邊 ≥512（Z4-G10）

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const str = v => typeof v === 'string' && v.trim().length > 0;
const arr = v => Array.isArray(v);
const TYPES = ['character', 'scene', 'prop', 'product', 'animal', 'voice'];

function htmlOk(file) {
  try {
    if (!existsSync(file)) return false;
    const st = statSync(file);
    if (!st.isFile() || st.size < 2000) return false;
    const t = readFileSync(file, 'utf8').toLowerCase();
    return t.includes('<html') && t.includes('</html>');
  } catch { return false; }
}

function readDims(file) {
  try {
    const b = readFileSync(file);
    // PNG
    if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
      return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    }
    // JPEG
    if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length - 9) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
          return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
        }
        if (m >= 0xd0 && m <= 0xd8) { i += 2; continue; }
        const len = b.readUInt16BE(i + 2);
        if (len < 2) break;
        i += 2 + len;
      }
    }
    return null;
  } catch { return null; }
}

function main() {
  const arg = process.argv[2];
  const promptsOnly = process.argv.includes('--prompts-only');
  if (!arg) { console.error('用法：node r-check-assets.mjs <Z-004 目錄> [--prompts-only]'); process.exit(2); }
  const dir = resolve(arg);
  const videoDir = dirname(dir);
  const fails = [], pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);

  // Z4-G1 檔案齊
  const missing = ['assets.json', 'assets.md', 'assets.html'].filter(f => !existsSync(join(dir, f)));
  const badHtml = existsSync(join(dir, 'assets.html')) && !htmlOk(join(dir, 'assets.html'));
  chk('Z4-G1', missing.length === 0 && !badHtml, `Z-004 檔案齊（缺：${[...missing, ...(badHtml ? ['assets.html 不合格'] : [])].join('、') || '無'}）`);
  if (!existsSync(join(dir, 'assets.json'))) {
    for (const p of pass) console.log(`PASS  ${p}`); for (const f of fails) console.log(`FAIL  ${f}`);
    console.log('\n結果：FAIL'); process.exit(1);
  }

  let a;
  try { a = JSON.parse(readFileSync(join(dir, 'assets.json'), 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { console.log(`FAIL: assets.json 解析失敗：${e.message}`); process.exit(1); }
  const list = arr(a.assets) ? a.assets : [];

  // Z4-G2 schema / aspect
  chk('Z4-G2', a.schema === 'z-remake-assets.v1' && str(a.productSlug) && str(a.videoSlug) && a.aspect === '16:9',
    `schema z-remake-assets.v1／productSlug／videoSlug／aspect=16:9（schema=${a.schema || '?'} aspect=${a.aspect || '?'}）`);

  // Z4-G3 資產卡欄位（含五類 promptPack 規格）
  const g3notes = [];
  let g3 = list.length >= 1;
  const packOk = (p, label, needI2I) => {
    if (!p || typeof p !== 'object') return `${label} 缺 promptPack`;
    if (!str(p.promptCN)) return `${label} 缺 promptCN`;
    if (!p.promptCN.includes('負面：')) return `${label} promptCN 末尾未併入「負面：」段`;
    if ('promptEN' in p || 'negativeEN' in p) return `${label} 只交 CN，不應有 promptEN／negativeEN`;
    if (p.mode !== 'text_to_image' && p.mode !== 'image_to_image') return `${label} mode 無效`;
    if (needI2I) {
      if (p.mode !== 'image_to_image') return `${label} 需 mode=image_to_image`;
      if (p.containsSubjectDescription !== false) return `${label} 圖生圖設定圖需 containsSubjectDescription=false`;
    }
    return '';
  };
  for (const x of list) {
    if (!x || !str(x.id) || !str(x.type) || !TYPES.includes(x.type) || !str(x.name)) { g3 = false; g3notes.push(`${x?.id || '?'} 基本欄位缺／type 無效`); continue; }
    if (x.type === 'voice') {
      if (!str(x.characterId)) { g3 = false; g3notes.push(`${x.id} 缺 characterId（必須綁定角色）`); }
      if (!str(x.characterName)) { g3 = false; g3notes.push(`${x.id} 缺 characterName`); }
      if (!str(x.description)) { g3 = false; g3notes.push(`${x.id} 缺 description`); }
      if (!arr(x.anchors) || x.anchors.length < 3) { g3 = false; g3notes.push(`${x.id} 音色錨點需 ≥3 條`); }
      if (!str(x.voicePromptCN)) { g3 = false; g3notes.push(`${x.id} 缺 voicePromptCN`); }
      if ('promptEN' in x || 'negativeEN' in x) { g3 = false; g3notes.push(`${x.id} 只交 CN，不應有 promptEN／negativeEN`); }
      const vs = (x.promptPack || {}).voiceSample || {};
      if (!str(vs.promptCN)) { g3 = false; g3notes.push(`${x.id}.voiceSample 缺 promptCN`); }
      if (!['text_to_audio', 'audio_to_audio'].includes(vs.mode)) { g3 = false; g3notes.push(`${x.id}.voiceSample mode 需 text_to_audio／audio_to_audio`); }
      if (!str(vs.sampleLine) && !str(x.sampleLine)) { g3 = false; g3notes.push(`${x.id} 缺 sampleLine`); }
      if ('promptEN' in vs || 'negativeEN' in vs) { g3 = false; g3notes.push(`${x.id}.voiceSample 只交 CN`); }
      continue;
    }
    if (!str(x.description)) { g3 = false; g3notes.push(`${x.id} 缺 description`); }
    if (!arr(x.anchors) || x.anchors.length < 1) { g3 = false; g3notes.push(`${x.id} 缺 anchors`); }
    if (!str(x.promptCN) || !x.promptCN.includes('負面：')) { g3 = false; g3notes.push(`${x.id} 缺 promptCN 或未併入「負面：」段`); }
    if ('promptEN' in x || 'negativeEN' in x) { g3 = false; g3notes.push(`${x.id} 只交 CN，不應有 promptEN／negativeEN`); }
    if (x.type === 'character' && (!arr(x.anchors) || x.anchors.length < 3)) { g3 = false; g3notes.push(`${x.id} 角色錨點需 ≥3 條`); }
    const pp = x.promptPack || {};
    if (x.type === 'character') {
      const a = packOk(pp.roleImage, `${x.id}.roleImage`, false); if (a) { g3 = false; g3notes.push(a); }
      const b = packOk(pp.roleSheet, `${x.id}.roleSheet`, true); if (b) { g3 = false; g3notes.push(b); }
    } else if (x.type === 'scene') {
      const a = packOk(pp.sceneMainView, `${x.id}.sceneMainView`, false); if (a) { g3 = false; g3notes.push(a); }
    } else if (x.type === 'product') {
      const a = packOk(pp.productSheet, `${x.id}.productSheet`, true); if (a) { g3 = false; g3notes.push(a); }
    } else if (['prop', 'animal'].includes(x.type) && x.needGenerate === true) {
      const a = packOk(pp.propOrPetSheet, `${x.id}.propOrPetSheet`, true); if (a) { g3 = false; g3notes.push(a); }
    }
  }
  chk('Z4-G3', g3, `資產卡欄位＋promptPack 五類規格＋voice 人聲（assets=${list.length}；${g3notes.join('；') || 'ok'}）`);

  // Z4-G4 originalRefs 原片參考圖存在
  const g4notes = [];
  let g4 = list.length >= 1;
  for (const x of list) {
    if (!['character', 'scene', 'prop'].includes(x.type)) continue;
    const refs = arr(x.originalRefs) ? x.originalRefs : [];
    if (!refs.length) { g4 = false; g4notes.push(`${x.id} 缺 originalRefs（應指向 Z-001/originalAssets/…）`); continue; }
    for (const r of refs) {
      const p = resolve(videoDir, r);
      if (!existsSync(p)) { g4 = false; g4notes.push(`${x.id} originalRefs 缺檔 ${r}`); }
    }
  }
  chk('Z4-G4', g4, `originalRefs 指向原片資產圖（${g4notes.join('；') || 'ok'}）`);

  // Z4-G5 道具規則：只有 changed/needGenerate=true 才生成；未改動只需描述＋錨點
  const g5notes = [];
  let g5 = true;
  for (const x of list.filter(y => y.type === 'prop')) {
    const need = x.needGenerate === true;
    if (need && x.changed !== true) { g5 = false; g5notes.push(`${x.id} needGenerate=true 但 changed≠true（未改動道具不可要求生成）`); }
    if (!need) {
      if (!str(x.detailedDescription)) { g5 = false; g5notes.push(`${x.id} 未改動道具需 detailedDescription`); }
      if (!arr(x.anchors) || x.anchors.length < 3) { g5 = false; g5notes.push(`${x.id} 未改動道具錨點需 ≥3 條`); }
      if (x.generation && (str(x.generation.baseFile) || str(x.generation.finalFile))) { g5 = false; g5notes.push(`${x.id} 未改動道具不應有 generation 檔案`); }
    }
  }
  chk('Z4-G5', g5, `道具規則（只改動/移動道具才生成；未改動只描述＋錨點）（${g5notes.join('；') || 'ok'}）`);

  // Z4-G6 生成結果：needGenerate 的要 ready＋refFile 存在＋16:9＋lineage（--prompts-only 時略過）
  const g6notes = [];
  let g6 = true;
  let generatedCount = 0;
  const refMode = a.referencePolicy?.mode || 'user_upload';
  if (promptsOnly) {
    chk('Z4-G6', true, '提示詞階段（--prompts-only：略過圖片生成檢查；正式生成後需再跑一次）');
  } else {
  for (const x of list) {
    const need = x.needGenerate === true || (x.type === 'character' && x.needGenerate !== false);
    if (!need) continue;
    if (x.type === 'voice') {
      if (x.status !== 'ready') { g6 = false; g6notes.push(`${x.id} 人聲 status=${x.status || '缺'}（未生成完成）`); continue; }
      const vref = str(x.refFile) ? x.refFile : '';
      const vpath = vref ? join(dir, vref) : '';
      if (!vref || !existsSync(vpath)) { g6 = false; g6notes.push(`${x.id} 缺人聲檔 ${vref || 'audio/<id>_voice.wav'}`); continue; }
      if (!/\.(wav|mp3)$/i.test(vpath)) { g6 = false; g6notes.push(`${x.id} 人聲檔需 .wav／.mp3`); }
      try { if (statSync(vpath).size < 1024) { g6 = false; g6notes.push(`${x.id} 人聲檔過小（<1KB）`); } } catch {}
      generatedCount++;
      const vgen = x.generation || {};
      if (!['user_upload', 'ai_direct_generate'].includes(x.voiceSource)) { g6 = false; g6notes.push(`${x.id} voiceSource 需 user_upload／ai_direct_generate`); }
      if (x.voiceSource === 'user_upload') {
        if (vgen.tool !== 'audio_to_audio_plus') { g6 = false; g6notes.push(`${x.id} 有參考人聲需用 audio_to_audio_plus 生成`); }
        if (!str(vgen.inputFile) || !existsSync(resolve(dir, vgen.inputFile))) { g6 = false; g6notes.push(`${x.id} 缺參考人聲檔 generation.inputFile`); }
      } else if (x.voiceSource === 'ai_direct_generate') {
        if (vgen.tool !== 'text_to_audio_plus') { g6 = false; g6notes.push(`${x.id} 直接生成需用 text_to_audio_plus`); }
      }
      if (str(vgen.finalFile) && resolve(dir, vgen.finalFile) !== resolve(dir, vref)) { g6 = false; g6notes.push(`${x.id} refFile 必須＝generation.finalFile`); }
      continue;
    }
    if (x.status !== 'ready') { g6 = false; g6notes.push(`${x.id} status=${x.status || '缺'}（未生成完成）`); continue; }
    const ref = str(x.refFile) ? x.refFile : '';
    const refPath = ref ? join(dir, 'refs', ref) : '';
    if (!ref || !existsSync(refPath)) { g6 = false; g6notes.push(`${x.id} 缺 refs/${ref || '?'}`); continue; }
    generatedCount++;
    const dim = readDims(refPath);
    if (dim) {
      const ratio = dim.width / dim.height;
      if (Math.abs(ratio - 16 / 9) / (16 / 9) > 0.02) { g6 = false; g6notes.push(`${x.id} 圖尺寸 ${dim.width}x${dim.height} 非 16:9`); }
    }
    const gen = x.generation || {};
    if (x.type === 'character') {
      if (!str(gen.baseFile) || !str(gen.finalFile)) { g6 = false; g6notes.push(`${x.id} 角色缺 generation.baseFile／finalFile`); continue; }
      if (!(refMode === 'ai_direct_generate' && !str(gen.userRef))) {
        if (!str(gen.userRef)) { g6 = false; g6notes.push(`${x.id} 角色缺 generation.userRef（非 AI 直接生成模式需上傳參考圖）`); continue; }
        if (!existsSync(resolve(dir, gen.userRef))) { g6 = false; g6notes.push(`${x.id} 用戶參考圖缺檔 ${gen.userRef}`); continue; }
      }
      const basePath = resolve(dir, gen.baseFile);
      if (!existsSync(basePath)) { g6 = false; g6notes.push(`${x.id} 缺基礎角色圖 ${gen.baseFile}`); }
      else {
        const bd = readDims(basePath);
        if (bd && Math.abs(bd.width / bd.height - 9 / 16) / (9 / 16) > 0.02) { g6 = false; g6notes.push(`${x.id} 角色形象圖 ${bd.width}x${bd.height} 非 9:16 全身`); }
        if (x.promptPack?.roleImage?.aspect !== '9:16') { g6 = false; g6notes.push(`${x.id} promptPack.roleImage.aspect 需為 9:16`); }
        if (x.promptPack?.roleSheet?.aspect !== '16:9') { g6 = false; g6notes.push(`${x.id} promptPack.roleSheet.aspect 需為 16:9`); }
      }
      if (!existsSync(resolve(dir, gen.finalFile))) { g6 = false; g6notes.push(`${x.id} 缺角色設定圖 ${gen.finalFile}`); }
      if (resolve(dir, gen.finalFile) !== resolve(refPath)) { g6 = false; g6notes.push(`${x.id} refFile 必須＝generation.finalFile`); }
    } else if (x.type === 'scene') {
      if (gen.mode !== 'main_view_direct') { g6 = false; g6notes.push(`${x.id} 場景 generation.mode 需 main_view_direct`); }
      if (str(gen.finalFile) && !existsSync(resolve(dir, gen.finalFile))) { g6 = false; g6notes.push(`${x.id} 缺場景主視角圖 ${gen.finalFile}`); }
    } else if (x.type === 'prop') {
      if (str(gen.finalFile) && !existsSync(resolve(dir, gen.finalFile))) { g6 = false; g6notes.push(`${x.id} 缺道具圖 ${gen.finalFile}`); }
    }
  }
  chk('Z4-G6', g6, `生成完成＋角色形象圖9:16全身／其餘16:9＋lineage（generated=${generatedCount}；${g6notes.join('；') || 'ok'}）`);
  }

  // Z4-G7 用戶 Gate：角色卡通過後才生成其餘資產卡（--prompts-only 時略過）
  const ua = a.userApproval || {};
  const g7notes = [];
  let g7 = ua.status === 'approved' && str(ua.approvedAt) && ua.characterApproved === true && str(ua.characterApprovedAt);
  if (!g7) g7notes.push('需 userApproval: status=approved、approvedAt、characterApproved=true、characterApprovedAt');
  if (promptsOnly) {
    chk('Z4-G7', true, '提示詞階段（--prompts-only：略過角色卡／整體通過 Gate；正式生成後需再跑一次）');
  } else {
    chk('Z4-G7', g7, `用戶 Gate（${g7notes.join('；') || 'ok'}）`);
  }

  // Z4-G8 重點資產原則：Z-004 只生成 Z-002 assetGenerationPolicy.generateOnly[] 的重點資產（不多不少）
  const swapPath = join(videoDir, 'Z-002', 'swapPlan.json');
  if (existsSync(swapPath)) {
    try {
      const sw = JSON.parse(readFileSync(swapPath, 'utf8').replace(/^\uFEFF/, ''));
      const pol = sw.assetGenerationPolicy;
      if (pol && arr(pol.generateOnly) && pol.generateOnly.length) {
        const allow = [...new Set(pol.generateOnly.map(String))];
        const needIds = list
          .filter(x => x.type !== 'voice' && (x.needGenerate === true || (x.type === 'character' && x.needGenerate !== false) || (x.type === 'product' && x.needGenerate !== false)))
          .map(x => String(x.id));
        const extra = needIds.filter(id => !allow.includes(id));
        const missing = allow.filter(id => !needIds.includes(id));
        const outside = list.filter(x => x.type !== 'voice').map(x => String(x.id)).filter(id => !allow.includes(id));
        const voiceOutside = list.filter(x => x.type === 'voice' && !allow.includes(String(x.characterId || ''))).map(x => `${x.id}→${x.characterId || '?'}`);
        const notes = [];
        if (extra.length) notes.push(`超出 generateOnly：${extra.join('、')}`);
        if (missing.length) notes.push(`缺少 generateOnly 資產：${missing.join('、')}`);
        if (outside.length) notes.push(`assets.json 含非重點資產（應只在 Z-002/Z-003 文字＋錨點）：${outside.join('、')}`);
        if (voiceOutside.length) notes.push(`人聲卡綁定非 generateOnly 角色：${voiceOutside.join('、')}`);
        chk('Z4-G8', notes.length === 0, `重點資產範圍＝generateOnly（${allow.join('、')}；${notes.join('；') || 'ok'}）`);
      } else {
        chk('Z4-G8', true, '重點資產範圍（Z-002 未設 assetGenerationPolicy.generateOnly，沿用預設）');
      }
    } catch (e) {
      chk('Z4-G8', false, `讀取 Z-002/swapPlan.json 核對重點資產範圍失敗：${e.message}`);
    }
  } else {
    chk('Z4-G8', true, '重點資產範圍（未找到 Z-002/swapPlan.json，略過核對）');
  }

  // Z4-G9 角色人聲（voice）綁定：characterId 存在＋一對一＋Z-003 有台詞 speaker 都有對應人聲卡
  const g9notes = [];
  let g9 = true;
  const voiceCards = list.filter(x => x.type === 'voice');
  const charIds = new Set(list.filter(x => x.type === 'character').map(x => String(x.id)));
  const owner = new Map();
  for (const v of voiceCards) {
    const cid = String(v.characterId || '');
    if (!cid) { g9 = false; g9notes.push(`${v.id} 缺 characterId`); continue; }
    if (!charIds.has(cid)) { g9 = false; g9notes.push(`${v.id} characterId=${cid} 不在角色卡中`); continue; }
    if (owner.has(cid)) { g9 = false; g9notes.push(`${cid} 有兩張人聲卡（${owner.get(cid)}、${v.id}）`); continue; }
    owner.set(cid, v.id);
  }
  const scriptPath = join(videoDir, 'Z-003', 'script.json');
  if (existsSync(scriptPath)) {
    try {
      const sc = JSON.parse(readFileSync(scriptPath, 'utf8').replace(/^\uFEFF/, ''));
      const speakers = new Set();
      for (const s of (sc.shots || [])) {
        if (!str(s.dialogue)) continue;
        for (const m of String(s.speaker || '').matchAll(/C\d{2,}/g)) speakers.add(m[0]);
      }
      for (const sp of speakers) {
        if (!owner.has(sp)) { g9 = false; g9notes.push(`有台詞角色 ${sp} 缺人聲卡`); }
      }
      if (speakers.size && voiceCards.length && g9notes.length === 0) g9notes.push(`有台詞角色 ${[...speakers].join('、')} 均已綁定人聲`);
    } catch (e) { g9 = false; g9notes.push(`讀取 Z-003/script.json 失敗：${e.message}`); }
  } else {
    g9notes.push('未找到 Z-003/script.json（略過有台詞角色比對）');
  }
  chk('Z4-G9', g9, `角色人聲（voice）characterId 綁定角色＋有台詞角色齊（${g9notes.join('；') || 'ok'}）`);

  // Z4-G10 角色鎖（CHARACTER LOCK）＋男女主專用臉部錨定參考（Cxx_FACE.PNG；2026-12-24 用戶定）
  const g10notes = [];
  let g10 = true;
  const lockAnchors = (line, lang) => {
    const patterns = lang === 'cn'
      ? [/臉型|臉廓/, /劉海|髮際線|髮型|髮長/, /眼型|眼距|眉眼|眉形|眼/, /鼻/, /唇/, /膚色|膚質/, /妝/, /年齡/]
      : [/face\s*shape|jawline/i, /bangs|hairline|hairstyle|hair\s*length/i, /eye|brow/i, /nose/i, /lip/i, /skin\s*tone|skin\s*texture|fair\s*skin|\bskin\b/i, /makeup/i, /age|twenties|thirties|forties/i];
    return patterns.filter(re => re.test(line)).length;
  };
  for (const x of list.filter(y => y.type === 'character')) {
    const lock = x.characterLock;
    if (!lock || typeof lock !== 'object') {
      g10 = false; g10notes.push(`${x.id} 缺 characterLock{cn,en}（男女主與所有角色必填）`); continue;
    }
    const cn = String(lock.cn || ''); const en = String(lock.en || '');
    if (!str(cn)) { g10 = false; g10notes.push(`${x.id} characterLock.cn 缺`); }
    if (!str(en)) { g10 = false; g10notes.push(`${x.id} characterLock.en 缺`); }
    if (str(cn)) {
      const n = lockAnchors(cn, 'cn');
      if (n < 5) { g10 = false; g10notes.push(`${x.id} characterLock.cn 僅 ${n}/8 臉部錨點（至少 5 項）`); }
      if (!/不換臉/.test(cn) || !/不變臉/.test(cn)) { g10 = false; g10notes.push(`${x.id} characterLock.cn 缺不換臉／不變臉`); }
    }
    if (str(en)) {
      const n = lockAnchors(en, 'en');
      if (n < 5) { g10 = false; g10notes.push(`${x.id} characterLock.en 僅 ${n}/8 臉部錨點（至少 5 項）`); }
      ['no face morph', 'no identity drift', 'no face swap', 'no mid-shot face change'].forEach(p => {
        if (!en.toLowerCase().includes(p)) { g10 = false; g10notes.push(`${x.id} characterLock.en 缺「${p}」`); }
      });
    }
    const faceRef = String(x.faceRef || '');
    const expected = new RegExp(`^${x.id}_FACE\\.png$`, 'i');
    if (!faceRef) { g10 = false; g10notes.push(`${x.id} 缺 faceRef（需 ${x.id}_FACE.PNG）`); }
    else if (!expected.test(faceRef)) { g10 = false; g10notes.push(`${x.id} faceRef=${faceRef} 需命名為 ${x.id}_FACE.PNG`); }
    const rolePrompt = String(x.promptPack?.roleImage?.promptCN || '');
    if (str(cn) && !rolePrompt.replace(/\s+/g, '').includes(cn.replace(/\s+/g, ''))) {
      g10 = false; g10notes.push(`${x.id} promptPack.roleImage.promptCN 未包含 characterLock.cn 原文（角色形象圖也必須角色鎖）`);
    }
    if (!promptsOnly && faceRef) {
      const fp = join(dir, 'refs', faceRef);
      if (!existsSync(fp)) { g10 = false; g10notes.push(`${x.id} 缺角色臉部錨定參考檔 refs/${faceRef}（男女主必備，由原參考圖／已批准劇照裁切）`); }
      else {
        const dims = readDims(fp);
        if (!dims || Math.max(dims.width, dims.height) < 512) { g10 = false; g10notes.push(`${x.id} refs/${faceRef} 尺寸不足或無法讀取（長邊需 ≥512px）`); }
      }
    }
  }
  chk('Z4-G10', g10, `角色鎖（characterLock CN/EN 臉部錨點＋不換臉句）＋男女主專用臉部錨定參考 faceRef（Cxx_FACE.PNG；${promptsOnly ? '--prompts-only 略過檔案檢查' : '檔案存在且長邊≥512'}；${g10notes.join('；') || 'ok'}）`);

  // Z4-G11 角色參考人像只採臉型與五官，其餘（髮型／服飾／鬚髮／疤痕等）一律保留（2026-12-26 用戶鐵律）
  const g11notes = [];
  let g11 = true;
  for (const x of list.filter(y => y.type === 'character')) {
    const gen = x.generation || {};
    const per = a.referencePolicy?.perCharacter?.[x.id];
    const hasRef = str(gen.userRef) || per === 'user_upload' || x.promptPack?.roleImage?.referencePolicy === 'user_upload';
    if (!hasRef) continue;
    const scope = String(gen.referenceScope || x.promptPack?.roleImage?.referenceScope || a.referencePolicy?.scope || '');
    if (scope !== 'face_shape_and_features_only') {
      g11 = false; g11notes.push(`${x.id} 缺 referenceScope:"face_shape_and_features_only"（角色參考人像只可採臉型與五官）`);
    }
    const rp = String(x.promptPack?.roleImage?.promptCN || x.promptCN || '');
    if (!(/臉型/.test(rp) && /五官/.test(rp) && /只(?:採用|取|用|換|改)/.test(rp))) {
      g11 = false; g11notes.push(`${x.id} roleImage 提示詞未寫明只採參考人像的臉型與五官`);
    }
    if (!(/保留/.test(rp) && /髮型/.test(rp) && /服飾|服裝/.test(rp))) {
      g11 = false; g11notes.push(`${x.id} roleImage 提示詞未寫明保留原髮型／服飾／鬚髮／疤痕等`);
    }
    if (!promptsOnly) {
      const es = String(gen.editScope || '');
      if (!(/臉型/.test(es) && /五官/.test(es) && /保留/.test(es))) {
        g11 = false; g11notes.push(`${x.id} generation.editScope 未寫清只改臉型五官、其餘原樣保留`);
      }
    }
  }
  if (g11notes.length === 0) g11notes.push('角色參考人像只採臉型與五官；原髮型／服飾／鬚髮／疤痕等一律保留');
  chk('Z4-G11', g11, `角色參考人像只採臉型與五官，原髮型／服飾／鬚髮／疤痕等一律保留（${g11notes.join('；')}）`);

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

main();