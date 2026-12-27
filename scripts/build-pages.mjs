import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  WIDGETS,
  MCP_DOMAINS,
  DOWNLOADS,
  SHORTCUTS,
  GIF_DEMOS,
  REPO_URL,
  VERSION,
  BREW_CMD,
} from '../public/data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const ORIGIN = 'https://pulse-hub.cloud.run';
const VERIFICATION_TOKEN = 'E3gkyeYdw-XpWZ_iKVEf2N0OHUQUzrYU2JhdIn56zmk';

const todayIso = new Date().toISOString().slice(0, 10);
const releases = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'releases.json'), 'utf8'));
const latestReleaseDate = releases[0]?.publishedAt?.slice(0, 10) || todayIso;

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const renderInlineMd = (text) => {
  let out = esc(text);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
};

const renderReleaseBody = (md) => {
  const lines = String(md || '').split(/\r?\n/);
  const parts = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      parts.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === '---' || /^##\s+What's Changed/i.test(line)) {
      closeList();
      continue;
    }
    if (line.startsWith('### ')) {
      closeList();
      parts.push(`<h3>${renderInlineMd(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      parts.push(`<h3>${renderInlineMd(line.slice(3))}</h3>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        parts.push('<ul>');
        inList = true;
      }
      parts.push(`<li>${renderInlineMd(line.slice(2))}</li>`);
    } else {
      closeList();
      parts.push(`<p>${renderInlineMd(line)}</p>`);
    }
  }
  closeList();
  return parts.join('\n');
};

