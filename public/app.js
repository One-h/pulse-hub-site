import {
  THEMES,
  GIF_DEMOS,
  WIDGETS,
  MCP_DOMAINS,
  DOWNLOADS,
  SHORTCUTS,
} from '/data.js';
import { createDemoController } from '/demo.js';

const I18N = {
  zh: {
    'nav.demo': '在线体验',
    'nav.features': '核心能力',
    'nav.widgets': '卡片库',
    'nav.mcp': 'MCP 工具',
    'nav.download': '下载',
    'nav.search': '命令面板',
    'hero.title': '把多智能体协作，<br />铺展在空间桌面画布上',
    'hero.subtitle':
      '在本地并排编排 Claude Code、Codex、Antigravity、OpenCode 与 DSH。告别反复切终端与翻聊天记录，让结构化交付卡、因果图谱和实时指标安静驻留在桌面。',
    'hero.ctaDownload': '下载 v0.1.27',
    'hero.ctaDemo': '进入交互画布',
    'hero.metaStats': '19 张内置卡片 · 32 个 MCP 工具 · 待机 0 FPS',
    'common.copy': '复制',
    'common.copied': '已复制',
    'demo.push': '模拟 Push 脉冲',
    'demo.devMode': '开发者模式',
    'demo.hint': '拖拽卡片标题栏移动（20px 网格吸附）· 拖拽空白处平移 · 试试右下角自动布局或 ⌘K',
    'demo.canvasMain': '默认画布',
    'demo.canvasPr': 'PR 并行评审',
    'demo.canvasRadar': '专注雷达',
    'demo.layoutGrid': '网格',
    'demo.layoutMasonry': '瀑布',
    'demo.layoutFocus': '聚焦',
    'demo.layoutCluster': '任务簇',
    'demo.fit': '适应视口',
    'features.title': '为并行 AI 工作流而设计',
    'features.subtitle': '把「常驻桌面监控墙」与「本地多智能体编排画布」融为一体，不喧哗，不抢焦点。',
    'features.f1Title': '多 Agent 并行编排',
    'features.f1Desc':
      '同时以画布卡片运行 Claude Code、Codex、Antigravity、OpenCode 与 DSH（支持自定义 ACP）。按 ⌘N 极速创建，自动记住目录与分引擎模型设置，工具调用默认折叠保持清爽。',
    'features.f2Title': '画布化交付与因果图谱',
    'features.f2Desc':
      'Agent 调用 canvas_deliver 后，评审、指标和架构不再埋没在聊天流里，而是化作带版本号的 Rich 卡片（18 种积木）、PR 评审卡、交互 HTML 与可回放的 Living Graph 2.0 因果图谱。',
    'features.f3Title': '事件总线、规则与定时',
    'features.f3Desc':
      '统一汇入 Webhook Push、本机指标、HTTP 轮询与白名单 CLI。用确定性规则（持续时长 / 冷却 / 去重）和壁钟定时触发器驱动系统提醒、边缘滑出或自动派单给指定会话。',
    'features.f4Title': '严格沙箱与 0 FPS 省电',
    'features.f4Desc':
      '卡片包默认零权限，密钥经 AES-256-GCM 加密保存在本地，不进入前端与插件脚本。静止态强制降至 0 FPS（CPU < 0.5%），窗口隐藏自动冻结动效，不拖累笔记本续航。',
    'showcase.title': '来自真实桌面端的动态演示',
    'showcase.videoLink': '观看 30s 高清无声产品演示 ↗',
    'themes.title': '4 套 Design Token 主题',
    'themes.subtitle': '点击切换整站与所有画布卡片的实时配色，并预览桌面端实拍。',
    'widgets.title': '19 张内置卡片，开箱即用',
    'widgets.subtitle': '首次启动预装 CPU 脉冲雷达与系统延迟指标，任意卡片均可导出为 .pulsewidget 分享。',
    'mcp.title': '32 个内置 MCP 工具',
    'mcp.subtitle': '覆盖画布交付、多 Agent 编排、规则与定时、HITL 审批与卡片管理，默认挂载于本地服务。',
    'download.title': '安装与快速开始',
    'download.subtitle': '最新版本 v0.1.27，支持 macOS 与 Windows 预编译安装包，或从源码构建全平台运行。',
    'download.unsignedTitle': '未签名构建首次启动说明',
    'download.unsignedBody':
      'Pulse Hub 当前尚未通过 Apple 公证。仅在信任发布者并核对 SHA256SUMS.txt 后继续安装。macOS 首次启动可在「系统设置 → 隐私与安全性」点击「仍要打开」；Windows 可在 SmartScreen 弹窗点击「更多信息 → 仍要运行」。',
    'download.allReleases': '全部历史版本 ↗',
    'download.sourceTitle': '从源码构建与运行',
    'shortcuts.title': '常用快捷键',
    'footer.arch': '架构文档',
    'footer.protocol': '协议规范',
    'footer.contrib': '参与贡献',
  },
  en: {
    'nav.demo': 'Interactive Demo',
    'nav.features': 'Capabilities',
    'nav.widgets': 'Widgets',
    'nav.mcp': 'MCP Tools',
    'nav.download': 'Download',
    'nav.search': 'Palette',
    'hero.title': 'A spatial desktop canvas<br />for multi-agent orchestration',
    'hero.subtitle':
      'Run Claude Code, Codex, Antigravity, OpenCode, and DSH side by side. Stop switching terminal tabs and scrolling endless chat logs—keep deliverables, causal graphs, and metrics on a whisper-quiet desktop wall.',
    'hero.ctaDownload': 'Download v0.1.27',
    'hero.ctaDemo': 'Try Live Canvas',
    'hero.metaStats': '19 built-in widgets · 32 MCP tools · 0 FPS idle',
    'common.copy': 'Copy',
    'common.copied': 'Copied',
    'demo.push': 'Simulate Push',
    'demo.devMode': 'Developer Mode',
    'demo.hint': 'Drag card headers (20px grid snap) · Drag empty space to pan · Try layouts or ⌘K',
    'demo.canvasMain': 'Main Canvas',
    'demo.canvasPr': 'PR Review',
    'demo.canvasRadar': 'Focus Radar',
    'demo.layoutGrid': 'Grid',
    'demo.layoutMasonry': 'Masonry',
    'demo.layoutFocus': 'Focus',
    'demo.layoutCluster': 'Cluster',
    'demo.fit': 'Fit View',
    'features.title': 'Built for parallel AI workflows',
    'features.subtitle': 'Combines a calm floating desktop wall with a visual workspace for local coding agents.',
    'features.f1Title': 'Multi-Agent ACP Orchestration',
    'features.f1Desc':
      'Launch Claude Code, Codex, Antigravity, OpenCode, and DSH as concurrent canvas cards (plus custom ACP). Press ⌘N with remembered cwd and engine-isolated models; tool traces collapse by default.',
    'features.f2Title': 'Canvas Deliverables & Living Graph',
    'features.f2Desc':
      'Agents call canvas_deliver to publish versioned Rich cards (18 UI blocks), PR reviews, interactive HTML, and replayable Living Graph 2.0 causal maps directly beside the session.',
    'features.f3Title': 'Event Bus, Rules & Schedules',
    'features.f3Desc':
      'Ingest webhooks, native metrics, HTTP polls, and allowlisted CLIs. Route events through deterministic rules (forSec, cooldown, dedup) and wall-clock schedules straight to alerts or ACP sessions.',
    'features.f4Title': 'Sandboxed & 0 FPS Idle',
    'features.f4Desc':
      'Deny-by-default .pulsewidget packages and an AES-256-GCM local vault keep secrets away from card scripts. Idle cards drop to 0 FPS (< 0.5% CPU) and hidden windows freeze automatically.',
    'showcase.title': 'Captured from the real desktop app',
    'showcase.videoLink': 'Watch the 30s product demo video ↗',
    'themes.title': '4 Design Token Themes',
    'themes.subtitle': 'Switch the entire site and live demo canvas across four authentic token themes.',
    'widgets.title': '19 Built-In Widgets',
    'widgets.subtitle': 'Starter cards install automatically on first launch. Export or share any widget as a .pulsewidget archive.',
    'mcp.title': '32 Built-In MCP Tools',
    'mcp.subtitle': 'Canvas deliverables, multi-agent orchestration, rules, schedules, HITL inbox, and package management on localhost.',
    'download.title': 'Install & Quick Start',
    'download.subtitle': 'Latest release v0.1.27 with prebuilt macOS and Windows installers, or build from source.',
    'download.unsignedTitle': 'First-launch note for unsigned builds',
    'download.unsignedBody':
      'Pulse Hub is not notarized by Apple yet. Proceed only if you trust the publisher and verify SHA256SUMS.txt. On macOS, click Open Anyway in System Settings → Privacy & Security; on Windows, click More info → Run anyway.',
    'download.allReleases': 'All Releases ↗',
    'download.sourceTitle': 'Build & run from source',
    'shortcuts.title': 'Keyboard Shortcuts',
    'footer.arch': 'Architecture',
    'footer.protocol': 'Protocol Spec',
    'footer.contrib': 'Contributing',
  },
};

