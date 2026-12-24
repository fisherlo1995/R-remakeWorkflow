#!/usr/bin/env node
// R-remakeWorkflow｜逐鏡台詞表（給 T 技能首輪一采「台詞審閱版」用；零依賴）
// 讀 <branch>/Z-003/script.json，逐鏡對上 Z-005/telaAssets/segments.json 的鏡號 code（A1、A2…），
// 輸出可直接貼入對話的 Markdown 表：鏡頭 code（shotId）｜時間碼｜角色｜台詞（無台詞＝（無台詞））。
//
// 用法：
//   node z-dialogue-list.mjs <branch 或 <branch>/Z-003>
//   node z-dialogue-list.mjs <branch> --out "<file.md>"   # 同時寫檔
//
// 說明：台詞審閱已移至 T 技能首輪一采之後（R-remakeWorkflow v3.6.0）。本表在 master_first.mp4 發用戶時一併貼在對話。

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

function parseArgs(argv) {
  const out = { _: [] };
  const list = [...argv];
  while (list.length) {
    const item = list.shift();
    if (!item.startsWith('--')) { out._.push(item); continue; }
    let key = item.slice(2);
    let value;
    const eq = key.indexOf('=');
    if (eq >= 0) { value = key.slice(eq + 1); key = key.slice(0, eq); }
    else if (list.length && !list[0].startsWith('--')) value = list.shift();
    else value = true;
    out[key] = value;
  }
  return out;
}
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const fmtSec = (n) => `${Number(n).toFixed(2)}s`;

function main() {
  const args = parseArgs(process.argv.slice(2));
  const arg = args._[0];
  if (!arg) { console.error('用法：node z-dialogue-list.mjs <branch 或 <branch>/Z-003> [--out <file.md>]'); process.exit(2); }
  let branch = resolve(String(arg));
  if (basename(branch).toUpperCase() === 'Z-003') branch = dirname(branch);
  const scriptFile = join(branch, 'Z-003', 'script.json');
  if (!existsSync(scriptFile)) { console.error(`[z-dialogue-list] ✗ 找不到 ${scriptFile}`); process.exit(1); }
  const script = readJson(scriptFile);
  const shots = Array.isArray(script.shots) ? script.shots : [];
  if (!shots.length) { console.error('[z-dialogue-list] ✗ script.json 沒有任何鏡'); process.exit(1); }

  // 鏡號 code（A1…）對照：優先 Z-005/telaAssets/segments.json，其次 T-007/shotQueue.json
  const codeByShot = new Map();
  const segFile = join(branch, 'Z-005', 'telaAssets', 'segments.json');
  const queueFile = join(branch, 'T-007', 'shotQueue.json');
  for (const f of [segFile, queueFile]) {
    if (codeByShot.size) break;
    if (!existsSync(f)) continue;
    try {
      const j = readJson(f);
      for (const s of (Array.isArray(j.shots) ? j.shots : [])) {
        if (s && s.shotId && s.code && !codeByShot.has(s.shotId)) codeByShot.set(s.shotId, s.code);
      }
      for (const it of (Array.isArray(j.items) ? j.items : [])) {
        if (it && it.shotId && it.code && !codeByShot.has(it.shotId)) codeByShot.set(it.shotId, it.code);
      }
    } catch { /* ignore */ }
  }

  const rows = shots.map((s) => {
    const code = codeByShot.get(s.id) || '';
    const label = code ? `${code}（${s.id}）` : String(s.id || '?');
    const speaker = [s.speaker, s.speakerName].filter(Boolean).join(' ').trim();
    const dialogue = typeof s.dialogue === 'string' ? s.dialogue.trim() : '';
    return {
      label,
      time: `${fmtSec(s.startSec)}–${fmtSec(s.endSec)}`,
      speaker: speaker || '—',
      dialogue: dialogue || '（無台詞）',
      hasDialogue: Boolean(dialogue),
    };
  });

  const withD = rows.filter(r => r.hasDialogue).length;
  const lines = [];
  lines.push('| 鏡頭 | 時間碼 | 角色 | 台詞 |');
  lines.push('|---|---|---|---|');
  for (const r of rows) lines.push(`| ${r.label} | ${r.time} | ${r.speaker} | ${r.dialogue.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')} |`);
  lines.push('');
  lines.push(`共 ${rows.length} 鏡（有台詞 ${withD}｜無台詞 ${rows.length - withD}）`);
  const out = lines.join('\n') + '\n';
  process.stdout.write(out);
  if (args.out) {
    const outFile = resolve(String(args.out));
    writeFileSync(outFile, out, 'utf8');
    console.error(`[z-dialogue-list] 已寫入：${outFile}`);
  }
}

main();