// 公共工具：加载 JSON、主题切换
const UTILS = (() => {
  // 加载 JSON
  const loadJSON = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  };

  // ---- 主题切换 ----
  const THEME_KEY = 'blog-theme';
  const HLJS_LIGHT = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css';
  const HLJS_DARK = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css';

  const getStoredTheme = () => localStorage.getItem(THEME_KEY) || 'light';

  // 应用主题：设置 data-theme，切换 highlight.js 高亮主题，更新按钮文案
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);

    // 切换 highlight.js 主题（阅读页）
    const hl = document.getElementById('hljs-theme');
    if (hl) {
      hl.href = theme === 'dark' ? HLJS_DARK : HLJS_LIGHT;
    }

    // 更新切换按钮文案
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.textContent = theme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
    });

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* 忽略存储限制 */ }
  };

  const toggleTheme = () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  };

  // 初始化主题（优先读取存储，其次跟随系统偏好）
  const initTheme = () => {
    let theme = getStoredTheme();
    if (!localStorage.getItem(THEME_KEY)) {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      theme = prefersDark ? 'dark' : 'light';
    }
    applyTheme(theme);
  };

  // 渲染侧边栏信息 + 页面右上角主题切换按钮
  const renderSidebar = async (configPath) => {
    const config = await loadJSON(configPath);
    document.querySelector('.avatar img').src = config.avatar;
    document.querySelector('.user-name').textContent = config.name;
    document.querySelector('.user-sig').textContent = config.signature;

    // 主题切换按钮（固定在页面右上角）
    let btn = document.querySelector('.theme-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'theme-toggle';
      btn.type = 'button';
      btn.setAttribute('aria-label', '切换亮暗主题');
      btn.addEventListener('click', toggleTheme);
      document.body.appendChild(btn);
    }
    // 按当前主题填充文案（initTheme 时按钮尚不存在，故在此补写）
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    btn.textContent = cur === 'dark' ? '切换到浅色主题' : '切换到深色主题';

    return config;
  };

  return { loadJSON, renderSidebar, applyTheme, toggleTheme, initTheme };
})();
