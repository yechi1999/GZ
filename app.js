/* 本地工作台 · 纯浏览器本地运行，不发送任何网络请求 */
(function () {
'use strict';

const STORAGE_KEY = 'local-workbench-v2';
const LEGACY_STORAGE_KEY = 'local-workbench-v1';
const UPDATE_URL_KEY = 'local-workbench-update-url';
const APP_VERSION = '2.5.2';
const APP_DATE = '2026-12-25';
const CHANGELOG = [
  { v: '2.5.2', date: '2026-12-25', items: [
    '调册本标签页顺序调整为：总览 → 月度进度 → 下月计划 → 占比分析 → 新增分配 → 数据管理'
  ]},
  { v: '2.5.1', date: '2026-12-25', items: [
    '总览「各站点完成情况」柱状图每个站点后新增该站剩余总数（该站新增目标 − 累计新增），已达成显示「已完成」',
    '副标题补充剩余总数口径说明'
  ]},
  { v: '2.5.0', date: '2026-12-25', items: [
    '「新增分配」保留按具体位置的目标填空，新增可选的「按办事处锁定合计」：填入领导下达的各办事处年底远传模式管理目标后，自动换算为该站新增并锁定行合计，未填站点按总表占比补余',
    '锁定时先满足行合计与位置目标，再进行逐位置分类占比差微调；页面与导出 Excel 同步显示锁定状态与行约束，按年度独立保存'
  ]},
  { v: '2.4.0', date: '2026-12-25', items: [
    '1–2 月也纳入正常调动，年度任务按 1–11 月共 11 个有效月滚动分摊净剩余，尽量在 11 月末完成；12 月仍尽量不新增',
    '年度计划月均参考同步改为 ÷ 11，页面说明与导出 Excel 口径一致'
  ]},
  { v: '2.3.0', date: '2026-12-25', items: [
    '修正下月计划口径：12 月尽量不新增，1–2 月春节不调动，按 3–11 月共 9 个有效月滚动分摊净剩余，尽量在 11 月末完成；年度计划月均参考同步改为 ÷ 9',
    '11 月末推进期结束后，12 月建议新增为 0，单独列出「11 月末未完成缺口（按格分摊）」清单，页面与导出 Excel 同步支持'
  ]},
  { v: '2.2.1', date: '2026-12-25', items: [
    '「进度压力提醒」改为表格全量列出所有项，不再只显示前 8 项，并新增压力倍数与上月实际新增列'
  ]},
  { v: '2.2.0', date: '2026-12-25', items: [
    '下月计划改为 10 个有效月完成：1–2 月春节可能不调动，按 3–12 月共 10 个有效月滚动均摊净剩余，12 月为最后的查漏补缺月；年度计划月均参考同步改为 ÷ 10',
    '「还剩表数」「剩余待完成（净）」表格正数不再显示 + 号，负值仍保留 − 号；修正各办事处执行明细表列错位'
  ]},
  { v: '2.1.0', date: '2026-12-25', items: [
    '新增分配增加「逐位置分类占比差微调」：除各站新增表数占比外，同时优化远传与总表的占比差，且细分到每个位置分类，让各表型下各办事处的占比差都更接近 0',
    '微调采用 2×2 配对换量，各办事处新增合计与各位置新增目标均保持不变；占比差视图与导出 Excel 增加列内离散度、列内最大绝对差'
  ]},
  { v: '2.0.0', date: '2026-12-25', items: [
    '移除全部预置实例数据与示例文件，页面以空白状态启动，年度完全由上传文件名识别',
    '网页源码迁移至 GitHub 仓库 yechi1999/GZ，后续更新统一在该仓库发布'
  ]},
  { v: '1.2.3', date: '2026-12-24', items: [
    '年度下拉仅显示已出现数据的年份，导入其他年份文件时从文件名识别年份并自动加入、切换'
  ]},
  { v: '1.2.2', date: '2026-12-24', items: [
    '固定「占比分析」的数据期与指标切换工具栏位置，切换视图时不再左右漂移'
  ]},
  { v: '1.2.1', date: '2026-12-24', items: [
    '「下月计划」剩余完成量改为按净剩余（年度目标 − 累计新增）计算，下月建议按净剩余与缺口权重分摊，执行后正好达成年度目标'
  ]},
  { v: '1.2.0', date: '2026-12-24', items: [
    '新增「下月计划」：按 1–11 月推进、12 月查漏补缺规则，根据最新进度自动计算下月各办事处 × 各表型建议新增表数，支持基准月切换、进度压力提醒与下月任务 Excel 导出',
    '合并「数据备份与恢复」「使用说明」至左下角「设置」，并新增版本信息与更新检查'
  ]},
  { v: '1.1.0', date: '2026-12-24', items: [
    '年度新增目标按年份独立保存，切换年度互不干扰',
    '占比分析支持切换数据期（年初及任意有明细月份）',
    '打包为单文件离线网页并发布在线静态预览'
  ]},
  { v: '1.0.0', date: '2026-12-24', items: [
    '搭建纯本地调册本工作台，支持 Excel 导入导出与本地存储',
    '实现七列分类、总表/远传占比表、种子 + 迭代比例拟合新增分配与整数校准',
    '实现月度进度统计、完成率与进度汇总 Excel 导出'
  ]}
];
const POSITIONS = ['室内龙头', '室外龙头', '地下小表', '地下大表', '消防表'];
const MODULES = [
  { id: 'book',   name: '调册本',   icon: '册', desc: '年初分配 · 月度进度 · 远传覆盖分析', ready: true },
  { id: 'patrol', name: '巡检',     icon: '巡', desc: '巡检计划与记录', ready: false },
  { id: 'arrear', name: '欠费',     icon: '欠', desc: '欠费清单与催缴跟踪', ready: false },
  { id: 'water',  name: '水量',     icon: '水', desc: '水量统计与产销差', ready: false },
  { id: 'maint',  name: '系统维护', icon: '维', desc: '设备与系统维护记录', ready: false }
];

let state = loadState();
let ui = {
  module: 'book',
  tab: 'overview',
  shareMetric: 'totalShare',
  shareMonth: null,
  allocMode: 'int',
  progressMonth: null,
  planMonth: null,
  planMode: 'next',
  settingsTab: 'version',
  pendingImport: null
};

/* ---------------- 基础工具 ---------------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmt(n, d = 0) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function pct(n, d = 2) { return (n * 100).toFixed(d) + '%'; }
function sum(arr) { return arr.reduce((a, b) => a + (Number(b) || 0), 0); }
function colSums(mat) { return mat[0].map((_, j) => sum(mat.map(r => r[j]))); }
function rowSums(mat) { return mat.map(sum); }
function zeros(r, c) { return Array.from({ length: r }, () => Array(c).fill(0)); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}
function emptyState() {
  return { version: 2, year: null, sites: [], positions: POSITIONS.slice(),
           months: {}, target: POSITIONS.map(() => 0), targets: {}, targetSources: {},
           siteTargets: {}, targetSource: '', progressRef: {}, manualAlloc: {}, sources: {}, years: [],
           appVersion: APP_VERSION };
}
function loadState() {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.months) return migrate(parsed);
    }
  } catch (e) { console.warn('读取本地数据失败', e); }
  return emptyState();
}
function migrate(s) {
  s.months = s.months || {};
  const firstKey = Object.keys(s.months)[0];
  s.sites = s.sites || Object.keys(firstKey && s.months[firstKey].total ? s.months[firstKey].total : {});
  s.positions = s.positions || POSITIONS.slice();
  s.progressRef = s.progressRef || {};
  s.manualAlloc = s.manualAlloc || {};
  s.target = s.target || POSITIONS.map(() => 0);
  s.targets = s.targets || {};
  s.targetSources = s.targetSources || {};
  s.siteTargets = s.siteTargets || {};
  s.sources = s.sources || {};
  s.years = Array.isArray(s.years) ? s.years.map(Number) : [];
  if (s.year) {
    const y = String(s.year);
    if (!s.targets[y]) s.targets[y] = s.target.slice();
    s.target = s.targets[y].slice();
    s.targetSource = s.targetSources[y] || s.targetSource || '';
    s.years.push(Number(s.year));
  } else {
    s.year = null;
    s.targetSource = '';
  }
  s.years = [...new Set(s.years.filter(y => y >= 2000 && y <= 2100))].sort((a, b) => a - b);
  s.appVersion = s.appVersion || APP_VERSION;
  return s;
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { toast('本地存储写入失败：' + e.message); }
}
/* 从上传文件名识别年份（如 2026新增数量 / 202603数据 / 2027年初数据） */
function yearFromName(name) {
  const m = /(20\d{2})/.exec(String(name || ''));
  return m ? Number(m[1]) : null;
}
/* 年度下拉只展示实际出现数据的年份，不预置任何年份 */
function knownYears() {
  const set = new Set((state.years || []).map(Number));
  if (state.year) set.add(Number(state.year));
  const rx = /^(20\d{2})-/;
  Object.keys(state.months || {}).concat(Object.keys(state.progressRef || {}), Object.keys(state.sources || {}))
    .forEach(k => { const m = rx.exec(k); if (m) set.add(Number(m[1])); });
  Object.keys(state.targetSources || {}).forEach(y => {
    if (state.targetSources[y] && /^20\d{2}$/.test(String(y))) set.add(Number(y));
  });
  return [...set].filter(y => y >= 2000 && y <= 2100).sort((a, b) => a - b);
}
function markYear(y, switchTo) {
  const yy = Number(y);
  if (!yy || yy < 2000 || yy > 2100) return;
  state.years = [...new Set([...(state.years || []).map(Number), yy])].sort((a, b) => a - b);
  if (!state.year) {
    state.year = yy;
    state.target = (state.targets[String(yy)] || POSITIONS.map(() => 0)).slice();
    state.targetSource = state.targetSources[String(yy)] || '';
    ui.progressMonth = null; ui.shareMonth = null; ui.planMonth = null;
    saveState(); render();
    return;
  }
  if (switchTo && yy !== Number(state.year)) switchYear(yy);
  else saveState();
}
function switchYear(y) {
  if (state.year) {
    state.targets[String(state.year)] = (state.target || POSITIONS.map(() => 0)).slice();
    state.targetSources[String(state.year)] = state.targetSource || '';
  }
  state.year = Number(y);
  state.target = (state.targets[String(state.year)] || POSITIONS.map(() => 0)).slice();
  state.targetSource = state.targetSources[String(state.year)] || '';
  state.years = [...new Set([...(state.years || []).map(Number), Number(state.year)])].sort((a, b) => a - b);
  ui.progressMonth = null;
  ui.shareMonth = null;
  ui.planMonth = null;
  saveState(); render();
  toast('已切换到 ' + state.year + ' 年，年度目标与数据按年份独立保存');
}

function baseMonthKey() { return state.year ? state.year + '-00' : null; }
function monthKeys() {
  if (!state.year) return [];
  const prefix = state.year + '-';
  const set = new Set([...Object.keys(state.months), ...Object.keys(state.progressRef)]);
  return [...set].filter(k => k.indexOf(prefix) === 0).sort();
}
function dataMonths() { return monthKeys().filter(k => k.endsWith('-00') || /-\d{2}$/.test(k)); }
function monthLabel(key) {
  if (state.months[key]) return state.months[key].label || labelFromKey(key);
  return labelFromKey(key);
}
function labelFromKey(key) {
  const m = /^(\d{4})-(\d{2})$/.exec(key);
  if (!m) return key;
  return m[2] === '00' ? '年初' : parseInt(m[2], 10) + '月';
}
function getRemote(key) {
  if (state.months[key]) return state.months[key].remote;
  if (state.progressRef[key]) return state.progressRef[key];
  return null;
}
function getTotal(key) { return state.months[key] ? state.months[key].total : null; }
function alignSiteData(sites, total, remote) {
  const merged = state.sites.slice();
  sites.forEach(s => { if (merged.indexOf(s) < 0) merged.push(s); });
  merged.sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true }));
  const pad = (mat, orig) => merged.map(s => {
    const i = orig.indexOf(s);
    return i < 0 ? state.positions.map(() => 0) : (mat[i] || state.positions.map(() => 0)).slice();
  });
  Object.keys(state.months).forEach(k => {
    state.months[k].total = pad(state.months[k].total, state.sites);
    state.months[k].remote = pad(state.months[k].remote, state.sites);
  });
  Object.keys(state.progressRef).forEach(k => {
    state.progressRef[k] = pad(state.progressRef[k], state.sites);
  });
  state.sites = merged;
  return { total: pad(total, sites), remote: pad(remote, sites) };
}
function mean(a) { return sum(a) / (a.length || 1); }

/* ---------------- 分类与算法 ---------------- */
function classifyPosition(loc, caliber, jianhao) {
  const jh = String(jianhao == null ? '' : jianhao).trim();
  if (jh === '98') return '消防表';
  const l = String(loc == null ? '' : loc).trim();
  if (l === '室内龙头' || l === '室外龙头') return l;
  if (l === '地下') {
    const c = Number(caliber);
    return (isFinite(c) && c >= 40) ? '地下大表' : '地下小表';
  }
  return l || '未分类';
}
function isRemoteBook(book) {
  const s = String(book == null ? '' : book).trim();
  return ['1', '7', '8', '9'].indexOf(s.charAt(0)) >= 0;
}

/* ② 占比表 */
function computeShare(T, Y) {
  const Tj = colSums(T), Yj = colSums(Y), Ti = rowSums(T), Yi = rowSums(Y);
  const Tt = sum(Ti), Yt = sum(Yi);
  const totalShare = T.map((row, i) => row.map((v, j) => Tj[j] ? v / Tj[j] : 0));
  const remoteShare = Y.map((row, i) => row.map((v, j) => Yj[j] ? v / Yj[j] : 0));
  return { T, Y, Tj, Yj, Ti, Yi, Tt, Yt, totalShare, remoteShare,
           totalShareRow: Ti.map(v => Tt ? v / Tt : 0),
           remoteShareRow: Yi.map(v => Yt ? v / Yt : 0) };
}

/* ③ 新增分配：种子 + 迭代比例拟合 + 逐列整数校准
   rowTarget 可选：各站新增合计（来自领导办事处目标），传入时行合计严格对齐该值 */
