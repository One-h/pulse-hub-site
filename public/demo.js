/* Interactive Pulse Hub Spatial Canvas Demo */

const CANVAS_W = 1120;
const CANVAS_H = 560;
const GRID_SIZE = 20;

const snap = (v) => Math.round(v / GRID_SIZE) * GRID_SIZE;

const CANVAS_META = {
  main: { zh: '默认画布', en: 'Main Canvas' },
  pr: { zh: 'PR 并行评审', en: 'PR Review' },
  radar: { zh: '专注雷达', en: 'Focus Radar' },
};

const INITIAL_CARDS = {
  main: [
    { id: 'cpu', kind: 'cpu', x: 40, y: 40, w: 320, pkg: 'com.pulsehub.pulse-radar', renderer: 'canvas-worker', titleZh: 'CPU 脉冲雷达', titleEn: 'CPU Pulse Radar' },
    { id: 'metrics', kind: 'metrics', x: 400, y: 40, w: 330, pkg: 'com.pulsehub.service-metrics', renderer: 'schema', titleZh: '系统与延迟指标', titleEn: 'System & Latency' },
    { id: 'focus', kind: 'focus', x: 770, y: 40, w: 310, pkg: 'com.pulsehub.focus-clock', renderer: 'canvas-worker', titleZh: '专注番茄钟', titleEn: 'Focus Timer' },
    { id: 'git', kind: 'git', x: 40, y: 300, w: 460, pkg: 'com.pulsehub.git-status', renderer: 'schema', titleZh: 'Git 仓库状态', titleEn: 'Git Repo Status' },
    { id: 'alerts', kind: 'alerts', x: 540, y: 300, w: 540, pkg: 'com.pulsehub.webhook-alerts', renderer: 'schema', titleZh: '构建与告警动态', titleEn: 'Builds & Alerts' },
  ],
  pr: [
    { id: 'claude', kind: 'acp', agent: 'claude', x: 40, y: 40, w: 310, pkg: 'acp.session.claude', renderer: 'acp-session', titleZh: 'Claude Code · 回归排查', titleEn: 'Claude Code · Regressions' },
    { id: 'codex', kind: 'acp', agent: 'codex', x: 40, y: 300, w: 310, pkg: 'acp.session.codex', renderer: 'acp-session', titleZh: 'Codex · 补测检查', titleEn: 'Codex · Missing Tests' },
    { id: 'pr-card', kind: 'pr', x: 400, y: 40, w: 320, pkg: 'artifact.pr-review', renderer: 'schema', titleZh: 'PR #142 评审卡', titleEn: 'PR #142 Review' },
    { id: 'graph', kind: 'graph', x: 400, y: 280, w: 680, pkg: 'artifact.living-graph', renderer: 'graph-2.0', titleZh: 'Living Graph 2.0 因果图谱', titleEn: 'Living Graph 2.0' },
    { id: 'ops', kind: 'ops', x: 760, y: 40, w: 320, pkg: 'com.pulsehub.agent-ops', renderer: 'schema', titleZh: 'Agent 效能复盘', titleEn: 'Agent Ops Review' },
  ],
  radar: [
    { id: 'radar-focus', kind: 'focus', x: 40, y: 60, w: 340, pkg: 'com.pulsehub.focus-clock', renderer: 'canvas-worker', titleZh: '专注番茄钟', titleEn: 'Focus Timer' },
    { id: 'ai-radar', kind: 'ai-radar', x: 420, y: 60, w: 320, pkg: 'com.pulsehub.agent-radar', renderer: 'schema', titleZh: 'AI 任务雷达', titleEn: 'AI Task Radar' },
    { id: 'uptime', kind: 'uptime', x: 780, y: 60, w: 300, pkg: 'com.pulsehub.endpoint-uptime', renderer: 'schema', titleZh: '接口存活监控', titleEn: 'Endpoint Uptime' },
    { id: 'rules', kind: 'rules', x: 40, y: 320, w: 1040, pkg: 'core.rule-engine', renderer: 'event-bus', titleZh: '事件路由规则与定时触发', titleEn: 'Routing Rules & Schedules' },
  ],
};

const LINEAGE_EDGES = {
  main: [
    ['cpu', 'metrics'],
    ['metrics', 'alerts'],
  ],
  pr: [
    ['claude', 'pr-card'],
    ['claude', 'graph'],
    ['codex', 'graph'],
    ['pr-card', 'ops'],
  ],
  radar: [
    ['ai-radar', 'rules'],
    ['uptime', 'rules'],
  ],
};

