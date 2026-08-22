// Live2D 懒加载：等页面主内容渲染完成后再异步加载依赖与模型。
// 依赖脚本动态注入（多源备用），任一步失败都静默跳过，绝不阻塞/拖累页面。
(function () {
  // 模型加载候选地址（依次尝试）：
  // 1) Statically 的 Gitee 代理 CDN —— 从 Gitee 仓库 cat_lizi/mutsumi-live2d 加载，国内 CDN 加速
  // 2) 本地相对路径 —— 兜底，CDN 不可用时从站点本地加载
  const MODEL_URLS = [
    'https://cdn.statically.io/gitee/cat_lizi/mutsumi-live2d/master/adv_live2d_mutsumi_007_school_winter_hs/adv_live2d_mutsumi_007_school_winter_hs.model3.json',
    'adv_live2d_mutsumi_007_school_winter_hs/adv_live2d_mutsumi_007_school_winter_hs.model3.json'
  ];

  // 依赖脚本多源列表（依次尝试）
  const CDN = {
    core: [
      'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js',
      'https://cdn.jsdelivr.net/npm/live2dcubismcore/live2dcubismcore.min.js',
      'https://unpkg.com/live2dcubismcore/live2dcubismcore.min.js'
    ],
    pixi: [
      'https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js',
      'https://unpkg.com/pixi.js@6.5.10/dist/browser/pixi.min.js'
    ],
    // 注意：必须用 cubism4.min.js（仅 Cubism 4）。
    // index.min.js 是双运行时完整版，缺 Cubism 2 runtime(live2d.min.js) 时会直接抛错并中断初始化。
    display: [
      'https://cdn.jsdelivr.net/npm/pixi-live2d-display@0.4.0/dist/cubism4.min.js',
      'https://unpkg.com/pixi-live2d-display@0.4.0/dist/cubism4.min.js'
    ]
  };

  // 动态加载单个脚本
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('script load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  // 依次尝试一组源，任一成功即返回
  async function loadFirst(srcs) {
    let lastErr = null;
    for (const src of srcs) {
      try {
        await loadScript(src);
        return;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('all sources failed');
  }

  // 启动渲染
  async function startApp(container, canvas) {
    PIXI.live2d.Live2DModel.registerTicker(PIXI.Ticker);

    const app = new PIXI.Application({
      view: canvas,
      transparent: true,
      autoStart: true,
      autoDensity: true,
      resizeTo: container,
      antialias: true
    });

    // 依次尝试候选地址加载模型，失败自动切换下一个（jsDelivr → 本地兜底）
    let model = null;
    let lastErr = null;
    for (const url of MODEL_URLS) {
      try {
        model = await PIXI.live2d.Live2DModel.from(url, { autoInteract: true });
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!model) throw lastErr || new Error('模型加载失败');
    app.stage.addChild(model);

    // 锚定在容器底部居中
    model.anchor.set(0.5, 1);

    // 自适应缩放：占满容器高度（SCALE_FACTOR 可微调大小，1 = 顶满）
    const SCALE_FACTOR = 1;
    const applyScale = () => {
      const h = model.height || 1;
      const targetH = (container.clientHeight || 320) * SCALE_FACTOR;
      model.scale.set(targetH / h);
      model.position.set(app.screen.width * 0.5, app.screen.height);
    };
    applyScale();
    window.addEventListener('resize', applyScale);

    // 播放一个待机动作（失败不影响显示）
    try {
      if (typeof model.motion === 'function') model.motion('mtn_idle01_C');
    } catch (e) { /* 忽略 */ }
  }

  // 初始化入口：按序加载依赖，任一步失败即静默退出
  async function init() {
    const container = document.getElementById('live2d-container');
    const canvas = document.getElementById('live2d-canvas');
    if (!container || !canvas) return;

    try {
      await loadFirst(CDN.core);
      await loadFirst(CDN.pixi);
      await loadFirst(CDN.display);
      if (!window.PIXI || !PIXI.live2d || !window.Live2DCubismCore) {
        throw new Error('Live2D 依赖未就绪');
      }
      await startApp(container, canvas);
    } catch (err) {
      console.warn('[Live2D] 加载失败，已跳过：', err);
      container.style.display = 'none';
    }
  }

  // 页面主内容完成后再加载：等待 load 事件，再延迟一小段，避免抢占带宽
  if (document.readyState === 'complete') {
    setTimeout(init, 800);
  } else {
    window.addEventListener('load', () => setTimeout(init, 800));
  }
})();
