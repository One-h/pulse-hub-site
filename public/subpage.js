// Lightweight interactivity for static SEO sub-pages (theme switch + copy buttons)
const THEME_IDS = ['obsidian', 'paper', 'slate', 'amber'];

function applyTheme(themeId) {
  if (!THEME_IDS.includes(themeId)) return;
  document.documentElement.dataset.theme = themeId;
  try {
    localStorage.setItem('pulse-hub:theme-id', themeId);
  } catch {}
  document.querySelectorAll('.theme-dot').forEach((d) => {
    d.classList.toggle('is-active', d.dataset.themeSet === themeId);
  });
}

try {
  const saved = localStorage.getItem('pulse-hub:theme-id');
  if (saved && THEME_IDS.includes(saved)) applyTheme(saved);
} catch {}

document.querySelectorAll('.theme-dot').forEach((d) => {
  d.addEventListener('click', () => applyTheme(d.dataset.themeSet));
});

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2000);
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.copy-btn[data-copy]');
  if (!btn) return;
  const isZh = document.documentElement.lang.startsWith('zh');
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    const orig = btn.textContent;
    btn.textContent = isZh ? '已复制' : 'Copied';
    showToast(isZh ? '已复制到剪贴板' : 'Copied to clipboard');
    setTimeout(() => (btn.textContent = orig), 1400);
  } catch {
    showToast(isZh ? '请手动选中复制' : 'Please copy manually');
  }
});
