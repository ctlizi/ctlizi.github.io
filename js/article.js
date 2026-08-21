document.addEventListener('DOMContentLoaded', async () => {
  // 1. 初始化主题（同时切换 highlight.js 高亮主题）
  UTILS.initTheme();

  // 2. 侧边栏
  const config = await UTILS.renderSidebar('data/config.json');

  // 3. 获取文章 ID
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  if (!id) {
    document.querySelector('.article-body').innerHTML = '<p>文章不存在。</p>';
    return;
  }

  try {
    const index = await UTILS.loadJSON('data/index.json');
    const articleMeta = index.find((item) => item.id === id);
    if (!articleMeta) throw new Error('文章未找到');

    const mdUrl = `articles/${articleMeta.filename}`;
    const mdRes = await fetch(mdUrl);
    if (!mdRes.ok) throw new Error('Markdown 文件不存在');
    const mdText = await mdRes.text();

    const hljs = window.hljs;

    // 创建 markdown-it 实例
    const md = window.markdownit({
      html: true,
      linkify: true,
      typographer: false,
      highlight: function (str, lang) {
        if (hljs && lang && hljs.getLanguage(lang)) {
          try {
            return hljs.highlight(str, { language: lang }).value;
          } catch (__) {}
        }
        return md.utils.escapeHtml(str);
      }
    });

    // 渲染 Markdown
    const htmlContent = md.render(mdText);

    // 填充页面
    document.querySelector('.article-header h1').textContent = articleMeta.title;
    document.querySelector('.article-header .sub-info').textContent = 
      `分类：${articleMeta.category}  |  摘要：${articleMeta.excerpt}`;
    const bodyEl = document.querySelector('.article-body');
    bodyEl.innerHTML = htmlContent;

    // 生成右侧目录
    buildToc(bodyEl);

    // 重试机制：等待 KaTeX auto-render 加载
    let retries = 0;
    const maxRetries = 5;
    const renderMath = () => {
      if (typeof renderMathInElement === 'function') {
        try {
          renderMathInElement(document.querySelector('.article-body'), {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false }
            ],
            throwOnError: false
          });
          console.log('KaTeX 渲染成功');
        } catch (e) {
          console.warn('KaTeX 渲染失败:', e);
        }
      } else if (retries < maxRetries) {
        retries++;
        console.warn(`KaTeX auto-render 未加载，重试 ${retries}/${maxRetries}...`);
        setTimeout(renderMath, 200);
      } else {
        console.error('KaTeX auto-render 加载失败，请检查网络或 CDN 链接。');
      }
    };
    setTimeout(renderMath, 100);

  } catch (err) {
    document.querySelector('.article-body').innerHTML = `<p>加载文章失败：${err.message}</p>`;
  }
});

// 生成右侧目录：对正文中的 h1/h2/h3 建立索引
function buildToc(container) {
  const tocEl = document.getElementById('toc');
  const listEl = document.getElementById('toc-list');
  if (!tocEl || !listEl || !container) return;

  const headings = container.querySelectorAll('h1, h2, h3');
  if (!headings.length) {
    tocEl.style.display = 'none';
    return;
  }

  const items = [];
  headings.forEach((h) => {
    // 为标题补 id，用于锚点定位
    if (!h.id) {
      const base = (h.textContent || 'section').trim().toLowerCase().replace(/\s+/g, '-');
      let id = base;
      let n = 2;
      while (container.querySelector('#' + CSS.escape(id))) {
        id = `${base}-${n++}`;
      }
      h.id = id;
    }

    const li = document.createElement('li');
    li.className = `toc-item level-${h.tagName.toLowerCase()}`;
    const a = document.createElement('a');
    a.href = `#${h.id}`;
    a.textContent = h.textContent;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(h.id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', `#${h.id}`);
    });
    li.appendChild(a);
    listEl.appendChild(li);
    items.push({ el: li, id: h.id });
  });

  tocEl.style.display = '';

  // 滚动时高亮当前阅读位置
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            items.forEach((it) => it.el.classList.toggle('active', it.id === entry.target.id));
          }
        });
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));
  }
}