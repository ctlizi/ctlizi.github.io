document.addEventListener('DOMContentLoaded', async () => {
  // 1. 侧边栏 & 背景
  const config = await UTILS.renderSidebar('data/config.json');
  if (config.background) {
    document.body.style.setProperty('--bg-image', `url(../${config.background})`);
  }
  UTILS.initClock('#clock-display');
  UTILS.initWeather('#weather-display', 'Foshan');

  // 2. 获取文章 ID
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
      typographer: false,  // 关闭智能排版，避免 $ 被转义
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
    document.querySelector('.article-body').innerHTML = htmlContent;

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
    // 延迟启动重试
    setTimeout(renderMath, 100);

  } catch (err) {
    document.querySelector('.article-body').innerHTML = `<p>加载文章失败：${err.message}</p>`;
  }
});