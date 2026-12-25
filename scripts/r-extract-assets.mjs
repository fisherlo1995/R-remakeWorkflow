#!/usr/bin/env node
// R-remakeWorkflow｜Step 1 原片資產圖提取（零依賴）
// 用法：node r-extract-assets.mjs <Z-001 目錄> [--per-asset 3]
//
// 做乜：讀 Z-001/teardown.json 的 cast[]（角色／場景／道具／產品／動物），
// 逐個資產去 Z-001/rea/shots/ 複製代表鏡頭的靜帧圖 → Z-001/originalAssets/<ID>_<shotId>.jpg
// 並寫 originalAssets.json／originalAssets.md 供 Step 2 替換方案、Step 4 資產卡使用。
// 注意：只是抽取「原片參考圖」；改編後的新資產圖在 Z-004 生成（16:9）。

import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const dirArg = args.find(a => !a.startsWith('--'));
if (!dirArg) { console.error('用法：node r-extract-assets.mjs <Z-001 目錄> [--per-asset 3]'); process.exit(2); }
const dir = resolve(dirArg);
const perIdx = args.indexOf('--per-asset');
const perAsset = perIdx >= 0 ? Math.max(1, Number(args[perIdx + 1]) || 3) : 3;

const tdFile = join(dir, 'teardown.json');
if (!existsSync(tdFile)) { console.error(`FAIL: 找不到 ${tdFile}（先完成拆解並寫 teardown.json）`); process.exit(1); }
let td;
try { td = JSON.parse(readFileSync(tdFile, 'utf8')); } catch (e) { console.error(`FAIL: teardown.json 解析失敗：${e.message}`); process.exit(1); }

const shotsDir = join(dir, 'rea', 'shots');
if (!existsSync(shotsDir)) { console.error(`FAIL: 找不到 ${shotsDir}（先完成 rea-video 拆解）`); process.exit(1); }

const outDir = join(dir, 'originalAssets');
mkdirSync(outDir, { recursive: true });

const pad3 = s => {
  const m = String(s || '').match(/(\d+)/);
  return m ? String(Number(m[1])).padStart(3, '0') : '';
};
// 優先取 16:9 全幅靜帧：新版 rea-video 的 shot_XXX.jpg 是 1920×135 條状縮略圖，
// 全幅幀在 shot_XXX_first.jpg／shot_XXX_mid.jpg；舊版沒有 _first 時才回退 shot_XXX.jpg。
const shotCandidates = sid => {
  const n = pad3(sid);
  return n ? [`shot_${n}_first.jpg`, `shot_${n}_mid.jpg`, `shot_${n}.jpg`] : [];
};

const cast = Array.isArray(td.cast) ? td.cast : [];
if (!cast.length) { console.error('FAIL: teardown.json 無 cast[]，無法提取原片資產圖'); process.exit(1); }

const shotMap = new Map((Array.isArray(td.shots) ? td.shots : []).map(s => [s.id, s]));
const sourceVideo = join(dir, 'source', 'source.mp4');

// 由原片按鏡頭中點抽全幅靜帧（16:9）；cast 可選填 frameAt = { "S12": 29.2 } 覆蓋秒數。
// 抽帧失敗時回退 rea/shots 全幅圖（優先 shot_XXX_first.jpg），最後才用條狀 shot_XXX.jpg。
function extractFrame(sid, frameAt, dest) {
  if (!existsSync(sourceVideo)) return false;
  const s = shotMap.get(sid);
  if (!s) return false;
  const t = Number.isFinite(frameAt) ? frameAt : (Number(s.startSec) + Number(s.endSec)) / 2;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', t.toFixed(3), '-i', sourceVideo, '-frames:v', '1', '-q:v', '2', dest], { encoding: 'utf8' });
  return r.status === 0 && existsSync(dest) && statSync(dest).size > 1024;
}

const manifest = {
  schema: 'z-original-assets.v1',
  generatedAt: new Date().toISOString(),
  sourceVideo: 'source/source.mp4',
  note: '原片資產參考圖（由 source.mp4 按鏡頭中點抽 16:9 全幅靜帧，或由 rea/shots 全幅圖復制）；改編後的最終資產圖在 Z-004 生成。',
  assets: [],
};
const missing = [];
for (const c of cast) {
  const shots = Array.isArray(c.shots) ? c.shots : [];
  const pickShots = (Array.isArray(c.extractShots) && c.extractShots.length) ? c.extractShots : shots;
  const frameAt = (c.frameAt && typeof c.frameAt === 'object') ? c.frameAt : {};
  const files = [];
  // 先清掉同一個資產的舊圖（避免改了 extractShots／shots 後留有上一輪殘圖）
  for (const f of readdirSync(outDir)) {
    if (f.startsWith(`${c.id}_`) && f.toLowerCase().endsWith('.jpg')) rmSync(join(outDir, f), { force: true });
  }
  for (const sid of pickShots) {
    if (files.length >= perAsset) break;
    const name = `${c.id}_${sid}.jpg`;
    const dest = join(outDir, name);
    let ok = false;
    try { ok = extractFrame(sid, frameAt[sid], dest); } catch { ok = false; }
    if (!ok) {
      const src = shotCandidates(sid).map(f => join(shotsDir, f)).find(p => existsSync(p));
      if (src) { try { copyFileSync(src, dest); ok = true; } catch { ok = false; } }
    }
    if (ok) files.push(`originalAssets/${name}`);
  }
  if (!files.length) missing.push(c.id);
  manifest.assets.push({
    id: c.id, type: c.type, name: c.name,
    description: c.description || '',
    shots,
    files,
    recommended: files[0] || null,
  });
}
writeFileSync(join(dir, 'originalAssets.json'), JSON.stringify(manifest, null, 2), 'utf8');

const lines = ['# 原片資產圖（Z-001/originalAssets）', '', '| ID | 類型 | 名稱 | 代表圖 | 原片鏡號 |', '|---|---|---|---|---|'];
for (const a of manifest.assets) {
  lines.push(`| ${a.id} | ${a.type} | ${(a.name || '').replace(/\|/g, '/')} | ${a.recommended || '（無）'} | ${(a.shots || []).join('、')} |`);
}
if (missing.length) lines.push('', `> ⚠ 未能提取圖片的資產：${missing.join('、')}（請人工補圖或改 shots 後重跑）`);
lines.push('', '> 用途：Step 2 替換方案對照、Step 4 資產卡「原片參考（originalRefs）」。');
writeFileSync(join(dir, 'originalAssets.md'), lines.join('\n') + '\n', 'utf8');

const totalFiles = manifest.assets.reduce((n, a) => n + a.files.length, 0);
console.log(JSON.stringify({ ok: true, assets: manifest.assets.length, files: totalFiles, missing, outDir }, null, 2));