function computeAllocation(T, Y, C, rowTarget) {
  const ns = T.length, np = T[0].length;
  const sh = computeShare(T, Y);
  const Ct = sum(C);
  const c = Ct / sh.Tt;
  const rowLocked = Array.isArray(rowTarget) && rowTarget.length === ns;
  const R_i = rowLocked ? rowTarget.slice() : sh.Ti.map(v => c * v);
  // 种子 = 总表占比 × (远传现有 + 新增) − 远传现有，负值截断为 0
  const seed = T.map((row, i) => row.map((v, j) =>
    Math.max(0, (sh.Tj[j] ? v / sh.Tj[j] : 0) * (sh.Yj[j] + C[j]) - Y[i][j])));
  // 迭代比例拟合（IPF）：逐行、逐列缩放至收敛
  let A = seed.map(r => r.slice());
  let iters = 0;
  for (let k = 0; k < 3000; k++) {
    iters = k + 1;
    const rs = rowSums(A);
    A = A.map((row, i) => rs[i] > 0 ? row.map(v => v * R_i[i] / rs[i]) : row.map(() => 0));
    const cs = colSums(A);
    A = A.map(row => row.map((v, j) => cs[j] > 0 ? v * C[j] / cs[j] : 0));
    if (maxAbs(rowSums(A), R_i) < 1e-9 && maxAbs(colSums(A), C) < 1e-9) break;
  }
  // 逐列最大余数法取整，保证列合计 = 目标
  const X = zeros(ns, np);
  for (let j = 0; j < np; j++) {
    const col = A.map(r => r[j]);
    const s = sum(col);
    const raw = col.map(v => s > 0 ? v / s * C[j] : C[j] / ns);
    const fl = raw.map(Math.floor);
    let rest = C[j] - sum(fl);
    const order = raw.map((v, i) => ({ i, f: v - fl[i] })).sort((a, b) => b.f - a.f);
    for (let k = 0; k < rest; k++) fl[order[k % order.length].i]++;
    for (let i = 0; i < ns; i++) X[i][j] = fl[i];
  }
  // 成对微调：列合计不变，令各站 新增÷总表数 更接近 R_i
  const cap = T.map((row, i) => row.map((v, j) => Math.max(0, v - Y[i][j])));
  for (let round = 0; round < ns * np * 2; round++) {
    const rsum = rowSums(X);
    const dev = rsum.map((v, i) => v - R_i[i]);
    let hi = dev.indexOf(Math.max(...dev)), lo = dev.indexOf(Math.min(...dev));
    if (dev[hi] - dev[lo] < 1) break;
    let best = null;
    for (let j = 0; j < np; j++) {
      if (X[hi][j] <= 0) continue;
      if (rowLocked ? X[lo][j] >= cap[lo][j] : X[lo][j] >= A[lo][j] + 1) continue;
      const score = A[hi][j] + A[lo][j];
      if (!best || score > best.score) best = { j, score };
    }
    if (!best) break;
    X[hi][best.j]--;
    X[lo][best.j]++;
  }
  // 锁定模式下再做行合计整数校准：同列换量，列合计不变，行合计严格等于领导目标
  if (rowLocked) {
    const targetR = R_i.map(Math.round);
    for (let guard = 0; guard < ns * np * 500; guard++) {
      const dev = rowSums(X).map((v, i) => v - targetR[i]);
      const hi = dev.indexOf(Math.max(...dev)), lo = dev.indexOf(Math.min(...dev));
      if (dev[hi] <= 0 || dev[lo] >= 0) break;
      let best = null;
      for (let j = 0; j < np; j++) {
        if (X[hi][j] <= 0 || X[lo][j] >= cap[lo][j]) continue;
        const score = Math.min(X[hi][j], cap[lo][j] - X[lo][j]);
        if (!best || score > best.score) best = { j, score };
      }
      if (!best) break;
      X[hi][best.j]--;
      X[lo][best.j]++;
    }
    R_i.splice(0, ns, ...targetR);
  }
  // 逐位置分类的占比差微调：2×2 换量，行合计、列合计均不变
  const refine = refineDiffSpread(X, T, Y, sh, C);
  // 占比差 = 新增后远传占比 − 总表占比，每列合计 ≈ 0
  const YjNew = sh.Yj.map((v, j) => v + C[j]);
  const diff = X.map((row, i) => row.map((v, j) =>
    (YjNew[j] ? (Y[i][j] + v) / YjNew[j] : 0) - (sh.Tj[j] ? T[i][j] / sh.Tj[j] : 0)));
  return { c, R_i, C, seed, A, X, diff, iters, share: sh, YjNew, refine, rowLocked,
           diffSpread: refine.after, diffSpreadBefore: refine.before,
           rowRatio: rowSums(X).map((v, i) => sh.Ti[i] ? v / sh.Ti[i] : 0),
           rowSum: rowSums(X), colSum: colSums(X) };
}

/* ③-附 逐位置分类占比差微调
   目标不只是「各站新增÷总表数接近 c」，还要让每个位置分类内部
   各站点的 (新增后远传占比 − 总表占比) 都尽量接近 0。
   手法：2×2 配对换量 X[i1][j1]-1、X[i1][j2]+1、X[i2][j1]+1、X[i2][j2]-1，
   行合计与列合计严格不变，因此不破坏行约束与列目标，只调整各办事处在不同表型上的分配。
   代价 = 各列占比差离散度（标准差）之和，使每个位置分类都得到改善，不让大列独自主导。 */
function refineDiffSpread(X, T, Y, sh, C) {
  const ns = X.length, np = X[0].length;
  const empty = { rounds: 0, swaps: 0, before: [], after: [], costBefore: 0, costAfter: 0, d: null };
  if (ns < 2 || np < 2) return empty;
  const Dj = sh.Yj.map((v, j) => v + C[j]);      // 新增后该位置远传列合计
  const h = Dj.map(v => v > 0 ? 1 / v : 0);      // 变动 1 张表对占比差的影响
  // 可改造上限：新增远传表数不超过该站该位置的非远传表数
  const cap = T.map((row, i) => row.map((v, j) => Math.max(0, v - Y[i][j])));
  const canCap = C.every((c, j) => c <= cap.reduce((s, r) => s + r[j], 0) + 1e-6);
  const d = X.map((row, i) => row.map((v, j) =>
    (Dj[j] ? (Y[i][j] + v) / Dj[j] : 0) - (sh.Tj[j] ? T[i][j] / sh.Tj[j] : 0)));
  const S = [];                                   // 各列占比差平方和
  for (let j = 0; j < np; j++) {
    let s = 0;
    for (let i = 0; i < ns; i++) s += d[i][j] * d[i][j];
    S.push(s);
  }
  const S0 = S.slice();
  const absCost = s => Math.sqrt(s / ns + 1e-12);
  const base = S0.map(s => Math.max(absCost(s), 1e-9));
  // 相对离散度：各位置分类按自身初始离散度归一化，权重相同，不让大表型主导优化
  const relCost = (s, j) => absCost(s) / base[j];
  const spread = () => S.map((s, j) => ({
    rms: Math.sqrt(s / ns),
    max: Math.max(...d.map(r => Math.abs(r[j])))
  }));
  const before = spread();
  const costBefore = S.reduce((a, s, j) => a + absCost(s), 0);
  const limit = j => 1 + h[j] / base[j]; // 任一位置分类不得比初始离散度更差（容差为 1 张表步长）
  const canAdd = (i, j) => !canCap || X[i][j] < cap[i][j];
  let swaps = 0, rounds = 0;
  const maxRounds = Math.min(12000, ns * np * 800);
  for (let r = 0; r < maxRounds; r++) {
    rounds = r + 1;
    let best = null;
    for (let i1 = 0; i1 < ns; i1++) {
      for (let i2 = i1 + 1; i2 < ns; i2++) {
        for (let j1 = 0; j1 < np; j1++) {
          if (!h[j1] || X[i1][j1] <= 0 || !canAdd(i2, j1)) continue;
          for (let j2 = 0; j2 < np; j2++) {
            if (j2 === j1 || !h[j2] || X[i2][j2] <= 0 || !canAdd(i1, j2)) continue;
            const h1 = h[j1], h2 = h[j2], a = d[i1][j1], b = d[i2][j1], c = d[i1][j2], e = d[i2][j2];
            const dS1 = (a - h1) * (a - h1) - a * a + (b + h1) * (b + h1) - b * b;
            const dS2 = (c + h2) * (c + h2) - c * c + (e - h2) * (e - h2) - e * e;
            // 每个位置分类都不得显著劣化：相对初始离散度设 5% 软上限
            if (relCost(S[j1] + dS1, j1) > limit(j1) || relCost(S[j2] + dS2, j2) > limit(j2)) continue;
            const gain = relCost(S[j1] + dS1, j1) - relCost(S[j1], j1)
                       + relCost(S[j2] + dS2, j2) - relCost(S[j2], j2);
            if (gain < -1e-15 && (!best || gain < best.gain)) best = { gain, i1, i2, j1, j2, dS1, dS2 };
          }
        }
      }
    }
    if (!best) break;
    const { i1, i2, j1, j2, dS1, dS2 } = best;
    X[i1][j1]--; X[i1][j2]++; X[i2][j1]++; X[i2][j2]--;
    d[i1][j1] -= h[j1]; d[i1][j2] += h[j2]; d[i2][j1] += h[j1]; d[i2][j2] -= h[j2];
    S[j1] += dS1; S[j2] += dS2;
    swaps++;
  }
  return { rounds, swaps, before, after: spread(), costBefore, costAfter: S.reduce((a, s) => a + absCost(s), 0), d };
}
function maxAbs(a, b) { return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }

/* ④ 下月计划：1–11 月共 11 个有效月完成，12 月尽量不新增 */
const PLAN_START_MONTH = 1, PLAN_END_MONTH = 11;
const PLAN_MONTHS = PLAN_END_MONTH - PLAN_START_MONTH + 1; // 11 个有效月
function planContext() {
  const keys = [...new Set([baseMonthKey(),
    ...monthKeys().filter(k => k.indexOf(state.year + '-') === 0 && getRemote(k))])].sort();
  let key = (ui.planMonth && getRemote(ui.planMonth)) ? ui.planMonth : keys[keys.length - 1];
  if (!getRemote(key)) key = baseMonthKey();
  return { keys, key, m: Number(key.slice(5, 7)) || 0 };
}
function computeNextPlan(remainMat, m) {
  // 1–11 月均正常调动，共 11 个有效月，赶在 11 月末完成；12 月尽量不新增
  const elapsed = Math.max(0, m - (PLAN_START_MONTH - 1));
  const monthsLeft = Math.max(0, PLAN_MONTHS - elapsed); // 11 月末前的剩余有效月数
  const nextMonth = Math.min(PLAN_END_MONTH, Math.max(PLAN_START_MONTH, m + 1));
  const isMakeup = m >= PLAN_END_MONTH;                 // 推进期结束，12 月尽量不新增
  const netRemain = Math.round(sum(remainMat.map(sum))); // 净剩余 = 年度目标 − 累计新增
  const grid = remainMat.map(r => r.map(v => Math.max(0, Math.round(v || 0))));
  const gridRemain = sum(grid.map(sum));
  // 12 月尽量不新增，因此下月建议为 0；gap 为 11 月末仍未完成的净剩余按格分布
  const budget = monthsLeft > 0 ? Math.max(0, Math.round(netRemain / monthsLeft)) : 0;
  const ns = remainMat.length, np = remainMat[0].length;
  const allocate = amount => {
    let out = zeros(ns, np), exact = null;
    if (amount > 0 && gridRemain > 0) {
      const scale = Math.min(1, amount / gridRemain);
      exact = grid.map(r => r.map(v => v * scale));
      const base = exact.map(r => r.map(Math.floor));
      const rest = amount - sum(base.map(sum));
      const order = [];
      exact.forEach((r, i) => r.forEach((v, j) => order.push({ i, j, f: v - base[i][j] })));
      order.sort((a, b) => b.f - a.f || a.i - b.i || a.j - b.j);
      for (let k = 0; k < rest && order.length; k++) {
        const t = order[k % order.length];
        if (base[t.i][t.j] < grid[t.i][t.j]) base[t.i][t.j]++;
      }
      out = base;
    }
    return { out, exact };
  };
  const res = allocate(budget), gapRes = monthsLeft > 0 ? null : allocate(netRemain);
  return { plan: res.out, gap: gapRes ? gapRes.out : zeros(ns, np),
           monthsLeft, nextMonth, isMakeup, totalRemain: netRemain, gridRemain,
           planTotal: sum(res.out.map(sum)), exact: res.exact };
}