function renderHead({ lang, title, desc, zhPath, enPath, jsonLd, isHome = false }) {
  const isZh = lang === 'zh';
  const canonical = `${ORIGIN}${isZh ? zhPath : enPath}`;
  const ogImg = `${ORIGIN}/assets/og-cover.png`;
  const scripts = (Array.isArray(jsonLd) ? jsonLd : [jsonLd])
    .filter(Boolean)
    .map((obj) => `    <script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n');

  return `  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="google-site-verification" content="${VERIFICATION_TOKEN}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="zh-CN" href="${ORIGIN}${zhPath}" />
    <link rel="alternate" hreflang="en" href="${ORIGIN}${enPath}" />
    <link rel="alternate" hreflang="x-default" href="${ORIGIN}${zhPath}" />
    <meta property="og:site_name" content="Pulse Hub" />
    <meta property="og:type" content="${isHome ? 'website' : 'article'}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${ogImg}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${isZh ? 'zh_CN' : 'en_US'}" />
    <meta property="og:locale:alternate" content="${isZh ? 'en_US' : 'zh_CN'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${ogImg}" />
${scripts}
    <link rel="icon" type="image/png" href="/assets/icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/styles.css" />
  </head>`;
}

const GITHUB_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>`;

function renderSubpageNav({ lang, zhPath, enPath }) {
  const isZh = lang === 'zh';
  const home = isZh ? '/' : '/en/';
  const prefix = isZh ? '' : '/en';
  return `    <header class="site-nav">
      <div class="container nav-inner">
        <a href="${home}" class="brand">
          <img src="/assets/icon.webp" alt="Pulse Hub" class="brand-icon" width="28" height="28" />
          <span class="brand-name">Pulse Hub</span>
        </a>
        <nav class="nav-links" aria-label="Primary">
          <a href="${home}#demo">${isZh ? '在线体验' : 'Demo'}</a>
          <a href="${prefix}/guides/parallel-pr-review/">${isZh ? '并行评审指南' : 'PR Guide'}</a>
          <a href="${prefix}/changelog/">${isZh ? '更新日志' : 'Changelog'}</a>
          <a href="${prefix}/faq/">FAQ</a>
          <a href="${home}#download">${isZh ? '下载' : 'Download'}</a>
        </nav>
        <div class="nav-actions">
          <div class="theme-dots" role="group" aria-label="Theme switcher">
            <button type="button" class="theme-dot is-active" data-theme-set="obsidian" title="Obsidian" aria-label="Obsidian theme"></button>
            <button type="button" class="theme-dot" data-theme-set="paper" title="Paper" aria-label="Paper theme"></button>
            <button type="button" class="theme-dot" data-theme-set="slate" title="Nordic Slate" aria-label="Nordic Slate theme"></button>
            <button type="button" class="theme-dot" data-theme-set="amber" title="Studio Amber" aria-label="Studio Amber theme"></button>
          </div>
          <a href="${isZh ? enPath : zhPath}" class="lang-toggle">${isZh ? 'EN' : '中文'}</a>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" class="icon-link" aria-label="GitHub">${GITHUB_SVG}</a>
        </div>
      </div>
    </header>`;
}

function renderFooter(lang) {
  const isZh = lang === 'zh';
  const prefix = isZh ? '' : '/en';
  return `    <footer class="site-footer container">
      <div class="footer-left">
        <img src="/assets/icon.webp" alt="Pulse Hub" width="22" height="22" class="footer-icon" loading="lazy" />
        <span><strong>Pulse Hub</strong> · ${VERSION} · MIT License</span>
      </div>
      <div class="footer-links">
        <a href="${prefix}/guides/parallel-pr-review/">${isZh ? '并行评审指南' : 'PR Review Guide'}</a>
        <a href="${prefix}/changelog/">${isZh ? '更新日志' : 'Changelog'}</a>
        <a href="${prefix}/faq/">FAQ</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="${REPO_URL}/blob/main/docs/architecture.md" target="_blank" rel="noopener noreferrer" data-i18n="footer.arch">${isZh ? '架构文档' : 'Architecture'}</a>
      </div>
    </footer>`;
}

// ---------------- 1. Homepage (/ and /en/) ----------------
function renderWidgetsHtml(lang) {
  return WIDGETS.map(
    (w) => `
        <article class="widget-card">
          <div class="widget-card-top">
            <h3>${esc(lang === 'zh' ? w.titleZh : w.titleEn)}</h3>
            ${w.starter ? `<span class="starter-tag">${lang === 'zh' ? '默认预装' : 'Starter'}</span>` : ''}
          </div>
          <p>${esc(lang === 'zh' ? w.descZh : w.descEn)}</p>
          <div class="widget-perm">${esc(lang === 'zh' ? w.permZh : w.permEn)}</div>
          <div class="widget-tech">${esc(`${w.id} · ${w.renderer} · ${w.source}`)}</div>
        </article>`
  ).join('');
}

function renderMcpHtml(lang) {
  return MCP_DOMAINS.map(
    (d) => `
        <article class="mcp-card">
          <div class="mcp-card-head">
            <h3>${esc(lang === 'zh' ? d.titleZh : d.titleEn)}</h3>
            <span class="mcp-count">${d.count} ${lang === 'zh' ? '个' : 'tools'}</span>
          </div>
          <p>${esc(lang === 'zh' ? d.descZh : d.descEn)}</p>
          <div class="tool-chips">
            ${d.tools.map((t) => `<code>${esc(t)}</code>`).join('')}
          </div>
        </article>`
  ).join('');
}

function renderDownloadsHtml(lang) {
  return DOWNLOADS.map(
    (d) => `
        <article class="dl-card ${d.primary ? 'is-primary' : ''}">
          <div>
            <div class="dl-os">${esc(d.os)}</div>
            <div class="dl-arch">${esc(d.arch)}</div>
            <div class="dl-note">${esc(lang === 'zh' ? d.noteZh : d.noteEn)}</div>
          </div>
          <div class="dl-actions">
            <a href="${esc(d.url)}" ${d.internal ? '' : 'target="_blank" rel="noopener noreferrer"'} class="dl-btn" id="dl-${esc(d.id)}">
              ${d.internal ? (lang === 'zh' ? '查看源码命令 ↓' : 'Build Steps ↓') : (lang === 'zh' ? '下载' : 'Download')}
            </a>
            ${
              d.altUrl
                ? `<a href="${esc(d.altUrl)}" target="_blank" rel="noopener noreferrer" class="dl-alt">${esc(d.altLabel)} ↗</a>`
                : ''
            }
          </div>
        </article>`
  ).join('');
}

function renderShortcutsHtml(lang) {
  return SHORTCUTS.map(
    (s) => `
            <li>
              <span>${esc(lang === 'zh' ? s.zh : s.en)}</span>
              <kbd>${esc(lang === 'zh' ? s.keys : (s.keysEn || s.keys))}</kbd>
            </li>`
  ).join('');
}

const HOME_COPY = {
  zh: {
    title: 'Pulse Hub — 多智能体编排的空间桌面画布',
    desc: 'Pulse Hub 是一款开源的空间桌面画布，用于本地多智能体（Claude Code、Codex、Antigravity、OpenCode、DSH）并行编排、画布化交付、Living Graph 2.0 与 0 FPS 省电监控。',
    navDemo: '在线体验', navFeatures: '核心能力', navWidgets: '卡片库', navMcp: 'MCP 工具', navDownload: '下载', navSearch: '命令面板',
    heroTitle: '把多智能体协作，<br />铺展在空间桌面画布上',
    heroSub: '在本地并排编排 Claude Code、Codex、Antigravity、OpenCode 与 DSH。告别反复切终端与翻聊天记录，让结构化交付卡、因果图谱和实时指标安静驻留在桌面。',
    ctaDownload: `下载 ${VERSION}`, ctaDemo: '进入交互画布', copy: '复制',
    metaStats: '19 张内置卡片 · 32 个 MCP 工具 · 待机 0 FPS',
    demoPush: '模拟 Push 脉冲', demoDev: '开发者模式',
    demoHint: '拖拽卡片标题栏移动（20px 网格吸附）· 拖拽空白处平移 · 试试右下角自动布局或 ⌘K',
    canvasMain: '默认画布', canvasPr: 'PR 并行评审', canvasRadar: '专注雷达',
    lGrid: '网格', lMasonry: '瀑布', lFocus: '聚焦', lCluster: '任务簇', fit: '适应视口',
    fTitle: '为并行 AI 工作流而设计', fSub: '把「常驻桌面监控墙」与「本地多智能体编排画布」融为一体，不喧哗，不抢焦点。',
    f1T: '多 Agent 并行编排', f1D: '同时以画布卡片运行 Claude Code、Codex、Antigravity、OpenCode 与 DSH（支持自定义 ACP）。按 ⌘N 极速创建，自动记住目录与分引擎模型设置，工具调用默认折叠保持清爽。',
    f2T: '画布化交付与因果图谱', f2D: 'Agent 调用 canvas_deliver 后，评审、指标和架构不再埋没在聊天流里，而是化作带版本号的 Rich 卡片（18 种积木）、PR 评审卡、交互 HTML 与可回放的 Living Graph 2.0 因果图谱。',
    f3T: '事件总线、规则与定时', f3D: '统一汇入 Webhook Push、本机指标、HTTP 轮询与白名单 CLI。用确定性规则（持续时长 / 冷却 / 去重）和壁钟定时触发器驱动系统提醒、边缘滑出或自动派单给指定会话。',
    f4T: '严格沙箱与 0 FPS 省电', f4D: '卡片包默认零权限，密钥经 AES-256-GCM 加密保存在本地，不进入前端与插件脚本。静止态强制降至 0 FPS（CPU &lt; 0.5%），窗口隐藏自动冻结动效，不拖累笔记本续航。',
    sTitle: '来自真实桌面端的动态演示', sVideo: '观看 30s 高清无声产品演示 ↗',
    tTitle: '4 套 Design Token 主题', tSub: '点击切换整站与所有画布卡片的实时配色，并预览桌面端实拍。',
    wTitle: '19 张内置卡片，开箱即用', wSub: '首次启动预装 CPU 脉冲雷达与系统延迟指标，任意卡片均可导出为 .pulsewidget 分享。',
    mTitle: '32 个内置 MCP 工具', mSub: '覆盖画布交付、多 Agent 编排、规则与定时、HITL 审批与卡片管理，默认挂载于本地服务。',
    dTitle: '安装与快速开始', dSub: `最新版本 ${VERSION}，支持 macOS 与 Windows 预编译安装包，或从源码构建全平台运行。`,
    unsignedT: '未签名构建首次启动说明',
    unsignedB: 'Pulse Hub 当前尚未通过 Apple 公证。仅在信任发布者并核对 SHA256SUMS.txt 后继续安装。macOS 首次启动可在「系统设置 → 隐私与安全性」点击「仍要打开」；Windows 可在 SmartScreen 弹窗点击「更多信息 → 仍要运行」。',
    allReleases: '全部历史版本 ↗', srcTitle: '从源码构建与运行', scTitle: '常用快捷键',
    resGuideT: 'Claude Code + Codex 并行评审指南 →', resGuideD: '手把手用 ⌘N 同时拉起双 Agent 对比排查回归与漏测，并通过 Living Graph 2.0 汇聚结论。',
    resLogT: '版本更新日志 →', resLogD: `查看 ${VERSION} 及最近 10 个版本的真实发布记录与变更明细。`,
    resFaqT: '常见问题 (FAQ) →', resFaqD: '涵盖安装、未签名启动、MCP 接入、AES-256-GCM 加密与 0 FPS 省电机制。',
    placeholder: '搜索画布、布局、主题或快捷操作…',
    langSwitch: 'EN',
  },
  en: {
    title: 'Pulse Hub — A spatial desktop canvas for multi-agent orchestration',
    desc: 'Open-source spatial desktop canvas to orchestrate local AI coding agents (Claude Code, Codex, Antigravity, OpenCode, DSH) with versioned canvas deliverables, Living Graph 2.0, 19 built-in widgets, 32 MCP tools, and 0 FPS idle efficiency.',
    navDemo: 'Interactive Demo', navFeatures: 'Capabilities', navWidgets: 'Widgets', navMcp: 'MCP Tools', navDownload: 'Download', navSearch: 'Palette',
    heroTitle: 'A spatial desktop canvas<br />for multi-agent orchestration',
    heroSub: 'Run Claude Code, Codex, Antigravity, OpenCode, and DSH side by side. Stop switching terminal tabs and scrolling endless chat logs—keep deliverables, causal graphs, and metrics on a whisper-quiet desktop wall.',
    ctaDownload: `Download ${VERSION}`, ctaDemo: 'Try Live Canvas', copy: 'Copy',
    metaStats: '19 built-in widgets · 32 MCP tools · 0 FPS idle',
    demoPush: 'Simulate Push', demoDev: 'Developer Mode',
    demoHint: 'Drag card headers (20px grid snap) · Drag empty space to pan · Try layouts or ⌘K',
    canvasMain: 'Main Canvas', canvasPr: 'PR Review', canvasRadar: 'Focus Radar',
    lGrid: 'Grid', lMasonry: 'Masonry', lFocus: 'Focus', lCluster: 'Cluster', fit: 'Fit View',
    fTitle: 'Built for parallel AI workflows', fSub: 'Combines a calm floating desktop wall with a visual workspace for local coding agents.',
    f1T: 'Multi-Agent ACP Orchestration', f1D: 'Launch Claude Code, Codex, Antigravity, OpenCode, and DSH as concurrent canvas cards (plus custom ACP). Press ⌘N with remembered cwd and engine-isolated models; tool traces collapse by default.',
    f2T: 'Canvas Deliverables & Living Graph', f2D: 'Agents call canvas_deliver to publish versioned Rich cards (18 UI blocks), PR reviews, interactive HTML, and replayable Living Graph 2.0 causal maps directly beside the session.',
    f3T: 'Event Bus, Rules & Schedules', f3D: 'Ingest webhooks, native metrics, HTTP polls, and allowlisted CLIs. Route events through deterministic rules (forSec, cooldown, dedup) and wall-clock schedules straight to alerts or ACP sessions.',
    f4T: 'Sandboxed & 0 FPS Idle', f4D: 'Deny-by-default .pulsewidget packages and an AES-256-GCM local vault keep secrets away from card scripts. Idle cards drop to 0 FPS (< 0.5% CPU) and hidden windows freeze automatically.',
    sTitle: 'Captured from the real desktop app', sVideo: 'Watch the 30s product demo video ↗',
    tTitle: '4 Design Token Themes', tSub: 'Switch the entire site and live demo canvas across four authentic token themes.',
    wTitle: '19 Built-In Widgets', wSub: 'Starter cards install automatically on first launch. Export or share any widget as a .pulsewidget archive.',
    mTitle: '32 Built-In MCP Tools', mSub: 'Canvas deliverables, multi-agent orchestration, rules, schedules, HITL inbox, and package management on localhost.',
    dTitle: 'Install & Quick Start', dSub: `Latest release ${VERSION} with prebuilt macOS and Windows installers, or build from source.`,
    unsignedT: 'First-launch note for unsigned builds',
    unsignedB: 'Pulse Hub is not notarized by Apple yet. Proceed only if you trust the publisher and verify SHA256SUMS.txt. On macOS, click Open Anyway in System Settings → Privacy & Security; on Windows, click More info → Run anyway.',
    allReleases: 'All Releases ↗', srcTitle: 'Build & run from source', scTitle: 'Keyboard Shortcuts',
    resGuideT: 'Parallel PR Review Guide →', resGuideD: 'Run Claude Code and Codex side by side via ⌘N to catch regressions and missing tests with Living Graph 2.0.',
    resLogT: 'Changelog →', resLogD: `Browse ${VERSION} and recent real GitHub release notes with direct downloads.`,
    resFaqT: 'FAQ →', resFaqD: 'Answers on installation, Apple notarization, MCP setup, AES-256-GCM vault, and 0 FPS idle budgets.',
    placeholder: 'Search canvases, layouts, themes, or actions…',
    langSwitch: '中文',
  },
};

function buildHomePage(lang) {
  const isZh = lang === 'zh';
  const c = HOME_COPY[lang];
  const prefix = isZh ? '' : '/en';
  const firstGif = GIF_DEMOS[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Pulse Hub',
    description: c.desc,
    url: `${ORIGIN}${isZh ? '/' : '/en/'}`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS, Windows, Linux',
    softwareVersion: VERSION.replace(/^v/, ''),
    license: 'https://opensource.org/licenses/MIT',
    downloadUrl: `${REPO_URL}/releases/tag/${VERSION}`,
    codeRepository: REPO_URL,
    screenshot: `${ORIGIN}/assets/og-cover.png`,
    image: `${ORIGIN}/assets/icon.png`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: isZh ? 'zh-CN' : 'en',
    sameAs: [REPO_URL, 'https://github.com/One-h/pulse-hub-site'],
  };

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}" data-theme="obsidian">
${renderHead({ lang, title: c.title, desc: c.desc, zhPath: '/', enPath: '/en/', jsonLd, isHome: true })}
  <body>
    <header class="site-nav" id="site-nav">
      <div class="container nav-inner">
        <a href="#top" class="brand" id="nav-brand">
          <img src="/assets/icon.webp" alt="Pulse Hub" class="brand-icon" width="28" height="28" />
          <span class="brand-name">Pulse Hub</span>
        </a>
        <nav class="nav-links" aria-label="Primary">
          <a href="#demo" data-i18n="nav.demo">${c.navDemo}</a>
          <a href="#features" data-i18n="nav.features">${c.navFeatures}</a>
          <a href="#widgets" data-i18n="nav.widgets">${c.navWidgets}</a>
          <a href="${prefix}/changelog/">${isZh ? '更新日志' : 'Changelog'}</a>
          <a href="${prefix}/faq/">FAQ</a>
          <a href="#download" data-i18n="nav.download">${c.navDownload}</a>
        </nav>
        <div class="nav-actions">
          <button type="button" class="cmd-trigger" id="cmd-trigger" aria-label="Open Command Palette">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span class="cmd-label" data-i18n="nav.search">${c.navSearch}</span>
            <kbd>⌘K</kbd>
          </button>
          <div class="theme-dots" role="group" aria-label="Theme switcher">
            <button type="button" class="theme-dot is-active" data-theme-set="obsidian" title="Obsidian" aria-label="Obsidian theme"></button>
            <button type="button" class="theme-dot" data-theme-set="paper" title="Paper" aria-label="Paper theme"></button>
            <button type="button" class="theme-dot" data-theme-set="slate" title="Nordic Slate" aria-label="Nordic Slate theme"></button>
            <button type="button" class="theme-dot" data-theme-set="amber" title="Studio Amber" aria-label="Studio Amber theme"></button>
          </div>
          <button type="button" class="lang-toggle" id="lang-toggle" aria-label="Toggle language">${c.langSwitch}</button>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" class="icon-link" id="nav-github" aria-label="GitHub repository">${GITHUB_SVG}</a>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="hero container">
        <div class="hero-copy">
          <h1 data-i18n="hero.title">${c.heroTitle}</h1>
          <p class="hero-subtitle" data-i18n="hero.subtitle">${c.heroSub}</p>
          <div class="hero-cta">
            <a href="#download" class="btn btn-primary" id="hero-download-btn">
              <span data-i18n="hero.ctaDownload">${c.ctaDownload}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14m0 0-6-6m6 6 6-6" /></svg>
            </a>
            <a href="#demo" class="btn btn-secondary" id="hero-demo-btn" data-i18n="hero.ctaDemo">${c.ctaDemo}</a>
            <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost" id="hero-repo-btn"><span>GitHub</span><span aria-hidden="true">↗</span></a>
          </div>
          <div class="brew-bar" role="group" aria-label="Homebrew install command">
            <span class="brew-prefix">$</span>
            <code id="brew-command">${BREW_CMD}</code>
            <button type="button" class="copy-btn" data-copy="${BREW_CMD}" id="copy-brew-btn" data-i18n="common.copy">${c.copy}</button>
          </div>
          <div class="hero-meta">
            <span>MIT License</span><span class="meta-sep">·</span>
            <span>macOS (Apple Silicon / Intel) &amp; Windows</span><span class="meta-sep">·</span>
            <span data-i18n="hero.metaStats">${c.metaStats}</span>
          </div>
        </div>
      </section>

      <section class="demo-section container" id="demo">
        <div class="demo-shell">
          <div class="demo-topbar">
            <div class="demo-hub-pill">
              <img src="/assets/icon.webp" alt="" width="18" height="18" class="demo-mini-icon" />
              <span class="demo-hub-title">Pulse Hub</span>
              <span class="demo-canvas-chip" id="demo-active-canvas-label">${c.canvasMain}</span>
            </div>
            <div class="demo-controls">
              <button type="button" class="demo-action-btn is-accent" id="demo-push-btn">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" /></svg>
                <span data-i18n="demo.push">${c.demoPush}</span>
              </button>
              <button type="button" class="demo-action-btn" id="demo-dev-toggle" aria-pressed="false">
                <span class="dev-dot"></span>
                <span data-i18n="demo.devMode">${c.demoDev}</span>
              </button>
            </div>
          </div>
          <div class="demo-viewport" id="demo-viewport" aria-label="Interactive Pulse Hub Canvas Demo">
            <div class="demo-stage" id="demo-stage">
              <svg class="demo-edges" id="demo-edges" aria-hidden="true"></svg>
              <div class="demo-cards" id="demo-cards"></div>
            </div>
            <div class="demo-hint" id="demo-hint" data-i18n="demo.hint">${c.demoHint}</div>
          </div>
          <div class="demo-dock">
            <div class="dock-group dock-canvases" role="tablist" aria-label="Canvases">
              <button type="button" class="dock-btn is-active" data-canvas="main" role="tab" aria-selected="true" id="canvas-tab-main"><span class="dock-num">1</span><span data-i18n="demo.canvasMain">${c.canvasMain}</span></button>
              <button type="button" class="dock-btn" data-canvas="pr" role="tab" aria-selected="false" id="canvas-tab-pr"><span class="dock-num">2</span><span data-i18n="demo.canvasPr">${c.canvasPr}</span></button>
              <button type="button" class="dock-btn" data-canvas="radar" role="tab" aria-selected="false" id="canvas-tab-radar"><span class="dock-num">3</span><span data-i18n="demo.canvasRadar">${c.canvasRadar}</span></button>
            </div>
            <div class="dock-group dock-layouts" aria-label="Auto layouts">
              <button type="button" class="dock-pill" data-layout="grid" data-i18n="demo.layoutGrid">${c.lGrid}</button>
              <button type="button" class="dock-pill" data-layout="masonry" data-i18n="demo.layoutMasonry">${c.lMasonry}</button>
              <button type="button" class="dock-pill" data-layout="focus" data-i18n="demo.layoutFocus">${c.lFocus}</button>
              <button type="button" class="dock-pill" data-layout="cluster" data-i18n="demo.layoutCluster">${c.lCluster}</button>
            </div>
            <div class="dock-group dock-zoom" aria-label="Zoom controls">
              <button type="button" class="zoom-btn" id="zoom-out" aria-label="Zoom out">−</button>
              <span class="zoom-readout" id="zoom-readout">100%</span>
              <button type="button" class="zoom-btn" id="zoom-in" aria-label="Zoom in">+</button>
              <button type="button" class="dock-pill" id="zoom-fit" data-i18n="demo.fit">${c.fit}</button>
            </div>
          </div>
        </div>
      </section>

      <section class="section container" id="features">
        <div class="section-head">
          <h2 data-i18n="features.title">${c.fTitle}</h2>
          <p data-i18n="features.subtitle">${c.fSub}</p>
        </div>
        <div class="feature-grid">
          <article class="feature-item"><div class="feature-num">01</div><h3 data-i18n="features.f1Title">${c.f1T}</h3><p data-i18n="features.f1Desc">${c.f1D}</p><div class="feature-tags"><span>claude</span><span>codex</span><span>agy</span><span>opencode</span><span>dsh</span></div></article>
          <article class="feature-item"><div class="feature-num">02</div><h3 data-i18n="features.f2Title">${c.f2T}</h3><p data-i18n="features.f2Desc">${c.f2D}</p><div class="feature-tags"><span>rich</span><span>graph 2.0</span><span>pr</span><span>html</span><span>markdown</span></div></article>
          <article class="feature-item"><div class="feature-num">03</div><h3 data-i18n="features.f3Title">${c.f3T}</h3><p data-i18n="features.f3Desc">${c.f3D}</p><div class="feature-tags"><span>Push</span><span>Cron</span><span>HITL ui_ask</span><span>Quick Capture ⌥⇧P</span></div></article>
          <article class="feature-item"><div class="feature-num">04</div><h3 data-i18n="features.f4Title">${c.f4T}</h3><p data-i18n="features.f4Desc">${c.f4D}</p><div class="feature-tags"><span>0 FPS Idle</span><span>AES-256-GCM</span><span>.pulsewidget</span><span>Deny-by-default</span></div></article>
        </div>
      </section>

      <section class="section container" id="showcase">
        <div class="showcase-split">
          <div class="showcase-left">
            <h2 data-i18n="showcase.title">${c.sTitle}</h2>
            <div class="gif-tabs" role="tablist" id="gif-tabs"></div>
            <div class="gif-caption" id="gif-caption">
              <h3 id="gif-title">${esc(isZh ? firstGif.titleZh : firstGif.titleEn)}</h3>
              <p id="gif-desc">${esc(isZh ? firstGif.descZh : firstGif.descEn)}</p>
            </div>
            <a href="https://github.com/user-attachments/assets/59de4bee-9124-4075-b378-79fc6d3e8122" target="_blank" rel="noopener noreferrer" class="inline-link" data-i18n="showcase.videoLink">${c.sVideo}</a>
          </div>
          <div class="showcase-right">
            <div class="media-frame">
              <img src="/assets/demo-layout-canvas.gif" alt="Pulse Hub live demo" id="gif-preview" width="880" height="495" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section class="section container" id="themes">
        <div class="section-head split-head">
          <div>
            <h2 data-i18n="themes.title">${c.tTitle}</h2>
            <p data-i18n="themes.subtitle">${c.tSub}</p>
          </div>
          <div class="theme-switcher" id="theme-switcher" role="tablist"></div>
        </div>
        <div class="media-frame theme-preview-frame">
          <img src="/assets/theme-obsidian.webp" alt="Pulse Hub Obsidian theme preview" id="theme-preview-img" width="840" height="432" loading="lazy" />
        </div>
      </section>

      <section class="section container" id="widgets">
        <div class="section-head split-head">
          <div>
            <h2 data-i18n="widgets.title">${c.wTitle}</h2>
            <p data-i18n="widgets.subtitle">${c.wSub}</p>
          </div>
          <div class="filter-tabs" id="widget-filters" role="tablist"></div>
        </div>
        <div class="widget-grid" id="widget-grid">${renderWidgetsHtml(lang)}
        </div>
      </section>

      <section class="section container" id="mcp">
        <div class="section-head split-head">
          <div>
            <h2 data-i18n="mcp.title">${c.mTitle}</h2>
            <p data-i18n="mcp.subtitle">${c.mSub}</p>
          </div>
          <div class="endpoint-pill">
            <code>http://127.0.0.1:4820/mcp</code>
            <button type="button" class="copy-btn" data-copy="http://127.0.0.1:4820/mcp" data-i18n="common.copy">${c.copy}</button>
          </div>
        </div>
        <div class="mcp-grid" id="mcp-grid">${renderMcpHtml(lang)}
        </div>
      </section>

      <section class="section container" id="download">
        <div class="section-head">
          <h2 data-i18n="download.title">${c.dTitle}</h2>
          <p data-i18n="download.subtitle">${c.dSub}</p>
        </div>
        <div class="download-grid" id="download-grid">${renderDownloadsHtml(lang)}
        </div>
        <div class="install-note">
          <strong data-i18n="download.unsignedTitle">${c.unsignedT}</strong>
          <p data-i18n="download.unsignedBody">${c.unsignedB}</p>
          <div class="install-links">
            <a href="${REPO_URL}/releases/download/${VERSION}/SHA256SUMS.txt" target="_blank" rel="noopener noreferrer">SHA256SUMS.txt ↗</a>
            <a href="${REPO_URL}/releases" target="_blank" rel="noopener noreferrer" data-i18n="download.allReleases">${c.allReleases}</a>
            <a href="https://github.com/One-h/homebrew-tap" target="_blank" rel="noopener noreferrer">Homebrew Tap ↗</a>
          </div>
        </div>
        <div class="dual-panel" id="build-source">
          <div class="code-panel">
            <div class="code-panel-head">
              <span data-i18n="download.sourceTitle">${c.srcTitle}</span>
              <button type="button" class="copy-btn" data-copy="git clone ${REPO_URL}.git && cd pulse-hub && pnpm install && pnpm dev" data-i18n="common.copy">${c.copy}</button>
            </div>
            <pre><code>git clone ${REPO_URL}.git
cd pulse-hub
pnpm install

# ${isZh ? '启动前端开发服务' : 'Start the frontend dev server'}
pnpm dev

# ${isZh ? '另一终端启动桌面端' : 'In another terminal, launch desktop app'}
cargo run --manifest-path src-tauri/Cargo.toml

# ${isZh ? '或构建生产安装包' : 'Or build production installers'}
pnpm tauri build</code></pre>
          </div>
          <div class="shortcuts-panel">
            <div class="code-panel-head"><span data-i18n="shortcuts.title">${c.scTitle}</span></div>
            <ul class="shortcuts-list" id="shortcuts-list">${renderShortcutsHtml(lang)}
            </ul>
          </div>
        </div>

        <div class="resources-strip">
          <a href="${prefix}/guides/parallel-pr-review/" class="resource-card">
            <h3>${c.resGuideT}</h3>
            <p>${c.resGuideD}</p>
          </a>
          <a href="${prefix}/changelog/" class="resource-card">
            <h3>${c.resLogT}</h3>
            <p>${c.resLogD}</p>
          </a>
          <a href="${prefix}/faq/" class="resource-card">
            <h3>${c.resFaqT}</h3>
            <p>${c.resFaqD}</p>
          </a>
        </div>
      </section>
    </main>

${renderFooter(lang)}

    <div class="palette-backdrop" id="palette-backdrop" hidden>
      <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="palette-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="text" id="palette-input" autocomplete="off" placeholder="${c.placeholder}" />
          <kbd>Esc</kbd>
        </div>
        <ul class="palette-results" id="palette-results"></ul>
      </div>
    </div>

    <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
    <script type="module" src="/app.js"></script>
  </body>
</html>
`;
}

// ---------------- 2. Changelog (/changelog/ and /en/changelog/) ----------------
function buildChangelogPage(lang) {
  const isZh = lang === 'zh';
  const title = isZh ? '更新日志 — Pulse Hub 版本发布记录' : 'Changelog — Pulse Hub Release Notes';
  const desc = isZh
    ? `Pulse Hub 最新版本 ${VERSION} 及历史版本更新日志，含新功能、问题修复、性能优化与安装包下载直链。`
    : `Official Pulse Hub changelog from ${VERSION} onwards, with real GitHub release notes, features, fixes, and downloads.`;
  const prefix = isZh ? '' : '/en';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Pulse Hub', item: `${ORIGIN}${isZh ? '/' : '/en/'}` },
      { '@type': 'ListItem', position: 2, name: isZh ? '更新日志' : 'Changelog', item: `${ORIGIN}${prefix}/changelog/` },
    ],
  };

  const cards = releases
    .map((r, i) => {
      const date = (r.publishedAt || '').slice(0, 10);
      return `      <article class="release-card ${i === 0 ? 'is-latest' : ''}" id="${esc(r.tagName)}">
        <div class="release-head">
          <div class="release-title-group">
            <h2>${esc(r.name || r.tagName)}</h2>
            ${i === 0 ? `<span class="starter-tag">${isZh ? '最新版本' : 'Latest'}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="release-date">${esc(date)}</span>
            <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="inline-link" style="margin-top:0;">GitHub ↗</a>
          </div>
        </div>
        <div class="release-body">
          ${renderReleaseBody(r.body)}
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}" data-theme="obsidian">
${renderHead({ lang, title, desc, zhPath: '/changelog/', enPath: '/en/changelog/', jsonLd })}
  <body>
${renderSubpageNav({ lang, zhPath: '/changelog/', enPath: '/en/changelog/' })}
    <main>
      <section class="subpage-hero container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="${isZh ? '/' : '/en/'}">Pulse Hub</a><span>/</span><span>${isZh ? '更新日志' : 'Changelog'}</span>
        </nav>
        <h1>${isZh ? '版本更新日志' : 'Release Changelog'}</h1>
        <p class="subpage-lead">${
          isZh
            ? `同步自 GitHub Releases（当前最新 ${VERSION}，共展示最近 ${releases.length} 个正式版本）。`
            : `Synced directly from GitHub Releases (latest ${VERSION}, showing the ${releases.length} most recent releases).`
        }</p>
      </section>
      <section class="subpage-body container">
        <div class="release-list">
${cards}
        </div>
        <div class="subpage-cta-box">
          <div>
            <h3>${isZh ? `立即升级或下载 ${VERSION}` : `Download or upgrade to ${VERSION}`}</h3>
            <p>${isZh ? '支持 Homebrew 一键安装，或前往首页获取 macOS / Windows 安装包。' : 'Install via Homebrew on macOS or grab the macOS / Windows installers.'}</p>
          </div>
          <a href="${isZh ? '/' : '/en/'}#download" class="btn btn-primary">${isZh ? '前往下载 →' : 'Get Pulse Hub →'}</a>
        </div>
      </section>
    </main>
${renderFooter(lang)}
    <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
    <script type="module" src="/subpage.js"></script>
  </body>
</html>
`;
}

// ---------------- 3. FAQ (/faq/ and /en/faq/) ----------------
const FAQS = [
  {
    qZh: 'Pulse Hub 是什么？和终端多开、IDE 内置聊天有什么区别？',
    aZh: 'Pulse Hub 是一款开源的空间桌面画布，把本地多个 AI 编程 Agent（Claude Code、Codex、Antigravity、OpenCode、DSH）放在同一张可拖拽画布上并行编排。和终端多开相比，它自动折叠中间工具调用并把复杂输出交付为带版本号的卡片（Rich 卡片、PR 评审卡、Living Graph 2.0）；不用在标签页和长聊天流之间来回翻找。',
    qEn: 'What is Pulse Hub, and how is it different from terminal tabs or IDE chats?',
    aEn: 'Pulse Hub is an open-source spatial desktop canvas for orchestrating local AI coding agents (Claude Code, Codex, Antigravity, OpenCode, DSH) side by side. Tool traces collapse cleanly and rich outputs land as versioned canvas deliverables—Rich cards, PR reviews, HTML prototypes, and Living Graph 2.0—instead of getting buried in scrolling chat logs.',
  },
  {
    qZh: 'Pulse Hub 支持哪些 AI 引擎与操作系统？',
    aZh: '内置支持 Claude Code（<code>claude</code>）、Codex（<code>codex</code>）、Antigravity（<code>agy</code>）、OpenCode（<code>opencode</code>）与 DSH（<code>dsh</code>），也支持在设置中配置自定义 ACP 启动命令。预编译安装包覆盖 macOS（Apple Silicon / Intel）和 Windows（x64 EXE / MSI）；Linux 可通过 <code>pnpm tauri build</code> 从源码构建运行。',
    qEn: 'Which AI agents and operating systems are supported?',
    aEn: 'Pulse Hub natively supports Claude Code (<code>claude</code>), Codex (<code>codex</code>), Antigravity (<code>agy</code>), OpenCode (<code>opencode</code>), and DSH (<code>dsh</code>), plus custom ACP launch commands. Prebuilt installers are published for macOS (Apple Silicon & Intel) and Windows (x64 EXE & MSI); Linux builds cleanly from source via <code>pnpm tauri build</code>.',
  },
  {
    qZh: 'macOS 安装后提示“无法验证开发者”怎么办？',
    aZh: 'Pulse Hub 当前尚未购买 Apple 开发者公证证书。请仅在确认信任来源（<code>One-h/pulse-hub</code> 与 <code>One-h/homebrew-tap</code>）并核对 <code>SHA256SUMS.txt</code> 后启动：首次被拦截时，打开「系统设置 → 隐私与安全性」点击「仍要打开」即可。Windows 若弹出 SmartScreen，请点击「更多信息 → 仍要运行」。',
    qEn: 'Why does macOS say the developer cannot be verified on first launch?',
    aEn: 'Pulse Hub builds are not notarized by Apple yet. Only proceed if you trust the publisher and have verified <code>SHA256SUMS.txt</code>. On macOS, open System Settings → Privacy & Security and click Open Anyway. On Windows SmartScreen, click More info → Run anyway.',
  },
  {
    qZh: '如何用 Homebrew 安装和更新 Pulse Hub？',
    aZh: '在终端执行 <code>brew install --cask One-h/tap/pulse-hub</code> 即可安装。如提示缺少 Tap，先运行 <code>brew tap One-h/tap</code>；如提示信任确认，运行 <code>brew trust --cask One-h/tap/pulse-hub</code>。应用内也内置了基于 Ed25519 签名的确认式自动更新提示。',
    qEn: 'How do I install and update Pulse Hub with Homebrew?',
    aEn: 'Run <code>brew install --cask One-h/tap/pulse-hub</code> on macOS. If Homebrew reports a missing tap, run <code>brew tap One-h/tap</code> first; if trust authorization is requested, run <code>brew trust --cask One-h/tap/pulse-hub</code>. The desktop app also checks signed in-app updates without silent restarts.',
  },
  {
    qZh: '不安装任何 AI CLI 工具能用 Pulse Hub 吗？',
    aZh: '可以。首次启动无需任何 CLI 就会自动安装 CPU 脉冲雷达和系统延迟指标卡片，还可以随时添加内置的 19 张系统监控、Git 状态、Docker、端口监听、番茄钟与看板卡片。',
    qEn: 'Can I use Pulse Hub without installing any local AI CLI?',
    aEn: 'Yes. On first launch, Pulse Hub automatically seeds CPU Pulse Radar and System & Latency cards with zero CLI setup. You can also install any of the 19 built-in widgets for Git, Docker, dev ports, uptime, Pomodoro timers, and Kanban.',
  },
  {
    qZh: 'Pulse Hub 如何接入 MCP？外部工具也能连接吗？',
    aZh: 'Pulse Hub 内置本地 Streamable HTTP MCP Server（默认 <code>http://127.0.0.1:4820/mcp</code>，Bearer Token 鉴权），提供 32 个涵盖画布交付、ACP 编排、规则、定时与 HITL 审批的工具。所有由 Pulse Hub 启动的 ACP 会话会自动挂载该服务，外部 MCP 客户端也可复制设置页中的配置接入。',
    qEn: 'How does the built-in MCP server work?',
    aEn: 'Pulse Hub runs a local Streamable HTTP MCP Server at <code>http://127.0.0.1:4820/mcp</code> protected by a Bearer Token, exposing 32 tools across deliverables, ACP orchestration, rules, schedules, and HITL prompts. Spawned ACP sessions attach automatically, and external MCP clients can connect using the config from Settings.',
  },
  {
    qZh: '我的 API Token 和代码隐私安全吗？',
    aZh: '所有 API 密钥都经 <code>AES-256-GCM</code> 加密保存在本地 SQLite 中，主密钥独立存放；前端和插件脚本永远拿不到明文，仅在底层代理发请求时解析 <code>{{secret:key_name}}</code>。每张卡片默认零权限运行，网络域名与本地命令行均为显式白名单，且屏蔽 <code>169.254.169.254</code> 与裸 Shell。',
    qEn: 'How are my API tokens and local code protected?',
    aEn: 'Secrets are stored encrypted with <code>AES-256-GCM</code> in local SQLite with a separate master key file. Plaintext keys never reach the WebView or widget scripts—only the local proxy substitutes <code>{{secret:key_name}}</code> on outbound requests. Every widget is deny-by-default with exact network host and CLI binary allowlists, blocking raw shells and cloud metadata IPs.',
  },
  {
    qZh: '常驻桌面会不会很耗电或吃 CPU？',
    aZh: '不会。Pulse Hub 设计了严格的 <code>0 FPS</code> 空闲预算：卡片静止后自动停止动画循环（CPU 占用 <code>&lt; 0.5%</code>，GPU <code>0%</code>）；窗口最小化或被遮挡时自动冻结 Worker；共享多路复用子进程在退出或手动断开后可完全释放至 <code>0 MB</code>。',
    qEn: 'Does keeping Pulse Hub open drain laptop battery?',
    aEn: 'No. Idle widgets stop animation completely at <code>0 FPS</code> (<code>&lt; 0.5%</code> CPU, <code>0%</code> GPU), hidden windows freeze workers automatically, and shared multiplexed ACP engine processes release cleanly to <code>0 MB</code> on exit or manual disconnect.',
  },
  {
    qZh: '什么是 Living Graph 2.0？',
    aZh: 'Living Graph 2.0 是 Pulse Hub 的增量式因果与架构图谱卡片。Agent 可以通过 <code>canvas_graph_patch</code> 以低 Token 成本逐节点更新排查或设计过程，用户可点击任意节点高亮上下游因果路径、按时间线回放演进步骤（1x / 2x），或分叉探索不同方案。',
    qEn: 'What is Living Graph 2.0?',
    aEn: 'Living Graph 2.0 is a low-token incremental causal and architecture graph card. Agents stream updates via <code>canvas_graph_patch</code> while you highlight upstream/downstream causal paths, scrub or replay evolution steps (1x / 2x), and fork branches without overwriting main.',
  },
  {
    qZh: 'Pulse Hub 收费吗？开源协议是什么？',
    aZh: 'Pulse Hub 完全免费开源，采用 <strong>MIT License</strong>。你可以在 GitHub 仓库 <code>One-h/pulse-hub</code> 查看全部源码、提交 Issue 或参与贡献。',
    qEn: 'Is Pulse Hub free and open source?',
    aEn: 'Yes. Pulse Hub is free and open source under the <strong>MIT License</strong>. Browse the full source code, open issues, or contribute at <code>One-h/pulse-hub</code> on GitHub.',
  },
];

function buildFaqPage(lang) {
  const isZh = lang === 'zh';
  const title = isZh ? '常见问题 (FAQ) — Pulse Hub' : 'FAQ — Pulse Hub Spatial Canvas & Multi-Agent Orchestration';
  const desc = isZh
    ? '关于 Pulse Hub 安装、未签名启动、Claude Code / Codex 接入、MCP 服务、隐私安全与 0 FPS 省电机制的常见问题解答。'
    : 'Answers to common questions about installing Pulse Hub, macOS Gatekeeper, ACP agents, built-in MCP tools, AES-256-GCM security, and 0 FPS battery efficiency.';
  const prefix = isZh ? '' : '/en';

  const stripTags = (s) => s.replace(/<[^>]+>/g, '');
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: isZh ? f.qZh : f.qEn,
        acceptedAnswer: { '@type': 'Answer', text: stripTags(isZh ? f.aZh : f.aEn) },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Pulse Hub', item: `${ORIGIN}${isZh ? '/' : '/en/'}` },
        { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${ORIGIN}${prefix}/faq/` },
      ],
    },
  ];

  const items = FAQS.map(
    (f, i) => `          <details class="faq-item" ${i < 2 ? 'open' : ''}>
            <summary>${esc(isZh ? f.qZh : f.qEn)}</summary>
            <div class="faq-answer"><p>${isZh ? f.aZh : f.aEn}</p></div>
          </details>`
  ).join('\n');

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}" data-theme="obsidian">
${renderHead({ lang, title, desc, zhPath: '/faq/', enPath: '/en/faq/', jsonLd })}
  <body>
${renderSubpageNav({ lang, zhPath: '/faq/', enPath: '/en/faq/' })}
    <main>
      <section class="subpage-hero container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="${isZh ? '/' : '/en/'}">Pulse Hub</a><span>/</span><span>FAQ</span>
        </nav>
        <h1>${isZh ? '常见问题 (FAQ)' : 'Frequently Asked Questions'}</h1>
        <p class="subpage-lead">${
          isZh
            ? '关于安装、未签名启动、多 Agent 编排、MCP 工具集、安全隔离与性能的常见疑问解答。'
            : 'Everything you need to know about installation, Apple notarization, ACP agents, MCP setup, security, and idle efficiency.'
        }</p>
      </section>
      <section class="subpage-body container">
        <div class="faq-list">
${items}
        </div>
        <div class="subpage-cta-box">
          <div>
            <h3>${isZh ? '还有其他问题？' : 'Still have a question?'}</h3>
            <p>${isZh ? '去 GitHub 提 Issue，或者先看看并行 PR 评审实战指南。' : 'Open an issue on GitHub or explore the Parallel PR Review guide.'}</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="${prefix}/guides/parallel-pr-review/" class="btn btn-secondary">${isZh ? '查看实战指南' : 'Read PR Guide'}</a>
            <a href="${REPO_URL}/issues" target="_blank" rel="noopener noreferrer" class="btn btn-primary">GitHub Issues ↗</a>
          </div>
        </div>
      </section>
    </main>
${renderFooter(lang)}
    <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
    <script type="module" src="/subpage.js"></script>
  </body>
</html>
`;
}

// ---------------- 4. Guide (/guides/parallel-pr-review/ and /en/...) ----------------
function buildGuidePage(lang) {
  const isZh = lang === 'zh';
  const title = isZh
    ? '用 Pulse Hub 并行运行 Claude Code 与 Codex 评审 PR — 实战指南'
    : 'Parallel PR Review with Claude Code & Codex — Pulse Hub Guide';
  const desc = isZh
    ? '无需反复切换终端或翻长聊天记录。教你用 Pulse Hub 的 ACP 多会话编排、canvas_deliver 与 Living Graph 2.0，让 Claude Code 和 Codex 并排评审同一个 Pull Request。'
    : 'Stop switching terminal tabs. Learn how to run Claude Code and Codex side by side on the same Pull Request using Pulse Hub ACP sessions, canvas_deliver, and Living Graph 2.0.';
  const prefix = isZh ? '' : '/en';

  const promptClaude = isZh
    ? '请审查当前分支相对 main 的 diff，重点排查回归风险、竞态条件和边界异常。完成后调用 canvas_deliver（kind: "pr"）把结论作为评审卡交付到画布上。'
    : 'Review the diff against main focusing on regression risks, race conditions, and edge cases. Call canvas_deliver (kind: "pr") to post your findings as a versioned card beside this session.';
  const promptCodex = isZh
    ? '请检查当前 PR 的测试覆盖率，找出遗漏的单测或集成测试用例。完成后调用 canvas_deliver 或 canvas_graph_patch，把建议补充的测试节点关联到画布图谱中。'
    : 'Audit test coverage for this PR and identify missing unit or integration test cases. Call canvas_deliver or canvas_graph_patch to add the findings directly onto the canvas.';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: title,
      description: desc,
      datePublished: '2026-12-27',
      dateModified: latestReleaseDate,
      inLanguage: isZh ? 'zh-CN' : 'en',
      image: `${ORIGIN}/assets/og-cover.png`,
      author: { '@type': 'Organization', name: 'Pulse Hub', url: ORIGIN },
      publisher: { '@type': 'Organization', name: 'Pulse Hub', url: ORIGIN },
      mainEntityOfPage: `${ORIGIN}${prefix}/guides/parallel-pr-review/`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Pulse Hub', item: `${ORIGIN}${isZh ? '/' : '/en/'}` },
        { '@type': 'ListItem', position: 2, name: isZh ? '并行 PR 评审指南' : 'Parallel PR Review Guide', item: `${ORIGIN}${prefix}/guides/parallel-pr-review/` },
      ],
    },
  ];

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}" data-theme="obsidian">
${renderHead({ lang, title, desc, zhPath: '/guides/parallel-pr-review/', enPath: '/en/guides/parallel-pr-review/', jsonLd })}
  <body>
