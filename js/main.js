document.addEventListener('DOMContentLoaded', async () => {
  // 初始化主题（须在渲染侧边栏前，保证按钮文案正确）
  UTILS.initTheme();

  const config = await UTILS.renderSidebar('data/config.json');

  // 文章列表 + 筛选 + 分页
  const articles = await UTILS.loadJSON('data/index.json');
  const tagConfig = await UTILS.loadJSON('data/tags.json'); // 分组定义：{"算法":[...],"来源":[...]}

  const listEl = document.querySelector('.article-list');
  const paginationEl = document.querySelector('#pagination');
  const searchInput = document.querySelector('#search-input');
  const tagSelect = document.querySelector('#tag-select');
  const tagTrigger = document.querySelector('#tag-select-trigger');
  const tagMenu = document.querySelector('#tag-select-menu');
  const tagCount = document.querySelector('#tag-select-count');
  const tagPreview = document.querySelector('#tag-select-preview');
  const clearBtn = document.querySelector('#filter-clear');

  // 每页文章数（从配置读取，缺省 5）
  const pageSize = config.page_size && config.page_size > 0 ? config.page_size : 5;

  // 分组（来自 tags.json），保留顺序
  const tagGroups = Object.entries(tagConfig).map(([name, items]) => ({ name, items }));

  // 筛选状态：active 以分组名为键，值为该组选中的标签数组
  const state = { query: '', active: {}, currentPage: 1 };

  const selectedIn = (groupName) => state.active[groupName] || [];
  const allSelected = () => tagGroups.flatMap((g) => selectedIn(g.name));

  // 应用筛选并返回过滤后的文章
  function applyFilter() {
    const q = state.query.trim().toLowerCase();
    return articles.filter((a) => {
      const inQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        (a.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        (a.category || '').toLowerCase().includes(q);

      // 对每个分组：若该组有选中项，则文章标签需命中其中任一（组内 OR，组间 AND）
      for (const g of tagGroups) {
        const sel = selectedIn(g.name);
        if (sel.length > 0 && !(a.tags || []).some((t) => sel.includes(t))) {
          return false;
        }
      }
      return inQuery;
    });
  }

  // 渲染下拉面板：每个分组一块，平铺开关
  function renderMenu() {
    tagMenu.innerHTML = '';
    tagGroups.forEach((g) => {
      const group = document.createElement('div');
      group.className = 'filter-group';

      const title = document.createElement('div');
      title.className = 'filter-group-title';
      title.textContent = g.name;

      const chips = document.createElement('div');
      chips.className = 'filter-group-chips';

      g.items.forEach((item) => {
        const sel = selectedIn(g.name);
        const chip = document.createElement('button');
        chip.className = 'tag-chip' + (sel.includes(item) ? ' active' : '');
        chip.type = 'button';
        chip.setAttribute('aria-pressed', sel.includes(item));
        chip.textContent = item;
        chip.addEventListener('click', (e) => {
          e.stopPropagation(); // 选中后保持下拉框展开
          const arr = (state.active[g.name] = state.active[g.name] || []);
          const i = arr.indexOf(item);
          if (i >= 0) arr.splice(i, 1);
          else arr.push(item);
          state.currentPage = 1;
          renderMenu();
          renderList();
        });
        chips.appendChild(chip);
      });

      group.appendChild(title);
      group.appendChild(chips);
      tagMenu.appendChild(group);
    });

    updateCount();
    renderPreview();
  }

  // 更新已选总数徽标
  function updateCount() {
    const n = allSelected().length;
    tagCount.textContent = String(n);
    tagTrigger.classList.toggle('has-selection', n > 0);
  }

  // 触发器上只预览已选中的项
  function renderPreview() {
    tagPreview.innerHTML = '';
    const list = allSelected();

    if (list.length === 0) {
      const span = document.createElement('span');
      span.className = 'tag-preview-chip';
      span.textContent = '筛选';
      tagPreview.appendChild(span);
      return;
    }

    const MAX_PREVIEW = 4;
    list.slice(0, MAX_PREVIEW).forEach((item) => {
      const span = document.createElement('span');
      span.className = 'tag-preview-chip';
      span.textContent = item;
      tagPreview.appendChild(span);
    });
    const more = list.length - MAX_PREVIEW;
    if (more > 0) {
      const span = document.createElement('span');
      span.className = 'tag-preview-more';
      span.textContent = `+${more}`;
      tagPreview.appendChild(span);
    }
  }

  // 渲染分页控件
  function renderPagination(filtered) {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    paginationEl.innerHTML = '';

    const info = document.createElement('span');
    info.className = 'pagination-info';
    info.textContent = `共 ${filtered.length} 篇文章 · 第 ${state.currentPage}/${totalPages} 页`;
    paginationEl.appendChild(info);

    if (totalPages <= 1) return;

    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      const near = Math.abs(i - state.currentPage) <= 1;
      const edge = i === 1 || i === totalPages;
      if (near || edge) pages.push(i);
      else if (pages[pages.length - 1] !== '...') pages.push('...');
    }

    const makeBtn = (label, page, opts = {}) => {
      const b = document.createElement('button');
      b.className = 'page-btn' + (opts.active ? ' active' : '');
      b.type = 'button';
      b.textContent = label;
      if (opts.disabled) b.disabled = true;
      if (page !== null) {
        b.addEventListener('click', () => {
          state.currentPage = page;
          renderList();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
      return b;
    };

    paginationEl.appendChild(makeBtn('上一页', state.currentPage > 1 ? state.currentPage - 1 : null, { disabled: state.currentPage === 1 }));

    pages.forEach((p) => {
      if (p === '...') {
        const span = document.createElement('span');
        span.className = 'page-ellipsis';
        span.textContent = '...';
        paginationEl.appendChild(span);
      } else {
        paginationEl.appendChild(makeBtn(String(p), p, { active: p === state.currentPage }));
      }
    });

    paginationEl.appendChild(makeBtn('下一页', state.currentPage < totalPages ? state.currentPage + 1 : null, { disabled: state.currentPage === totalPages }));
  }

  // 渲染文章列表（筛选 + 分页）
  function renderList() {
    const filtered = applyFilter();

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const start = (state.currentPage - 1) * pageSize;
    const pageItems = filtered.slice(start, start + pageSize);

    listEl.innerHTML = '';

    if (pageItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = '没有匹配的文章';
      listEl.appendChild(empty);
      renderPagination(filtered);
      return;
    }

    pageItems.forEach((article) => {
      const card = document.createElement('div');
      card.className = 'article-card';

      const tagsHtml = (article.tags || [])
        .map((t) => `<span class="tag-inline">${t}</span>`)
        .join('');

      card.innerHTML = `
        <div class="article-title">${article.title}</div>
        <div class="article-meta">
          <span class="category">${article.category}</span>
          <span>${article.excerpt.slice(0, 30)}...</span>
        </div>
        <div class="article-excerpt">${article.excerpt}</div>
        ${tagsHtml ? `<div class="article-tags">${tagsHtml}</div>` : ''}
      `;
      card.addEventListener('click', () => {
        window.location.href = `article.html?id=${article.id}`;
      });
      listEl.appendChild(card);
    });

    renderPagination(filtered);
  }

  // 搜索输入（筛选变化回到第 1 页）
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    state.currentPage = 1;
    renderList();
  });

  // 下拉框展开/收起
  tagTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    tagSelect.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!tagSelect.contains(e.target)) tagSelect.classList.remove('open');
  });

  // 光标离开下拉框区域时自动收起（延迟避免经过面板间隙时误关）
  let closeTimer = null;
  tagSelect.addEventListener('mouseenter', () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  });
  tagSelect.addEventListener('mouseleave', () => {
    closeTimer = setTimeout(() => tagSelect.classList.remove('open'), 150);
  });

  // 清空筛选（所有分组 + 搜索）
  clearBtn.addEventListener('click', () => {
    state.active = {};
    state.query = '';
    state.currentPage = 1;
    searchInput.value = '';
    renderMenu();
    renderList();
    tagSelect.classList.remove('open');
  });

  // 初始化
  renderMenu();
  renderList();
});
