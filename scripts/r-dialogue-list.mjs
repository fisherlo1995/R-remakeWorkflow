#!/usr/bin/env node
// R-remakeWorkflow｜逐鏡台詞表（工具保留；僅 G 技能 Step 1Z 劇本審計版使用，R 系列不要求；零依賴）
// 讀 <branch>/R-003/script.json，逐鏡對上 R-005/telaAssets/segments.json 的鏡號 code（A1、A2…），
// 輸出可直接貼入對話的簡表 Markdown：鏡號（A1、A2…）｜台詞（無台詞＝（無台詞））。
//
// 用法：
//   node r-dialogue-list.mjs <branch 或 <branch>/R-003>
//   node r-dialogue-list.mjs <branch> --out "<file.md>"   # 同時寫檔
//
// 說明：2026-12-27 最新口徑——只有 G 技能首輪一采交「劇本審計版（MP4＋逐鏡台詞表）」；R 技能首輪一采後直接 T-008 審計，全 PASS 後完整一采 MP4 交 Gate 1，不交台詞表。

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

function main() {
  const args = parseArgs(process.argv.slice(2));
  const arg = args._[0];
  if (!arg) { console.error('用法：node r-dialogue-list.mjs <branch 或 <branch>/R-003> [--out <file.md>]'); process.exit(2); }
  let branch = resolve(String(arg));
  if (basename(branch).toUpperCase() === 'R-003') branch = dirname(branch);
  const scriptFile = join(branch, 'R-003', 'script.json');
  if (!existsSync(scriptFile)) { console.error(`[r-dialogue-list] ✗ 找不到 ${scriptFile}`); process.exit(1); }
  const script = readJson(scriptFile);
  const shots = Array.isArray(script.shots) ? script.shots : [];
  if (!shots.length) { console.error('[r-dialogue-list] ✗ script.json 沒有任何鏡'); process.exit(1); }

  // 鏡號 code（A1…）對照：優先 R-005/telaAssets/segments.json，其次 T-007/shotQueue.json
  const codeByShot = new Map();
  const segFile = join(branch, 'R-005', 'telaAssets', 'segments.json');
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
    const label = code || String(s.id || '?');
    const dialogue = typeof s.dialogue === 'string' ? s.dialogue.trim() : '';
    return {
      label,
      dialogue: dialogue || '（無台詞）',
    };
  });

  const lines = [];
  lines.push('| 鏡號 | 台詞 |');
  lines.push('|---|---|');
  for (const r of rows) lines.push(`| ${r.label} | ${r.dialogue.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')} |`);
  const out = lines.join('\n') + '\n';
  process.stdout.write(out);
  if (args.out) {
    const outFile = resolve(String(args.out));
    writeFileSync(outFile, out, 'utf8');
    console.error(`[r-dialogue-list] 已寫入：${outFile}`);
  }
}

main();