let lang = window.location.pathname.startsWith('/en') ? 'en' : 'zh';
let activeTheme = (() => {
  try {
    const saved = localStorage.getItem('pulse-hub:theme-id');
    if (saved && saved in THEMES) return saved;
  } catch {}
  return 'obsidian';
})();
let activeGif = 'layout';
let activeWidgetCat = 'all';
let devMode = false;
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function setTheme(themeId) {
  if (!(themeId in THEMES)) return;
  activeTheme = themeId;
  document.documentElement.dataset.theme = themeId;
  try {
    localStorage.setItem('pulse-hub:theme-id', themeId);
  } catch {}

  document.querySelectorAll('.theme-dot').forEach((d) => {
    d.classList.toggle('is-active', d.dataset.themeSet === themeId);
  });
  document.querySelectorAll('#theme-switcher .tab-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.themeTab === themeId);
  });

  const img = document.getElementById('theme-preview-img');
  if (img) {
    img.src = THEMES[themeId].img;
    img.alt = `${THEMES[themeId].name} theme screenshot`;
  }

  requestAnimationFrame(() => demo.redrawCanvas());
}

function applyI18n() {
  const dict = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key in dict) {
      if (key === 'hero.title') el.innerHTML = dict[key];
      else el.textContent = dict[key];
    }
  });
  document.getElementById('lang-toggle').textContent = lang === 'zh' ? 'EN' : '中文';
  document.getElementById('palette-input').placeholder =
    lang === 'zh' ? '搜索画布、布局、主题或快捷操作…' : 'Search canvases, layouts, themes, or actions…';

  renderGifShowcase();
  renderWidgets();
  renderMcp();
  renderDownloads();
  renderShortcuts();
  demo.rerender();
}

