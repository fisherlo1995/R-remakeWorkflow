#!/usr/bin/env node
// R-remakeWorkflow｜Step 1 拆解 工具（零依賴 Node ≥18）
// 子命令：
//   resolve   "<抖音分享文本或鏈接>"                  → { url, awemeId, shortcode, videoSlug }
//   download  --url <url> --out <Z-001目錄> [--slug <slug>]
//   decompose --video <mp4> --out <Z-001/rea 目錄> [--vlm] [--lang zh]
//   check     <Z-001目錄>

import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, readdirSync, statSync, copyFileSync,
  writeFileSync, readFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';

const DOUYIN_REPO = 'https://github.com/jiji262/douyin-downloader.git';
const REA_REPO = 'https://github.com/JuneYaooo/rea-video.git';
const PYTHON = process.env.PYTHON || 'python3';

function fail(msg, extra = {}) {
  console.log(JSON.stringify({ ok: false, error: msg, ...extra }, null, 2));
  process.exit(1);
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

function walk(dir, filter, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, filter, acc);
    else if (filter(p, entry.name)) acc.push(p);
  }
  return acc;
}

function newest(files) {
  return files
    .map(f => ({ f, m: statSync(f).mtimeMs }))
    .sort((a, b) => b.m - a.m)[0]?.f;
}

// ---------- resolve ----------

function extractUrls(text) {
  const hits = String(text).match(/https?:\/\/[^\s，。！？、"']+/g) || [];
  return [...new Set(hits.map(u => u.replace(/[)\]}.]+$/, '')))];
}

function classifyUrl(url) {
  const r = {
    url,
    awemeId: '',
    shortcode: '',
  };
  let m = /\/video\/(\d{8,})/.exec(url) || /\/note\/(\d{8,})/.exec(url) || /modal_id=(\d{8,})/.exec(url) || /aweme_id=(\d{8,})/.exec(url);
  if (m) r.awemeId = m[1];
  m = /v\.douyin\.com\/([A-Za-z0-9_-]+)/.exec(url);
  if (m) r.shortcode = m[1];
  return r;
}

async function cmdResolve(args) {
  const raw = args._.join(' ') || args.input || '';
  if (!raw.trim()) fail('缺少抖音鏈接或分享文本');
  const urls = extractUrls(raw);
  if (!urls.length) fail('沒有在輸入中找到 http(s) 鏈接', { input: raw });
  const first = classifyUrl(urls[0]);
  if (!first.awemeId && first.shortcode) {
    try {
      const res = await fetch(urls[0], { redirect: 'manual', signal: AbortSignal.timeout(12000) });
      const loc = res.headers.get('location') || '';
      const hit = classifyUrl(loc);
      if (hit.awemeId) first.awemeId = hit.awemeId;
      if (!first.awemeId && res.status === 200) {
        const text = await res.text();
        const m = /\/video\/(\d{8,})/.exec(text) || /"aweme_id":"?(\d{8,})/.exec(text);
        if (m) first.awemeId = m[1];
      }
    } catch { /* 短鏈展開失敗就用短碼當 slug */ }
  }
  const slug = args.slug || (first.awemeId ? `douyin-${first.awemeId}` : first.shortcode ? `douyin-${first.shortcode}` : `douyin-${Date.now()}`);
  console.log(JSON.stringify({ ok: true, ...first, videoSlug: slug }, null, 2));
}

// ---------- download ----------

function ensureDouyinDownloader() {
  const candidates = [process.env.DOUYIN_DOWNLOADER_DIR, join(homedir(), '.z-tools', 'douyin-downloader')].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(join(c, 'run.py'))) return c;
  }
  const target = candidates[candidates.length - 1];
  mkdirSync(dirname(target), { recursive: true });
  console.error(`[download] 找不到 douyin-downloader，正在 clone 到 ${target} ...`);
  const r = spawnSync('git', ['clone', '--depth', '1', DOUYIN_REPO, target], { encoding: 'utf8' });
  if (r.status !== 0) fail(`clone douyin-downloader 失敗：${(r.stderr || '').trim().slice(-500)}`);
  return target;
}

function yamlStr(s) { return JSON.stringify(String(s)); }