const GRAPH_NODES = [
  { id: 'n1', step: 1, status: 'verified', zh: '收到 PR #142', en: 'PR #142 Opened', subZh: '24 files · +412/-108', subEn: '24 files · +412/-108', next: ['n2', 'n3'], prev: [] },
  { id: 'n2', step: 2, status: 'verified', zh: '回归边界定位', en: 'Regression Check', subZh: 'Claude · 1 处竞态风险', subEn: 'Claude · 1 race risk', next: ['n4'], prev: ['n1'] },
  { id: 'n3', step: 3, status: 'exploring', zh: '单测覆盖审计', en: 'Test Gap Audit', subZh: 'Codex · 建议补 2 个用例', subEn: 'Codex · add 2 cases', next: ['n4'], prev: ['n1'] },
  { id: 'n4', step: 4, status: 'decided', zh: '交付合并建议', en: 'Merge Decision', subZh: '修复后通过 · v2 已更新', subEn: 'Fix then merge · v2', next: [], prev: ['n2', 'n3'] },
];

export function createDemoController({ getLang, onToast }) {
  const viewport = document.getElementById('demo-viewport');
  const stage = document.getElementById('demo-stage');
  const cardsEl = document.getElementById('demo-cards');
  const edgesEl = document.getElementById('demo-edges');
  const zoomReadout = document.getElementById('zoom-readout');
  const activeCanvasLabel = document.getElementById('demo-active-canvas-label');

  let activeCanvas = 'main';
  let scale = 1;
  let panX = 0;
  let panY = 0;
  let zTop = 5;
  let prVersion = 1;
  let cpuVal = 38.4;
  let memPct = 54.2;
  let latencyMs = 18;
  let cpuHistory = [24, 28, 31, 29, 36, 33, 38, 35, 39, 34, 38, 37];
  let alerts = [
    { msgZh: 'CI 构建通过 · main', msgEn: 'CI Build Passed · main', time: '12:14', ok: true },
    { msgZh: 'Ollama 预热 · 42ms', msgEn: 'Ollama Warmup · 42ms', time: '12:11', ok: true },
  ];
  let timerSec = 22 * 60 + 18;
  let timerRunning = false;
  let timerInterval = null;
  let graphStep = 4;
  let selectedNodeId = 'n4';
  let traceOpen = { claude: false, codex: false };

  // Deep clone layouts per canvas so drags persist during session
  const layouts = structuredClone(INITIAL_CARDS);

  function getAccentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--ph-accent').trim() || '#7c8cf8';
  }

  function fitToViewport(animate = true) {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width) return;
    const fitScale = Math.min(1, Math.max(0.55, (rect.width - 16) / CANVAS_W));
    scale = Number(fitScale.toFixed(2));
    panX = Math.max(0, (rect.width - CANVAS_W * scale) / 2);
    panY = Math.max(0, (rect.height - CANVAS_H * scale) / 2);
    if (!animate) stage.classList.add('is-interacting');
    applyTransform();
    if (!animate) requestAnimationFrame(() => stage.classList.remove('is-interacting'));
  }

  function applyTransform() {
    stage.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    zoomReadout.textContent = `${Math.round(scale * 100)}%`;
  }

  function drawRadarCanvas(canvas) {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 280;
    const h = canvas.clientHeight || 92;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const accent = getAccentColor();
    const borderCol = getComputedStyle(document.documentElement).getPropertyValue('--ph-border-strong').trim() || 'rgba(255,255,255,0.16)';

    // Threshold line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1;
    const thY = h * 0.25;
    ctx.beginPath();
    ctx.moveTo(0, thY);
    ctx.lineTo(w, thY);
    ctx.stroke();
    ctx.restore();

    const stepX = w / (cpuHistory.length - 1);
    const pts = cpuHistory.map((v, i) => ({
      x: i * stepX,
      y: h - (Math.min(100, Math.max(5, v)) / 100) * (h - 14) - 6,
    }));

    // Soft fill
    ctx.beginPath();
    ctx.moveTo(pts[0].x, h);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, accent + '44');
    grad.addColorStop(1, accent + '04');
    ctx.fillStyle = grad;
    ctx.fill();

    // Waveform stroke
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Latest dot
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x - 2, last.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }

  function renderCardBody(card) {
    const zh = getLang() === 'zh';

    if (card.kind === 'cpu') {
      return `
        <div class="ph-kpi-label">${zh ? '本机 CPU 采样' : 'LOCAL CPU · NATIVE'}</div>
        <div class="ph-kpi-value" id="val-cpu">${cpuVal.toFixed(1)}%</div>
        <canvas class="ph-radar-canvas" id="cpu-radar-canvas"></canvas>
        <div class="ph-dev-id">${card.pkg}</div>
        <span class="ph-dev-fps">0 FPS · idle</span>
      `;
    }

    if (card.kind === 'metrics') {
      return `
        <div class="ph-kv-list">
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '状态' : 'Status'}</span>
            <span class="ph-pill-ok">${zh ? '健康' : 'healthy'}</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '内存占用' : 'Memory'}</span>
            <span class="ph-kv-v">${memPct.toFixed(1)}% (8.9 GB)</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '响应延迟' : 'Latency'}</span>
            <span class="ph-kv-v" id="val-latency">${latencyMs} ms</span>
          </div>
        </div>
        <div class="ph-card-btn-row">
          <button type="button" class="ph-mini-btn primary" data-action="probe">${zh ? '立即探活' : 'Health Probe'}</button>
          <button type="button" class="ph-mini-btn" data-action="reset-metrics">${zh ? '重置采样' : 'Reset'}</button>
        </div>
        <div class="ph-dev-id">${card.pkg}</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'focus') {
      const mm = String(Math.floor(timerSec / 60)).padStart(2, '0');
      const ss = String(timerSec % 60).padStart(2, '0');
      const ratio = timerSec / (25 * 60);
      const circ = 2 * Math.PI * 39;
      const offset = circ * (1 - ratio);
      return `
        <div class="timer-wrap">
          <div class="timer-ring">
            <svg viewBox="0 0 96 96">
              <circle class="timer-ring-bg" cx="48" cy="48" r="39"></circle>
              <circle class="timer-ring-fg" cx="48" cy="48" r="39" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
            </svg>
            <div class="timer-time">${mm}:${ss}</div>
          </div>
          <div>
            <span class="ph-pill-ok">${timerRunning ? (zh ? '专注中' : 'RUNNING') : (zh ? '已暂停' : 'IDLE')}</span>
            <div style="margin-top:8px;font-weight:600;">${zh ? '深度工作' : 'Deep Work'}</div>
            <div class="ph-card-btn-row">
              <button type="button" class="ph-mini-btn primary" data-action="timer-toggle">${timerRunning ? (zh ? '暂停' : 'Pause') : (zh ? '开始' : 'Start')}</button>
              <button type="button" class="ph-mini-btn" data-action="timer-reset">${zh ? '重置' : 'Reset'}</button>
            </div>
          </div>
        </div>
        <div class="ph-dev-id">${card.pkg}</div>
        <span class="ph-dev-fps">${timerRunning ? '1 Hz tick' : '0 FPS · frozen'}</span>
      `;
    }

    if (card.kind === 'git') {
      return `
        <div class="ph-kv-list">
          <div class="ph-kv-row">
            <span class="ph-kv-k"><strong>One-h/pulse-hub</strong></span>
            <span class="ph-pill-ok">main ↑1</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '当前改动' : 'Changes'}</span>
            <span class="ph-kv-v">${zh ? '2 修改 · 1 新增' : '2 mod · 1 new'}</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k" style="font-family:var(--font-mono);font-size:11px;">src/app/App.tsx</span>
            <span class="ph-pill-warn">M</span>
          </div>
        </div>
        <div class="ph-dev-id">${card.pkg} · local_command: git</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'alerts') {
      return `
        <div class="ph-feed-list">
          ${alerts
            .slice(0, 3)
            .map(
              (a) => `
            <div class="ph-feed-item">
              <span>${a.ok ? '●' : '▲'} ${zh ? a.msgZh : a.msgEn}</span>
              <span class="ph-feed-time">${a.time}</span>
            </div>`
            )
            .join('')}
        </div>
        <div class="ph-dev-id">${card.pkg} · push + http_poll</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'acp') {
      const isClaude = card.agent === 'claude';
      const open = traceOpen[card.agent];
      return `
        <button type="button" class="acp-trace" data-action="toggle-trace" data-agent="${card.agent}">
          <span>${isClaude ? (zh ? '已折叠 3 步工具调用' : '3 tool calls collapsed') : (zh ? '已折叠 2 步检索' : '2 checks collapsed')}</span>
          <span>${open ? '▾' : '▸'}</span>
        </button>
        ${
          open
            ? `<div class="acp-trace-detail">${
                isClaude
                  ? 'git diff origin/main<br>rg "session/cancel" crates/<br>canvas_deliver(kind: "pr")'
                  : 'vitest run tests/acp<br>canvas_graph_patch(add_node)'
              }</div>`
            : ''
        }
        <p class="acp-msg">${
          isClaude
            ? zh
              ? '已定位一处共享子进程取消竞态，已把结构化评审卡推送到右侧。'
              : 'Located a cancel race condition on the shared host. Delivered review card beside this session.'
            : zh
            ? '对比了测试覆盖，建议补齐重连与归档级联两条用例。'
            : 'Audited test coverage and recommended 2 edge cases for reconnect and cascade archive.'
        }</p>
        <div class="ph-card-btn-row">
          <button type="button" class="ph-mini-btn primary" data-action="deliver">${zh ? '模拟交付 v' + (prVersion + 1) : 'Deliver v' + (prVersion + 1)}</button>
        </div>
        <span class="acp-chip">↳ ${isClaude ? `PR #142 · v${prVersion}` : 'Living Graph 2.0'}</span>
        <div class="ph-dev-id">${card.pkg} · MCP connected</div>
        <span class="ph-dev-fps">0 FPS · idle</span>
      `;
    }

    if (card.kind === 'pr') {
      return `
        <div class="ph-kv-list">
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '版本' : 'Version'}</span>
            <span class="ph-pill-ok">v${prVersion}</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">CI Status</span>
            <span class="ph-pill-ok">${zh ? '全部通过' : 'green'}</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '风险项' : 'Findings'}</span>
            <span class="ph-kv-v">${zh ? '1 项建议修复' : '1 suggested fix'}</span>
          </div>
        </div>
        <div class="ph-dev-id">${card.pkg} · canvas_deliver</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'graph') {
      const sel = GRAPH_NODES.find((n) => n.id === selectedNodeId) || GRAPH_NODES[0];
      const related = new Set([sel.id, ...sel.prev, ...sel.next]);
      return `
        <div class="graph-nodes">
          ${GRAPH_NODES.map((n) => {
            const visible = n.step <= graphStep;
            const cls = [
              'graph-node',
              `is-${n.status}`,
              visible && n.id === selectedNodeId ? 'is-active' : '',
              visible && !related.has(n.id) ? 'is-dim' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `
              <button type="button" class="${cls}" data-action="select-node" data-node="${n.id}" ${visible ? '' : 'style="opacity:0.22"'}>
                <strong>${zh ? n.zh : n.en}</strong>
                <span>${zh ? n.subZh : n.subEn}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="graph-replay-bar">
          <button type="button" class="ph-mini-btn" data-action="replay-graph">${zh ? '▶ 回放' : '▶ Replay'}</button>
          <input type="range" min="1" max="4" value="${graphStep}" data-action="scrub-graph" aria-label="Graph timeline step" />
          <span class="ph-kv-v">${graphStep}/4</span>
        </div>
        <div class="ph-dev-id">${card.pkg} · canvas_graph_patch</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'ops') {
      return `
        <div class="ph-kv-list">
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '今日会话轮次' : 'Turns Today'}</span>
            <span class="ph-kv-v">28</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '已交付卡片' : 'Delivered Cards'}</span>
            <span class="ph-kv-v">${11 + prVersion}</span>
          </div>
          <div class="ph-kv-row">
            <span class="ph-kv-k">${zh ? '路由健康度' : 'Routing Health'}</span>
            <span class="ph-pill-ok">100%</span>
          </div>
        </div>
        <div class="ph-dev-id">${card.pkg} · hub_analytics</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    if (card.kind === 'ai-radar') {
      return `
        <div class="ph-feed-list">
          <div class="ph-feed-item"><span>● claude · refactor-bus</span><span class="ph-pill-ok">${zh ? '运行中' : 'active'}</span></div>
          <div class="ph-feed-item"><span>● codex · docs-sync</span><span class="ph-pill-warn">${zh ? '待确认' : 'waiting'}</span></div>
          <div class="ph-feed-item"><span>● agy · deploy-site</span><span class="ph-pill-ok">${zh ? '完成' : 'done'}</span></div>
        </div>
        <div class="ph-dev-id">${card.pkg}</div>
        <span class="ph-dev-fps">0 FPS · idle</span>
      `;
    }

    if (card.kind === 'uptime') {
      return `
        <div class="ph-kv-list">
          <div class="ph-kv-row"><span class="ph-kv-k">api.local:4820</span><span class="ph-pill-ok">200 · 8ms</span></div>
          <div class="ph-kv-row"><span class="ph-kv-k">ollama:11434</span><span class="ph-pill-ok">200 · 42ms</span></div>
          <div class="ph-kv-row"><span class="ph-kv-k">${zh ? '连续失败' : 'Failure Streak'}</span><span class="ph-kv-v">0</span></div>
        </div>
        <div class="ph-dev-id">${card.pkg}</div>
        <span class="ph-dev-fps">0 FPS · idle</span>
      `;
    }

    if (card.kind === 'rules') {
      return `
        <div class="ph-feed-list" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));">
          <div class="ph-feed-item">
            <span><strong>ci.build == failed</strong> → ${zh ? '系统告警 + 派单 Claude' : 'Alert + route to Claude'}</span>
            <span class="ph-kv-v">for 10s</span>
          </div>
          <div class="ph-feed-item">
            <span><strong>weekdays 09:30</strong> → ${zh ? '生成每日站会简报' : 'Daily standup summary'}</span>
            <span class="ph-kv-v">cron</span>
          </div>
          <div class="ph-feed-item">
            <span><strong>alerts.*</strong> → ${zh ? '右侧边缘滑出聚焦画布' : 'Edge summon canvas'}</span>
            <span class="ph-kv-v">cd 60s</span>
          </div>
        </div>
        <div class="ph-dev-id">${card.pkg} · rule_upsert + schedule_upsert</div>
        <span class="ph-dev-fps">0 FPS · static</span>
      `;
    }

    return '';
  }

  function renderEdges(pulse = false) {
    const cards = layouts[activeCanvas];
    const pairs = LINEAGE_EDGES[activeCanvas] || [];
    const byId = Object.fromEntries(cards.map((c) => [c.id, c]));

    const paths = [];
    for (const [fromId, toId] of pairs) {
      const a = byId[fromId];
      const b = byId[toId];
      if (!a || !b) continue;
      const ax = a.x + a.w / 2;
      const ay = a.y + 110;
      const bx = b.x + b.w / 2;
      const by = b.y + 90;
      const cx = (ax + bx) / 2;
      const cy = Math.min(ay, by) - 24;
      const d = `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
      paths.push(`<path class="edge-lineage" d="${d}" />`);
      if (pulse) {
        paths.push(`<path class="edge-pulse" d="${d}" />`);
      }
    }

    if (pulse) {
      const topX = CANVAS_W / 2;
      cards.slice(0, 3).forEach((c) => {
        const bx = c.x + c.w / 2;
        const by = c.y + 24;
        const d = `M ${topX} -8 Q ${(topX + bx) / 2} ${Math.max(20, by - 60)} ${bx} ${by}`;
        paths.push(`<path class="edge-pulse" d="${d}" />`);
      });
    }

    edgesEl.innerHTML = paths.join('');
  }

  function render() {
    const zh = getLang() === 'zh';
    activeCanvasLabel.textContent = zh ? CANVAS_META[activeCanvas].zh : CANVAS_META[activeCanvas].en;

    const cards = layouts[activeCanvas];
    cardsEl.innerHTML = cards
      .map(
        (c, idx) => `
      <article class="ph-card" data-id="${c.id}" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;z-index:${idx + 1};">
        <div class="ph-card-head" data-drag-handle="${c.id}">
          <div class="ph-card-title-wrap">
            <span class="ph-card-dot ${c.kind === 'git' || c.kind === 'metrics' ? 'ok' : ''}"></span>
            <span class="ph-card-title">${zh ? c.titleZh : c.titleEn}</span>
          </div>
          <span class="ph-dev-badge">${c.renderer}</span>
        </div>
        <div class="ph-card-body">
          ${renderCardBody(c)}
        </div>
      </article>`
      )
      .join('');

    drawRadarCanvas(document.getElementById('cpu-radar-canvas'));
    renderEdges(false);
    bindCardInteractions();
  }

  function bindCardInteractions() {
    cardsEl.querySelectorAll('[data-drag-handle]').forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const cardId = handle.dataset.dragHandle;
        const card = layouts[activeCanvas].find((c) => c.id === cardId);
        const el = handle.closest('.ph-card');
        if (!card || !el) return;

        el.style.zIndex = String(++zTop);
        el.classList.add('is-dragging');
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = card.x;
        const origY = card.y;

        handle.setPointerCapture(e.pointerId);

        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / scale;
          const dy = (ev.clientY - startY) / scale;
          card.x = Math.max(0, Math.min(CANVAS_W - card.w, origX + dx));
          card.y = Math.max(0, Math.min(CANVAS_H - 120, origY + dy));
          el.style.left = `${card.x}px`;
          el.style.top = `${card.y}px`;
          renderEdges(false);
        };

        const onUp = () => {
          card.x = snap(card.x);
          card.y = snap(card.y);
          el.style.left = `${card.x}px`;
          el.style.top = `${card.y}px`;
          el.classList.remove('is-dragging');
          renderEdges(false);
          handle.removeEventListener('pointermove', onMove);
          handle.removeEventListener('pointerup', onUp);
        };

        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', onUp);
      });
    });

    cardsEl.querySelectorAll('[data-action]').forEach((ctrl) => {
      const action = ctrl.dataset.action;
      if (action === 'scrub-graph') {
        ctrl.addEventListener('input', (e) => {
          graphStep = Number(e.target.value);
          render();
        });
        return;
      }

      ctrl.addEventListener('click', (e) => {
        e.stopPropagation();
        const zh = getLang() === 'zh';

        if (action === 'probe') {
          latencyMs = 11 + Math.floor(Math.random() * 14);
          render();
          triggerPulse(false);
          onToast(zh ? `探活成功 · 延迟 ${latencyMs}ms` : `Probe OK · ${latencyMs}ms`);
        } else if (action === 'reset-metrics') {
          cpuVal = 38.4;
          memPct = 54.2;
          latencyMs = 18;
          cpuHistory = [24, 28, 31, 29, 36, 33, 38, 35, 39, 34, 38, 37];
          render();
        } else if (action === 'timer-toggle') {
          timerRunning = !timerRunning;
          if (timerRunning) {
            timerInterval = setInterval(() => {
              if (timerSec > 0) {
                timerSec--;
                const focusCard = cardsEl.querySelector('[data-id="focus"] .ph-card-body, [data-id="radar-focus"] .ph-card-body');
                if (focusCard) {
                  const data = layouts[activeCanvas].find((c) => c.kind === 'focus');
                  if (data) focusCard.innerHTML = renderCardBody(data);
                  bindTimerOnly();
                }
              }
            }, 1000);
          } else {
            clearInterval(timerInterval);
          }
          render();
        } else if (action === 'timer-reset') {
          timerRunning = false;
          clearInterval(timerInterval);
          timerSec = 25 * 60;
          render();
        } else if (action === 'toggle-trace') {
          const ag = ctrl.dataset.agent;
          traceOpen[ag] = !traceOpen[ag];
          render();
        } else if (action === 'deliver') {
          prVersion += 1;
          render();
          triggerPulse(false);
          onToast(zh ? `已交付更新版本 PR #142 · v${prVersion}` : `Delivered updated PR #142 · v${prVersion}`);
        } else if (action === 'select-node') {
          selectedNodeId = ctrl.dataset.node;
          render();
        } else if (action === 'replay-graph') {
          graphStep = 1;
          render();
          let step = 1;
          const iv = setInterval(() => {
            step++;
            if (step > 4) {
              clearInterval(iv);
              return;
            }
            graphStep = step;
            selectedNodeId = `n${step}`;
            render();
          }, 600);
        }
      });
    });
  }

  function bindTimerOnly() {
    cardsEl.querySelectorAll('[data-action="timer-toggle"], [data-action="timer-reset"]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (btn.dataset.action === 'timer-toggle') {
          timerRunning = !timerRunning;
          if (!timerRunning) clearInterval(timerInterval);
          else {
            timerInterval = setInterval(() => {
              if (timerSec > 0) timerSec--;
              render();
            }, 1000);
          }
        } else {
          timerRunning = false;
          clearInterval(timerInterval);
          timerSec = 25 * 60;
        }
        render();
      };
    });
  }

  function triggerPulse(withDataUpdate = true) {
    if (withDataUpdate) {
      cpuVal = 42 + Math.random() * 34;
      cpuHistory = [...cpuHistory.slice(1), Math.round(cpuVal)];
      latencyMs = 12 + Math.floor(Math.random() * 28);
      const now = new Date();
      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      alerts.unshift({
        msgZh: `Push 抵达 · CPU ${cpuVal.toFixed(0)}%`,
        msgEn: `Push received · CPU ${cpuVal.toFixed(0)}%`,
        time: stamp,
        ok: cpuVal < 70,
      });
      alerts = alerts.slice(0, 4);
      render();
    }

    renderEdges(true);
    cardsEl.querySelectorAll('.ph-card').forEach((el) => el.classList.add('is-pulsing'));
    setTimeout(() => {
      cardsEl.querySelectorAll('.ph-card').forEach((el) => el.classList.remove('is-pulsing'));
      renderEdges(false);
    }, 950);
  }

  function applyLayout(mode) {
    const cards = layouts[activeCanvas];
    if (mode === 'grid') {
      const cols = cards.length >= 4 ? 3 : 2;
      const cellW = Math.floor((CANVAS_W - 80 - (cols - 1) * 20) / cols);
      cards.forEach((c, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        c.x = snap(40 + col * (cellW + 20));
        c.y = snap(40 + row * 260);
        c.w = Math.min(480, cellW);
      });
    } else if (mode === 'masonry') {
      const colY = [40, 40, 40];
      cards.forEach((c, i) => {
        const col = i % 3;
        c.x = snap(40 + col * 350);
        c.y = snap(colY[col]);
        c.w = 320;
        colY[col] += 240 + (i % 2) * 30;
      });
    } else if (mode === 'focus') {
      cards.forEach((c, i) => {
        if (i === 0) {
          c.x = 60;
          c.y = 60;
          c.w = 620;
        } else {
          c.x = 720;
          c.y = snap(40 + (i - 1) * 170);
          c.w = 340;
        }
      });
    } else if (mode === 'cluster') {
      layouts[activeCanvas] = structuredClone(INITIAL_CARDS[activeCanvas]);
    }
    render();
    const zh = getLang() === 'zh';
    onToast(zh ? `已切换为「${mode}」布局` : `Applied ${mode} layout`);
  }

  function switchCanvas(id) {
    if (!layouts[id]) return;
    activeCanvas = id;
    document.querySelectorAll('.dock-btn[data-canvas]').forEach((b) => {
      const active = b.dataset.canvas === id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    render();
  }

  // Pan empty canvas
  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ph-card')) return;
    viewport.classList.add('is-panning');
    stage.classList.add('is-interacting');
    const sx = e.clientX - panX;
    const sy = e.clientY - panY;
    viewport.setPointerCapture(e.pointerId);

    const onMove = (ev) => {
      panX = ev.clientX - sx;
      panY = ev.clientY - sy;
      applyTransform();
    };
    const onUp = () => {
      viewport.classList.remove('is-panning');
      stage.classList.remove('is-interacting');
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerup', onUp);
    };
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerup', onUp);
  });

  // Bind dock buttons
  document.querySelectorAll('.dock-btn[data-canvas]').forEach((b) => {
    b.addEventListener('click', () => switchCanvas(b.dataset.canvas));
  });
  document.querySelectorAll('.dock-pill[data-layout]').forEach((b) => {
    b.addEventListener('click', () => applyLayout(b.dataset.layout));
  });
  document.getElementById('zoom-in').addEventListener('click', () => {
    scale = Math.min(1.3, Number((scale + 0.1).toFixed(2)));
    applyTransform();
  });
  document.getElementById('zoom-out').addEventListener('click', () => {
    scale = Math.max(0.5, Number((scale - 0.1).toFixed(2)));
    applyTransform();
  });
  document.getElementById('zoom-fit').addEventListener('click', () => fitToViewport(true));
  document.getElementById('demo-push-btn').addEventListener('click', () => {
    triggerPulse(true);
    const zh = getLang() === 'zh';
    onToast(zh ? '已发送模拟 Push 脉冲，静止后自动回到 0 FPS' : 'Pulse beam fired — settles back to 0 FPS');
  });

  window.addEventListener('resize', () => fitToViewport(false));

  render();
  fitToViewport(false);

  return {
    rerender: () => render(),
    redrawCanvas: () => drawRadarCanvas(document.getElementById('cpu-radar-canvas')),
    switchCanvas,
    applyLayout,
    triggerPulse,
    fitToViewport,
  };
}