function renderGifShowcase() {
  const tabsEl = document.getElementById('gif-tabs');
  tabsEl.innerHTML = GIF_DEMOS.map(
    (g) => `
    <button type="button" class="tab-btn gif-tab ${g.id === activeGif ? 'is-active' : ''}" data-gif="${g.id}" role="tab" aria-selected="${g.id === activeGif}">
      ${lang === 'zh' ? g.tabZh : g.tabEn}
    </button>`
  ).join('');

  tabsEl.querySelectorAll('[data-gif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGif = btn.dataset.gif;
      renderGifShowcase();
    });
  });

  const cur = GIF_DEMOS.find((g) => g.id === activeGif) || GIF_DEMOS[0];
  document.getElementById('gif-title').textContent = lang === 'zh' ? cur.titleZh : cur.titleEn;
  document.getElementById('gif-desc').textContent = lang === 'zh' ? cur.descZh : cur.descEn;
  const img = document.getElementById('gif-preview');
  img.src = cur.img;
  img.alt = lang === 'zh' ? cur.titleZh : cur.titleEn;
}

function renderThemeSwitcher() {
  const el = document.getElementById('theme-switcher');
  el.innerHTML = Object.values(THEMES)
    .map(
      (t) => `
    <button type="button" class="tab-btn ${t.id === activeTheme ? 'is-active' : ''}" data-theme-tab="${t.id}" role="tab">
      <span class="swatch" style="background:${t.accent}"></span>
      <span>${t.name}</span>
    </button>`
    )
    .join('');

  el.querySelectorAll('[data-theme-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeTab));
  });
}

