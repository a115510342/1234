/* =========================================================
   3C 數位館 — Interactive App Logic (Vanilla JS, Zero Deps)
   ========================================================= */

(() => {
  'use strict';

  const PRODUCTS = [
    {
      id: 's26-ultra',
      brand: 'Samsung',
      name: 'Samsung Galaxy S26 Ultra',
      category: 'flagship',
      tag: '旗艦機皇',
      tagClass: 'samsung',
      image: 'picture/15562342_01_002_R.jpg',
      originalPrice: 49900,
      price: 49000,
      summary: '效能、散熱與夜拍全面拉滿的安卓旗艦代表，搭載首創智慧防窺螢幕。',
      features: [
        '優異的效能與散熱系統',
        '具有首創的「智慧防窺螢幕」功能',
        '2 億畫素主鏡頭與 5 倍長焦鏡頭在夜拍表現卓越'
      ],
      recommendFor: '適合追求頂級夜拍、大螢幕生產力與隱私防護的重度用戶。'
    },
    {
      id: 'iphone-17-pro-max',
      brand: 'Apple',
      name: 'Apple iPhone 17 Pro Max',
      category: 'flagship',
      tag: '熱銷旗艦',
      tagClass: 'apple',
      image: 'picture/000001_1762336211.jpg',
      originalPrice: 44900,
      price: 44800,
      summary: '高度軟硬體整合搭配超強續航力與抗反射高亮度螢幕，長時間輸出依舊冷靜穩定。',
      features: [
        '晶片能長時間穩定發揮強大的效能而不易過熱',
        '螢幕抗反射能力與亮度顯著提升',
        '具備極佳的電池續航力'
      ],
      recommendFor: '適合喜愛 Apple 生態系、重視電池續航與戶外螢幕閱讀體驗的使用者。'
    },
    {
      id: 'a56-5g',
      brand: 'Samsung',
      name: 'Samsung Galaxy A56 5G',
      category: 'cp',
      tag: '高 CP 首選',
      tagClass: 'cp',
      image: 'picture/images.jpg',
      originalPrice: 16990,
      price: 16900,
      summary: '不到兩萬元即享有 6.7 吋大螢幕、金屬中框質感與 IP67 防塵防水。',
      features: [
        '6.7 吋大螢幕、金屬中框與 IP67 防塵防水',
        '擁有出色的待機續航力',
        '日常滑社群或看影片都非常流暢'
      ],
      recommendFor: '適合預算精打細算、喜歡追劇滑社群的學生與日常通勤族。'
    }
  ];

  const VIDEOS = [
    {
      id: 'WKTgSXgJD64',
      url: 'https://youtu.be/WKTgSXgJD64?si=fDJsRFSvz4B5V_nq',
      tag: 'SAMSUNG 宣傳片',
      title: 'Samsung Galaxy S27 Ultra 宣傳片',
      thumb: 'picture/images%20(2).jpg'
    },
    {
      id: 'FUfGcZ092b0',
      url: 'https://youtu.be/FUfGcZ092b0?si=wyYoj3kQygmf4DJT',
      tag: 'APPLE 宣傳片',
      title: 'iPhone Duo 宣傳片',
      thumb: 'picture/images%20(3).jpg'
    },
    {
      id: 'R44L-EovL88',
      url: 'https://youtu.be/R44L-EovL88?si=giZQ9MIVdbpCkDBk',
      tag: '精選影音',
      title: 'You need this',
      thumb: 'picture/images%20(4).jpg'
    }
  ];

  const BRAND_SEARCH_ITEMS = [
    {
      kind: '品牌介紹',
      title: 'SAMSUNG 公司介紹',
      sub: '創立於 1938 年 · Galaxy 手機、QLED/OLED 螢幕、半導體',
      thumb: 'picture/images%20(5)%20(1)%20(1).jpg',
      action: () => goToBrand('samsung')
    },
    {
      kind: '品牌介紹',
      title: 'APPLE 公司介紹',
      sub: '創立於 1976 年 · iPhone / iPad / Mac 與自研 Apple 晶片',
      thumb: 'picture/images%20(1).png',
      action: () => goToBrand('apple')
    }
  ];

  const STORAGE_CART_KEY = '3c_app_cart_v1';
  const STORAGE_THEME_KEY = '3c_app_theme_v1';
  const VALID_VIEWS = ['home', 'brands', 'shop', 'contact'];

  const state = {
    view: 'home',
    shopFilter: 'all',
    brandFilter: 'all',
    cart: loadCart(),
    deferredInstallPrompt: null,
    carouselIndex: 0,
    carouselTimer: null
  };

  // Helper formatters
  const fmtMoney = (n) => `NT$ ${Number(n).toLocaleString('zh-TW')}`;
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_CART_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => getProduct(item.id) && item.qty > 0);
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
    } catch { /* ignore storage errors */ }
  }

  // Toast
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Theme
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const moon = document.getElementById('themeIconMoon');
    const sun = document.getElementById('themeIconSun');
    if (theme === 'dark') {
      moon.style.display = 'none';
      sun.style.display = 'block';
    } else {
      moon.style.display = 'block';
      sun.style.display = 'none';
    }
    try { localStorage.setItem(STORAGE_THEME_KEY, theme); } catch {}
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(STORAGE_THEME_KEY); } catch {}
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? '已切換深色模式' : '已切換淺色模式');
    });
  }

  // Navigation
  function navigate(view, options = {}) {
    if (!VALID_VIEWS.includes(view)) view = 'home';
    state.view = view;

    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${view}`);
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('tab-btn') || btn.classList.contains('desktop-nav-btn')) {
        btn.classList.toggle('active', btn.dataset.nav === view);
      }
    });

    if (location.hash !== `#${view}` && !options.skipHash) {
      history.replaceState(null, '', `#${view}`);
    }

    if (!options.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function goToBrand(brand) {
    setBrandFilter(brand);
    navigate('brands');
  }

  function setBrandFilter(brand) {
    state.brandFilter = brand;
    document.querySelectorAll('[data-brand-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.brandFilter === brand);
    });
    document.querySelectorAll('[data-brand-item]').forEach((card) => {
      const show = brand === 'all' || card.dataset.brandItem === brand;
      card.style.display = show ? 'flex' : 'none';
    });
  }

  function setShopFilter(filter) {
    state.shopFilter = filter;
    document.querySelectorAll('#shopFilterBar .filter-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.filter === filter);
    });
    renderShopProducts();
  }

  // Product Cards
  function productCardHTML(p) {
    const save = p.originalPrice - p.price;
    return `
      <article class="product-card">
        <div class="product-media" data-open-product="${p.id}" role="button" tabindex="0" aria-label="查看 ${escapeHtml(p.name)} 詳情">
          <span class="product-tag ${p.tagClass}">${escapeHtml(p.tag)}</span>
          ${save > 0 ? `<span class="discount-badge">省 ${fmtMoney(save)}</span>` : ''}
          <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />
        </div>
        <div class="product-body">
          <div class="product-brand">${escapeHtml(p.brand)}</div>
          <h3 class="product-name" data-open-product="${p.id}">${escapeHtml(p.name)}</h3>
          <ul class="feature-list">
            ${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <div class="price-row">
            <span class="price-now">${fmtMoney(p.price)}</span>
            <span class="price-old">${fmtMoney(p.originalPrice)}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-primary" data-add-cart="${p.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 3.5H5l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.46-1.16L21.5 7H6"/></svg>
              加入購物車
            </button>
            <button type="button" class="btn btn-outline" data-open-product="${p.id}" style="padding:11px 14px">詳情</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderHomeFeatured() {
    document.getElementById('homeFeaturedStrip').innerHTML = PRODUCTS.map(productCardHTML).join('');
  }

  function renderShopProducts() {
    let list = [...PRODUCTS];
    const f = state.shopFilter;
    if (f === 'Samsung' || f === 'Apple') {
      list = list.filter((p) => p.brand === f);
    } else if (f === 'flagship' || f === 'cp') {
      list = list.filter((p) => p.category === f);
    } else if (f === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (f === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    const grid = document.getElementById('shopProductGrid');
    grid.innerHTML = list.length
      ? list.map(productCardHTML).join('')
      : `<div class="empty-state">找不到符合條件的機型，請切換其他分類。</div>`;
  }

  function renderVideos() {
    document.getElementById('videoGrid').innerHTML = VIDEOS.map((v) => `
      <button type="button" class="video-card" data-open-video="${v.id}" aria-label="播放 ${escapeHtml(v.title)}">
        <div class="video-thumb">
          <img src="${v.thumb}" alt="${escapeHtml(v.title)}" loading="lazy" />
          <span class="play-btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </span>
        </div>
        <div class="video-meta">
          <div class="video-tag">${escapeHtml(v.tag)}</div>
          <h3 class="video-title">${escapeHtml(v.title)}</h3>
        </div>
      </button>
    `).join('');
  }

  // Hero Carousel
  function initCarousel() {
    const track = document.getElementById('heroTrack');
    const slides = Array.from(track.children);
    const dotsWrap = document.getElementById('heroDots');

    dotsWrap.innerHTML = slides.map((_, idx) =>
      `<button type="button" class="hero-dot ${idx === 0 ? 'active' : ''}" data-slide="${idx}" aria-label="切換至第 ${idx + 1} 張"></button>`
    ).join('');

    function setActiveDot(idx) {
      state.carouselIndex = idx;
      dotsWrap.querySelectorAll('.hero-dot').forEach((d, i) => {
        d.classList.toggle('active', i === idx);
      });
    }

    function goToSlide(idx) {
      const target = (idx + slides.length) % slides.length;
      track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
      setActiveDot(target);
    }

    dotsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slide]');
      if (!btn) return;
      goToSlide(Number(btn.dataset.slide));
      restartTimer();
    });

    document.getElementById('heroPrev').addEventListener('click', () => {
      goToSlide(state.carouselIndex - 1);
      restartTimer();
    });
    document.getElementById('heroNext').addEventListener('click', () => {
      goToSlide(state.carouselIndex + 1);
      restartTimer();
    });

    let scrollDebounce;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        if (track.clientWidth > 0) {
          const idx = Math.round(track.scrollLeft / track.clientWidth);
          setActiveDot(Math.max(0, Math.min(slides.length - 1, idx)));
        }
      }, 60);
    }, { passive: true });

    function restartTimer() {
      clearInterval(state.carouselTimer);
      state.carouselTimer = setInterval(() => {
        if (state.view === 'home' && !document.hidden) {
          goToSlide(state.carouselIndex + 1);
        }
      }, 5500);
    }

    restartTimer();
  }

  // Overlays helper
  const backdrop = document.getElementById('backdrop');
  const cartDrawer = document.getElementById('cartDrawer');
  const searchSheet = document.getElementById('searchSheet');
  const modalSheet = document.getElementById('modalSheet');

  function closeAllOverlays() {
    backdrop.classList.remove('open');
    cartDrawer.classList.remove('open');
    searchSheet.classList.remove('open');
    modalSheet.classList.remove('open');
    // Stop playing video iframe when sheet closes
    const iframe = modalSheet.querySelector('iframe');
    if (iframe) iframe.src = '';
    document.body.style.overflow = '';
  }

  function openBackdrop() {
    closeAllOverlays();
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  // Shopping Cart
  function addToCart(productId) {
    const p = getProduct(productId);
    if (!p) return;
    const existing = state.cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: productId, qty: 1 });
    }
    saveCart();
    updateCartBadge(true);
    renderCart();
    showToast(`已加入購物車：${p.name}`);
  }

  function changeCartQty(productId, delta) {
    const item = state.cart.find((x) => x.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((x) => x.id !== productId);
    }
    saveCart();
    updateCartBadge(false);
    renderCart();
  }

  function removeCartItem(productId) {
    state.cart = state.cart.filter((x) => x.id !== productId);
    saveCart();
    updateCartBadge(false);
    renderCart();
  }

  function updateCartBadge(bump) {
    const totalQty = state.cart.reduce((sum, x) => sum + x.qty, 0);
    const badge = document.getElementById('cartBadge');
    const countText = document.getElementById('cartCountText');
    badge.textContent = totalQty > 99 ? '99+' : String(totalQty);
    badge.classList.toggle('empty', totalQty === 0);
    countText.textContent = `(${totalQty})`;
    if (bump && totalQty > 0) {
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
  }

  function renderCart() {
    const body = document.getElementById('cartBody');
    const footer = document.getElementById('cartFooter');

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 3.5H5l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.46-1.16L21.5 7H6"/></svg>
          <p style="font-weight:700;margin:0 0 6px;color:var(--text)">購物車目前是空的</p>
          <p style="font-size:0.84rem;margin:0 0 16px">去挑選喜歡的 Samsung 或 Apple 機型吧！</p>
          <button type="button" class="btn btn-primary" id="cartExploreBtn">前往推薦手機</button>
        </div>
      `;
      footer.innerHTML = '';
      document.getElementById('cartExploreBtn').addEventListener('click', () => {
        closeAllOverlays();
        navigate('shop');
      });
      return;
    }

    let originalTotal = 0;
    let total = 0;

    body.innerHTML = state.cart.map((item) => {
      const p = getProduct(item.id);
      originalTotal += p.originalPrice * item.qty;
      total += p.price * item.qty;
      return `
        <div class="cart-item">
          <img class="cart-item-img" src="${p.image}" alt="${escapeHtml(p.name)}" />
          <div class="cart-item-info">
            <div class="cart-item-name">${escapeHtml(p.name)}</div>
            <div class="cart-item-price">${fmtMoney(p.price)}</div>
            <div class="qty-row">
              <div class="qty-ctrl">
                <button type="button" class="qty-btn" data-qty-dec="${p.id}" aria-label="減少數量">−</button>
                <span style="min-width:18px;text-align:center;font-weight:700;font-size:0.86rem">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-inc="${p.id}" aria-label="增加數量">+</button>
              </div>
              <button type="button" class="muted-note" data-remove-cart="${p.id}" style="font-weight:700;color:var(--danger)">移除</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const savings = originalTotal - total;
    footer.innerHTML = `
      <div class="cart-summary-line">
        <span>商品原價合計</span>
        <span>${fmtMoney(originalTotal)}</span>
      </div>
      <div class="cart-summary-line">
        <span>已享優惠折扣</span>
        <span class="savings-pill">現省 ${fmtMoney(savings)}</span>
      </div>
      <div class="cart-summary-total">
        <span>應付金額</span>
        <span style="color:var(--danger)">${fmtMoney(total)}</span>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="checkoutBtn">預約傑昇通信門市取貨</button>
      <p class="muted-note" style="text-align:center;margin:8px 0 0">※ 本網站為前端展示，不會實際扣款</p>
    `;

    document.getElementById('checkoutBtn').addEventListener('click', () => {
      const orderNo = `3C-${Date.now().toString().slice(-6)}`;
      const count = state.cart.reduce((s, x) => s + x.qty, 0);
      state.cart = [];
      saveCart();
      updateCartBadge(false);
      renderCart();
      openModal(`
        <div style="text-align:center;padding:8px 0 4px">
          <div style="width:56px;height:56px;border-radius:50%;background:var(--success-soft);color:var(--success);display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>
          </div>
          <h3 style="margin:0 0 6px;font-size:1.3rem;font-weight:800">預約登記完成！</h3>
          <p class="muted-note" style="margin:0 0 14px">單號：<strong>${orderNo}</strong>（共 ${count} 件商品，總計 ${fmtMoney(total)}）</p>
          <div style="background:var(--surface-muted);padding:12px 14px;border-radius:var(--radius-md);font-size:0.86rem;text-align:left;margin-bottom:16px">
            <div><strong>取貨門市：</strong>傑昇通信（12:00 ~ 21:30）</div>
            <div><strong>聯絡電話：</strong>07-6678888</div>
            <div style="margin-top:4px;color:var(--text-muted);font-size:0.78rem">※ 此為模擬預約流程，實際購機請洽實體門市。</div>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="closeReceiptBtn">完成</button>
        </div>
      `);
      document.getElementById('closeReceiptBtn').addEventListener('click', closeAllOverlays);
    });
  }

  function openCart() {
    renderCart();
    openBackdrop();
    cartDrawer.classList.add('open');
  }

  // Modal Sheet (Product Detail / Video / Install Guide)
  function openModal(html) {
    document.getElementById('modalContent').innerHTML = html;
    openBackdrop();
    modalSheet.classList.add('open');
  }

  function openProductDetail(id) {
    const p = getProduct(id);
    if (!p) return;
    const save = p.originalPrice - p.price;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span class="product-tag ${p.tagClass}" style="position:static">${escapeHtml(p.brand)} · ${escapeHtml(p.tag)}</span>
        <button type="button" class="icon-btn" id="closeModalBtn" aria-label="關閉視窗">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div class="detail-img-well">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" />
      </div>
      <h2 style="margin:0 0 6px;font-size:1.35rem;font-weight:800">${escapeHtml(p.name)}</h2>
      <p style="margin:0 0 12px;font-size:0.9rem;color:var(--text-secondary)">${escapeHtml(p.summary)}</p>
      <div class="price-row" style="margin-bottom:14px">
        <span class="price-now" style="font-size:1.45rem">${fmtMoney(p.price)}</span>
        <span class="price-old">${fmtMoney(p.originalPrice)}</span>
        ${save > 0 ? `<span class="savings-pill">省 ${fmtMoney(save)}</span>` : ''}
      </div>
      <h3 style="margin:0 0 8px;font-size:0.92rem;font-weight:800">核心亮點</h3>
      <ul class="feature-list" style="margin-bottom:14px">
        ${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
      </ul>
      <div style="background:var(--surface-muted);padding:11px 14px;border-radius:var(--radius-sm);font-size:0.84rem;margin-bottom:16px">
        <strong>推薦給：</strong>${escapeHtml(p.recommendFor)}
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-primary" id="modalAddCartBtn">加入購物車</button>
        <button type="button" class="btn btn-outline" id="modalGoContactBtn">詢問門市</button>
      </div>
    `);
    document.getElementById('closeModalBtn').addEventListener('click', closeAllOverlays);
    document.getElementById('modalAddCartBtn').addEventListener('click', () => {
      addToCart(p.id);
      closeAllOverlays();
    });
    document.getElementById('modalGoContactBtn').addEventListener('click', () => {
      closeAllOverlays();
      const select = document.getElementById('cModel');
      if (select) select.value = p.name;
      navigate('contact');
    });
  }

  function openVideoModal(videoId) {
    const v = VIDEOS.find((x) => x.id === videoId);
    if (!v) return;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
        <div>
          <div class="video-tag">${escapeHtml(v.tag)}</div>
          <h3 style="margin:0;font-size:1.1rem;font-weight:800">${escapeHtml(v.title)}</h3>
        </div>
        <button type="button" class="icon-btn" id="closeModalBtn" aria-label="關閉影片">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div class="video-embed-wrap">
        <iframe
          src="https://www.youtube.com/embed/${v.id}?rel=0"
          title="${escapeHtml(v.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="muted-note">若影片無法內嵌播放，可開啟 YouTube 觀看。</span>
        <a href="${v.url}" target="_blank" rel="noopener noreferrer" class="btn btn-soft">前往 YouTube ↗</a>
      </div>
    `);
    document.getElementById('closeModalBtn').addEventListener('click', closeAllOverlays);
  }

  // Live Search
  function renderSearchResults(query) {
    const wrap = document.getElementById('searchResults');
    const q = query.trim().toLowerCase();
    const hits = [];

    PRODUCTS.forEach((p) => {
      const hay = `${p.name} ${p.brand} ${p.tag} ${p.summary} ${p.features.join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          kind: '推薦手機',
          title: p.name,
          sub: `${fmtMoney(p.price)} · ${p.features[0]}`,
          thumb: p.image,
          onSelect: () => { closeAllOverlays(); openProductDetail(p.id); }
        });
      }
    });

    BRAND_SEARCH_ITEMS.forEach((b) => {
      const hay = `${b.title} ${b.sub}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({ ...b, onSelect: () => { closeAllOverlays(); b.action(); } });
      }
    });

    VIDEOS.forEach((v) => {
      const hay = `${v.title} ${v.tag}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          kind: '宣傳影片',
          title: v.title,
          sub: v.tag,
          thumb: v.thumb,
          onSelect: () => { closeAllOverlays(); openVideoModal(v.id); }
        });
      }
    });

    if (!hits.length) {
      wrap.innerHTML = `<div class="muted-note" style="text-align:center;padding:18px 0">找不到「${escapeHtml(query)}」的相關結果</div>`;
      return;
    }

    wrap.innerHTML = hits.map((h, i) => `
      <button type="button" class="search-hit" data-hit-idx="${i}">
        <img src="${h.thumb}" alt="${escapeHtml(h.title)}" />
        <div>
          <div class="search-hit-kind">${escapeHtml(h.kind)}</div>
          <div class="search-hit-title">${escapeHtml(h.title)}</div>
          <div class="search-hit-sub">${escapeHtml(h.sub)}</div>
        </div>
      </button>
    `).join('');

    wrap.querySelectorAll('[data-hit-idx]').forEach((btn) => {
      btn.addEventListener('click', () => hits[Number(btn.dataset.hitIdx)].onSelect());
    });
  }

  function openSearch() {
    openBackdrop();
    searchSheet.classList.add('open');
    const input = document.getElementById('searchInput');
    renderSearchResults(input.value);
    setTimeout(() => input.focus(), 180);
  }

  // Store Live Status (12:00 - 21:30 Asia/Taipei)
  function updateStoreStatus() {
    const badge = document.getElementById('storeStatusBadge');
    const text = document.getElementById('storeStatusText');
    let mins = 0;
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Taipei', hour12: false, hour: '2-digit', minute: '2-digit'
      }).formatToParts(new Date());
      const h = Number(parts.find((p) => p.type === 'hour').value) % 24;
      const m = Number(parts.find((p) => p.type === 'minute').value);
      mins = h * 60 + m;
    } catch {
      const now = new Date();
      mins = now.getHours() * 60 + now.getMinutes();
    }
    const isOpen = mins >= 12 * 60 && mins < 21 * 60 + 30;
    badge.className = `status-badge ${isOpen ? 'open' : 'closed'}`;
    text.textContent = isOpen ? '目前營業中' : '休息中（12:00 開店）';
  }

  // PWA Install Prompt
  function initInstallPrompt() {
    const btn = document.getElementById('installBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      btn.style.display = 'inline-flex';
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      btn.style.display = 'none';
      showToast('已成功安裝 3C 數位館 App！');
    });

    const triggerInstall = async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        const choice = await state.deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          state.deferredInstallPrompt = null;
        }
        return;
      }
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0;font-size:1.15rem;font-weight:800">將 3C 數位館加入主畫面</h3>
          <button type="button" class="icon-btn" id="closeModalBtn" aria-label="關閉視窗">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <p class="muted-note" style="margin:0 0 12px">安裝後可像原生 App 一樣全螢幕開啟、離線瀏覽快取內容：</p>
        <div style="background:var(--surface-muted);padding:13px 15px;border-radius:var(--radius-md);font-size:0.86rem;line-height:1.7;margin-bottom:14px">
          <div><strong>iPhone / iPad (Safari)：</strong>點選底部「分享」圖示 → 選擇「加入主畫面」。</div>
          <div><strong>Android (Chrome)：</strong>點選右上角選單 ⋮ → 選擇「安裝應用程式」或「加到主畫面」。</div>
          <div><strong>電腦 (Chrome / Edge)：</strong>點選網址列右側的「安裝」圖示。</div>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="okInstallBtn">我知道了</button>
      `);
      document.getElementById('closeModalBtn').addEventListener('click', closeAllOverlays);
      document.getElementById('okInstallBtn').addEventListener('click', closeAllOverlays);
    };

    btn.addEventListener('click', triggerInstall);
    const footerBtn = document.getElementById('footerInstallBtn');
    if (footerBtn) footerBtn.addEventListener('click', triggerInstall);
  }

  // Register Service Worker
  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* offline dev fallback */ });
    }
  }

  // Global Event Delegation
  function bindEvents() {
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        e.preventDefault();
        navigate(navBtn.dataset.nav);
        return;
      }

      const brandLink = e.target.closest('[data-goto-brand]');
      if (brandLink) {
        goToBrand(brandLink.dataset.gotoBrand);
        return;
      }

      const brandFilterBtn = e.target.closest('[data-brand-filter]');
      if (brandFilterBtn) {
        setBrandFilter(brandFilterBtn.dataset.brandFilter);
        return;
      }

      const shopFilterLink = e.target.closest('[data-shop-filter]');
      if (shopFilterLink) {
        setShopFilter(shopFilterLink.dataset.shopFilter);
        navigate('shop');
        return;
      }

      const shopChip = e.target.closest('#shopFilterBar .filter-chip');
      if (shopChip) {
        setShopFilter(shopChip.dataset.filter);
        return;
      }

      const scrollTarget = e.target.closest('[data-scroll-target]');
      if (scrollTarget) {
        const el = document.getElementById(scrollTarget.dataset.scrollTarget);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const addBtn = e.target.closest('[data-add-cart]');
      if (addBtn) {
        e.stopPropagation();
        addToCart(addBtn.dataset.addCart);
        return;
      }

      const openProd = e.target.closest('[data-open-product]');
      if (openProd) {
        openProductDetail(openProd.dataset.openProduct);
        return;
      }

      const openVid = e.target.closest('[data-open-video]');
      if (openVid) {
        openVideoModal(openVid.dataset.openVideo);
        return;
      }

      const dec = e.target.closest('[data-qty-dec]');
      if (dec) { changeCartQty(dec.dataset.qtyDec, -1); return; }

      const inc = e.target.closest('[data-qty-inc]');
      if (inc) { changeCartQty(inc.dataset.qtyInc, 1); return; }

      const rem = e.target.closest('[data-remove-cart]');
      if (rem) { removeCartItem(rem.dataset.removeCart); return; }
    });

    // Keyboard activation for product image
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
      if (e.key === 'Enter' && e.target.matches('[data-open-product]')) {
        openProductDetail(e.target.dataset.openProduct);
      }
    });

    backdrop.addEventListener('click', closeAllOverlays);
    document.getElementById('openCartBtn').addEventListener('click', openCart);
    document.getElementById('closeCartBtn').addEventListener('click', closeAllOverlays);
    document.getElementById('openSearchBtn').addEventListener('click', openSearch);
    document.getElementById('closeSearchBtn').addEventListener('click', closeAllOverlays);
    document.getElementById('searchInput').addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    document.getElementById('copyAddrBtn').addEventListener('click', async () => {
      const addr = '845 高雄市內門區大學路200號';
      try {
        await navigator.clipboard.writeText(addr);
        showToast('已複製門市地址');
      } catch {
        showToast(addr);
      }
    });

    document.getElementById('contactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cName').value.trim();
      const model = document.getElementById('cModel').value;
      showToast(`已收到 ${name || '您'} 的 ${model} 諮詢預約！`);
      e.target.reset();
    });

    window.addEventListener('hashchange', () => {
      const h = location.hash.replace('#', '');
      if (VALID_VIEWS.includes(h) && h !== state.view) {
        navigate(h, { skipHash: true });
      }
    });
  }

  // Boot
  function init() {
    initTheme();
    renderHomeFeatured();
    renderShopProducts();
    renderVideos();
    updateCartBadge(false);
    updateStoreStatus();
    initCarousel();
    initInstallPrompt();
    bindEvents();
    registerSW();

    const initialHash = location.hash.replace('#', '');
    if (VALID_VIEWS.includes(initialHash)) {
      navigate(initialHash, { skipHash: true, skipScroll: true });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