${renderSubpageNav({ lang, zhPath: '/guides/parallel-pr-review/', enPath: '/en/guides/parallel-pr-review/' })}
    <main>
      <section class="subpage-hero container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="${isZh ? '/' : '/en/'}">Pulse Hub</a><span>/</span><span>${isZh ? '场景指南' : 'Guides'}</span><span>/</span><span>${isZh ? '并行 PR 评审' : 'Parallel PR Review'}</span>
        </nav>
        <h1>${isZh ? '用 Claude Code 与 Codex 并行评审同一个 PR' : 'Parallel PR Review with Claude Code & Codex'}</h1>
        <p class="subpage-lead">${
          isZh
            ? '与其在一个终端里苦等单个 AI 逐条翻完 diff，不如在同一张空间画布上同时拉起两个专注不同视角的 Agent，让它们把结构化评审卡并排交付出来。'
            : 'Instead of waiting on one agent inside a crowded terminal tab, launch two specialized ACP sessions side by side and compare their versioned canvas deliverables at a glance.'
        }</p>
      </section>

      <section class="subpage-body container">
        <div class="guide-section">
          <h2>${isZh ? '为什么并排画布评审更高效' : 'Why side-by-side canvas review works better'}</h2>
          <div class="compare-table-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>${isZh ? '维度' : 'Dimension'}</th>
                  <th>${isZh ? '传统终端多开' : 'Multiple Terminal Tabs'}</th>
                  <th>Pulse Hub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${isZh ? '结果对比' : 'Comparing findings'}</td>
                  <td>${isZh ? '来回切换窗口、反复滚动长文本' : 'Tab-switching and scrolling long stdout'}</td>
                  <td>${isZh ? '结构化评审卡并排摆在同一画布，一目了然' : 'Versioned PR & Rich cards placed side by side'}</td>
                </tr>
                <tr>
                  <td>${isZh ? '中间噪音' : 'Tool-call noise'}</td>
                  <td>${isZh ? '大量 diff / grep 输出淹没最终结论' : 'Grep & diff traces bury final conclusions'}</td>
                  <td>${isZh ? '每轮过程自动折叠成单行状态条' : 'Intermediate tool traces collapse automatically'}</td>
                </tr>
                <tr>
                  <td>${isZh ? '脉络追溯' : 'Lineage & replay'}</td>
                  <td>${isZh ? '关掉标签即丢失上下文关系' : 'Lost as soon as tabs close'}</td>
                  <td>${isZh ? '父子血缘连线 + Living Graph 2.0 因果回放' : 'Visual lineage edges + Living Graph 2.0 replay'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="guide-section">
          <h2>${isZh ? '三步实操流程' : 'Three-step workflow'}</h2>
          <div class="guide-steps">
            <div class="guide-step">
              <div class="guide-step-num">STEP 01</div>
              <h3>${isZh ? '打开仓库并启动两个 ACP 会话（⌘N）' : 'Open your repo and spawn two ACP sessions (⌘N)'}</h3>
              <p>${
                isZh
                  ? '在 Pulse Hub 中切到专用的「PR 评审」画布，按 ⌘N / Ctrl+N 选择你的仓库目录，分别创建 <code>claude</code> 与 <code>codex</code> 两个会话。Pulse Hub 会自动为它们挂载本地 MCP 服务（<code>127.0.0.1:4820/mcp</code>）并记住分引擎模型配置。'
                  : 'Switch to a dedicated PR Review canvas and press ⌘N / Ctrl+N twice with your repo working directory—once for <code>claude</code> and once for <code>codex</code>. Pulse Hub attaches its local MCP server automatically and isolates model preferences per engine.'
              }</p>
            </div>
            <div class="guide-step">
              <div class="guide-step-num">STEP 02</div>
              <h3>${isZh ? '分别派发互补的评审任务' : 'Send complementary review prompts'}</h3>
              <p>${
                isZh
                  ? '让两个引擎各司其职——一个盯回归风险和边界竞态，一个盯测试覆盖盲区，并要求它们调用 <code>canvas_deliver</code> 或 <code>canvas_graph_patch</code>：'
                  : 'Give each agent a distinct lens—regressions vs. missing tests—and ask them to publish results via <code>canvas_deliver</code> or <code>canvas_graph_patch</code>:'
              }</p>
              <div class="prompt-pair">
                <div class="code-panel">
                  <div class="code-panel-head">
                    <span>Claude Code · Regressions</span>
                    <button type="button" class="copy-btn" data-copy="${esc(promptClaude)}">${isZh ? '复制' : 'Copy'}</button>
                  </div>
                  <pre style="white-space:pre-wrap;"><code>${esc(promptClaude)}</code></pre>
                </div>
                <div class="code-panel">
                  <div class="code-panel-head">
                    <span>Codex · Missing Tests</span>
                    <button type="button" class="copy-btn" data-copy="${esc(promptCodex)}">${isZh ? '复制' : 'Copy'}</button>
                  </div>
                  <pre style="white-space:pre-wrap;"><code>${esc(promptCodex)}</code></pre>
                </div>
              </div>
            </div>
            <div class="guide-step">
              <div class="guide-step-num">STEP 03</div>
              <h3>${isZh ? '任务簇一键归组，复盘完一键结案' : 'Cluster layout & one-click closeout'}</h3>
              <p>${
                isZh
                  ? '两个 Agent 的交付卡会自动用虚线连回各自源会话。点击底栏的 <strong>任务簇（Cluster）</strong> 自动排版把会话与产物收拢到一起；审查完并推进修复后，用「一键结案」批量归档已完成会话和对应卡片，画布立刻恢复清爽。'
                  : 'Delivered cards automatically draw lineage edges back to their source session. Click <strong>Cluster</strong> auto-layout to group each session beside its outputs; once merged, use batch closeout to archive finished cards cleanly.'
              }</p>
            </div>
          </div>
        </div>

        <div class="subpage-cta-box">
          <div>
            <h3>${isZh ? '不想等安装？先在网页上体验 PR 并行评审画布' : 'Try the PR Review canvas right in your browser'}</h3>
            <p>${isZh ? '交互 Demo 已内置可点击的 Claude Code、Codex 与 Living Graph 2.0 回放滑块。' : 'Explore clickable Claude Code & Codex cards plus the Living Graph 2.0 timeline scrubber.'}</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="${isZh ? '/' : '/en/'}#demo" class="btn btn-secondary">${isZh ? '体验交互 Demo' : 'Open Live Demo'}</a>
            <a href="${isZh ? '/' : '/en/'}#download" class="btn btn-primary">${isZh ? `下载 ${VERSION}` : `Download ${VERSION}`}</a>
          </div>
        </div>
      </section>
    </main>
${renderFooter(lang)}
    <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
    <script type="module" src="/subpage.js"></script>
  </body>
</html>
`;
}

// ---------------- 5. Sitemap ----------------
function buildSitemap() {
  const entries = [
    { zh: '/', en: '/en/', lastmod: todayIso, priorityZh: '1.0', priorityEn: '0.9' },
    { zh: '/changelog/', en: '/en/changelog/', lastmod: latestReleaseDate, priorityZh: '0.8', priorityEn: '0.8' },
    { zh: '/faq/', en: '/en/faq/', lastmod: todayIso, priorityZh: '0.8', priorityEn: '0.8' },
    { zh: '/guides/parallel-pr-review/', en: '/en/guides/parallel-pr-review/', lastmod: todayIso, priorityZh: '0.9', priorityEn: '0.85' },
  ];

  const blocks = [];
  for (const e of entries) {
    for (const [loc, priority] of [
      [`${ORIGIN}${e.zh}`, e.priorityZh],
      [`${ORIGIN}${e.en}`, e.priorityEn],
    ]) {
      blocks.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${ORIGIN}${e.zh}" />
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${e.en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${e.zh}" />
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${blocks.join('\n')}
</urlset>
`;
}

function writeOut(relPath, content) {
  const full = path.join(PUBLIC_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  console.log(`wrote public/${relPath} (${content.length} bytes)`);
}

writeOut('index.html', buildHomePage('zh'));
writeOut('en/index.html', buildHomePage('en'));
writeOut('changelog/index.html', buildChangelogPage('zh'));
writeOut('en/changelog/index.html', buildChangelogPage('en'));
writeOut('faq/index.html', buildFaqPage('zh'));
writeOut('en/faq/index.html', buildFaqPage('en'));
writeOut('guides/parallel-pr-review/index.html', buildGuidePage('zh'));
writeOut('en/guides/parallel-pr-review/index.html', buildGuidePage('en'));
writeOut('sitemap.xml', buildSitemap());