function renderWidgets() {
  const filtersEl = document.getElementById('widget-filters');
  const cats = [
    { id: 'all', zh: '全部 19', en: 'All 19' },
    { id: 'dev', zh: '开发效率 8', en: 'Dev 8' },
    { id: 'monitoring', zh: '系统监控 5', en: 'Monitoring 5' },
    { id: 'productivity', zh: '效率工具 6', en: 'Productivity 6' },
  ];

  filtersEl.innerHTML = cats
    .map(
      (c) => `
    <button type="button" class="tab-btn ${c.id === activeWidgetCat ? 'is-active' : ''}" data-cat="${c.id}" role="tab">
      ${lang === 'zh' ? c.zh : c.en}
    </button>`
    )
    .join('');

  filtersEl.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeWidgetCat = btn.dataset.cat;
      renderWidgets();
    });
  });

  const filtered = activeWidgetCat === 'all' ? WIDGETS : WIDGETS.filter((w) => w.category === activeWidgetCat);
  document.getElementById('widget-grid').innerHTML = filtered
    .map(
      (w) => `
    <article class="widget-card">
      <div class="widget-card-top">
        <h3>${lang === 'zh' ? w.titleZh : w.titleEn}</h3>
        ${w.starter ? `<span class="starter-tag">${lang === 'zh' ? '默认预装' : 'Starter'}</span>` : ''}
      </div>
      <p>${lang === 'zh' ? w.descZh : w.descEn}</p>
      <div class="widget-perm">${lang === 'zh' ? w.permZh : w.permEn}</div>
      <div class="widget-tech">${w.id} · ${w.renderer} · ${w.source}</div>
    </article>`
    )
    .join('');
}

function renderMcp() {
  document.getElementById('mcp-grid').innerHTML = MCP_DOMAINS.map(
    (d) => `
    <article class="mcp-card">
      <div class="mcp-card-head">
        <h3>${lang === 'zh' ? d.titleZh : d.titleEn}</h3>
        <span class="mcp-count">${d.count} ${lang === 'zh' ? '个' : 'tools'}</span>
      </div>
      <p>${lang === 'zh' ? d.descZh : d.descEn}</p>
      <div class="tool-chips">
        ${d.tools.map((t) => `<code>${t}</code>`).join('')}
      </div>
    </article>`
  ).join('');
}

function renderDownloads() {
  document.getElementById('download-grid').innerHTML = DOWNLOADS.map(
    (d) => `
    <article class="dl-card ${d.primary ? 'is-primary' : ''}">
      <div>
        <div class="dl-os">${d.os}</div>
        <div class="dl-arch">${d.arch}</div>
        <div class="dl-note">${lang === 'zh' ? d.noteZh : d.noteEn}</div>
      </div>
      <div class="dl-actions">
        <a href="${d.url}" ${d.internal ? '' : 'target="_blank" rel="noopener noreferrer"'} class="dl-btn" id="dl-${d.id}">
          ${d.internal ? (lang === 'zh' ? '查看源码命令 ↓' : 'Build Steps ↓') : (lang === 'zh' ? '下载' : 'Download')}
        </a>
        ${
          d.altUrl
            ? `<a href="${d.altUrl}" target="_blank" rel="noopener noreferrer" class="dl-alt">${d.altLabel} ↗</a>`
            : ''
        }
      </div>
    </article>`
  ).join('');
}

