// 公共工具：加载 JSON、时钟、天气
const UTILS = (() => {
  // 加载 JSON
  const loadJSON = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  };

  // 时钟
  const initClock = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const update = () => {
      const now = new Date();
      el.textContent = now.toLocaleString('zh-CN', { 
        hour12: false, 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      });
    };
    update();
    setInterval(update, 1000);
  };

  // 天气 (使用 wttr.in)
  const initWeather = async (selector, city = 'Foshan') => {
    const el = document.querySelector(selector);
    if (!el) return;
    try {
      const url = `https://wttr.in/${city}?format=j1&lang=zh`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather API error');
      const data = await res.json();
      const cond = data.current_condition[0];
      const temp = cond.temp_C;
      const desc = cond.weatherDesc[0].value;
      el.textContent = `${desc} ${temp}°C`;
    } catch {
      el.textContent = '天气加载失败';
    }
  };

  // 渲染侧边栏信息 (复用)
  const renderSidebar = async (configPath) => {
    const config = await loadJSON(configPath);
    document.querySelector('.avatar img').src = config.avatar;
    document.querySelector('.user-name').textContent = config.name;
    document.querySelector('.user-sig').textContent = config.signature;
    return config;
  };

  return { loadJSON, initClock, initWeather, renderSidebar };
})();