function writeDownloadConfig(configPath, { url, saveDir }) {
  const lines = [
    'link:',
    `  - ${yamlStr(url)}`,
    `path: ${yamlStr(saveDir)}`,
    'video: true',
    'music: false',
    'cover: false',
    'avatar: false',
    'json: true',
    'folderstyle: true',
    'mode:',
    '  - post',
    'number:',
    '    post: 1',
    'increase:',
    '    post: false',
    'thread: 2',
    'retry_times: 3',
    'rate_limit: 2',
    'proxy: ""',
    'database: false',
    'video_quality: highest',
    'auto_cookie: true',
  ];
  if (process.env.DOUYIN_COOKIE) lines.push(`cookie: ${yamlStr(process.env.DOUYIN_COOKIE)}`);
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(configPath, lines.join('\n') + '\n', 'utf8');
}

function cmdDownload(args) {
  const url = args.url;
  const outDir = resolve(args.out || '.');
  if (!url) fail('缺少 --url（抖音視頻鏈接）');
  const slug = args.slug || '';
  const downloader = ensureDouyinDownloader();

  const zDir = outDir;
  const saveDir = join(zDir, 'download', 'raw');
  const configPath = join(zDir, 'download', 'config.yml');
  mkdirSync(saveDir, { recursive: true });
  writeDownloadConfig(configPath, { url, saveDir });

  console.error(`[download] 用 douyin-downloader 下載：${url}`);
  console.error(`[download] 目錄：${downloader}`);
  const r = spawnSync(PYTHON, ['run.py', '-c', configPath, '-u', url, '-p', saveDir], {
    cwd: downloader,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: 420000,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  const log = `${r.stdout || ''}\n${r.stderr || ''}`.trim();
  writeFileSync(join(zDir, 'download', 'download.log'), log, 'utf8');

  const mp4s = walk(saveDir, (p, n) => n.toLowerCase().endsWith('.mp4'));
  if (!mp4s.length) {
    const hint = /cookie|login|登入|登录|verify/i.test(log)
      ? '可能需要抖音 Cookie：到 douyin-downloader 目錄執行 `python -m tools.cookie_fetcher --config config.yml` 掃碼登入，或設定環境變數 DOUYIN_COOKIE 後重試。'
      : (/ModuleNotFoundError|No module named/i.test(log)
        ? '缺少 Python 依賴：在 douyin-downloader 目錄執行 `python3 -m pip install -r requirements.txt` 後重試。'
        : '下載器沒有產出 mp4；請看 Z-001/download/download.log，或請使用者手動提供視頻檔。');
    console.log(JSON.stringify({ ok: false, error: '下載失敗：找不到 mp4', hint, logTail: log.slice(-1200) }, null, 2));
    process.exit(1);
  }

  const srcVideo = newest(mp4s);
  mkdirSync(join(zDir, 'source'), { recursive: true });
  const destVideo = join(zDir, 'source', 'source.mp4');
  copyFileSync(srcVideo, destVideo);
  const destStat = statSync(destVideo);
  if (!destStat.isFile() || destStat.size < 1024) {
    fail('下載到的 mp4 太小（<1KB），唔似有效視頻；請睇 download.log 或改為提供本地視頻檔', { video: destVideo, bytes: destStat.size });
  }
  let metadata = null;
  const jsons = walk(saveDir, (p, n) => n.toLowerCase().endsWith('.json'));
  if (jsons.length) {
    const srcJson = newest(jsons);
    copyFileSync(srcJson, join(zDir, 'source', 'metadata.json'));
    try { metadata = JSON.parse(readFileSync(srcJson, 'utf8')); } catch { metadata = null; }
  }
  console.log(JSON.stringify({
    ok: true,
    video: destVideo,
    videoBytes: destStat.size,
    metadataFile: jsons.length ? join(zDir, 'source', 'metadata.json') : null,
    metadataKeys: metadata && typeof metadata === 'object' ? Object.keys(metadata).slice(0, 30) : [],
    slug,
    downloadedCount: mp4s.length,
  }, null, 2));
}

// ---------- decompose ----------

function resolveReaCli() {
  const probe = spawnSync('rea-video', ['--help'], { encoding: 'utf8' });
  if (probe.status === 0) return { cmd: 'rea-video', prefix: [], cwd: undefined };
  const homeClone = join(homedir(), '.z-tools', 'rea-video');
  if (existsSync(join(homeClone, 'rea_video'))) {
    const probe2 = spawnSync(PYTHON, ['-m', 'rea_video', '--help'], { cwd: homeClone, encoding: 'utf8' });
    if (probe2.status === 0) return { cmd: PYTHON, prefix: ['-m', 'rea_video'], cwd: homeClone };
  }
  return null;
}

function deriveZDir(outDir) {
  const b = basename(outDir);
  if (b === 'rea') return dirname(outDir);
  if (/^Z-001/i.test(b)) return outDir;
  return '';
}

function cmdDecompose(args) {
  const video = resolve(args.video || '');
  const outDir = resolve(args.out || '');
  if (!video || !existsSync(video)) fail(`找不到視頻檔：${video || '(未提供 --video)'}`);
  if (!outDir) fail('缺少 --out（rea 輸出目錄）');

  // 鐵律：鏈接／本地視頻必須落到 <Z-001>/source/source.mp4（本地）
  let localSource = '';
  const zDir = deriveZDir(outDir);
  if (zDir) {
    const destSource = join(zDir, 'source', 'source.mp4');
    mkdirSync(dirname(destSource), { recursive: true });
    if (resolve(video) !== resolve(destSource)) copyFileSync(video, destSource);
    const st = statSync(destSource);
    if (!st.isFile() || st.size < 1024) fail(`source/source.mp4 太小（${st.size} bytes），唔似有效視頻`);
    localSource = destSource;
  }

  const cli = resolveReaCli();
  if (!cli) {
    console.log(JSON.stringify({
      ok: false, needsInstall: true, localSource,
      message: '找不到 rea-video CLI。請先安裝（或設 REA_VIDEO 環境後重試）：',
      instructions: [
        `git clone ${REA_REPO} ~/.z-tools/rea-video`,
        'cd ~/.z-tools/rea-video && python3 -m pip install -e ".[ocr,asr]"',
      ],
    }, null, 2));
    process.exit(2);
  }
  mkdirSync(outDir, { recursive: true });
  const lang = args.lang || 'zh';
  const decArgs = [...cli.prefix, 'decompose', video, '-o', outDir, '--lang', lang];
  if (args.vlm) decArgs.push('--vlm');
  console.error(`[decompose] ${cli.cmd} ${decArgs.join(' ')}`);
  const r = spawnSync(cli.cmd, decArgs, {
    cwd: cli.cwd, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  const log = `${r.stdout || ''}\n${r.stderr || ''}`.trim();
  writeFileSync(join(outDir, 'decompose.log'), log, 'utf8');
  if (r.status !== 0) {
    console.log(JSON.stringify({ ok: false, error: 'rea-video decompose 失敗', logTail: log.slice(-1500) }, null, 2));
    process.exit(1);
  }

  const breakdown = join(outDir, 'breakdown.json');
  let summary = '';
  if (existsSync(breakdown)) {
    const s = spawnSync(cli.cmd, [...cli.prefix, 'summary', breakdown], {
      cwd: cli.cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });
    summary = `${s.stdout || ''}${s.stderr || ''}`.trim();
    writeFileSync(join(outDir, 'summary.txt'), summary, 'utf8');
  }
  console.log(JSON.stringify({
    ok: true,
    reaDir: outDir,
    localSource: localSource || null,
    videoMd: existsSync(join(outDir, 'VIDEO.md')) ? join(outDir, 'VIDEO.md') : null,
    breakdown: existsSync(breakdown) ? breakdown : null,
    reportHtml: existsSync(join(outDir, 'report.html')) ? join(outDir, 'report.html') : null,
    summaryTail: summary.slice(-1200),
  }, null, 2));
}

// ---------- check ----------

function cmdCheck(args) {
  const dir = resolve(args._[0] || '.');
  const file = join(dir, 'teardown.json');
  if (!existsSync(file)) fail(`找不到 ${file}`);
  let d;
  try { d = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { fail(`JSON 解析失敗：${e.message}`); }

  const fails = [];
  const pass = [];
  const chk = (id, cond, msg) => (cond ? pass : fails).push(`${id} ${msg}`);
  const num = v => typeof v === 'number' && Number.isFinite(v);
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const arr = v => Array.isArray(v);

  const src = d.source || {};
  chk('Z2-G1', d.schema === 'z002-teardown.v1' && num(src.durationSec) && src.durationSec > 0 && str(src.videoSlug),
    `schema／source.durationSec／videoSlug（durationSec=${src.durationSec}）`);

  const shots = arr(d.shots) ? d.shots : [];
  const prodOk = new Set(['live', 'ai', 'mixed', '3d', 'code', 'unknown']);
  let shotsOk = shots.length >= 1 && shots.every(s => s && str(s.id) && num(s.startSec) && num(s.endSec) && s.endSec > s.startSec && str(s.visual) && prodOk.has(s.production));
  let contiguous = true;
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (num(s.durationSec) && Math.abs(s.durationSec - (s.endSec - s.startSec)) > 0.05) shotsOk = false;
    if (i > 0 && Math.abs(s.startSec - shots[i - 1].endSec) > 0.15) contiguous = false;
  }
  const coverOk = shots.length > 0 && Math.abs(shots[0].startSec) <= 0.2 && Math.abs(shots[shots.length - 1].endSec - src.durationSec) <= 0.75;
  chk('Z2-G2', shotsOk && contiguous && coverOk, `shots ≥1、時間連續、覆蓋 0–duration（shots=${shots.length}，contiguous=${contiguous}，cover=${coverOk}）`);

  const st = arr(d.structure) ? d.structure : [];
  const stOk = st.length >= 1 && Math.abs(st[0].startSec ?? 999) <= 0.6 && Math.abs((st[st.length - 1].endSec ?? -1) - src.durationSec) <= 0.75;
  chk('Z2-G3', stOk, `structure 從 0 覆蓋到 duration（segments=${st.length}）`);

  const cast = arr(d.cast) ? d.cast : [];
  const castOk = cast.length >= 1 && cast.every(c => c && str(c.id) && ['character', 'scene', 'prop', 'product', 'animal'].includes(c.type) && str(c.name) && str(c.description));
  chk('Z2-G4', castOk, `cast ≥1 且 id／type／name／description 齊（cast=${cast.length}）`);

  chk('Z2-G5', arr(d.dna) && d.dna.length >= 3 && arr(d.doNotCopy) && d.doNotCopy.length >= 1 && arr(d.pending), `dna ≥3、doNotCopy ≥1、pending 為陣列（dna=${(d.dna || []).length}）`);

  // Z2-G6：來源視頻必須已下載到本地 source/source.mp4（唔可以用 rea/ 代替）
  const srcFile = join(dir, 'source', 'source.mp4');
  let srcSize = 0;
  try { srcSize = existsSync(srcFile) ? statSync(srcFile).size : 0; } catch { srcSize = 0; }
  const hasSource = srcSize >= 1024;
  const hasRea = existsSync(join(dir, 'rea'));
  chk('Z2-G6', hasSource && hasRea, `source/source.mp4 已下載到本地（size=${srcSize}）且 rea/ 存在`);

  // Z2-G7：HTML 報告（必做）
  const htmlFile = join(dir, 'teardown.html');
  let htmlOk = false;
  let htmlNote = '缺 teardown.html';
  if (existsSync(htmlFile)) {
    const st = statSync(htmlFile);
    const t = readFileSync(htmlFile, 'utf8');
    const lt = t.toLowerCase();
    const hasBase = lt.includes('<html') && lt.includes('</html>') && t.includes('拆解') && t.includes('source.mp4');
    htmlOk = st.size >= 2000 && hasBase;
    htmlNote = `size=${st.size}，關鍵字=${hasBase}`;
  }
  chk('Z2-G7', htmlOk, `teardown.html 存在、≥2KB、含拆解內容與 source.mp4（${htmlNote}）`);

  for (const p of pass) console.log(`PASS  ${p}`);
  for (const f of fails) console.log(`FAIL  ${f}`);
  console.log(`\n結果：${fails.length ? `FAIL（${fails.length} 項）` : 'PASS'}`);
  process.exit(fails.length ? 1 : 0);
}

// ---------- main ----------

const [cmd, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
switch (cmd) {
  case 'resolve': cmdResolve(args); break;
  case 'download': cmdDownload(args); break;
  case 'decompose': cmdDecompose(args); break;
  case 'check': cmdCheck(args); break;
  default:
    console.log(`R-remakeWorkflow｜Step 1 拆解 工具

用法：
  node z-teardown.mjs resolve   "<抖音分享文本或鏈接>"
  node z-teardown.mjs download  --url <url> --out <Z-001目錄> [--slug <videoSlug>]
  node z-teardown.mjs decompose --video <mp4> --out <Z-001/rea目錄> [--vlm] [--lang zh]
  node z-teardown.mjs check     <Z-001目錄>

要點：來源視頻必須落到 <Z-001>/source/source.mp4（check 的 Z2-G6 會驗 ≥1KB）；
      decompose 會自動複製本地 --video 去 Z-001/source/source.mp4；
      check 亦會驗 teardown.html（必做 HTML 報告，Z2-G7）。`);
}