function renderShortcuts() {
  document.getElementById('shortcuts-list').innerHTML = SHORTCUTS.map(
    (s) => `
    <li>
      <span>${lang === 'zh' ? s.zh : s.en}</span>
      <kbd>${lang === 'zh' ? s.keys : (s.keysEn || s.keys)}</kbd>
    </li>`
  ).join('');
}

// Copy buttons
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.copy-btn[data-copy]');
  if (!btn) return;
  const text = btn.dataset.copy;
  try {
    await navigator.clipboard.writeText(text);
    const orig = btn.textContent;
    btn.textContent = I18N[lang]['common.copied'];
    showToast(lang === 'zh' ? '已复制到剪贴板' : 'Copied to clipboard');
    setTimeout(() => (btn.textContent = orig), 1400);
  } catch {
    showToast(lang === 'zh' ? '请手动选中复制' : 'Please copy manually');
  }
});

// Initialize Demo
const demo = createDemoController({
  getLang: () => lang,
  onToast: showToast,
});

// Theme dots
document.querySelectorAll('.theme-dot').forEach((d) => {
  d.addEventListener('click', () => setTheme(d.dataset.themeSet));
});

// Language toggle
function toggleLanguage() {
  lang = lang === 'zh' ? 'en' : 'zh';
  try {
    const nextPath = lang === 'en' ? '/en/' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, '', nextPath + window.location.hash);
    }
  } catch {}
  applyI18n();
}

document.getElementById('lang-toggle').addEventListener('click', toggleLanguage);

// Developer mode toggle
document.getElementById('demo-dev-toggle').addEventListener('click', (e) => {
  devMode = !devMode;
  document.body.classList.toggle('is-dev-mode', devMode);
  e.currentTarget.setAttribute('aria-pressed', String(devMode));
  showToast(
    devMode
      ? lang === 'zh'
        ? '已开启开发者模式（显示引擎标签、包 ID 与 0 FPS 徽标）'
        : 'Developer Mode enabled (renderer tags, IDs & 0 FPS)'
      : lang === 'zh'
      ? '已关闭开发者模式（恢复清爽默认视图）'
      : 'Developer Mode disabled'
  );
});

// Command Palette (⌘K)
const paletteBackdrop = document.getElementById('palette-backdrop');
const paletteInput = document.getElementById('palette-input');
const paletteResults = document.getElementById('palette-results');
let paletteIdx = 0;

