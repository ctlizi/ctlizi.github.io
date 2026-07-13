// 公共工具：加载 JSON、时钟
const UTILS = (() => {
  // 加载 JSON
  const loadJSON = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  };

  // 精美时间显示（含日期、星期、时分秒）
  const initClock = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    
    const update = () => {
      const now = new Date();
      
      // 日期
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const dateStr = `${year}年${month}月${day}日`;
      
      // 星期
      const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const weekday = weekdays[now.getDay()];
      
      // 时间（24小时制）
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}:${seconds}`;
      
      // 上下午
      const ampm = now.getHours() >= 12 ? '下午' : '上午';
      
      el.innerHTML = `
        <div class="clock-date">${dateStr}</div>
        <div class="clock-time">
          <span class="clock-hours">${hours}</span>
          <span class="clock-colon">:</span>
          <span class="clock-minutes">${minutes}</span>
          <span class="clock-colon">:</span>
          <span class="clock-seconds">${seconds}</span>
          <span class="clock-ampm">${ampm}</span>
        </div>
        <div class="clock-weekday">${weekday}</div>
      `;
    };
    update();
    setInterval(update, 1000);
  };

  // 渲染侧边栏信息
  const renderSidebar = async (configPath) => {
    const config = await loadJSON(configPath);
    document.querySelector('.avatar img').src = config.avatar;
    document.querySelector('.user-name').textContent = config.name;
    document.querySelector('.user-sig').textContent = config.signature;
    return config;
  };

  return { loadJSON, initClock, renderSidebar };
})();