/* ---------------- Excel 读写 ---------------- */
function ensureXlsx() {
  if (typeof XLSX === 'undefined') throw new Error('Excel 解析库未加载，请联网刷新页面后重试（本地数据不受影响）');
}
function readRows(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.onload = e => {
      try {
        ensureXlsx();
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array', cellDates: false });
        resolve({ wb, rows: XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: null, raw: true }) });
      } catch (err) { reject(err); }
    };
    reader.readAsArrayBuffer(file);
  });
}
function parseDetailRows(rows) {
  let sites = [], positions = [], T = [], Y = [], nrows = 0, unknown = {};
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 7) continue;
    const site = String(r[0] == null ? '' : r[0]).trim();
    if (!site || site === '站点') continue;
    const book = r[1], cnt = Number(r[2]), loc = r[3], cal = r[4], jh = r[6];
    const pos = classifyPosition(loc, cal, jh);
    if (POSITIONS.indexOf(pos) < 0) { unknown[pos] = (unknown[pos] || 0) + (isFinite(cnt) ? cnt : 0); continue; }
    let si = sites.indexOf(site);
    if (si < 0) { si = sites.length; sites.push(site); T.push(POSITIONS.map(() => 0)); Y.push(POSITIONS.map(() => 0)); }
    const pj = POSITIONS.indexOf(pos);
    const n = isFinite(cnt) ? cnt : 0;
    T[si][pj] += n;
    if (isRemoteBook(book)) Y[si][pj] += n;
    nrows++;
  }
  // 按站点号排序
  const order = sites.map((s, i) => ({ s, i })).sort((a, b) => a.s.localeCompare(b.s, 'zh-CN', { numeric: true }));
  return {
    sites: order.map(o => o.s),
    total: order.map(o => T[o.i]),
    remote: order.map(o => Y[o.i]),
    rows: nrows,
    unknown
  };
}
function parseTargetRows(rows) {
  const header = (rows[0] || []).map(v => String(v == null ? '' : v).trim());
  const vals = rows[1] || [];
  const target = POSITIONS.map(p => {
    const idx = header.indexOf(p);
    return idx >= 0 ? Math.round(Number(vals[idx]) || 0) : 0;
  });
  // 兼容「剩余目标」+「新增」两列布局
  if (sum(target) === 0) {
    POSITIONS.forEach((p, j) => { if (vals[j + 1] != null) target[j] = Math.round(Number(vals[j + 1]) || 0); });
  }
  return target;
}
function parseProgressRows(rows, year) {
  const out = {};
  const y = Number(year) || state.year;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r[0] == null) continue;
    const m = /^(\d{1,2})月\s*$/.exec(String(r[0]).trim());
    if (!m) continue;
    const mm = String(parseInt(m[1], 10)).padStart(2, '0');
    const key = y + '-' + mm;
    const mat = [];
    for (let k = 1; k <= 5; k++) {
      const rr = rows[i + k];
      if (!rr || rr[0] == null || String(rr[0]).trim() === '总计') break;
      mat.push(POSITIONS.map((_, j) => Math.round(Number(rr[1 + j]) || 0)));
    }
    if (mat.length && sum(mat.map(sum)) > 0) out[key] = mat;
  }
  return out;
}
function guessImportType(name, json) {
  if (/\.json$/i.test(name)) return 'backup';
  if (/新增/.test(name) || /目标/.test(name)) return 'target';
  if (/进度/.test(name)) return 'progress';
  if (/年初/.test(name)) return 'base';
  if (/(20\d{2})(0[1-9]|1[0-2])/.test(name)) return 'month';
  return 'auto';
}
function guessMonthKey(name, isBase) {
  const y = String(yearFromName(name) || state.year || new Date().getFullYear());
  const ym = /(20\d{2})(0[1-9]|1[0-2])/.exec(name)
          || /(20\d{2})\D{0,3}(0?[1-9]|1[0-2])\s*月/.exec(name);
  if (isBase || /年初/.test(name)) return y + '-00';
  return ym ? y + '-' + String(parseInt(ym[2], 10)).padStart(2, '0') : null;
}

function exportWorkbook(sheets, filename) {
  ensureXlsx();
  const wb = XLSX.utils.book_new();
  sheets.forEach(s => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.data), s.name));
  XLSX.writeFile(wb, filename);
}
function buildProgressSheet() {
  // 结构对齐用户年度进度表：A-G 远传表数 / J-P 当月进度 / R-X 还剩表数
  const sites = state.sites, pos = state.positions, np = pos.length;
  const keys = monthKeys().filter(k => getRemote(k));
  const alloc = currentAlloc();
  const Y0 = getRemote(baseMonthKey());
  const targetMat = alloc ? Y0.map((row, i) => row.map((v, j) => v + alloc.X[i][j])) : null;
  const blank = Array(24).fill(null);
  const aoa = [blank.slice()];
  aoa[0][9] = '年度新增目标';
  for (let j = 0; j < np; j++) aoa[0][10 + j] = state.target[j];
  aoa[0][15] = sum(state.target);
  aoa[0][17] = '目标表数 = 年初远传 + 新增分配';

  keys.forEach((key, ki) => {
    const R = getRemote(key);
    if (!R) return;
    const prev = ki > 0 ? getRemote(keys[ki - 1]) : Y0;
    const head = blank.slice();
    head[0] = monthLabel(key);
    for (let j = 0; j < np; j++) head[1 + j] = pos[j];
    head[6] = '总计';
    head[9] = monthLabel(key) + '进度';
    for (let j = 0; j < np; j++) head[10 + j] = pos[j];
    head[15] = '总计';
    head[17] = '还剩表数';
    for (let j = 0; j < np; j++) head[18 + j] = pos[j];
    head[23] = '总计';
    aoa.push(head);
    for (let i = 0; i < sites.length; i++) {
      const row = blank.slice();
      row[0] = sites[i]; row[9] = sites[i]; row[17] = sites[i];
      for (let j = 0; j < np; j++) {
        const v = R[i][j] || 0;
        row[1 + j] = v;
        row[10 + j] = v - ((prev && prev[i]) ? (prev[i][j] || 0) : 0);
        row[18 + j] = targetMat ? targetMat[i][j] - v : null;
      }
      row[6] = sum(row.slice(1, 1 + np));
      row[15] = sum(row.slice(10, 10 + np));
      row[23] = targetMat ? sum(row.slice(18, 18 + np)) : null;
      aoa.push(row);
    }
    const tot = blank.slice();
    tot[0] = '总计'; tot[9] = '总计'; tot[17] = '总计';
    for (let j = 0; j < np; j++) {
      tot[1 + j] = sum(R.map(r => r[j] || 0));
      tot[10 + j] = sum(R.map((r, i) => (r[j] || 0) - ((prev && prev[i]) ? (prev[i][j] || 0) : 0)));
      tot[18 + j] = targetMat ? sum(R.map((r, i) => targetMat[i][j] - (r[j] || 0))) : null;
    }
    tot[6] = sum(tot.slice(1, 1 + np));
    tot[15] = sum(tot.slice(10, 10 + np));
    tot[23] = targetMat ? sum(tot.slice(18, 18 + np)) : null;
    aoa.push(tot);
  });
  return aoa;
}
function buildAllocationSheet() {
  const T = getTotal(baseMonthKey()), Y = getRemote(baseMonthKey()), C = state.target;
  if (!T || !Y) return [['尚未导入 ' + state.year + ' 年年初基础数据', ...state.positions, '合计'],
    [state.year + ' 年度目标', ...C, sum(C)]];
  const rt = siteRowTarget();
  const alloc = computeAllocation(T, Y, C, rt.ok ? rt.R : null);
  const aoa = [
    ['位置', ...state.positions, '合计', rt.ok && rt.R ? '行约束 R（办事处锁定 / 总表占比补余）' : '行约束 R=c×该站总表数', '新增/总表数'],
    ...state.sites.map((s, i) => [s, ...alloc.X[i], alloc.rowSum[i], +alloc.R_i[i].toFixed(2), +alloc.rowRatio[i].toFixed(6)]),
    ['列合计/目标', ...alloc.colSum, sum(alloc.colSum), '', +alloc.c.toFixed(6)],
    [],
    ['占比差（新增后远传占比 − 总表占比）', ...state.positions, '合计'],
    ...state.sites.map((s, i) => [s, ...alloc.diff[i].map(v => +v.toFixed(6)), +sum(alloc.diff[i]).toFixed(6)]),
    ['列合计', ...colSums(alloc.diff).map(v => +v.toFixed(6)), +sum(colSums(alloc.diff)).toFixed(6)],
    ['列内离散度（标准差）', ...alloc.diffSpread.map(v => +v.rms.toFixed(6)), ''],
    ['列内最大绝对差', ...alloc.diffSpread.map(v => +v.max.toFixed(6)), ''],
    [],
    ['目标表数（年初远传 + 分配新增）', ...state.positions, '总计'],
    ...state.sites.map((s, i) => [s, ...Y[i].map((v, j) => v + alloc.X[i][j]), sum(Y[i].map((v, j) => v + alloc.X[i][j]))]),
    ['总计', ...colSums(Y).map((v, j) => v + C[j]), sum(colSums(Y)) + sum(C)],
    [],
    [rt.ok && rt.R
      ? `按办事处锁定：已填 ${rt.locked} 站，新增合计 ${rt.S}；${rt.full ? '全部站点已锁定' : '其余站点按总表占比分摊剩余 ' + (rt.Ct - rt.S) + ' 表'};各站年底目标 = 年初远传 + 锁定新增`
      : '按办事处锁定：未启用，行约束按总表占比自动计算']
  ];
  return aoa;
}
function buildShareSheet() {
  const { key } = sharePeriodKey();
  const T = getTotal(key), Y = getRemote(key);
  const sh = computeShare(T, Y);
  const aoa = [];
  aoa.push(['数据期：' + monthLabel(key) + '（新增分配始终以年初为基准）']);
  aoa.push(['总表占比（各位置列合计 100%）', ...state.positions, '站点占比']);
  state.sites.forEach((s, i) => aoa.push([s, ...sh.totalShare[i].map(v => +v.toFixed(6)), +sh.totalShareRow[i].toFixed(6)]));
  aoa.push(['列合计', ...colSums(sh.totalShare).map(v => +v.toFixed(6)), +sum(sh.totalShareRow).toFixed(6)]);
  aoa.push([]);
  aoa.push(['远传占比（各位置列合计 100%）', ...state.positions, '站点占比']);
  state.sites.forEach((s, i) => aoa.push([s, ...sh.remoteShare[i].map(v => +v.toFixed(6)), +sh.remoteShareRow[i].toFixed(6)]));
  aoa.push(['列合计', ...colSums(sh.remoteShare).map(v => +v.toFixed(6)), +sum(sh.remoteShareRow).toFixed(6)]);
  aoa.push([]);
  aoa.push(['总表数', ...state.positions, '总计']);
  state.sites.forEach((s, i) => aoa.push([s, ...T[i], sh.Ti[i]]));
  aoa.push(['总计', ...sh.Tj, sh.Tt]);
  aoa.push([]);
  aoa.push(['远传表数', ...state.positions, '总计']);
  state.sites.forEach((s, i) => aoa.push([s, ...Y[i], sh.Yi[i]]));
  aoa.push(['总计', ...sh.Yj, sh.Yt]);
  return aoa;
}
function nextPlanData() {
  const alloc = currentAlloc(), Y0 = getRemote(baseMonthKey());
  if (!alloc || !Y0) return null;
  const { keys, key, m } = planContext();
  const R = getRemote(key);
  const targetMat = Y0.map((row, i) => row.map((v, j) => v + alloc.X[i][j]));
  const remain = targetMat.map((row, i) => row.map((v, j) => v - R[i][j]));
  const completed = targetMat.map((row, i) => row.map((v, j) => R[i][j] - Y0[i][j]));
  const prevKey = keys[keys.indexOf(key) - 1] || baseMonthKey();
  const prevR = getRemote(prevKey) || Y0;
  const lastDelta = R.map((row, i) => row.map((v, j) => v - prevR[i][j]));
  const p = computeNextPlan(remain, m);
  return { keys, key, m, R, Y0, alloc, targetMat, remain, completed, lastDelta, p,
           prevKey, annualMonthly: alloc.X.map(r => r.map(v => v / PLAN_MONTHS)) };
}
function buildNextPlanSheet() {
  const d = nextPlanData();
  if (!d) return [['尚未导入年初基础数据或设置年度目标']];
  const { key, m, p, targetMat, remain, completed } = d;
  const pos = state.positions, sites = state.sites;
  const title = p.monthsLeft > 0
    ? `${state.year}年${p.nextMonth}月建议新增任务（基准：${monthLabel(key)}，1–11月共11个有效月，剩余 ${p.monthsLeft} 个月，12月尽量不新增）`
    : `${state.year}年11月末未完成缺口清单（基准：${monthLabel(key)}，12月尽量不新增）`;
  const targetTotal = sum(targetMat.map(sum)), doneTotal = sum(completed.map(sum));
  const aoa = [[title], [], [p.monthsLeft > 0 ? '下月建议新增表数' : '12 月建议新增表数（尽量不新增）'],
    ['站点', ...pos, '站点合计', '累计已完成', '净剩余', '目标达成率']];
  sites.forEach((s, i) => {
    const done = sum(completed[i]);
    aoa.push([s, ...p.plan[i], sum(p.plan[i]), done, sum(remain[i]),
      sum(targetMat[i]) ? +((sum(targetMat[i]) - sum(remain[i])) / sum(targetMat[i])).toFixed(6) : 0]);
  });
  aoa.push(['总计', ...colSums(p.plan), sum(p.plan.map(sum)), doneTotal, p.totalRemain,
    targetTotal ? +((targetTotal - p.totalRemain) / targetTotal).toFixed(6) : 0]);
  if (p.monthsLeft <= 0) {
    aoa.push([], ['11 月末未完成缺口（按格分摊净剩余，需尽量在 11 月内补齐）'], ['站点', ...pos, '站点合计']);
    sites.forEach((s, i) => aoa.push([s, ...p.gap[i], sum(p.gap[i])]));
    aoa.push(['总计', ...colSums(p.gap), sum(p.gap.map(sum))]);
  }
  aoa.push([], ['剩余待完成（目标表数 − 当前远传；负值表示已超额，总计为净剩余）'], ['站点', ...pos, '站点合计']);
  sites.forEach((s, i) => aoa.push([s, ...remain[i], sum(remain[i])]));
  aoa.push(['总计', ...colSums(remain), p.totalRemain]);
  aoa.push([], ['净剩余 = 年度目标 − 累计已完成 = ' + p.totalRemain +
    '（按格补缺合计 ' + p.gridRemain + '，建议数按各格缺口权重分摊净剩余）；12 月尽量不新增，按 1–11 月共 11 个有效月推进']);
  return aoa;
}
function exportBackupJson() {
  const payload = Object.assign({ appVersion: APP_VERSION, exportedAt: new Date().toISOString() }, state);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '本地工作台备份_' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('已导出本地备份');
}
function buildOverviewSheet() {
  const keys = monthKeys();
  const aoa = [['月份', '总表数', '远传表数', '远传占比', '累计新增(远传)', '年度新增目标', '完成率', '剩余表数', '数据来源']];
  const Y0 = getRemote(baseMonthKey());
  const T0 = getTotal(baseMonthKey());
  const b = Y0 ? sum(Y0.map(sum)) : 0;
  const t0 = T0 ? sum(T0.map(sum)) : 0;
  const target = sum(state.target);
  keys.forEach(k => {
    const R = getRemote(k); if (!R) return;
    const T = getTotal(k), t = T ? sum(T.map(sum)) : null;
    const r = sum(R.map(sum));
    const cum = r - b;
    const share = t ? r / t : (t0 ? r / t0 : null);
    aoa.push([monthLabel(k), t == null ? '' : t, r, share == null ? '' : +share.toFixed(6),
      cum, target, +(cum / (target || 1)).toFixed(6), target - cum,
      state.months[k] ? (state.months[k].source || '明细导入') : '进度表导入']);
  });
  return aoa;
}

