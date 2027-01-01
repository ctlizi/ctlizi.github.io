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

    // 保护数学公式：先抽取公式再渲染 Markdown，避免 \ 转义、空行分段破坏公式
    const protectedMd = protectMath(mdText);
    const htmlContent = restoreMath(md.render(protectedMd.text), protectedMd.store);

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

// 抽取数学公式（$$...$$ 与 $...$），跳过代码块/行内代码，
// 避免被 Markdown 的 \ 转义与空行分段破坏公式语法
function protectMath(src) {
  // 统一换行符，避免 CRLF 的 \r 干扰代码块结束判断
  src = src.replace(/\r\n?/g, '\n');
  const store = [];
  let out = '';
  let i = 0;
  const n = src.length;

  while (i < n) {
    // 行首：围栏代码块 ``` 或 ~~~
    if (i === 0 || src[i - 1] === '\n') {
      const fenceMatch = /^( {0,3})(`{3,}|~{3,})/.exec(src.slice(i));
      if (fenceMatch) {
        const fenceChar = fenceMatch[2][0];
        const fenceLen = fenceMatch[2].length;
        let pos = src.indexOf('\n', i + fenceMatch[0].length);
        if (pos === -1) {
          out += src.slice(i);
          break;
        }
        pos += 1;
        let closeEnd = -1;
        const closeRe = new RegExp(
          '^ {0,3}' + (fenceChar === '`' ? '`' : '~') + '{' + fenceLen + ',}[ \\t]*$'
        );
        while (pos <= n) {
          const lineEnd = src.indexOf('\n', pos);
          const line = src.slice(pos, lineEnd === -1 ? n : lineEnd);
          if (closeRe.test(line)) {
            closeEnd = lineEnd === -1 ? n : lineEnd + 1;
            break;
          }
          if (lineEnd === -1) break;
          pos = lineEnd + 1;
        }
        if (closeEnd === -1) {
          out += src.slice(i);
          break;
        }
        out += src.slice(i, closeEnd);
        i = closeEnd;
        continue;
      }
    }

    // 行内代码 `...`
    if (src[i] === '`') {
      const run = /^`+/.exec(src.slice(i))[0];
      const close = src.indexOf(run, i + run.length);
      if (close !== -1) {
        out += src.slice(i, close + run.length);
        i = close + run.length;
        continue;
      }
    }

    // 块级公式 $$...$$（可跨行、可含空行）
    if (src.startsWith('$$', i)) {
      const end = src.indexOf('$$', i + 2);
      if (end !== -1) {
        const token = `@@MATH${store.length}@@`;
        store.push(src.slice(i, end + 2));
        out += token;
        i = end + 2;
        continue;
      }
    }

    // 行内公式 $...$（不跨行、忽略转义的 \$）
    if (src[i] === '$' && src[i + 1] !== '$' && src[i - 1] !== '\\') {
      let j = i + 1;
      let found = -1;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '\n') break;
        if (src[j] === '$') { found = j; break; }
        j++;
      }
      if (found !== -1 && found > i + 1) {
        const token = `@@MATH${store.length}@@`;
        store.push(src.slice(i, found + 1));
        out += token;
        i = found + 1;
        continue;
      }
    }

    out += src[i];
    i++;
  }

  return { text: out, store };
}

// 还原被保护的公式（HTML 转义后放回，交给 KaTeX auto-render 渲染）
function restoreMath(html, store) {
  const escapeHtml = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return html.replace(/@@MATH(\d+)@@/g, (m, idx) => {
    const raw = store[Number(idx)];
    return raw === undefined ? m : escapeHtml(raw);
  });
}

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