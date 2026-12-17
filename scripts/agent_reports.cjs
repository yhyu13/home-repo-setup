#!/usr/bin/env node
/**
 * Per-agent reports: JSON -> HTML + index
 *
 * 用法：
 *   node scripts/agent_reports.cjs [--dir docs/reports/agents] [--check]
 *
 * 退出码：0 = 生成成功 / --check 一致；1 = 数据或 --check 失败；2 = 用法错误
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DIR = path.join(ROOT, 'docs', 'reports', 'agents');
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const STATES = {
  done: '已完成',
  testing: '待验收',
  red: '红',
  yellow: '黄',
  green: '绿',
  blocked: '卡住',
  todo: '未开工',
  unknown: '待本人填写',
};

const esc = (value) => String(value == null ? '' : value).replace(/[&<>"]/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
}[ch]));

function stateBadge(state) {
  const key = String(state == null ? '' : state).toLowerCase();
  if (STATES[key]) return '<span class="st st-' + key + '">' + esc(STATES[key]) + '</span>';
  return '<span class="st st-bad" title="不在白名单：' + esc(Object.keys(STATES).join(' / ')) + '">未知(' + esc(state == null || state === '' ? '空' : state) + ')</span>';
}

function normalizeEol(text) {
  return String(text).replace(/\r\n?/g, '\n');
}

function renderTable(table) {
  const head = Array.isArray(table.head) ? table.head : [];
  const rows = Array.isArray(table.rows) ? table.rows : [];
  const th = head.map((cell) => '<th>' + esc(cell) + '</th>').join('');
  const body = rows.map((row) => {
    const cells = Array.isArray(row) ? row : [];
    return '<tr>' + cells.map((cell, index) => {
      if (cell && typeof cell === 'object' && cell.state) return '<td>' + stateBadge(cell.state) + '</td>';
      return '<td>' + esc(cell) + '</td>';
    }).join('') + '</tr>';
  }).join('');
  return '<div class="tw"><table><thead><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div>';
}

function renderSection(section) {
  if (!section || typeof section !== 'object') return '';
  let html = '';
  if (section.h) html += '<h3>' + esc(section.h) + '</h3>';
  if (Array.isArray(section.p)) html += section.p.map((text) => '<p>' + esc(text) + '</p>').join('');
  if (Array.isArray(section.ul)) html += '<ul>' + section.ul.map((text) => '<li>' + esc(text) + '</li>').join('') + '</ul>';
  if (section.table && typeof section.table === 'object') html += renderTable(section.table);
  return html;
}

function renderDay(day) {
  const items = Array.isArray(day.items) ? day.items : [];
  const htmlItems = items.map((item) => {
    const state = item && item.state ? stateBadge(item.state) + ' ' : '';
    const ref = item && item.ref ? ' <span class="ref">' + esc(item.ref) + '</span>' : '';
    return '<li>' + state + esc(item && item.text ? item.text : '') + ref + '</li>';
  }).join('');
  return '<div class="day"><div class="day-head"><b>' + esc(day.date || '') + '</b>' + (day.title ? ' · ' + esc(day.title) : '') + '</div><ul>' + htmlItems + '</ul></div>';
}

function layout(title, body) {
  return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(title) + '</title>\n<style>\n' +
    ':root{color-scheme:light dark;--bg:#ffffff;--fg:#111111;--mute:#555555;--line:#d4d4d4;--card:#f7f7f7;--ok:#166534;--warn:#92400e;--bad:#b91c1c;--info:#1d4ed8}\n' +
    '@media(prefers-color-scheme:dark){:root{--bg:#111111;--fg:#f2f2f2;--mute:#b0b0b0;--line:#333333;--card:#1a1a1a;--ok:#86efac;--warn:#fcd34d;--bad:#fca5a5;--info:#93c5fd}}\n' +
    '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);line-height:1.6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}\n' +
    '.wrap{max-width:980px;margin:0 auto;padding:24px 16px 64px}.muted,.updated,.ref{color:var(--mute);font-size:13px}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:0 0 8px}h3{font-size:15px;margin:16px 0 4px}\n' +
    'hr{border:0;border-top:2px solid var(--line);margin:12px 0 18px}nav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.tab{color:inherit;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:13px}.pane{border:1px solid var(--line);border-radius:10px;padding:14px;margin:0 0 14px;overflow:auto}\n' +
    '.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}th{background:var(--card)}.st{display:inline-block;font-size:12px;border:1px solid currentColor;border-radius:999px;padding:1px 7px;white-space:nowrap}.st-done,.st-green{color:var(--ok)}.st-testing,.st-yellow,.st-todo{color:var(--warn)}.st-red,.st-blocked,.st-bad{color:var(--bad)}.st-unknown{color:var(--mute)}\n' +
    '.day{border-top:1px dashed var(--line);padding:10px 0}.day:first-child{border-top:0}.day-head{margin:0 0 4px}a{color:var(--info)}\n' +
    '</style></head><body><div class="wrap">' + body + '</div></body></html>\n';
}

function renderPage(agent) {
  const tabs = Array.isArray(agent.tabs) && agent.tabs.length
    ? agent.tabs
    : [{ key: 'empty', label: '未填写', sections: [{ p: ['这份报告还没有人填写。'] }] }];
  const days = (Array.isArray(agent.days) ? agent.days : []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const nav = tabs.map((tab, i) => {
    const key = tab.key || ('tab-' + (i + 1));
    return '<a class="tab" href="#' + esc(key) + '">' + esc(tab.label || key) + '</a>';
  }).join('') + '<a class="tab" href="#days">每日</a>';
  const panes = tabs.map((tab, i) => {
    const key = tab.key || ('tab-' + (i + 1));
    return '<section class="pane" id="' + esc(key) + '"><h2>' + esc(tab.label || key) + '</h2>' +
      (Array.isArray(tab.sections) ? tab.sections.map(renderSection).join('') : '') + '</section>';
  }).join('');
  const daysHtml = days.length
    ? days.map(renderDay).join('')
    : '<p class="muted">还没有按天记录。每天收工时追加一条即可。</p>';
  const body = '<div class="muted">Per-Agent Report</div><h1>' + esc(agent.name) + '</h1>' +
    '<p class="muted">' + esc(agent.role || '') + '</p>' +
    '<p class="updated">状态：' + stateBadge(agent.state) + ' · 更新：' + esc(agent.updated || '未采集') + ' · <a href="index.html">返回总览</a></p>' +
    '<p>' + esc(agent.headline || '') + '</p><hr><nav>' + nav + '</nav>' + panes +
    '<section class="pane" id="days"><h2>每日</h2>' + daysHtml + '</section>';
  return layout(agent.name + ' · 对齐页', body);
}

function updatedRange(agents) {
  const values = agents.map((a) => String(a.updated || '').trim()).filter(Boolean).sort();
  return values.length ? { oldest: values[0], newest: values[values.length - 1] } : { oldest: '未采集', newest: '未采集' };
}

function renderIndex(agents) {
  const range = updatedRange(agents);
  const rows = agents.map((a) => '<tr>' +
    '<td>' + esc(a.order == null ? '' : a.order) + '</td>' +
    '<td><a href="' + esc(a.id) + '.html">' + esc(a.name) + '</a></td>' +
    '<td>' + stateBadge(a.state) + '</td>' +
    '<td>' + esc(a.headline || '') + '</td>' +
    '<td>' + esc(a.updated || '未采集') + '</td>' +
    '<td>' + esc(a.role || '') + '</td></tr>').join('');
  const body = '<div class="muted">Per-Agent Reports</div><h1>所有人对齐页</h1>' +
    '<p class="muted">数据源：各成员自己的 JSON；页面由 scripts/agent_reports.cjs 生成，不手改。</p><hr>' +
    '<div class="tw"><table><thead><tr><th>#</th><th>成员</th><th>状态</th><th>一句话现状</th><th>更新</th><th>职责</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="updated">共 ' + agents.length + ' 位 · 最旧 ' + esc(range.oldest) + ' / 最新 ' + esc(range.newest) + '</p>';
  return layout('对齐页总览', body);
}

function validateAgent(agent, file) {
  const errors = [];
  if (!agent || typeof agent !== 'object' || Array.isArray(agent)) return ['JSON 必须是对象'];
  for (const key of ['id', 'name', 'role', 'state', 'headline', 'updated']) {
    if (typeof agent[key] !== 'string' || !agent[key].trim()) errors.push('缺少非空字符串字段 ' + key);
  }
  if (typeof agent.id === 'string') {
    if (!ID_RE.test(agent.id)) errors.push('id 必须是小写 kebab-case');
    if (path.basename(file, '.json') !== agent.id) errors.push('文件名必须等于 <id>.json');
  }
  if (agent.tabs !== undefined) {
    if (!Array.isArray(agent.tabs)) errors.push('tabs 必须是数组');
    else agent.tabs.forEach((tab, i) => {
      if (!tab || typeof tab !== 'object') { errors.push('tabs[' + i + '] 必须是对象'); return; }
      if (tab.key !== undefined && (typeof tab.key !== 'string' || !tab.key.trim())) errors.push('tabs[' + i + '].key 必须是非空字符串');
      if (tab.label !== undefined && typeof tab.label !== 'string') errors.push('tabs[' + i + '].label 必须是字符串');
      if (tab.sections !== undefined && !Array.isArray(tab.sections)) errors.push('tabs[' + i + '].sections 必须是数组');
    });
  }
  if (agent.days !== undefined) {
    if (!Array.isArray(agent.days)) errors.push('days 必须是数组');
    else agent.days.forEach((day, i) => {
      if (!day || typeof day !== 'object') { errors.push('days[' + i + '] 必须是对象'); return; }
      if (typeof day.date !== 'string' || !DAY_RE.test(day.date)) errors.push('days[' + i + '].date 必须是 YYYY-MM-DD');
      if (day.items !== undefined && !Array.isArray(day.items)) errors.push('days[' + i + '].items 必须是数组');
      if (Array.isArray(day.items)) day.items.forEach((item, j) => {
        if (!item || typeof item !== 'object' || typeof item.text !== 'string' || !item.text.trim()) {
          errors.push('days[' + i + '].items[' + j + '].text 必须是非空字符串');
        }
      });
    });
  }
  return errors;
}

function loadAgents(dir) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error('目录不存在：' + dir);
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.json')).sort();
  if (!files.length) throw new Error('没有找到任何 <id>.json：' + dir);
  const seen = new Set();
  const agents = [];
  for (const file of files) {
    let parsed;
    try { parsed = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); }
    catch (e) { throw new Error(file + ' 不是合法 JSON：' + e.message); }
    const errors = validateAgent(parsed, file);
    if (errors.length) throw new Error(file + ' 不合规：' + errors.join('; '));
    if (seen.has(parsed.id)) throw new Error('重复 id：' + parsed.id);
    seen.add(parsed.id);
    agents.push(parsed);
  }
  return agents.sort((a, b) => {
    const order = String(a.order == null ? '' : a.order).localeCompare(String(b.order == null ? '' : b.order), 'en', { numeric: true });
    return order || a.id.localeCompare(b.id);
  });
}

function parseArgs(argv) {
  const args = { dir: DEFAULT_DIR, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const item = argv[i];
    if (item === '--check') args.check = true;
    else if (item === '--dir') {
      const value = argv[i + 1];
      if (!value) throw new Error('--dir 需要路径');
      args.dir = path.resolve(value);
      i += 1;
    } else if (item === '-h' || item === '--help') args.help = true;
    else throw new Error('未知参数：' + item);
  }
  return args;
}

function usage() {
  console.error('用法：node scripts/agent_reports.cjs [--dir docs/reports/agents] [--check]');
}

function main(argv) {
  let args;
  try { args = parseArgs(argv); }
  catch (e) { console.error(e.message); usage(); return 2; }
  if (args.help) { usage(); return 0; }
  let agents;
  try { agents = loadAgents(args.dir); }
  catch (e) { console.error('✗ ' + e.message); return 1; }

  const outputs = new Map();
  for (const agent of agents) outputs.set(agent.id + '.html', renderPage(agent));
  outputs.set('index.html', renderIndex(agents));

  if (args.check) {
    const problems = [];
    for (const [name, expected] of outputs) {
      const target = path.join(args.dir, name);
      if (!fs.existsSync(target)) { problems.push('缺少生成页：' + name); continue; }
      if (normalizeEol(fs.readFileSync(target, 'utf8')) !== normalizeEol(expected)) problems.push('与 JSON 不同步：' + name);
    }
    if (problems.length) {
      console.error('✗ agent reports 检查失败：');
      for (const p of problems) console.error('  - ' + p);
      console.error('  修复：node scripts/agent_reports.cjs');
      return 1;
    }
    console.log('✓ agent reports 与 JSON 一致（' + agents.length + ' 位成员，' + outputs.size + ' 个页面）');
    return 0;
  }

  for (const [name, html] of outputs) fs.writeFileSync(path.join(args.dir, name), html, 'utf8');
  console.log('✓ 已生成 ' + agents.length + ' 位成员页面 + index.html → ' + path.relative(ROOT, args.dir));
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));

module.exports = { STATES, stateBadge, renderPage, renderIndex, renderTable, validateAgent, loadAgents, updatedRange };