/* 领导办事处目标（可选）：按「年底远传模式管理目标」填入，换算为该站新增 = 年底目标 − 年初远传
   已填站点锁定其新增合计；未填站点按总表占比分摊剩余新增量，保证行合计之和 = 位置目标合计 */
function siteRowTarget() {
  const T = getTotal(baseMonthKey()), Y = getRemote(baseMonthKey());
  if (!T || !Y || !state.sites.length) return { ok: true, locked: 0, full: false, R: null };
  const map = (state.siteTargets || {})[String(state.year)] || {};
  const Ct = sum(state.target);
  const Ti = rowSums(T);
  const out = state.sites.map((s, i) => {
    const raw = map[s];
    if (raw === undefined || raw === null || raw === '' || !Number.isFinite(Number(raw))) return null;
    return Math.max(0, Math.round(Number(raw) - sum(Y[i])));
  });
  const locked = out.filter(v => v !== null).length;
  if (!locked) return { ok: true, locked: 0, full: false, R: null };
  const S = out.reduce((a, v) => a + (v || 0), 0);
  const full = locked === state.sites.length;
  if (S > Ct) return { ok: false, reason: 'over', locked, full, S, Ct, R: null };
  if (full && S !== Ct) return { ok: false, reason: 'mismatch', locked, full, S, Ct, R: null };
  const unknownTi = Ti.reduce((a, v, i) => out[i] === null ? a + v : a, 0);
  const rest = Ct - S;
  const R = out.map((v, i) => v !== null ? v : (unknownTi > 0 ? rest * Ti[i] / unknownTi : 0));
  return { ok: true, locked, full, S, Ct, R };
}

/* ---------------- 渲染 ---------------- */
function currentAlloc() {
  const T = getTotal(baseMonthKey()), Y = getRemote(baseMonthKey());
  if (!T || !Y) return null;
  const rt = siteRowTarget();
  return computeAllocation(T, Y, state.target, rt.ok ? rt.R : null);
}
function renderNav() {
  document.getElementById('moduleNav').innerHTML = MODULES.map(m => `
    <button class="nav-item ${ui.module === m.id ? 'active' : ''}" data-module="${m.id}">
      <span class="nav-icon">${m.icon}</span><span>${esc(m.name)}</span>
      ${m.ready ? '' : '<span class="nav-badge">待拓展</span>'}
    </button>`).join('');
  document.querySelectorAll('[data-module]').forEach(b => b.onclick = () => {
    ui.module = b.dataset.module; render();
  });
  document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => openSettingsModal());
  const badge = document.getElementById('versionBadge');
  if (badge) badge.textContent = '版本 v' + APP_VERSION + ' · ' + APP_DATE;
  const mod = MODULES.find(m => m.id === ui.module);
  document.getElementById('pageTitle').textContent = mod.name;
  document.getElementById('pageDesc').textContent = mod.desc;
  const years = knownYears();
  const sel = document.getElementById('yearSelect');
  sel.innerHTML = years.length
    ? years.map(y => `<option value="${y}" ${Number(y) === Number(state.year) ? 'selected' : ''}>${y} 年</option>`).join('')
    : '<option value="">暂无年度数据</option>';
  sel.disabled = !years.length;
}
function render() {
  renderNav();
  const box = document.getElementById('workspace');
  if (ui.module !== 'book') {
    const m = MODULES.find(x => x.id === ui.module);
    box.innerHTML = `<div class="placeholder">
      <div class="placeholder-icon">${m.icon}</div>
      <h2>${esc(m.name)} · 模块已预留</h2>
      <p>${esc(m.desc)}<br>工作台采用独立模块结构，后续可直接在此接入该模块的数据表与统计逻辑，<br>不影响已完成的调册本数据。</p>
      <button class="btn" onclick="window.__goBook()">返回调册本</button>
    </div>`;
    window.__goBook = () => { ui.module = 'book'; render(); };
    return;
  }
  const tabs = [
    ['overview', '总览'], ['progress', '月度进度'], ['plan', '下月计划'],
    ['share', '占比分析'], ['alloc', '新增分配'], ['data', '数据管理']
  ];
  let html = `<div class="tabs">${tabs.map(([id, name]) =>
    `<button class="tab ${ui.tab === id ? 'active' : ''}" data-tab="${id}">${name}</button>`).join('')}</div>`;
  html += ({ overview: renderOverview, share: renderShare, alloc: renderAlloc, progress: renderProgress, plan: renderNextPlan, data: renderData }[ui.tab] || renderOverview)();
  box.innerHTML = html;
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; render(); });
  bindTabEvents();
}

function renderOverview() {
  const keys = monthKeys(), Y0 = getRemote(baseMonthKey());
  if (!Y0) return '<div class="card">暂无年初数据，请先在「数据管理」导入年初基础数据。</div>';
  const T0 = getTotal(baseMonthKey());
  const baseT = T0 ? sum(T0.map(sum)) : 0, baseY = sum(Y0.map(sum));
  const target = sum(state.target);
  const valid = keys.filter(k => getRemote(k));
  const latest = valid[valid.length - 1];
  const curY = sum(getRemote(latest).map(sum));
  const cum = curY - baseY, remain = target - cum;
  const rate = target ? cum / target : 0;

  const kpis = [
    { label: '年初总表数', val: fmt(baseT), foot: '册本明细汇总（销根号_计数）' },
    { label: '年初远传表数', val: fmt(baseY), foot: '远传占比 ' + pct(baseY / baseT) },
    { label: state.year + ' 年度新增目标', val: fmt(target), foot: (state.targetSource || '目标设置') + ' · 按年度独立保存', accent: true },
    { label: latest === baseMonthKey() ? '当前远传表数' : monthLabel(latest) + '远传表数', val: fmt(curY), foot: '较年初 ' + (cum >= 0 ? '+' : '') + fmt(cum) },
    { label: '目标完成率', val: pct(rate, 1), foot: '已完成 ' + fmt(cum) + ' / ' + fmt(target), accent: true },
    { label: '剩余待完成', val: fmt(remain), foot: remain <= 0 ? '<span class="up">目标已达成</span>' : '按当前月度进度推进' }
  ];
  let html = `<div class="kpi-grid">${kpis.map(k => `<div class="kpi ${k.accent ? 'accent' : ''}">
    <div class="kpi-label">${esc(k.label)}</div><div class="kpi-value num">${k.val}</div>
    <div class="kpi-foot">${k.foot}</div></div>`).join('')}</div>`;

  html += `<div class="grid-2">
    <div class="card">
      <div class="card-head"><div><div class="card-title">累计新增进度</div>
      <div class="card-sub">累计远传增量与年度目标（含进度表导入月份）</div></div>
      <span class="tag ${rate >= 1 ? 'green' : 'gray'}">${pct(rate, 1)}</span></div>
      <div class="chart-box">${trendChart(valid, baseY, target)}</div>
      <div class="legend"><span><i style="background:var(--primary)"></i>累计新增远传</span>
        <span><i style="background:var(--amber)"></i>年度目标线</span></div>
    </div>
    <div class="card">
      <div class="card-head"><div><div class="card-title">各站点完成情况</div>
      <div class="card-sub">${esc(monthLabel(latest))}累计新增 ÷ 该站新增目标；右侧为该站剩余总数（新增目标 − 累计新增）</div></div></div>
      ${siteProgressBars(latest, Y0)}
    </div>
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">月度新增趋势</div>
    <div class="card-sub">逐月远传表数净增量（当月 − 上月）</div></div>
    <button class="btn btn-sm" data-action="goto-progress">查看月度明细 →</button>
    <button class="btn btn-sm btn-primary" data-action="goto-plan">下月新增计划 →</button></div>
    <div class="chart-box">${barChart(valid)}</div>
  </div>`;
  return html;
}
function trendChart(keys, baseY, target) {
  const pts = keys.map(k => ({ label: monthLabel(k), v: sum(getRemote(k).map(sum)) - baseY }));
  const W = 640, H = 250, pl = 56, pr = 20, pt = 20, pb = 36;
  const maxV = Math.max(target, ...pts.map(p => p.v)) * 1.08 || 1;
  const x = i => pl + (pts.length > 1 ? i * (W - pl - pr) / (pts.length - 1) : (W - pl - pr) / 2);
  const y = v => H - pb - (v / maxV) * (H - pt - pb);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
  const area = line + ` L ${x(pts.length - 1).toFixed(1)} ${H - pb} L ${x(0).toFixed(1)} ${H - pb} Z`;
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = maxV * g / 4, yy = y(v);
    grid += `<line x1="${pl}" y1="${yy}" x2="${W - pr}" y2="${yy}" stroke="#eceff4" stroke-width="1"/>
      <text x="${pl - 8}" y="${yy + 4}" text-anchor="end" fill="#8b95a7" font-size="10">${fmt(v)}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="font-variant-numeric:tabular-nums">
    <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2563eb" stop-opacity=".18"/><stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    <line x1="${pl}" y1="${y(target)}" x2="${W - pr}" y2="${y(target)}" stroke="#d97706" stroke-width="1.4" stroke-dasharray="5 4"/>
    <text x="${pl + 4}" y="${y(target) - 7}" text-anchor="start" fill="#b45309" font-size="10" font-weight="600">目标 ${fmt(target)}</text>
    <path d="${area}" fill="url(#g1)"/>
    <path d="${line}" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="#fff" stroke="#2563eb" stroke-width="2"/>
      <text x="${x(i)}" y="${H - pb + 18}" text-anchor="middle" fill="#5c667a" font-size="10.5">${p.label}</text>`).join('')}
    ${pts.length && pts[pts.length - 1].v ? `<text x="${x(pts.length - 1)}" y="${y(pts[pts.length - 1].v) - 10}" text-anchor="end" fill="#1c2331" font-size="11" font-weight="600">${fmt(pts[pts.length - 1].v)}</text>` : ''}
  </svg>`;
}
function barChart(keys) {
  const bars = [];
  for (let i = 1; i < keys.length; i++) {
    const cur = getRemote(keys[i]), prev = getRemote(keys[i - 1]);
    if (!cur || !prev) continue;
    bars.push({ label: monthLabel(keys[i]), v: sum(cur.map(sum)) - sum(prev.map(sum)) });
  }
  if (!bars.length) return '<div class="notice">暂无多月数据</div>';
  const W = 1040, H = 210, pl = 52, pr = 20, pt = 16, pb = 32;
  const maxV = Math.max(1, ...bars.map(b => Math.abs(b.v))) * 1.15;
  const bw = (W - pl - pr) / bars.length;
  const yZero = H - pb;
  const y = v => yZero - v / maxV * (H - pt - pb);
  let grid = '';
  for (let g = 0; g <= 3; g++) {
    const v = maxV * g / 3, yy = y(v);
    grid += `<line x1="${pl}" y1="${yy}" x2="${W - pr}" y2="${yy}" stroke="#eceff4"/>
      <text x="${pl - 8}" y="${yy + 4}" text-anchor="end" fill="#8b95a7" font-size="10">${fmt(v)}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="font-variant-numeric:tabular-nums">
    ${grid}
    ${bars.map((b, i) => {
      const cx = pl + i * bw + bw / 2, w = Math.min(46, bw * .52);
      const yy = y(Math.max(0, b.v)), hh = Math.abs(y(b.v) - yZero);
      return `<rect x="${cx - w / 2}" y="${yy}" width="${w}" height="${Math.max(1, hh)}" rx="4" fill="${b.v >= 0 ? '#2563eb' : '#b91c1c'}"/>
        <text x="${cx}" y="${b.v >= 0 ? yy - 6 : yZero - 7}" text-anchor="middle" fill="${b.v >= 0 ? '#1c2331' : '#b91c1c'}" font-size="10.5" font-weight="600">${b.v >= 0 ? '+' : ''}${fmt(b.v)}</text>
        <text x="${cx}" y="${H - pb + 18}" text-anchor="middle" fill="#5c667a" font-size="10.5">${b.label}</text>`;
    }).join('')}
  </svg>`;
}
function siteProgressBars(latestKey, Y0) {
  const alloc = currentAlloc();
  const R = getRemote(latestKey);
  if (!R || !alloc) return '<div class="notice">缺少年初总表数据</div>';
  let rows = '';
  (state.sites || []).forEach((s, i) => {
    const cum = sum(R[i]) - (Y0 ? sum(Y0[i]) : 0);
    const target = alloc.rowSum[i];
    const rate = target ? cum / target : 0;
    const remain = target - cum;
    const remainTxt = remain > 0 ? '剩余 ' + fmt(remain) : remain < 0 ? '超额 ' + fmt(-remain) : '已完成';
    rows += `<div class="bar-row"><span class="bar-name">${esc(s)}</span>
      <div class="bar-track"><div class="bar-fill ${rate >= 1 ? 'done' : ''}" style="width:${Math.min(100, Math.max(0, rate * 100))}%"></div></div>
      <span class="bar-val num">${fmt(cum)} / ${fmt(target)} <b style="color:${rate >= 1 ? 'var(--green)' : 'var(--text)'}">${pct(rate, 1)}</b></span>
      <span class="bar-remain num ${remain > 0 ? '' : 'done'}">${remainTxt}</span></div>`;
  });
  return rows;
}

function sharePeriodKey() {
  const detailKeys = monthKeys().filter(k => state.months[k] && state.months[k].total && getRemote(k)).sort();
  let key = (ui.shareMonth && getTotal(ui.shareMonth)) ? ui.shareMonth : baseMonthKey();
  if (!getTotal(key)) key = detailKeys[detailKeys.length - 1] || null;
  return { key, detailKeys };
}
function renderShare() {
  const { key, detailKeys } = sharePeriodKey();
  if (!key) return '<div class="card">暂无年初基础数据。</div>';
  const T = getTotal(key), Y = getRemote(key);
  const sh = computeShare(T, Y);
  const metrics = {
    totalShare: { title: '总表占比表', sub: '各位置列 = 该站该位置总表数 ÷ 该位置全表数；末列 = 该站总表数 ÷ 全表总表数（每列合计 100%）' },
    remoteShare: { title: '远传占比表', sub: '按同一口径计算的现有远传表占比（各位置列合计 100%）' },
    total: { title: '总表数明细', sub: '各站点 × 具体位置的总表数（销根号_计数汇总）' },
    remote: { title: '远传表数明细', sub: '册本号首字符 ∈ {1,7,8,9} 的表数汇总' }
  };
  const m = metrics[ui.shareMetric] || metrics.totalShare;
  const data = ui.shareMetric === 'totalShare' ? sh.totalShare :
               ui.shareMetric === 'remoteShare' ? sh.remoteShare :
               ui.shareMetric === 'total' ? T : Y;
  const rowExtra = ui.shareMetric === 'totalShare' ? sh.totalShareRow :
                   ui.shareMetric === 'remoteShare' ? sh.remoteShareRow :
                   ui.shareMetric === 'total' ? sh.Ti : sh.Yi;
  const colExtra = ui.shareMetric === 'totalShare' ? colSums(sh.totalShare) :
                   ui.shareMetric === 'remoteShare' ? colSums(sh.remoteShare) :
                   ui.shareMetric === 'total' ? sh.Tj : sh.Yj;
  const isPct = ui.shareMetric.indexOf('Share') >= 0;
  const maxVal = Math.max(...data.flat().map(v => Math.abs(v)), 1);
  let html = `<div class="card">
    <div class="card-head"><div><div class="card-title">${m.title} · ${esc(monthLabel(key))}</div>
      <div class="card-sub">${m.sub}；当前数据期：${esc(monthLabel(key))}（默认年初，与新增分配基准一致）</div></div></div>
    <div class="toolbar">
      <label class="field-inline"><span>数据期</span>
        <select class="select" id="shareMonthSel">${detailKeys.map(k =>
          `<option value="${k}" ${k === key ? 'selected' : ''}>${esc(monthLabel(k))}</option>`).join('')}</select></label>
      <div class="pills">${Object.keys(metrics).map(k =>
        `<button class="pill ${ui.shareMetric === k ? 'active' : ''}" data-share="${k}">${metrics[k].title}</button>`).join('')}</div>
      <button class="btn btn-sm" data-action="export-share" style="margin-left:auto">导出 Excel</button>
    </div>
    <div class="table-wrap"><table><thead><tr><th>站点</th>${state.positions.map(p => `<th>${esc(p)}</th>`).join('')}<th>站点合计</th></tr></thead><tbody>`;
  state.sites.forEach((s, i) => {
    html += `<tr><td>${esc(s)}</td>` + data[i].map(v =>
      `<td class="num heat" style="--h:0;background:rgba(37,99,235,${(Math.abs(v) / maxVal * 0.14).toFixed(3)})">${isPct ? pct(v, 2) : fmt(v)}</td>`).join('') +
      `<td class="num"><b>${isPct ? pct(rowExtra[i], 2) : fmt(rowExtra[i])}</b></td></tr>`;
  });
  html += `<tr class="total-row"><td>列合计</td>` + colExtra.map(v =>
    `<td class="num">${isPct ? pct(v, 2) : fmt(v)}</td>`).join('') +
    `<td class="num">${isPct ? pct(sum(rowExtra), 2) : fmt(sum(rowExtra))}</td></tr></tbody></table></div>
    <div class="mat-note">切换「数据期」可查看任意有明细月份的占比变化；<b>新增分配始终以年初为基准</b>，不受此处选择影响。分类口径：简号=98 → 消防表；室内/室外龙头取原分类；地下且口径≥40 → 地下大表，&lt;40 → 地下小表。册本号首字符 0/5/6 → 人工，1/7/8/9 → 远传。</div>
  </div>`;
  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">结构对照</div>
      <div class="card-sub">总表占比与现有远传占比的差异（百分点），用于判断调册优先级</div></div></div>
    <div class="table-wrap"><table><thead><tr><th>站点</th>${state.positions.map(p => `<th>${esc(p)}</th>`).join('')}<th>站点合计</th></tr></thead><tbody>`;
  state.sites.forEach((s, i) => {
    const d = sh.totalShare[i].map((v, j) => sh.remoteShare[i][j] - v);
    html += `<tr><td>${esc(s)}</td>` + d.map(v =>
      `<td class="num ${v >= 0 ? 'pos' : 'neg'}">${(v * 100 >= 0 ? '+' : '') + (v * 100).toFixed(2)}pp</td>`).join('') +
      `<td class="num ${sh.remoteShareRow[i] - sh.totalShareRow[i] >= 0 ? 'pos' : 'neg'}">${((sh.remoteShareRow[i] - sh.totalShareRow[i]) * 100).toFixed(2)}pp</td></tr>`;
  });
  html += '</tbody></table></div></div>';
  return html;
}

