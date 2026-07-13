document.addEventListener('DOMContentLoaded', async () => {
  // 1. 加载配置（含背景）
  const config = await UTILS.renderSidebar('data/config.json');
  // 设置背景图（通过 CSS 变量）
  if (config.background) {
    document.body.style.setProperty('--bg-image', `url(../${config.background})`);
  }

  // 2. 时钟 & 天气
  UTILS.initClock('#clock-display');
  UTILS.initWeather('#weather-display', 'Foshan');

  // 3. 文章列表
  const articles = await UTILS.loadJSON('data/index.json');
  const listEl = document.querySelector('.article-list');
  listEl.innerHTML = '';

  articles.forEach((article) => {
    const card = document.createElement('div');
    card.className = 'article-card';
    card.innerHTML = `
      <div class="article-title">${article.title}</div>
      <div class="article-meta">
        <span class="category">${article.category}</span>
        <span>${article.excerpt.slice(0, 30)}...</span>
      </div>
      <div class="article-excerpt">${article.excerpt}</div>
    `;
    card.addEventListener('click', () => {
      window.location.href = `article.html?id=${article.id}`;
    });
    listEl.appendChild(card);
  });
});