function getPaletteCommands() {
  return [
    { group: 'Canvas', zh: '切换至：默认画布', en: 'Switch to: Main Canvas', run: () => { demo.switchCanvas('main'); location.hash = '#demo'; } },
    { group: 'Canvas', zh: '切换至：PR 并行评审', en: 'Switch to: PR Review', run: () => { demo.switchCanvas('pr'); location.hash = '#demo'; } },
    { group: 'Canvas', zh: '切换至：专注雷达', en: 'Switch to: Focus Radar', run: () => { demo.switchCanvas('radar'); location.hash = '#demo'; } },
    { group: 'Action', zh: '发送模拟 Push 脉冲', en: 'Simulate Push Pulse Beam', run: () => demo.triggerPulse(true) },
    { group: 'Layout', zh: '自动布局：网格 (Grid)', en: 'Auto-layout: Grid', run: () => demo.applyLayout('grid') },
    { group: 'Layout', zh: '自动布局：聚焦 (Focus)', en: 'Auto-layout: Focus', run: () => demo.applyLayout('focus') },
    { group: 'Layout', zh: '自动布局：任务簇 (Cluster)', en: 'Auto-layout: Cluster', run: () => demo.applyLayout('cluster') },
    { group: 'Theme', zh: '主题：Obsidian (深邃靛蓝)', en: 'Theme: Obsidian (Dark Indigo)', run: () => setTheme('obsidian') },
    { group: 'Theme', zh: '主题：Paper (纸感浅色)', en: 'Theme: Paper (Daylight)', run: () => setTheme('paper') },
    { group: 'Theme', zh: '主题：Nordic Slate (冷灰青绿)', en: 'Theme: Nordic Slate (Teal)', run: () => setTheme('slate') },
    { group: 'Theme', zh: '主题：Studio Amber (暖调琥珀)', en: 'Theme: Studio Amber (Amber)', run: () => setTheme('amber') },
    { group: 'Lang', zh: '切换语言为 English', en: 'Switch language to 简体中文', run: toggleLanguage },
    { group: 'Jump', zh: '前往：19 张内置卡片', en: 'Jump to: 19 Built-In Widgets', run: () => (location.hash = '#widgets') },
    { group: 'Jump', zh: '前往：32 个 MCP 工具', en: 'Jump to: 32 MCP Tools', run: () => (location.hash = '#mcp') },
    { group: 'Jump', zh: '前往：下载 v0.1.27', en: 'Jump to: Download v0.1.27', run: () => (location.hash = '#download') },
  ];
}

function renderPalette() {
  const q = paletteInput.value.trim().toLowerCase();
  const list = getPaletteCommands().filter((item) => {
    const label = (lang === 'zh' ? item.zh : item.en).toLowerCase();
    return !q || label.includes(q) || item.group.toLowerCase().includes(q);
  });
  paletteIdx = Math.min(paletteIdx, Math.max(0, list.length - 1));

  paletteResults.innerHTML = list
    .map(
      (item, i) => `
    <li>
      <button type="button" class="palette-item ${i === paletteIdx ? 'is-selected' : ''}" data-pi="${i}">
        <span>${lang === 'zh' ? item.zh : item.en}</span>
        <span class="palette-group">${item.group}</span>
      </button>
    </li>`
    )
    .join('');

  paletteResults.querySelectorAll('[data-pi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      list[Number(btn.dataset.pi)]?.run();
      closePalette();
    });
  });

  paletteResults._filtered = list;
}

function openPalette() {
  paletteBackdrop.hidden = false;
  paletteInput.value = '';
  paletteIdx = 0;
  renderPalette();
  setTimeout(() => paletteInput.focus(), 10);
}

function closePalette() {
  paletteBackdrop.hidden = true;
}

document.getElementById('cmd-trigger').addEventListener('click', openPalette);
paletteBackdrop.addEventListener('click', (e) => {
  if (e.target === paletteBackdrop) closePalette();
});
paletteInput.addEventListener('input', () => {
  paletteIdx = 0;
  renderPalette();
});
paletteInput.addEventListener('keydown', (e) => {
  const list = paletteResults._filtered || [];
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    paletteIdx = (paletteIdx + 1) % Math.max(1, list.length);
    renderPalette();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    paletteIdx = (paletteIdx - 1 + Math.max(1, list.length)) % Math.max(1, list.length);
    renderPalette();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    list[paletteIdx]?.run();
    closePalette();
  } else if (e.key === 'Escape') {
    closePalette();
  }
});

window.addEventListener('keydown', (e) => {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    paletteBackdrop.hidden ? openPalette() : closePalette();
  } else if (e.key === 'Escape' && !paletteBackdrop.hidden) {
    closePalette();
  } else if (mod && ['1', '2', '3'].includes(e.key) && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault();
    demo.switchCanvas(e.key === '1' ? 'main' : e.key === '2' ? 'pr' : 'radar');
  }
});

// Boot
renderThemeSwitcher();
setTheme(activeTheme);
applyI18n();