function renderAlloc() {
  if (!state.year) return '<div class="card">暂无年度数据，导入 Excel 后年度将由文件名自动识别。</div>';
  const T = getTotal(baseMonthKey()), Y = getRemote(baseMonthKey());
  const rt = siteRowTarget();
  const a = (T && Y) ? computeAllocation(T, Y, state.target, rt.ok ? rt.R : null) : null;
  const mode = ui.allocMode;
  const siteMap = (state.siteTargets || {})[String(state.year)] || {};
  const rtMsg = !rt.ok
    ? `<b>暂未启用锁定</b>：已填站点换算新增合计 ${fmt(rt.S)}，位置目标合计 ${fmt(rt.Ct)}，相差 ${fmt(rt.S - rt.Ct)} 表；请调整位置目标或办事处目标使两者一致后再启用。`
    : (rt.ok && rt.R
      ? `<b>已启用锁定</b>：已锁定 ${rt.locked} 站新增合计 ${fmt(rt.S)}；${rt.full ? '全部办事处已锁定，行合计严格等于所填年底目标' : '其余 ' + (state.sites.length - rt.locked) + ' 站按总表占比分摊剩余 ' + fmt(rt.Ct - rt.S) + ' 表'}。上方各位置目标合计 ${fmt(rt.Ct)} 保持不变。`
      : '未启用：填入任一办事处的年底目标后，该站新增合计将被锁定；全部留空则仍完全按总表占比分配。');
  let html = `<div class="card">
    <div class="card-head"><div><div class="card-title">${state.year} 年度新增目标（按具体位置）</div>
      <div class="card-sub">目标按年度独立保存，切换右上角「年度」可编辑其他年份；修改后自动重新计算分配</div></div>
      <div class="card-tools"><button class="btn btn-sm" data-action="export-alloc">导出分配 Excel</button></div></div>
    <div class="target-grid">${state.positions.map((p, j) => `
      <div class="target-item"><label>${esc(p)}</label>
        <input type="number" min="0" step="1" data-target="${j}" value="${state.target[j] || 0}"></div>`).join('')}</div>
    <div class="card-head" style="padding:0 0 8px"><div>
      <div class="card-title" style="font-size:14px">按办事处锁定合计（可选）</div>
      <div class="card-sub">领导分配下来后，填入各办事处「${state.year}年底远传模式管理目标」；换算新增 = 年底目标 − 年初远传。留空仍按总表占比自动分配，上方位置目标始终保留。</div></div>
      <span class="tag ${!rt.ok ? 'red' : (rt.ok && rt.R ? 'green' : 'gray')}">${!rt.ok ? '目标不一致' : (rt.ok && rt.R ? '已锁定 ' + rt.locked + ' 站' : '未启用')}</span></div>
    <div class="target-grid">${state.sites.map((s, i) => {
      const raw = siteMap[s];
      const has = raw !== undefined && raw !== null && raw !== '' && Number.isFinite(Number(raw));
      const inc = has ? Math.max(0, Math.round(Number(raw) - (Y ? sum(Y[i]) : 0))) : null;
      return `<div class="target-item"><label>${esc(s)} · 年初远传 ${fmt(Y ? sum(Y[i]) : 0)}</label>
        <input type="number" min="0" step="1" data-site-target="${i}" placeholder="年底目标（可留空）" value="${has ? Number(raw) : ''}">
        <div class="muted" style="font-size:11px;margin-top:4px">${has ? (Y ? '换算新增 ' + fmt(inc) : '导入年初数据后换算') : '未锁定'}</div></div>`;
    }).join('')}</div>
    <div class="notice" style="margin-bottom:14px">${Y ? rtMsg : '导入年初基础数据后可按办事处锁定合计。'}</div>
    <div class="formula">
      ${a ? `<b>分配逻辑</b>：c = 新增合计 ÷ 全表总表数 = <code>${fmt(a.c, 6)}</code>；行约束 R = ${a.rowLocked ? '所填办事处年底目标 − 年初远传（已锁定，未填站点按总表占比补余）' : 'c × 该站总表数'}；列约束 C = 各位置新增目标。<br>
      种子 = 总表占比 × (远传现有 + 新增) − 远传现有（负值截断为 0）→ 迭代比例拟合 ${a.iters} 次收敛 → 逐列整数校准，列合计严格等于目标，各站新增÷总表数基本相等。<br>
      再按<b>逐位置分类占比差</b>微调 ${a.refine.swaps} 次：在不改变各站新增合计与各位置目标的前提下跨站跨表型换量，让每个位置分类内各站点的占比差都更接近 0，且各分类离散度均不劣于微调前。<br>
      占比差 = 新增后远传占比 − 总表占比，<b>每列合计 = 0</b>；列内离散度由 ${fmt(a.refine.costBefore * 100, 3)}pp 降至 ${fmt(a.refine.costAfter * 100, 3)}pp。`
      : `<b>${state.year} 年目标已独立保存</b>：当前合计 <code>${fmt(sum(state.target))}</code>。导入该年年初基础数据后，将自动按总表占比与迭代比例拟合分配到各站点。`}
    </div>
    ${a ? `<div class="pills">
      <button class="pill ${mode === 'int' ? 'active' : ''}" data-alloc-mode="int">校准后整数分配</button>
      <button class="pill ${mode === 'ipf' ? 'active' : ''}" data-alloc-mode="ipf">IPF 连续解</button>
      <button class="pill ${mode === 'seed' ? 'active' : ''}" data-alloc-mode="seed">种子矩阵</button>
      <button class="pill ${mode === 'diff' ? 'active' : ''}" data-alloc-mode="diff">占比差</button>
      <button class="pill ${mode === 'target' ? 'active' : ''}" data-alloc-mode="target">目标表数</button>
    </div>` : ''}
  </div>`;
  if (!a) return html + `<div class="card"><div class="notice">尚未导入 ${state.year} 年年初基础数据，可先设置年度目标；导入年初明细后会自动计算分配结果。</div></div>`;

  const modes = {
    int:   { title: '各站点新增分配（整数校准）', sub: '列合计 = 新增目标；右两列为行约束 R 与 新增÷总表数', data: a.X, fmt: v => fmt(v), extra: true },
    ipf:   { title: '迭代比例拟合连续解', sub: '逐行逐列缩放至收敛的中间结果', data: a.A, fmt: v => fmt(v, 1), extra: true },
    seed:  { title: '种子矩阵', sub: '总表占比 × (远传现有 + 新增) − 远传现有，负值取 0', data: a.seed, fmt: v => fmt(v, 1), extra: true },
    diff:  { title: '占比差（新增后远传占比 − 总表占比）', sub: '正值表示该站该位置新增后远传覆盖高于总表占比；微调后每个位置分类内各站点的占比差都更接近 0，每列合计 ≈ 0', data: a.diff, fmt: v => (v * 100 >= 0 ? '+' : '') + (v * 100).toFixed(3) + 'pp', extra: false },
    target:{ title: '目标表数（年初远传 + 分配新增）', sub: '用于与各月远传表数对比，计算还剩表数', data: Y.map((row, i) => row.map((v, j) => v + a.X[i][j])), fmt: v => fmt(v), extra: false }
  };
  const mo = modes[mode] || modes.int;
  const maxAbsV = Math.max(...mo.data.flat().map(v => Math.abs(v)), 1e-9);
  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">${mo.title}</div><div class="card-sub">${mo.sub}</div></div>
    <span class="tag ${mode === 'diff' ? 'green' : ''}">${mode === 'diff' ? '各列合计 ≈ 0 · 逐位置分类微调 ' + a.refine.swaps + ' 次' : '新增合计 ' + fmt(sum(state.target))}</span></div>
    <div class="table-wrap"><table><thead><tr><th>站点</th>${state.positions.map(p => `<th>${esc(p)}</th>`).join('')}
      <th>合计</th>${mo.extra ? `<th>${a.rowLocked ? '行约束 R（锁定）' : '行约束 R'}</th><th>新增/总表数</th>` : ''}</tr></thead><tbody>`;
  state.sites.forEach((s, i) => {
    html += `<tr><td>${esc(s)}</td>` + mo.data[i].map(v => {
      const alpha = Math.min(0.14, Math.abs(v) / maxAbsV * 0.14).toFixed(3);
      const cls = mode === 'diff' ? (v >= 0 ? 'pos' : 'neg') : '';
      return `<td class="num heat ${cls}" style="background:rgba(${mode === 'diff' ? '22,163,74' : '37,99,235'},${v < 0 && mode === 'diff' ? '0.06' : alpha})">${mo.fmt(v)}</td>`;
    }).join('') + `<td class="num"><b>${fmt(sum(mo.data[i]))}</b></td>`;
    if (mo.extra) html += `<td class="num muted">${fmt(a.R_i[i], 1)}</td><td class="num">${pct(a.rowRatio[i], 4)}</td>`;
    html += '</tr>';
  });
  const colTot = colSums(mo.data);
  html += `<tr class="total-row"><td>列合计</td>` + colTot.map(v => `<td class="num">${mo.fmt(v)}</td>`).join('') +
    `<td class="num">${mode === 'diff' ? mo.fmt(sum(colTot)) : fmt(sum(colTot))}</td>`;
  if (mo.extra) html += `<td class="num">${fmt(sum(a.R_i), 1)}</td><td class="num">c = ${pct(a.c, 4)}</td>`;
  html += '</tr>';
  if (mode === 'diff') {
    const pp = v => (v * 100).toFixed(3) + 'pp';
    html += `<tr class="total-row"><td>列内离散度</td>` + a.diffSpread.map(v => `<td class="num">${pp(v.rms)}</td>`).join('') +
      `<td class="num">合计 ${pp(a.refine.costAfter)}</td></tr>`;
    html += `<tr class="total-row"><td>列内最大绝对差</td>` + a.diffSpread.map(v => `<td class="num">${pp(v.max)}</td>`).join('') +
      `<td class="num">最大 ${pp(Math.max(...a.diffSpread.map(v => v.max)))}</td></tr>`;
  }
  html += '</tbody></table></div>';
  html += `<div class="mat-note">${mode === 'int' ? (a.rowLocked
      ? '锁定模式下各站新增合计严格等于行约束 R，列合计严格等于各位置目标；各站新增÷总表数范围 ' +
        pct(Math.min(...a.rowRatio), 4) + '–' + pct(Math.max(...a.rowRatio), 4) + '。'
      : '整数校准后各站新增÷总表数与 c 的偏差不超过 ±' +
        pct(Math.max(...a.rowRatio.map(v => Math.abs(v - a.c))), 4) + '（约 ±' +
        fmt(Math.max(...a.rowSum.map((v, i) => Math.abs(v - a.R_i[i]))), 1) + ' 表）。') : ''}` +
      `${mode === 'diff' ? '逐位置分类微调在不改变各站新增合计、各位置目标的前提下，把各列占比差离散度之和由 ' +
      (a.refine.costBefore * 100).toFixed(3) + 'pp 降至 ' + (a.refine.costAfter * 100).toFixed(3) + 'pp。' : ''}</div></div>`;
  return html;
}

function renderProgress() {
  const keys = monthKeys().filter(k => k !== baseMonthKey() && getRemote(k));
  const Y0 = getRemote(baseMonthKey()), T0 = getTotal(baseMonthKey());
  if (!Y0 || !keys.length) return '<div class="card">暂无月度数据，请在「数据管理」导入月度进度表。</div>';
  if (!ui.progressMonth || !getRemote(ui.progressMonth) || ui.progressMonth === baseMonthKey()) ui.progressMonth = keys[keys.length - 1];
  const key = ui.progressMonth;
  const idx = keys.indexOf(key);
  const prevKey = idx > 0 ? keys[idx - 1] : baseMonthKey();
  const R = getRemote(key), prev = getRemote(prevKey) || Y0, T = getTotal(key);
  const alloc = currentAlloc();
  const targetMat = alloc ? Y0.map((row, i) => row.map((v, j) => v + alloc.X[i][j])) : null;
  const curY = sum(R.map(sum)), prevY = sum(prev.map(sum)), baseY = sum(Y0.map(sum));
  const monthDelta = curY - prevY, cumDelta = curY - baseY, target = sum(state.target);
  const rate = target ? cumDelta / target : 0;
  const hasDetail = !!T;

  let html = `<div class="card">
    <div class="card-head"><div><div class="card-title">月度进度筛选</div>
      <div class="card-sub">按站点 × 具体位置统计远传表数、当月进度与剩余表数</div></div>
      <div class="card-tools">
        <select class="select" id="progressMonthSel">${keys.map(k =>
          `<option value="${k}" ${k === key ? 'selected' : ''}>${monthLabel(k)}${state.months[k] ? '' : '（进度表）'}</option>`).join('')}</select>
        <button class="btn btn-sm btn-primary" data-action="goto-plan">下月新增计划 →</button>
        <button class="btn btn-sm" data-action="export-progress">导出进度 Excel</button>
      </div></div>
    <div class="kpi-grid four" style="margin-bottom:0">
      <div class="kpi"><div class="kpi-label">当月远传表数</div><div class="kpi-value num">${fmt(curY)}</div>
        <div class="kpi-foot">环比 ${monthDelta >= 0 ? '+' : ''}${fmt(monthDelta)}（较${monthLabel(prevKey)}）</div></div>
      <div class="kpi"><div class="kpi-label">累计新增</div><div class="kpi-value num">${fmt(cumDelta)}</div>
        <div class="kpi-foot">目标 ${fmt(target)}</div></div>
      <div class="kpi accent"><div class="kpi-label">完成率</div><div class="kpi-value num">${pct(rate, 1)}</div>
        <div class="kpi-foot">剩余 ${fmt(target - cumDelta)} 表</div></div>
      <div class="kpi"><div class="kpi-label">远传覆盖率</div><div class="kpi-value num">${pct(curY / (hasDetail ? sum(T.map(sum)) : sum(T0.map(sum)) || 1), 2)}</div>
        <div class="kpi-foot">${hasDetail ? '当月总表 ' + fmt(sum(T.map(sum))) : '当月未导入总表明细，按年初总表估算'}</div></div>
    </div>
  </div>`;

  html += `<div class="grid-2">
    <div class="card"><div class="card-head"><div><div class="card-title">${esc(monthLabel(key))}远传表数</div>
      <div class="card-sub">各站点 × 具体位置</div></div></div>
      ${matrixTable(R, state.sites, state.positions, v => fmt(v))}
    </div>
    <div class="card"><div class="card-head"><div><div class="card-title">当月新增（较${esc(monthLabel(prevKey))}）</div>
      <div class="card-sub">本月经销根/册本调动带来的远传净变化</div></div></div>
      ${matrixTable(R.map((row, i) => row.map((v, j) => v - (prev[i][j] || 0))), state.sites, state.positions,
        v => (v > 0 ? '+' : '') + fmt(v), true)}
    </div>
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">还剩表数（目标 − 当前）</div>
      <div class="card-sub">目标 = 年初远传 + 新增分配；负值表示该位置已超额完成</div></div></div>
    ${targetMat ? matrixTable(targetMat.map((row, i) => row.map((v, j) => v - R[i][j])), state.sites, state.positions,
        v => fmt(v), true) : '<div class="notice">缺少年初数据，无法计算剩余</div>'}
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">逐月累计新增汇总</div>
      <div class="card-sub">各月相对年初的远传累计增量与完成率</div></div></div>
    <div class="table-wrap"><table><thead><tr><th>月份</th>${state.positions.map(p => `<th>${esc(p)}</th>`).join('')}
      <th>累计新增</th><th>完成率</th><th>剩余</th><th>来源</th></tr></thead><tbody>`;
  keys.forEach(k => {
    const M = getRemote(k), d = M.map((row, i) => row.map((v, j) => v - Y0[i][j]));
    const tot = sum(d.map(sum)), r = target ? tot / target : 0;
    html += `<tr class="${k === key ? 'sub-row' : ''}"><td>${esc(monthLabel(k))}</td>` +
      d.map(col => `<td class="num">${fmt(sum(col))}</td>`).join('') +
      `<td class="num"><b>${fmt(tot)}</b></td><td class="num">${pct(r, 1)}</td><td class="num">${fmt(target - tot)}</td>
      <td style="text-align:left"><span class="tag ${state.months[k] ? 'green' : 'gray'}">${state.months[k] ? '明细导入' : '进度表'}</span></td></tr>`;
  });
  html += '</tbody></table></div></div>';
  return html;
}

function renderNextPlan() {
  const d = nextPlanData();
  if (!d) return '<div class="card">请先导入年初基础数据并设置年度新增目标。</div>';
  const { keys, key, m, p, targetMat, remain, completed, lastDelta, annualMonthly } = d;
  const sites = state.sites, pos = state.positions;
  const totalTarget = sum(state.target), cum = sum(completed.map(sum));
  const rate = totalTarget ? cum / totalTarget : 0;
  const afterRate = totalTarget ? (cum + p.planTotal) / totalTarget : 0;
  const headDesc = p.monthsLeft <= 0
    ? `${state.year} 年 1–11 月推进期已结束，12 月尽量不新增；下表为 11 月末仍未完成的净剩余缺口（按格分摊），需尽量在 11 月内补齐`
    : `依据 ${esc(monthLabel(key))} 进度，${p.nextMonth} 月建议新增 = 净剩余（年度目标 − 累计新增）÷ ${p.monthsLeft} 个有效月（1–11 月共 11 个有效月，12 月尽量不新增），按各格缺口权重分摊，确保 11 月末完成`;
  const modes = {
    next:    { title: p.monthsLeft > 0 ? state.year + ' 年 ' + p.nextMonth + ' 月建议新增表数' : '11 月末未完成缺口（按格分摊）',
               sub: p.monthsLeft > 0 ? '按净剩余 ÷ 剩余有效月数，再按站点 × 表型缺口权重分摊并整数校准' : '12 月尽量不新增，以下为 11 月末仍需补齐的净剩余分布（各格记 0 表示已达标）',
               data: p.monthsLeft > 0 ? p.plan : p.gap, fmt: v => fmt(v) },
    remain:  { title: '截至 ' + monthLabel(key) + ' 剩余待完成（净）', sub: '目标表数 − 当前远传表数；负值表示该格已超额，合计为净剩余',
               data: remain, fmt: v => fmt(v), signed: true },
    monthly: { title: '年度计划月均参考', sub: '年度分配 ÷ 11（12 月尽量不新增，按 1–11 月 11 个有效月均摊；未扣减已完成进度）',
               data: annualMonthly, fmt: v => fmt(v, 1) },
    last:    { title: '上月实际新增对照', sub: monthLabel(key) + ' 较 ' + monthLabel(d.prevKey) + ' 的远传净增量',
               data: lastDelta, fmt: v => (v > 0 ? '+' : '') + fmt(v), signed: true }
  };
  const mo = modes[ui.planMode] || modes.next;
  let html = `<div class="card">
    <div class="card-head"><div><div class="card-title">下月新增计划 · ${p.monthsLeft > 0 ? p.nextMonth + ' 月推进' : '12 月尽量不新增'}</div>
      <div class="card-sub">${headDesc}</div></div>
      <div class="card-tools">
        <label class="field-inline"><span>基准进度</span>
          <select class="select" id="planMonthSel">${keys.map(k =>
            `<option value="${k}" ${k === key ? 'selected' : ''}>${esc(monthLabel(k))}${state.months[k] ? '' : '（进度表）'}</option>`).join('')}</select></label>
        <button class="btn btn-sm btn-primary" data-action="export-plan">导出下月任务 Excel</button>
      </div></div>
    <div class="kpi-grid four" style="margin-bottom:16px">
      <div class="kpi"><div class="kpi-label">${esc(monthLabel(key))}累计新增</div><div class="kpi-value num">${fmt(cum)}</div>
        <div class="kpi-foot">完成率 ${pct(rate, 1)} · 目标 ${fmt(totalTarget)}</div></div>
      <div class="kpi"><div class="kpi-label">剩余待完成（净）</div><div class="kpi-value num">${fmt(p.totalRemain)}</div>
        <div class="kpi-foot">年度目标 − 累计新增 · 按格补缺合计 ${fmt(p.gridRemain)}</div></div>
      <div class="kpi accent"><div class="kpi-label">${p.monthsLeft > 0 ? p.nextMonth + ' 月建议新增' : '12 月建议新增'}</div>
        <div class="kpi-value num">${fmt(p.planTotal)}</div>
        <div class="kpi-foot">${p.monthsLeft > 0 ? '剩余 ' + p.monthsLeft + ' 个有效月均摊' : '12 月尽量不新增，缺口见下表'}</div></div>
      <div class="kpi"><div class="kpi-label">${p.monthsLeft > 0 ? '下月后预计完成率' : '11 月末完成率'}</div><div class="kpi-value num">${pct(afterRate, 1)}</div>
        <div class="kpi-foot">${p.monthsLeft > 0 ? '按建议执行至 ' + p.nextMonth + ' 月末' : '净剩余 ' + fmt(p.totalRemain) + ' 表待补齐'}</div></div>
    </div>
    <div class="pills" style="margin-bottom:12px">${Object.keys(modes).map(k =>
      `<button class="pill ${ui.planMode === k ? 'active' : ''}" data-plan-mode="${k}">${modes[k].title}</button>`).join('')}</div>
    <div class="card-head" style="padding:0 0 8px"><div class="card-title" style="font-size:14px">${mo.title}</div>
      <div class="card-sub">${mo.sub}</div></div>
    ${matrixTable(mo.data, sites, pos, mo.fmt, !!mo.signed)}
    <div class="mat-note">推进规则：1–11 月均正常调动，年度任务按 <b>1–11 月共 11 个有效月</b>完成，12 月尽量不新增。<b>剩余完成量按净剩余（年度目标 − 累计新增）计算</b>；下月建议按「净剩余 ÷ 剩余有效月数」确定总量，再按各站点 × 表型的缺口权重分摊并做整数校准，已超额完成的格子记 0。11 月末仍未完成的部分单独列为缺口清单，目标表数 = 年初远传 + 年度新增分配。</div>
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">各办事处执行明细</div>
      <div class="card-sub">年度目标、已完成进度、剩余与下月建议一览</div></div></div>
    <div class="table-wrap"><table><thead><tr><th>办事处</th><th>年度新增目标</th><th>已完成</th>
      <th>完成率</th><th>净剩余</th><th>${p.monthsLeft > 0 ? p.nextMonth + ' 月建议' : '11 月末缺口'}</th><th>${p.monthsLeft > 0 ? '执行后完成率' : '补齐后完成率'}</th></tr></thead><tbody>`;
  sites.forEach((s, i) => {
    const alloc = sum(d.alloc.X[i]), done = sum(completed[i]), rem = sum(remain[i]);
    const plan = p.monthsLeft > 0 ? sum(p.plan[i]) : sum(p.gap[i]);
    const r1 = alloc ? done / alloc : 0, r2 = alloc ? (done + plan) / alloc : 0;
    html += `<tr><td>${esc(s)}</td><td class="num">${fmt(alloc)}</td><td class="num">${fmt(done)}</td>
      <td class="num">${pct(r1, 1)}</td>
      <td class="num ${rem < 0 ? 'neg' : ''}">${fmt(rem)}</td>
      <td class="num"><b>${fmt(plan)}</b></td><td class="num">${pct(r2, 1)}</td></tr>`;
  });
  const allocTot = sum(d.alloc.X.map(sum));
  html += `<tr class="total-row"><td>总计</td><td class="num">${fmt(allocTot)}</td><td class="num">${fmt(cum)}</td>
    <td class="num">${pct(rate, 1)}</td><td class="num">${fmt(p.totalRemain)}</td>
    <td class="num">${fmt(p.monthsLeft > 0 ? p.planTotal : sum(p.gap.map(sum)))}</td><td class="num">${pct(afterRate, 1)}</td></tr></tbody></table></div>
  </div>`;

  // 压力提示：下月建议明显高于上月实际产能的格子
  const alerts = [];
  if (m >= 1 && p.monthsLeft > 0) {
    sites.forEach((s, i) => pos.forEach((pn, j) => {
      const need = p.plan[i][j], actual = lastDelta[i][j];
      if (need >= 100 && need > Math.max(0, actual) * 1.5) alerts.push({ s, pn, need, actual });
    }));
    alerts.sort((a, b) => (b.need - Math.max(0, b.actual)) - (a.need - Math.max(0, a.actual)));
  }
  if (alerts.length) {
    html += `<div class="card"><div class="card-head"><div><div class="card-title">进度压力提醒</div>
      <div class="card-sub">下月建议新增量超过上月实际增量 1.5 倍且不少于 100 表的站点 × 表型，全部 ${alerts.length} 项按超出上月产能的幅度从高到低列出</div></div>
      <span class="tag gray">${alerts.length} 项</span></div>
      <div class="table-wrap"><table><thead><tr><th>站点</th><th>表型</th><th>下月建议新增</th><th>上月实际新增</th><th>压力倍数</th></tr></thead><tbody>` +
      alerts.map(a => `<tr><td>${esc(a.s)}</td><td>${esc(a.pn)}</td>
        <td class="num"><b>${fmt(a.need)}</b></td>
        <td class="num ${a.actual < 0 ? 'neg' : ''}">${fmt(a.actual)}</td>
        <td class="num">${a.actual > 0 ? (a.need / a.actual).toFixed(1) + '×' : '—'}</td></tr>`).join('') +
      `</tbody></table></div>
      <div class="mat-note">压力倍数 = 下月建议新增 ÷ 上月实际新增；上月无新增或减少时以「—」表示，此时建议量相对上月产能偏高，需优先安排。</div></div>`;
  }
  return html;
}
function matrixTable(mat, sites, positions, formatter, signed) {
  let h = `<div class="table-wrap"><table><thead><tr><th>站点</th>${positions.map(p => `<th>${esc(p)}</th>`).join('')}<th>总计</th></tr></thead><tbody>`;
  sites.forEach((s, i) => {
    h += `<tr><td>${esc(s)}</td>` + mat[i].map(v => {
      const cls = signed ? (v > 0 ? 'pos' : v < 0 ? 'neg' : 'muted') : '';
      return `<td class="num ${cls}">${formatter(v)}</td>`;
    }).join('') + `<td class="num"><b>${formatter(sum(mat[i]))}</b></td></tr>`;
  });
  const cs = colSums(mat);
  h += `<tr class="total-row"><td>总计</td>` + cs.map(v => `<td class="num">${formatter(v)}</td>`).join('') +
    `<td class="num">${formatter(sum(cs))}</td></tr></tbody></table></div>`;
  return h;
}

function renderData() {
  const keys = monthKeys();
  let html = `<div class="card">
    <div class="card-head"><div><div class="card-title">数据导入</div>
      <div class="card-sub">支持年初数据、各月明细、新增数量、进度汇总表及备份文件；解析只在浏览器本地进行</div></div></div>
    <div class="dropzone" id="dropzone">
      <div class="dropzone-title">点击选择或拖入 Excel 文件</div>
      <div class="dropzone-sub">.xlsx / .xls / .json · 自动识别年初、月度明细、新增数量与进度汇总</div>
    </div>
    <div class="section-gap"></div>
    <div class="pills">
      <button class="btn btn-sm" data-import="base">导入年初数据</button>
      <button class="btn btn-sm" data-import="month">导入月度明细</button>
      <button class="btn btn-sm" data-import="target">导入新增数量</button>
      <button class="btn btn-sm" data-import="progress">导入进度汇总表</button>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">导出与备份</div>
      <div class="card-sub">全部数据可随时导出为 Excel 或 JSON 备份，方便转移与归档</div></div></div>
    <div class="pills">
      <button class="btn btn-sm" data-action="export-progress">导出进度汇总 Excel</button>
      <button class="btn btn-sm btn-primary" data-action="export-plan">导出下月任务 Excel</button>
      <button class="btn btn-sm" data-action="export-alloc">导出新增分配 Excel</button>
      <button class="btn btn-sm" data-action="export-share">导出占比分析 Excel</button>
      <button class="btn btn-sm" data-action="export-backup">导出完整备份 JSON</button>
      <button class="btn btn-sm" data-action="import-backup">导入备份 JSON</button>
      <button class="btn btn-sm btn-danger" data-action="clear-all">清空全部数据</button>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="card-head"><div><div class="card-title">已保存的数据集</div>
      <div class="card-sub">仅保留聚合结果（站点 × 位置），原始明细不会上传到任何地方</div></div>
      <span class="tag green">${keys.length} 个数据期</span></div>
    <div class="table-wrap"><table><thead><tr><th>数据期</th><th>类型</th><th>明细行数</th>
      <th>总表数</th><th>远传表数</th><th>来源文件</th><th>操作</th></tr></thead><tbody>`;
  keys.forEach(k => {
    const m = state.months[k], ref = state.progressRef[k];
    const R = getRemote(k), T = getTotal(k);
    html += `<tr><td>${esc(monthLabel(k))} <span class="muted">${esc(k)}</span></td>
      <td>${m ? '<span class="tag green">明细导入</span>' : '<span class="tag gray">进度表</span>'}</td>
      <td class="num">${m && m.rows ? fmt(m.rows) : '—'}</td>
      <td class="num">${T ? fmt(sum(T.map(sum))) : '—'}</td>
      <td class="num">${R ? fmt(sum(R.map(sum))) : '—'}</td>
      <td style="text-align:left;max-width:260px;overflow:hidden;text-overflow:ellipsis">${esc(m ? (m.source || '') : (state.sources[k] || '进度表导入'))}</td>
      <td><button class="btn btn-sm btn-ghost" data-del-key="${k}">移除</button></td></tr>`;
  });
  html += `</tbody></table></div>
    <div class="mat-note">浏览器本地存储（localStorage）容量有限，系统仅保存聚合矩阵与配置；导入 3 万余行明细后通常只占数 KB。</div>
  </div>`;
  return html;
}

/* ---------------- 事件 ---------------- */
function bindTabEvents() {
  const dz = document.getElementById('dropzone');
  if (dz) {
    dz.onclick = () => triggerImport('auto');
    dz.ondragover = e => { e.preventDefault(); dz.classList.add('drag'); };
    dz.ondragleave = () => dz.classList.remove('drag');
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove('drag'); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0], 'auto'); };
  }
  document.querySelectorAll('[data-import]').forEach(b => b.onclick = () => triggerImport(b.dataset.import));
  document.querySelectorAll('[data-share]').forEach(b => b.onclick = () => { ui.shareMetric = b.dataset.share; render(); });
  document.querySelectorAll('[data-alloc-mode]').forEach(b => b.onclick = () => { ui.allocMode = b.dataset.allocMode; render(); });
  document.querySelectorAll('[data-plan-mode]').forEach(b => b.onclick = () => { ui.planMode = b.dataset.planMode; render(); });
  document.querySelectorAll('[data-target]').forEach(inp => inp.onchange = () => {
    const j = Number(inp.dataset.target);
    state.target[j] = Math.max(0, Math.round(Number(inp.value) || 0));
    state.targets[String(state.year)] = state.target.slice();
    saveState(); render(); toast('已更新 ' + state.year + ' 年新增目标并重新分配');
  });
  document.querySelectorAll('[data-site-target]').forEach(inp => inp.onchange = () => {
    const s = state.sites[Number(inp.dataset.siteTarget)];
    const y = String(state.year);
    state.siteTargets = state.siteTargets || {};
    state.siteTargets[y] = state.siteTargets[y] || {};
    const raw = String(inp.value).trim();
    if (raw === '') delete state.siteTargets[y][s];
    else state.siteTargets[y][s] = Math.max(0, Math.round(Number(raw) || 0));
    saveState(); render(); toast('已更新 ' + s + ' 的年底目标并重新分配');
  });
  const psel = document.getElementById('progressMonthSel');
  if (psel) psel.onchange = () => { ui.progressMonth = psel.value; render(); };
  const ssel = document.getElementById('shareMonthSel');
  if (ssel) ssel.onchange = () => { ui.shareMonth = ssel.value; render(); };
  const plsel = document.getElementById('planMonthSel');
  if (plsel) plsel.onchange = () => { ui.planMonth = plsel.value; render(); };
  document.querySelectorAll('[data-del-key]').forEach(b => b.onclick = () => {
    const k = b.dataset.delKey;
    delete state.months[k]; delete state.progressRef[k]; delete state.sources[k];
    saveState(); render(); toast('已移除 ' + monthLabel(k) + ' 数据');
  });
  document.querySelectorAll('[data-action]').forEach(b => b.onclick = () => {
    const a = b.dataset.action;
    if (a === 'goto-progress') { ui.tab = 'progress'; render(); }
    else if (a === 'goto-plan') { ui.tab = 'plan'; render(); }
    else if (a === 'export-progress') exportWorkbook([
      { name: '总览', data: buildOverviewSheet() },
      { name: '月度进度', data: buildProgressSheet() },
      { name: '下月计划', data: buildNextPlanSheet() },
      { name: '新增分配', data: buildAllocationSheet() },
      { name: '占比分析', data: buildShareSheet() }
    ], state.year + '调册本进度汇总.xlsx');
    else if (a === 'export-plan') exportWorkbook([{ name: '下月任务', data: buildNextPlanSheet() }], state.year + '下月新增任务.xlsx');
    else if (a === 'export-alloc') exportWorkbook([{ name: '新增分配', data: buildAllocationSheet() }], state.year + '新增分配.xlsx');
    else if (a === 'export-share') exportWorkbook([{ name: '占比分析', data: buildShareSheet() }], state.year + '占比分析.xlsx');
    else if (a === 'export-backup') exportBackupJson();
    else if (a === 'import-backup') triggerImport('backup');
    else if (a === 'clear-all') confirmModal('清空全部数据', '将清空所有已导入的数据与目标设置，此操作不可撤销。建议先导出备份。', () => {
      state = emptyState(); saveState();
      ui.progressMonth = null; ui.shareMonth = null; ui.planMonth = null;
      render(); toast('已清空本地数据');
    });
  });
}
let importMode = 'auto';
function triggerImport(mode) {
  importMode = mode;
  const fi = document.getElementById('fileInput');
  fi.value = '';
  fi.accept = mode === 'backup' ? '.json' : '.xlsx,.xls,.json';
  fi.click();
}
document.getElementById('fileInput').addEventListener('change', e => {
  const f = e.target.files[0];
  if (f) handleFile(f, importMode);
});
document.getElementById('quickImportBtn').onclick = () => openImportModal();
document.getElementById('yearSelect').onchange = e => { if (e.target.value) switchYear(e.target.value); };

function openModal(title, body, foot, wide) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="modal-mask" id="modalMask"><div class="modal ${wide ? 'wide' : ''}">
    <div class="modal-head"><div class="modal-title">${esc(title)}</div>
      <button class="btn btn-sm btn-ghost" id="modalClose">✕</button></div>
    <div class="modal-body">${body}</div>
    <div class="modal-foot">${foot || '<button class="btn" id="modalClose2">关闭</button>'}</div>
  </div></div>`;
  const close = () => { root.innerHTML = ''; };
  document.getElementById('modalClose').onclick = close;
  const c2 = document.getElementById('modalClose2'); if (c2) c2.onclick = close;
  document.getElementById('modalMask').onclick = e => { if (e.target.id === 'modalMask') close(); };
  return close;
}
function confirmModal(title, msg, onOk) {
  const close = openModal(title, `<div class="notice">${esc(msg)}</div>`,
    `<button class="btn" id="mCancel">取消</button><button class="btn btn-primary" id="mOk">确定</button>`);
  document.getElementById('mCancel').onclick = close;
  document.getElementById('mOk').onclick = () => { close(); onOk(); };
}
function openImportModal() {
  const opts = [
    ['auto', '自动识别导入', '根据文件名自动判断年初、月度明细、新增数量或进度汇总'],
    ['base', '年初基础数据', '七列明细：站点 / 册本号 / 销根号_计数 / 位置分类 / 口径 / 是否远传 / 简号'],
    ['month', '月度明细数据', '文件名含 6 位年月（YYYYMM）时自动识别对应月份'],
    ['target', '新增数量表', '按五个位置填写年度新增目标'],
    ['progress', '进度汇总表', '提取各月远传表数与预计移动表数'],
    ['backup', '备份文件（JSON）', '恢复此前导出的完整本地备份']
  ];
  const close = openModal('导入 Excel', `<div class="opt-list">${opts.map(([id, t, d]) =>
    `<button class="opt" data-opt="${id}"><span class="opt-icon">↑</span><span class="opt-text"><strong>${t}</strong><small>${d}</small></span></button>`).join('')}</div>`);
  document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { close(); triggerImport(b.dataset.opt); });
}
function getUpdateUrl() {
  try { return localStorage.getItem(UPDATE_URL_KEY) || ''; } catch (e) { return ''; }
}
function compareVersion(a, b) {
  const pa = String(a || '').split('.').map(x => parseInt(x, 10) || 0);
  const pb = String(b || '').split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
function safeHttpUrl(u) {
  const s = String(u == null ? '' : u).trim();
  return /^https?:\/\//i.test(s) ? s : '';
}
function openSettingsModal(tab) {
  ui.settingsTab = tab || ui.settingsTab || 'version';
  const close = openModal('设置', `<div class="settings-tabs">
      <button class="pill ${ui.settingsTab === 'version' ? 'active' : ''}" data-set-tab="version">版本与更新</button>
      <button class="pill ${ui.settingsTab === 'backup' ? 'active' : ''}" data-set-tab="backup">数据备份与恢复</button>
      <button class="pill ${ui.settingsTab === 'help' ? 'active' : ''}" data-set-tab="help">使用说明</button>
    </div><div id="settingsBody"></div>`,
    '<button class="btn" id="modalClose2">关闭</button>', true);
  document.getElementById('modalClose2').onclick = close;
  document.querySelectorAll('[data-set-tab]').forEach(b => b.onclick = () => {
    ui.settingsTab = b.dataset.setTab;
    document.querySelectorAll('[data-set-tab]').forEach(x => x.classList.toggle('active', x.dataset.setTab === ui.settingsTab));
    renderSettingsBody(close);
  });
  renderSettingsBody(close);
}
function renderSettingsBody(close) {
  const box = document.getElementById('settingsBody');
  if (!box) return;
  if (ui.settingsTab === 'backup') {
    box.innerHTML = `<div class="notice">
      当前保存了 <b>${Object.keys(state.months).length}</b> 个明细数据期、<b>${Object.keys(state.progressRef).length}</b> 个进度表数据期。<br>
      所有数据仅保存在这台电脑的浏览器本地存储中，不会上传。清理浏览器数据、更换电脑或升级页面前，请先导出备份。</div>
      <div class="pills" style="margin-top:14px">
        <button class="btn btn-sm btn-primary" id="bExport">导出备份 JSON</button>
        <button class="btn btn-sm" id="bImport">导入备份 JSON</button>
        <button class="btn btn-sm btn-danger" id="bReset">清空全部数据</button>
      </div>`;
    document.getElementById('bExport').onclick = () => { close(); exportBackupJson(); };
    document.getElementById('bImport').onclick = () => { close(); triggerImport('backup'); };
    document.getElementById('bReset').onclick = () => {
      close();
      confirmModal('清空全部数据', '将清空本地全部已导入数据与目标设置，此操作不可撤销，建议先导出备份。确定继续？', () => {
        state = emptyState(); saveState();
        ui.progressMonth = null; ui.shareMonth = null; ui.planMonth = null;
        render(); toast('已清空本地数据');
      });
    };
    return;
  }
  if (ui.settingsTab === 'help') {
    box.innerHTML = `<div class="notice" style="line-height:1.9">
      <b>1. 本地与隐私</b>：页面由 GitHub 仓库 yechi1999/GZ 发布，也可下载 index.html 后离线双击使用；导入的 Excel 只在浏览器内存中解析，聚合结果保存在本机 localStorage，不联网、不上传。页面不含任何预置实例数据。<br><br>
      <b>2. 年初与月度导入</b>：上传七列明细表（站点、册本号、销根号_计数、位置分类、口径、是否远传、简号），按列位置读取，兼容「列1」等表头。文件名含 6 位年月会自动识别月份，含「年初」识别为年初；年度由文件名中的 4 位年份自动识别，仅在导入数据后出现，不预设任何年份。<br><br>
      <b>3. 分类口径</b>：简号=98 → 消防表；室内/室外龙头取原分类；地下且口径≥40 → 地下大表，&lt;40 → 地下小表。册本号首字符 0/5/6 → 人工，1/7/8/9 → 远传；销根号_计数为表数。<br><br>
      <b>4. 新增分配</b>：在「新增分配」页编辑各位置新增目标，系统按总表占比与迭代比例拟合自动分配到各站，并做整数校准，保证列合计精确、各站新增÷总表数一致；再逐位置分类微调，让每个表型下各办事处的「远传占比 − 总表占比」都更接近 0（行合计与列目标不变），占比差每列合计为 0。<br>
      领导下达各办事处年底目标后，可在「按办事处锁定合计（可选）」填入各站「年底远传模式管理目标」，系统自动换算为该站新增 = 年底目标 − 年初远传并锁定行合计；未填站点按总表占比补余，各位置目标仍保留并可编辑，随后再做占比差微调。<br><br>
      <b>5. 月度进度</b>：导入各月明细或进度汇总表后，自动计算当月新增、累计新增、完成率与还剩表数，可导出与年度进度表结构一致的 Excel。<br><br>
      <b>6. 下月计划</b>：1–11 月均正常调动，年度任务按 <b>11 个有效月</b>完成，尽量在 11 月末全部达成，12 月尽量不新增。剩余完成量按<b>净剩余</b>（年度目标 − 累计新增）计算，下月建议按「净剩余 ÷ 剩余有效月数」确定总量，再按各办事处 × 各表型的缺口权重分摊并整数校准；进入 12 月后建议新增为 0，单独列出 11 月末未完成的缺口清单。可导出下月任务清单 Excel。<br><br>
      <b>7. 设置与版本</b>：左下角「设置」集中管理数据备份、使用说明与版本更新；升级前先导出备份，导入备份即可无损迁移。<br><br>
      <b>8. 拓展</b>：巡检、欠费、水量、系统维护模块已预留，后续按相同结构独立接入。
    </div>`;
    return;
  }
  const url = getUpdateUrl();
  box.innerHTML = `<div class="ver-card">
      <div><div class="ver-num">v${APP_VERSION}</div><div class="ver-meta">发布于 ${APP_DATE} · 本地离线版</div></div>
      <button class="btn btn-sm btn-primary" id="checkUpdateBtn">检查更新</button>
    </div>
    <div class="notice" style="margin-top:12px">
      <b>更新说明</b>：页面更新不会清除本地数据（数据仅存于当前浏览器）。升级前请先导出备份 JSON，再用新版 HTML 覆盖原文件，最后导入备份即可无损恢复。<br>
      <b>在线检查</b>：可填写 version.json 清单地址（含 <code>version</code>、<code>date</code>、<code>url</code>、<code>notes</code> 字段）启用版本检测；留空则仅展示当前版本与更新日志，不发起任何网络请求。<br>
      <b>源码仓库</b>：https://github.com/yechi1999/GZ （后续所有更新均在此发布，在线清单地址：<code>https://yechi1999.github.io/GZ/version.json</code>）
    </div>
    <div class="field-row" style="margin-top:12px">
      <input class="input" id="updateUrlInput" placeholder="https://yechi1999.github.io/GZ/version.json" value="${esc(url)}">
      <button class="btn btn-sm" id="saveUpdateUrl">保存地址</button>
    </div>
    <div class="update-result" id="updateResult"></div>
    <div style="margin-top:18px;font-size:13px;font-weight:650">更新日志</div>
    <ul class="log-list">${CHANGELOG.map(c => `<li class="log-item">
      <b>v${esc(c.v)}</b><span class="log-date">${esc(c.date)}</span>
      <ul>${c.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></li>`).join('')}</ul>`;
  const saveUrl = () => {
    const v = document.getElementById('updateUrlInput').value.trim();
    try {
      if (v) localStorage.setItem(UPDATE_URL_KEY, v);
      else localStorage.removeItem(UPDATE_URL_KEY);
      toast(v ? '已保存更新清单地址' : '已清空更新清单地址');
    } catch (e) { toast('保存失败：' + e.message); }
    return v;
  };
  document.getElementById('saveUpdateUrl').onclick = saveUrl;
  document.getElementById('checkUpdateBtn').onclick = async () => {
    const u = saveUrl(), out = document.getElementById('updateResult');
    if (!u) {
      out.innerHTML = '<div class="notice">未配置更新清单地址。当前为离线本地版，可下载新版 HTML 覆盖原文件完成升级；如需在线检查，请在上方填写 version.json 地址。</div>';
      return;
    }
    out.innerHTML = '<div class="notice">正在检查更新…</div>';
    try {
      const res = await fetch(u, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const info = await res.json();
      const remote = String(info.version || '').replace(/^v/i, '');
      if (!remote) throw new Error('清单中缺少 version 字段');
      const link = safeHttpUrl(info.url);
      if (compareVersion(remote, APP_VERSION) > 0) {
        out.innerHTML = `<div class="notice" style="border-color:var(--primary-border);background:var(--primary-soft)">
          <b>发现新版本 v${esc(remote)}</b>${info.date ? '（' + esc(info.date) + '）' : ''}<br>
          ${info.notes ? esc(info.notes) + '<br>' : ''}
          ${link ? `<a class="btn btn-sm btn-primary" style="margin-top:10px;text-decoration:none;display:inline-block" href="${esc(link)}" target="_blank" rel="noopener">前往下载新版</a>` : ''}
        </div>`;
      } else {
        out.innerHTML = `<div class="notice">当前已是最新版本 <b>v${APP_VERSION}</b>（远端 v${esc(remote)}）。</div>`;
      }
    } catch (e) {
      out.innerHTML = `<div class="notice">检查失败：${esc(e.message)}。离线环境或跨域限制时无法读取清单，可手动下载新版 HTML 覆盖升级，本地数据不会丢失。</div>`;
    }
  };
}

async function handleFile(file, mode) {
  const type = mode === 'auto' ? guessImportType(file.name, false) : mode;
  const fileYear = yearFromName(file.name);
  try {
    if (type === 'backup') {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !parsed.months) throw new Error('备份文件格式不正确');
      const verHint = parsed.appVersion && parsed.appVersion !== APP_VERSION
        ? '（备份来自 v' + parsed.appVersion + '，当前 v' + APP_VERSION + '，将自动兼容迁移）' : '';
      confirmModal('导入备份', '将用备份文件覆盖当前全部本地数据' + verHint + '，确定继续？', () => {
        state = migrate(parsed); saveState(); ui.progressMonth = null; render(); toast('备份已恢复');
      });
      return;
    }
    const { rows } = await readRows(file);
    if (!rows || !rows.length) throw new Error('文件内容为空');
    let key = null, summary = '', apply = null;

    if (type === 'target') {
      const target = parseTargetRows(rows);
      if (sum(target) <= 0) throw new Error('未识别到新增目标数值');
      summary = state.positions.map((p, j) => `<tr><td style="text-align:left">${esc(p)}</td><td class="num">${fmt(state.target[j])}</td><td class="num">${fmt(target[j])}</td></tr>`).join('');
      const ty = fileYear || state.year || new Date().getFullYear();
      summary = `<div class="table-wrap"><table><thead><tr><th>位置</th><th>原目标</th><th>新目标</th></tr></thead><tbody>${summary}</tbody></table></div>
        <div class="mat-note">归属年度：<b>${ty} 年</b>（由文件名识别）${ty !== state.year ? '，导入后将自动切换到 ' + ty + ' 年' : ''}；新增合计：${fmt(sum(state.target))} → <b>${fmt(sum(target))}</b></div>`;
      apply = () => {
        if (ty !== state.year) switchYear(ty);
        markYear(ty, false);
        state.target = target.slice();
        state.targets[String(state.year)] = target.slice();
        state.targetSources[String(state.year)] = file.name;
        state.targetSource = file.name;
        saveState(); render(); toast('已更新 ' + state.year + ' 年新增目标');
      };
    } else if (type === 'progress') {
      const py = fileYear || state.year || new Date().getFullYear();
      const ref = parseProgressRows(rows, py);
      const ks = Object.keys(ref);
      if (!ks.length) throw new Error('未识别到「1月」「2月」等月份区块');
      summary = `<div class="notice">归属年度：<b>${py} 年</b>（由文件名识别）${py !== state.year ? '，导入后将自动切换到 ' + py + ' 年' : ''}<br>
        识别到 ${ks.length} 个月份：${ks.map(monthLabel).join('、')}<br>
        各月远传表数合计：${ks.map(k => monthLabel(k) + ' ' + fmt(sum(ref[k].map(sum)))).join('；')}</div>`;
      apply = () => {
        ks.forEach(k => { state.progressRef[k] = ref[k]; state.sources[k] = file.name; });
        const changed = py !== state.year;
        markYear(py, changed);
        if (!changed) render();
        toast('已导入进度汇总表' + (changed ? '，并切换到 ' + py + ' 年' : ''));
      };
    } else {
      // 明细
      const parsed = parseDetailRows(rows);
      if (!parsed.rows) throw new Error('未识别到明细数据（需包含 7 列）');
      key = guessMonthKey(file.name, type === 'base');
      if (!key) {
        key = await promptMonth(file.name, fileYear || state.year || new Date().getFullYear());
        if (!key) return;
      }
      const exists = !!state.months[key];
      summary = `<div class="notice">
        识别为 <b>${esc(monthLabel(key))}</b> 明细${exists ? '（将覆盖已有数据）' : ''}<br>
        明细行数：${fmt(parsed.rows)} · 站点：${parsed.sites.join('、')}<br>
        总表数：<b>${fmt(sum(parsed.total.map(sum)))}</b> · 远传表数：<b>${fmt(sum(parsed.remote.map(sum)))}</b>
        ${Object.keys(parsed.unknown).length ? '<br><span style="color:var(--amber)">未归类位置：' + esc(JSON.stringify(parsed.unknown)) + '</span>' : ''}
      </div>`;
      apply = () => {
        const aligned = alignSiteData(parsed.sites, parsed.total, parsed.remote);
        state.months[key] = { label: monthLabel(key), total: aligned.total, remote: aligned.remote, rows: parsed.rows, source: file.name };
        const ky = Number(key.slice(0, 4));
        const changed = ky !== state.year;
        markYear(ky, changed);
        ui.progressMonth = key === baseMonthKey() ? null : key;
        if (!changed) render();
        toast('已导入 ' + monthLabel(key) + ' 明细数据' + (changed ? '，并切换到 ' + ky + ' 年' : ''));
      };
    }
    const close = openModal('确认导入 · ' + file.name, summary,
      `<button class="btn" id="impCancel">取消</button><button class="btn btn-primary" id="impOk">确认导入</button>`);
    document.getElementById('impCancel').onclick = close;
    document.getElementById('impOk').onclick = () => { close(); apply(); };
  } catch (err) {
    toast('导入失败：' + err.message);
    console.error(err);
  }
}
function promptMonth(filename, defaultYear) {
  return new Promise(resolve => {
    const close = openModal('选择数据期', `<div class="notice">文件名「${esc(filename)}」中未识别到年月，请选择该明细所属月份：</div>
      <div style="margin-top:14px"><input type="month" class="input" id="monthPick" value="${defaultYear || state.year || new Date().getFullYear()}-01"></div>`,
      `<button class="btn" id="mpCancel">取消</button><button class="btn btn-primary" id="mpOk">确定</button>`);
    document.getElementById('mpCancel').onclick = () => { close(); resolve(null); };
    document.getElementById('mpOk').onclick = () => { const v = document.getElementById('monthPick').value; close(); resolve(v || null); };
  });
}

render();
})();
