// ORZR — Interactive Tailored Suit Showcase
// Pure Vanilla JavaScript (ES Module)

const GOOGLE_SHEET_ID = '1zYbxoUDpJUicpRLQ277ix9344-jfdG-dckBsKs4mx_4';
const CURRENCY_LABEL = 'EGP';
const STORAGE_BAG_KEY = 'orzr_suit_bag_v1';

// Instant fallback snapshot matching the live Google Sheet rows
const FALLBACK_PRODUCTS = [
  {
    id: 'tuxedo',
    name: 'Tuxedo',
    price: 2550,
    description: 'بدلة توكسيدو كلاسيكية أنيقة، مثالية للمناسبات الرسمية والسهرات الفاخرة.',
    primaryImage:
      'https://res.cloudinary.com/h74mxqsb/image/upload/v1796136012/watermarked_img_3194003478789535804-Photoroom_sqoiqy.png',
    extraImages: [],
    category: 'Eveningwear · Formal',
    construction: 'Peak Lapel · 3-Piece Tailored',
  },
  {
    id: 'martex',
    name: 'Martex',
    price: 2400,
    description: 'بدلة مارتكس عصرية بقصة مريحة، مناسبة لاجتماعات العمل والإطلالات اليومية.',
    primaryImage:
      'https://res.cloudinary.com/h74mxqsb/image/upload/v1796136015/watermarked_img_13338655948467464398-Photoroom_blnajx.png',
    extraImages: [],
    category: 'Business · Modern Cut',
    construction: 'Double-Breasted · Navy Wool',
  },
  {
    id: 'kaliro',
    name: 'Kaliro',
    price: 1990,
    description: 'بدلة كاليرو خفيفة وعملية بتصميم أنيق، مثالية للاستخدام اليومي والمناسبات البسيطة.',
    primaryImage:
      'https://res.cloudinary.com/h74mxqsb/image/upload/v1796136017/watermarked_img_9419094161805644708-Photoroom_pde9h2.png',
    extraImages: [],
    category: 'Smart Tailoring · Pinstripe',
    construction: 'Chalk Stripe · Lightweight Weave',
  },
  {
    id: 'jexis',
    name: 'Jexis',
    price: 3670,
    description: 'بدلة جيكسيس فاخرة بتفاصيل دقيقة وخامة عالية الجودة لإطلالة مميزة.',
    primaryImage:
      'https://res.cloudinary.com/h74mxqsb/image/upload/v1796136018/watermarked_img_8244865833275843509-Photoroom_prbguj.png',
    extraImages: [],
    category: 'Atelier Edition · Gala',
    construction: 'Shawl Lapel · Asymmetric Clasp',
  },
  {
    id: 'unider',
    name: 'Unider',
    price: 5680,
    description: 'بدلة يونيدر من الفئة الفاخرة بأرقى الخامات وتصميم استثنائي للمناسبات الكبرى.',
    primaryImage:
      'https://res.cloudinary.com/h74mxqsb/image/upload/v1796136018/watermarked_img_11602961720439627454-Photoroom_kpc2xa.png',
    extraImages: [],
    category: 'Signature Couture · Reserve',
    construction: 'Charcoal 3-Piece · Lapel Chain',
  },
];

// Application State
const state = {
  products: [...FALLBACK_PRODUCTS],
  activeIndex: 0,
  activeView: 'rack', // 'rack' | 'archive' | 'journal' | 'about'
  isDetailOpen: false,
  selectedSize: '50',
  detailZoomMode: 'front', // 'front' | 'lapel' | 'tailoring'
  archiveFilter: 'all', // 'all' | 'essential' | 'atelier'
  inspectorProductIndex: null,
  inspectorZoomMode: 'front',
  bag: loadBagFromStorage(),
  checkoutOpen: false,
  lastOrderId: null,
  wheelLocked: false,
  touchStartX: 0,
  touchStartY: 0,
  isDragging: false,
  dragStartX: 0,
  dragDeltaX: 0,
  dragStartPos: 0,
  justDragged: false,
  targetPos: 0,
  currentPos: 0,
  rackRafId: null,
  lastFrameTime: 0,
  sheetSyncedAt: null,
};

// DOM References
const dom = {
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  navLinks: Array.from(document.querySelectorAll('.nav-link')),
  viewSections: {
    rack: document.getElementById('view-rack'),
    archive: document.getElementById('view-archive'),
    journal: document.getElementById('view-journal'),
    about: document.getElementById('view-about'),
  },
  rackLayout: document.getElementById('rackLayout'),
  rackStage: document.getElementById('rackStage'),
  rackRailSvg: document.getElementById('rackRailSvg'),
  railMountLine: document.getElementById('railMountLine'),
  railMountRing: document.getElementById('railMountRing'),
  railMainLine: document.getElementById('railMainLine'),
  railSpecLine: document.getElementById('railSpecLine'),
  railEndCap: document.getElementById('railEndCap'),
  rackItems: document.getElementById('rackItems'),
  progressCurrent: document.getElementById('progressCurrent'),
  progressTotal: document.getElementById('progressTotal'),
  progressTrack: document.getElementById('progressTrack'),
  progressThumb: document.getElementById('progressThumb'),
  mobilePrevBtn: document.getElementById('mobilePrevBtn'),
  swipeRackBtn: document.getElementById('swipeRackBtn'),
  mobileNextBtn: document.getElementById('mobileNextBtn'),

  editorialSummary: document.getElementById('editorialSummary'),
  editorialDetail: document.getElementById('editorialDetail'),
  itemIndexLabel: document.getElementById('itemIndexLabel'),
  itemCategoryLabel: document.getElementById('itemCategoryLabel'),
  itemTitle: document.getElementById('itemTitle'),
  itemDescription: document.getElementById('itemDescription'),
  itemPrice: document.getElementById('itemPrice'),
  itemConstruction: document.getElementById('itemConstruction'),
  viewDetailsBtn: document.getElementById('viewDetailsBtn'),
  quickAddBagBtn: document.getElementById('quickAddBagBtn'),
  prevSuitBtn: document.getElementById('prevSuitBtn'),
  nextSuitBtn: document.getElementById('nextSuitBtn'),
  bottomCounter: document.getElementById('bottomCounter'),

  backToRackBtn: document.getElementById('backToRackBtn'),
  detailIndexLabel: document.getElementById('detailIndexLabel'),
  detailTitle: document.getElementById('detailTitle'),
  detailPrice: document.getElementById('detailPrice'),
  detailDescription: document.getElementById('detailDescription'),
  detailGalleryStrip: document.getElementById('detailGalleryStrip'),
  detailSizeGrid: document.getElementById('detailSizeGrid'),
  selectedSizeReadout: document.getElementById('selectedSizeReadout'),
  detailAddBagBtn: document.getElementById('detailAddBagBtn'),
  detailBtnPrice: document.getElementById('detailBtnPrice'),

  archiveCanvas: document.getElementById('archiveCanvas'),
  archiveWorkspace: document.querySelector('.archive-workspace'),
  archiveInspector: document.getElementById('archiveInspector'),
  inspectorCloseBtn: document.getElementById('inspectorCloseBtn'),
  inspectorIndex: document.getElementById('inspectorIndex'),
  inspectorMainImg: document.getElementById('inspectorMainImg'),
  inspectorThumbs: document.getElementById('inspectorThumbs'),
  inspectorTitle: document.getElementById('inspectorTitle'),
  inspectorPrice: document.getElementById('inspectorPrice'),
  inspectorDesc: document.getElementById('inspectorDesc'),
  inspectorAddBtn: document.getElementById('inspectorAddBtn'),
  inspectorRackBtn: document.getElementById('inspectorRackBtn'),
  filterTabs: Array.from(document.querySelectorAll('.filter-tab')),

  journalGrid: document.getElementById('journalGrid'),
  sheetSyncStatus: document.getElementById('sheetSyncStatus'),
  refreshSheetBtn: document.getElementById('refreshSheetBtn'),

  searchToggleBtn: document.getElementById('searchToggleBtn'),
  searchOverlay: document.getElementById('searchOverlay'),
  searchInput: document.getElementById('searchInput'),
  searchResults: document.getElementById('searchResults'),
  searchCloseBtn: document.getElementById('searchCloseBtn'),

  menuToggleBtn: document.getElementById('menuToggleBtn'),
  menuOverlay: document.getElementById('menuOverlay'),
  menuCloseBtn: document.getElementById('menuCloseBtn'),
  menuNavItems: Array.from(document.querySelectorAll('.menu-nav-item')),
  menuSuitList: document.getElementById('menuSuitList'),

  bagToggleBtn: document.getElementById('bagToggleBtn'),
  bagOverlay: document.getElementById('bagOverlay'),
  bagCloseBtn: document.getElementById('bagCloseBtn'),
  bagCountLabel: document.getElementById('bagCountLabel'),
  bagCountMobile: document.getElementById('bagCountMobile'),
  bagBody: document.getElementById('bagBody'),
  bagFooter: document.getElementById('bagFooter'),

  toast: document.getElementById('toast'),
};

let toastTimer = null;

// ==========================================================================
// Helpers
// ==========================================================================

function formatIndex(num) {
  return String(num).padStart(2, '0');
}

function formatPrice(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString('en-US')} ${CURRENCY_LABEL}`;
}

function loadBagFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBagToStorage() {
  try {
    localStorage.setItem(STORAGE_BAG_KEY, JSON.stringify(state.bag));
  } catch {
    // Ignore storage quota errors
  }
}

function showToast(message) {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.hidden = true;
  }, 2400);
}

// ==========================================================================
// Google Sheets Live Catalog Loader (JSONP via Google Visualization API)
// ==========================================================================

function inferSuitMeta(name, price) {
  const fallback = FALLBACK_PRODUCTS.find(
    (p) => p.name.toLowerCase() === String(name).trim().toLowerCase()
  );
  if (fallback) {
    return {
      category: fallback.category,
      construction: fallback.construction,
    };
  }
  return {
    category: price >= 3000 ? 'Atelier Edition · Reserve' : 'Tailored Menswear',
    construction: 'Full Canvas · Wool Blend',
  };
}

function parseGoogleSheetResponse(response) {
  if (!response || !response.table || !Array.isArray(response.table.rows)) return null;

  const cols = (response.table.cols || []).map((c) => String(c.label || '').trim().toLowerCase());
  const colIndex = (label, fallbackIdx) => {
    const idx = cols.indexOf(label.toLowerCase());
    return idx >= 0 ? idx : fallbackIdx;
  };

  const nameIdx = colIndex('product name', 0);
  const priceIdx = colIndex('price', 1);
  const descIdx = colIndex('description', 4);
  const imgIdx = colIndex('primary image', 5);
  const extraIdx = colIndex('extra images', 7);

  const parsed = [];
  response.table.rows.forEach((row, i) => {
    const cells = row.c || [];
    const getVal = (idx) => (cells[idx] && cells[idx].v != null ? cells[idx].v : '');

    const name = String(getVal(nameIdx)).trim();
    const price = Number(getVal(priceIdx)) || 0;
    const description = String(getVal(descIdx)).trim();
    const primaryImage = String(getVal(imgIdx)).trim();
    const extraRaw = String(getVal(extraIdx)).trim();

    if (!name || !primaryImage) return;

    const meta = inferSuitMeta(name, price);
    const extraImages = extraRaw
      ? extraRaw
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean)
      : [];

    parsed.push({
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i}`,
      name,
      price,
      description,
      primaryImage,
      extraImages,
      category: meta.category,
      construction: meta.construction,
    });
  });

  return parsed.length > 0 ? parsed : null;
}

function fetchProductsFromGoogleSheet(manualTrigger = false) {
  return new Promise((resolve) => {
    const callbackName = `__orzrSheetCallback_${Date.now()}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      delete window[callbackName];
    };

    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(false);
    }, 6500);

    window[callbackName] = (payload) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      cleanup();

      const rows = parseGoogleSheetResponse(payload);
      if (rows) {
        state.products = rows;
        if (state.activeIndex >= state.products.length) {
          state.activeIndex = 0;
        }
        state.sheetSyncedAt = new Date();
        renderAll();
        if (manualTrigger) {
          showToast(`Synced ${rows.length} suits from Google Sheets`);
        }
        resolve(true);
      } else {
        resolve(false);
      }
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      cleanup();
      if (manualTrigger) {
        showToast('Using cached catalog snapshot');
      }
      resolve(false);
    };

    script.src = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=responseHandler:${callbackName}`;
    document.head.appendChild(script);
  });
}

// ==========================================================================
// Diagonal Rack Rendering & Responsive Geometry
// ==========================================================================

function buildRackDOM() {
  dom.rackItems.innerHTML = '';

  state.products.forEach((product, idx) => {
    const item = document.createElement('div');
    item.className = 'rack-suit';
    item.dataset.index = String(idx);
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `${product.name} — ${formatPrice(product.price)}`);

    const imgWrap = document.createElement('div');
    imgWrap.className = 'rack-suit__img-wrap';

    const img = document.createElement('img');
    img.className = 'rack-suit__img';
    img.src = product.primaryImage;
    img.alt = `${product.name} tailored suit on hanger`;
    img.referrerPolicy = 'no-referrer';
    img.loading = idx === 0 ? 'eager' : 'lazy';

    img.addEventListener('error', () => {
      img.style.display = 'none';
      if (!imgWrap.querySelector('.suit-fallback')) {
        const fallback = document.createElement('div');
        fallback.className = 'suit-fallback';
        fallback.innerHTML = `
          <span class="suit-fallback__title">${product.name}</span>
          <span>${formatPrice(product.price)}</span>
        `;
        imgWrap.appendChild(fallback);
      }
    });

    imgWrap.appendChild(img);
    item.appendChild(imgWrap);

    item.addEventListener('click', () => {
      if (state.isDetailOpen || state.justDragged) return;
      if (idx === state.activeIndex) {
        openDetailMode();
      } else {
        setActiveIndex(idx);
      }
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (idx === state.activeIndex) {
          openDetailMode();
        } else {
          setActiveIndex(idx);
        }
      }
    });

    dom.rackItems.appendChild(item);
  });

  // Build clickable track dots for left vertical progress bar
  const existingDots = dom.progressTrack.querySelectorAll('.vertical-progress__dot');
  existingDots.forEach((dot) => dot.remove());

  state.products.forEach((product, idx) => {
    const dotBtn = document.createElement('button');
    dotBtn.type = 'button';
    dotBtn.className = 'vertical-progress__dot';
    dotBtn.setAttribute('aria-label', `Jump to ${product.name}`);
    dotBtn.addEventListener('click', () => setActiveIndex(idx));
    dom.progressTrack.appendChild(dotBtn);
  });
}

function startRackAnimation() {
  if (state.rackRafId !== null) return;
  state.lastFrameTime = performance.now();

  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0.004, (now - state.lastFrameTime) / 1000));
    state.lastFrameTime = now;

    if (state.isDragging || state.isDetailOpen || state.activeView !== 'rack') {
      state.rackRafId = null;
      return;
    }

    const diff = state.targetPos - state.currentPos;
    if (Math.abs(diff) < 0.0008) {
      state.currentPos = state.targetPos;
      updateRackGeometry();
      state.rackRafId = null;
      return;
    }

    const damping = 1 - Math.exp(-10.5 * dt);
    state.currentPos += diff * damping;
    updateRackGeometry();
    state.rackRafId = requestAnimationFrame(tick);
  };

  state.rackRafId = requestAnimationFrame(tick);
}

function updateRackGeometry() {
  if (!dom.rackStage || state.activeView !== 'rack') return;

  const rect = dom.rackStage.getBoundingClientRect();
  const stageW = rect.width || 720;
  const stageH = rect.height || 560;
  const isCompact = stageW < 540;

  const n = state.products.length;
  if (n === 0) return;

  // Larger suit dimensions matching the 2:3 transparent hanger PNGs
  let suitH = isCompact ? stageH * 0.90 : Math.min(stageH * 0.94, 670);
  let suitW = suitH / 1.54;

  const maxSuitW = isCompact ? stageW * 0.72 : stageW * 0.62;
  if (suitW > maxSuitW) {
    suitW = maxSuitW;
    suitH = suitW * 1.54;
  }

  // Base anchor for the active front-most suit
  const baseX = isCompact
    ? Math.max(6, stageW * 0.06)
    : Math.max(12, stageW * 0.05);
  const baseY = Math.max(8, (stageH - suitH) * 0.36);

  // Hook pivot inside the suit card (50% X, 6.5% Y)
  const hook0X = baseX + suitW * 0.5;
  const hook0Y = baseY + suitH * 0.065;

  // Tighter diagonal spacing so clothes hang close together along the rail
  const availableRight = Math.max(70, stageW - hook0X - suitW * 0.28);
  const stepCount = Math.max(1, Math.min(n - 1, 4));
  const stepX = isCompact
    ? Math.min(28, availableRight / stepCount)
    : Math.min(54, availableRight / stepCount);
  const stepY = stepX * 0.42;

  // Sync SVG rail geometry to exact hook coordinates
  dom.rackRailSvg.setAttribute('viewBox', `0 0 ${stageW} ${stageH}`);
  const railStartX = Math.max(0, hook0X - stepX * 0.95);
  const railStartY = hook0Y - (hook0X - railStartX) * (stepY / Math.max(stepX, 1));
  const railEndX = hook0X + (n - 0.15) * stepX;
  const railEndY = hook0Y + (n - 0.15) * stepY;

  const mountX = hook0X + stepX * 0.45;
  const mountY = hook0Y + stepY * 0.45;

  dom.railMountLine.setAttribute('x1', String(mountX));
  dom.railMountLine.setAttribute('y1', '0');
  dom.railMountLine.setAttribute('x2', String(mountX));
  dom.railMountLine.setAttribute('y2', String(mountY));
  dom.railMountRing.setAttribute('cx', String(mountX));
  dom.railMountRing.setAttribute('cy', String(mountY));

  dom.railMainLine.setAttribute('x1', String(railStartX));
  dom.railMainLine.setAttribute('y1', String(railStartY));
  dom.railMainLine.setAttribute('x2', String(railEndX));
  dom.railMainLine.setAttribute('y2', String(railEndY));

  dom.railSpecLine.setAttribute('x1', String(railStartX));
  dom.railSpecLine.setAttribute('y1', String(railStartY - 2));
  dom.railSpecLine.setAttribute('x2', String(railEndX));
  dom.railSpecLine.setAttribute('y2', String(railEndY - 2));

  dom.railEndCap.setAttribute('cx', String(railEndX));
  dom.railEndCap.setAttribute('cy', String(railEndY));

  const pos = state.currentPos;
  const suitNodes = dom.rackItems.querySelectorAll('.rack-suit');

  suitNodes.forEach((node) => {
    const idx = Number(node.dataset.index);

    // Continuous wrapped offset in [-0.5, n - 0.5)
    let rel = (((idx - pos) % n) + n) % n;
    if (rel >= n - 0.5) {
      rel -= n;
    }

    const isActive = idx === state.activeIndex;

    node.style.setProperty('--suit-base-x', `${baseX}px`);
    node.style.setProperty('--suit-base-y', `${baseY}px`);
    node.style.setProperty('--suit-w', `${suitW}px`);
    node.style.setProperty('--suit-h', `${suitH}px`);

    const pivotRel = -0.38;
    const totalWrapSpan = 0.5 + pivotRel + 0.5; // 0.12 + 0.50 = 0.62

    if (state.isDetailOpen && isActive) {
      const centerShiftX = isCompact ? (stageW - suitW) * 0.5 - baseX : stageW * 0.08;
      node.style.transform = `translate3d(${centerShiftX.toFixed(1)}px, 0px, 0) scale(${isCompact ? 1.02 : 1.05})`;
      node.style.zIndex = String(n * 100 + 80);
    } else if (rel >= pivotRel && rel < 0) {
      // Phase 1: Glide left just enough to clear the advancing next suit
      const u = -rel / -pivotRel;
      const e = u * u * (3 - 2 * u);
      const tx = -e * (suitW * 0.78);
      const ty = e * 14;
      const scale = 1 - e * 0.14;

      node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      node.style.zIndex = String(n * 100 + 50);
    } else if (rel < pivotRel || rel > n - 1) {
      // Phase 2: Travel strictly BEHIND the rest of the suits to/from the back of the track
      const dist =
        rel < pivotRel
          ? pivotRel - rel
          : 0.5 + pivotRel + (n - 0.5 - rel);
      const w = Math.max(0, Math.min(1, dist / totalWrapSpan));
      const ew = w * w * (3 - 2 * w);

      const txStart = -(suitW * 0.78);
      const tyStart = 14;
      const scaleStart = 0.86;

      const txEnd = (n - 1) * stepX;
      const tyEnd = (n - 1) * stepY;
      const scaleEnd = Math.pow(0.91, n - 1);

      const tx = txStart + (txEnd - txStart) * ew;
      const ty = tyStart + (tyEnd - tyStart) * ew;
      const scale = scaleStart + (scaleEnd - scaleStart) * ew;

      node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      node.style.zIndex = '10';
    } else {
      // Main rack stack: suits glide smoothly forward/backward along the diagonal rail
      const tx = rel * stepX;
      const ty = rel * stepY;
      const scale = Math.pow(0.91, rel);

      node.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      node.style.zIndex = String(100 + Math.round((n - rel) * 100));
    }

    node.classList.toggle('is-active', isActive);
    node.classList.toggle('is-hidden-detail', state.isDetailOpen && !isActive);
    node.classList.toggle('zoom-lapel', state.isDetailOpen && isActive && state.detailZoomMode === 'lapel');
    node.classList.toggle('zoom-tailoring', state.isDetailOpen && isActive && state.detailZoomMode === 'tailoring');
  });
}

function updateEditorialPanel(animateSwap = false) {
  const n = state.products.length;
  if (n === 0) return;

  const product = state.products[state.activeIndex];
  const indexText = `${formatIndex(state.activeIndex + 1)} / ${formatIndex(n)}`;

  if (animateSwap && dom.editorialSummary && !state.isDetailOpen) {
    dom.editorialSummary.classList.add('is-swapping');
    requestAnimationFrame(() => {
      setTimeout(() => {
        dom.editorialSummary.classList.remove('is-swapping');
      }, 24);
    });
  }

  // Vertical Progress Indicator
  dom.progressCurrent.textContent = formatIndex(state.activeIndex + 1);
  dom.progressTotal.textContent = formatIndex(n);
  const thumbPct = 100 / n;
  dom.progressThumb.style.height = `${thumbPct}%`;
  dom.progressThumb.style.transform = `translateY(${state.activeIndex * 100}%)`;

  // Summary Panel
  dom.itemIndexLabel.textContent = indexText;
  dom.itemCategoryLabel.textContent = product.category.toUpperCase();
  dom.itemTitle.textContent = product.name.toUpperCase();
  dom.itemDescription.textContent = product.description;
  dom.itemPrice.textContent = formatPrice(product.price);
  dom.itemConstruction.textContent = product.construction;
  dom.bottomCounter.textContent = indexText;

  // Detail Panel
  dom.detailIndexLabel.textContent = indexText;
  dom.detailTitle.textContent = product.name.toUpperCase();
  dom.detailPrice.textContent = formatPrice(product.price);
  dom.detailDescription.textContent = product.description;
  dom.detailBtnPrice.textContent = formatPrice(product.price);
  dom.selectedSizeReadout.textContent = `Size ${state.selectedSize}`;

  // Detail Gallery Strip (Front, Lapel Detail, Tailoring Cut, or Extra Images from sheet)
  const views = [
    { key: 'front', label: 'FRONT VIEW', cls: 'crop-front', img: product.primaryImage },
    {
      key: 'lapel',
      label: 'LAPEL DETAIL',
      cls: 'crop-lapel',
      img: product.extraImages[0] || product.primaryImage,
    },
    {
      key: 'tailoring',
      label: 'WEAVE & CUT',
      cls: 'crop-tailoring',
      img: product.extraImages[1] || product.primaryImage,
    },
  ];

  dom.detailGalleryStrip.innerHTML = '';
  views.forEach((view) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `detail-crop-card ${state.detailZoomMode === view.key ? 'is-selected' : ''}`;
    card.innerHTML = `
      <div class="detail-crop-card__img-box ${view.cls}">
        <img src="${view.img}" alt="${product.name} — ${view.label}" referrerpolicy="no-referrer" />
      </div>
      <span class="detail-crop-card__label">${view.label}</span>
    `;
    card.addEventListener('click', () => {
      state.detailZoomMode = view.key;
      updateRackGeometry();
      updateEditorialPanel(false);
    });
    dom.detailGalleryStrip.appendChild(card);
  });

  // Toggle Detail vs Summary visibility
  dom.rackLayout.classList.toggle('is-detail-open', state.isDetailOpen);
  dom.editorialSummary.hidden = state.isDetailOpen;
  dom.editorialDetail.hidden = !state.isDetailOpen;
}

function setActiveIndex(newIndex, immediate = false) {
  const n = state.products.length;
  if (n === 0) return;

  const wrappedTarget = ((newIndex % n) + n) % n;
  if (immediate) {
    state.targetPos = wrappedTarget;
    state.currentPos = wrappedTarget;
    state.activeIndex = wrappedTarget;
    updateRackGeometry();
    updateEditorialPanel(false);
    return;
  }

  const curWrapped = ((state.targetPos % n) + n) % n;
  let delta = wrappedTarget - curWrapped;
  if (delta < -n / 2) delta += n;
  if (delta > n - 1) delta -= n;

  state.targetPos += delta;
  state.activeIndex = wrappedTarget;
  startRackAnimation();
  updateEditorialPanel(true);
}

function stepSuit(delta) {
  const n = state.products.length;
  if (n === 0) return;
  if (state.isDetailOpen) {
    state.isDetailOpen = false;
  }
  state.targetPos += delta;
  state.activeIndex = ((state.targetPos % n) + n) % n;
  startRackAnimation();
  updateEditorialPanel(true);
}

function openDetailMode() {
  state.isDetailOpen = true;
  state.detailZoomMode = 'front';
  state.currentPos = state.targetPos;
  updateRackGeometry();
  updateEditorialPanel(false);
}

function closeDetailMode() {
  state.isDetailOpen = false;
  state.currentPos = state.targetPos;
  updateRackGeometry();
  updateEditorialPanel(false);
}

// ==========================================================================
// View Switching (CLOTHING / ARCHIVE / JOURNAL / ABOUT)
// ==========================================================================

function switchView(viewName) {
  if (!dom.viewSections[viewName]) return;
  state.activeView = viewName;

  Object.entries(dom.viewSections).forEach(([key, section]) => {
    const isMatch = key === viewName;
    section.hidden = !isMatch;
    section.classList.toggle('is-active', isMatch);
  });

  dom.navLinks.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName);
  });

  if (viewName === 'rack') {
    requestAnimationFrame(updateRackGeometry);
  } else if (viewName === 'archive') {
    renderArchiveGrid();
  } else if (viewName === 'journal') {
    renderJournal();
  }
}

// ==========================================================================
// VIEW 2: Digital Archive Grid + Slide-In Inspector (00:11–00:13)
// ==========================================================================

function getFilteredArchiveProducts() {
  return state.products
    .map((p, idx) => ({ product: p, originalIndex: idx }))
    .filter(({ product }) => {
      if (state.archiveFilter === 'essential') return product.price < 2600;
      if (state.archiveFilter === 'atelier') return product.price >= 3000;
      return true;
    });
}

function renderArchiveGrid() {
  const items = getFilteredArchiveProducts();
  dom.archiveCanvas.innerHTML = '';

  items.forEach(({ product, originalIndex }) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `archive-card ${state.inspectorProductIndex === originalIndex ? 'is-selected' : ''}`;
    card.innerHTML = `
      <div class="archive-card__media">
        <img src="${product.primaryImage}" alt="${product.name}" referrerpolicy="no-referrer" />
      </div>
      <div class="archive-card__meta">
        <span class="tabular-nums">${formatIndex(originalIndex + 1)}</span>
        <span>${product.category.split('·')[0].trim().toUpperCase()}</span>
      </div>
      <h3 class="archive-card__name">${product.name}</h3>
      <span class="archive-card__price tabular-nums">${formatPrice(product.price)}</span>
    `;

    card.addEventListener('click', () => {
      state.inspectorProductIndex = originalIndex;
      state.inspectorZoomMode = 'front';
      renderArchiveGrid();
      renderArchiveInspector();
    });

    dom.archiveCanvas.appendChild(card);
  });

  renderArchiveInspector();
}

function renderArchiveInspector() {
  const idx = state.inspectorProductIndex;
  if (idx === null || !state.products[idx]) {
    dom.archiveInspector.hidden = true;
    dom.archiveWorkspace.classList.remove('has-inspector');
    return;
  }

  const product = state.products[idx];
  dom.archiveInspector.hidden = false;
  dom.archiveWorkspace.classList.add('has-inspector');

  dom.inspectorIndex.textContent = `${formatIndex(idx + 1)} / ${formatIndex(state.products.length)}`;
  dom.inspectorTitle.textContent = product.name.toUpperCase();
  dom.inspectorPrice.textContent = formatPrice(product.price);
  dom.inspectorDesc.textContent = product.description;

  const stage = dom.inspectorMainImg.parentElement;
  stage.classList.remove('zoom-lapel', 'zoom-tailoring');
  if (state.inspectorZoomMode === 'lapel') stage.classList.add('zoom-lapel');
  if (state.inspectorZoomMode === 'tailoring') stage.classList.add('zoom-tailoring');

  dom.inspectorMainImg.src = product.primaryImage;
  dom.inspectorMainImg.alt = product.name;

  const modes = [
    { key: 'front', label: 'FULL SUIT' },
    { key: 'lapel', label: 'COLLAR' },
    { key: 'tailoring', label: 'TAILORING' },
  ];

  dom.inspectorThumbs.innerHTML = '';
  modes.forEach((mode) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `inspector-thumb-btn ${state.inspectorZoomMode === mode.key ? 'is-active' : ''}`;
    btn.textContent = mode.label;
    btn.addEventListener('click', () => {
      state.inspectorZoomMode = mode.key;
      renderArchiveInspector();
    });
    dom.inspectorThumbs.appendChild(btn);
  });
}

// ==========================================================================
// VIEW 3: Editorial Journal
// ==========================================================================

function renderJournal() {
  dom.journalGrid.innerHTML = '';

  state.products.forEach((product, idx) => {
    const card = document.createElement('article');
    card.className = 'journal-card';
    card.innerHTML = `
      <div class="journal-card__img">
        <img src="${product.primaryImage}" alt="${product.name}" referrerpolicy="no-referrer" />
      </div>
      <span class="journal-card__kicker">NOTE ${formatIndex(idx + 1)} · ${product.category}</span>
      <h3 class="journal-card__title">${product.name}</h3>
      <p class="journal-card__body" dir="auto">${product.description}</p>
      <button type="button" class="text-action-btn" data-jump-idx="${idx}">
        <span>INSPECT ON RACK</span>
        <span class="arrow-diag" aria-hidden="true">↗</span>
      </button>
    `;

    card.querySelector('[data-jump-idx]').addEventListener('click', () => {
      state.isDetailOpen = false;
      setActiveIndex(idx);
      switchView('rack');
    });

    dom.journalGrid.appendChild(card);
  });
}

// ==========================================================================
// Search, Menu & Shopping Bag Overlays
// ==========================================================================

function openSearch() {
  dom.searchOverlay.hidden = false;
  dom.searchInput.value = '';
  renderSearchResults('');
  setTimeout(() => dom.searchInput.focus(), 40);
}

function closeSearch() {
  dom.searchOverlay.hidden = true;
}

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const matches = state.products
    .map((p, idx) => ({ product: p, idx }))
    .filter(
      ({ product }) =>
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        String(product.price).includes(q)
    );

  dom.searchResults.innerHTML = '';

  if (matches.length === 0) {
    dom.searchResults.innerHTML = `<p style="color: var(--ink-muted); font-size: 0.9rem;">No suits matched "${query}".</p>`;
    return;
  }

  matches.forEach(({ product, idx }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-result-item';
    btn.innerHTML = `
      <img src="${product.primaryImage}" alt="${product.name}" referrerpolicy="no-referrer" />
      <div>
        <span class="search-result-item__name">${product.name}</span>
        <span class="search-result-item__price tabular-nums">${formatPrice(product.price)}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      closeSearch();
      state.isDetailOpen = false;
      setActiveIndex(idx);
      switchView('rack');
    });
    dom.searchResults.appendChild(btn);
  });
}

function openMenu() {
  dom.menuOverlay.hidden = false;
  dom.menuToggleBtn.setAttribute('aria-expanded', 'true');
  renderMenuSuitList();
}

function closeMenu() {
  dom.menuOverlay.hidden = true;
  dom.menuToggleBtn.setAttribute('aria-expanded', 'false');
}

function renderMenuSuitList() {
  dom.menuSuitList.innerHTML = '';
  state.products.forEach((product, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-suit-btn';
    btn.innerHTML = `
      <span><span class="tabular-nums">${formatIndex(idx + 1)} · </span><span class="menu-suit-btn__name">${product.name}</span></span>
      <span class="tabular-nums">${formatPrice(product.price)}</span>
    `;
    btn.addEventListener('click', () => {
      closeMenu();
      state.isDetailOpen = false;
      setActiveIndex(idx);
      switchView('rack');
    });
    dom.menuSuitList.appendChild(btn);
  });
}

// Shopping Bag Operations
function addToBag(productIndex, size) {
  const product = state.products[productIndex];
  if (!product) return;

  const existing = state.bag.find(
    (entry) => entry.name === product.name && entry.size === size
  );
  if (existing) {
    existing.qty += 1;
  } else {
    state.bag.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.primaryImage,
      size,
      qty: 1,
    });
  }

  state.lastOrderId = null;
  saveBagToStorage();
  updateBagCounters();
  renderBagDrawer();
  showToast(`${product.name} (EU ${size}) added to bag`);
}

function updateBagQty(index, delta) {
  const item = state.bag[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.bag.splice(index, 1);
  }
  saveBagToStorage();
  updateBagCounters();
  renderBagDrawer();
}

function removeFromBag(index) {
  state.bag.splice(index, 1);
  saveBagToStorage();
  updateBagCounters();
  renderBagDrawer();
}

function updateBagCounters() {
  const count = state.bag.reduce((sum, item) => sum + item.qty, 0);
  dom.bagCountLabel.textContent = String(count);
  dom.bagCountMobile.textContent = String(count);
}

function openBag() {
  dom.bagOverlay.hidden = false;
  renderBagDrawer();
}

function closeBag() {
  dom.bagOverlay.hidden = true;
}

function renderBagDrawer() {
  dom.bagBody.innerHTML = '';
  dom.bagFooter.innerHTML = '';

  if (state.lastOrderId) {
    dom.bagBody.innerHTML = `
      <div class="order-confirmation">
        <span class="order-confirmation__id">ORDER #${state.lastOrderId} CONFIRMED</span>
        <p style="margin:0; font-size:0.9rem; color:var(--ink-secondary);">
          Thank you. Your tailored suit reservation is preparing for dispatch. Our concierge will confirm delivery details by phone.
        </p>
        <button type="button" class="primary-action-btn" id="continueShoppingBtn">CONTINUE BROWSING</button>
      </div>
    `;
    dom.bagBody.querySelector('#continueShoppingBtn').addEventListener('click', () => {
      state.lastOrderId = null;
      closeBag();
    });
    return;
  }

  if (state.bag.length === 0) {
    dom.bagBody.innerHTML = `
      <div class="bag-empty">
        <p style="margin:0;">Your shopping bag is currently empty.</p>
        <button type="button" class="text-action-btn" id="exploreSuitsBtn">
          <span>EXPLORE THE RACK</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    `;
    dom.bagBody.querySelector('#exploreSuitsBtn').addEventListener('click', () => {
      closeBag();
      switchView('rack');
    });
    return;
  }

  state.bag.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'bag-item';
    row.innerHTML = `
      <img class="bag-item__img" src="${item.image}" alt="${item.name}" referrerpolicy="no-referrer" />
      <div class="bag-item__details">
        <div class="bag-item__top">
          <div>
            <h3 class="bag-item__name">${item.name}</h3>
            <span class="bag-item__meta tabular-nums">SIZE EU ${item.size}</span>
          </div>
          <span class="tabular-nums" style="font-weight:500;">${formatPrice(item.price * item.qty)}</span>
        </div>
        <div class="bag-item__bottom">
          <div class="qty-stepper">
            <button type="button" data-qty-minus="${idx}" aria-label="Decrease quantity">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-plus="${idx}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="bag-remove-btn" data-remove-item="${idx}">REMOVE</button>
        </div>
      </div>
    `;

    row.querySelector('[data-qty-minus]').addEventListener('click', () => updateBagQty(idx, -1));
    row.querySelector('[data-qty-plus]').addEventListener('click', () => updateBagQty(idx, 1));
    row.querySelector('[data-remove-item]').addEventListener('click', () => removeFromBag(idx));

    dom.bagBody.appendChild(row);
  });

  const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeDelivery = subtotal >= 2500;

  dom.bagFooter.innerHTML = `
    <div class="bag-subtotal-row">
      <span>DELIVERY</span>
      <span class="tabular-nums">${freeDelivery ? 'COMPLIMENTARY' : '120 EGP'}</span>
    </div>
    <div class="bag-subtotal-row" style="font-size:1.05rem;">
      <span>TOTAL (CASH ON DELIVERY)</span>
      <span class="tabular-nums">${formatPrice(subtotal + (freeDelivery ? 0 : 120))}</span>
    </div>
    ${
      state.checkoutOpen
        ? `
      <form class="checkout-form" id="checkoutForm">
        <input class="checkout-input" type="text" name="customerName" placeholder="Full Name" required />
        <input class="checkout-input" type="tel" name="customerPhone" placeholder="Phone Number" required />
        <input class="checkout-input" type="text" name="customerAddress" placeholder="Delivery Address & City" required />
        <button type="submit" class="primary-action-btn primary-action-btn--full">PLACE ORDER</button>
      </form>
    `
        : `<button type="button" class="primary-action-btn primary-action-btn--full" id="proceedCheckoutBtn">PROCEED TO CHECKOUT</button>`
    }
  `;

  if (state.checkoutOpen) {
    dom.bagFooter.querySelector('#checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const orderNum = `ORZ-${Math.floor(1000 + Math.random() * 9000)}`;
      state.bag = [];
      state.checkoutOpen = false;
      state.lastOrderId = orderNum;
      saveBagToStorage();
      updateBagCounters();
      renderBagDrawer();
    });
  } else {
    dom.bagFooter.querySelector('#proceedCheckoutBtn').addEventListener('click', () => {
      state.checkoutOpen = true;
      renderBagDrawer();
    });
  }
}

// ==========================================================================
// Event Wiring & Input Handlers (Wheel, Touch Swipe, Keyboard, Resize)
// ==========================================================================

function bindEvents() {
  // Top Bar Navigation
  dom.brandHomeBtn.addEventListener('click', () => {
    state.isDetailOpen = false;
    setActiveIndex(0);
    switchView('rack');
  });

  dom.navLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.isDetailOpen = false;
      switchView(btn.dataset.view);
    });
  });

  // Pagination, Swipe Button & Detail Controls
  dom.prevSuitBtn.addEventListener('click', () => stepSuit(-1));
  dom.nextSuitBtn.addEventListener('click', () => stepSuit(1));
  dom.mobilePrevBtn.addEventListener('click', () => stepSuit(-1));
  if (dom.swipeRackBtn) {
    dom.swipeRackBtn.addEventListener('click', () => stepSuit(1));
  }
  dom.mobileNextBtn.addEventListener('click', () => stepSuit(1));

  dom.viewDetailsBtn.addEventListener('click', openDetailMode);
  dom.backToRackBtn.addEventListener('click', closeDetailMode);

  dom.quickAddBagBtn.addEventListener('click', () => {
    addToBag(state.activeIndex, state.selectedSize);
  });

  dom.detailAddBagBtn.addEventListener('click', () => {
    addToBag(state.activeIndex, state.selectedSize);
  });

  // Size Selector
  dom.detailSizeGrid.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedSize = btn.dataset.size;
      dom.detailSizeGrid.querySelectorAll('.size-btn').forEach((b) => {
        b.classList.toggle('is-selected', b.dataset.size === state.selectedSize);
      });
      dom.selectedSizeReadout.textContent = `Size ${state.selectedSize}`;
    });
  });

  // Mouse Wheel Scroll on Diagonal Rack (debounced like ORZR showcase video)
  dom.rackStage.addEventListener(
    'wheel',
    (e) => {
      if (state.activeView !== 'rack' || state.isDetailOpen) return;
      const dominantDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(dominantDelta) < 10) return;

      e.preventDefault();
      if (state.wheelLocked) return;

      state.wheelLocked = true;
      stepSuit(dominantDelta > 0 ? 1 : -1);
      setTimeout(() => {
        state.wheelLocked = false;
      }, 320);
    },
    { passive: false }
  );

  // Mouse & Touch Drag / Swipe on Rack Stage
  dom.rackStage.addEventListener('pointerdown', (e) => {
    if (state.activeView !== 'rack' || state.isDetailOpen) return;
    if (e.target.closest('.rack-swipe-controls')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    if (state.rackRafId !== null) {
      cancelAnimationFrame(state.rackRafId);
      state.rackRafId = null;
    }

    state.isDragging = true;
    state.dragStartX = e.clientX;
    state.dragDeltaX = 0;
    state.dragStartPos = state.currentPos;
    dom.rackStage.classList.add('is-dragging');
    if (dom.rackStage.setPointerCapture) {
      try {
        dom.rackStage.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors
      }
    }
  });

  dom.rackStage.addEventListener('pointermove', (e) => {
    if (!state.isDragging) return;
    state.dragDeltaX = e.clientX - state.dragStartX;
    const stageW = dom.rackStage.clientWidth || 600;
    const dragSensitivity = Math.max(150, stageW * 0.34);
    const dragProgress = Math.max(-0.95, Math.min(0.95, -state.dragDeltaX / dragSensitivity));
    state.currentPos = state.dragStartPos + dragProgress;
    updateRackGeometry();
  });

  const finishPointerDrag = (e) => {
    if (!state.isDragging) return;
    const dx = state.dragDeltaX;
    state.isDragging = false;
    state.dragDeltaX = 0;
    dom.rackStage.classList.remove('is-dragging');

    if (dom.rackStage.releasePointerCapture && e && e.pointerId !== undefined) {
      try {
        dom.rackStage.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (Math.abs(dx) > 8) {
      state.justDragged = true;
      setTimeout(() => {
        state.justDragged = false;
      }, 90);
    }

    if (Math.abs(dx) > 36) {
      stepSuit(dx < 0 ? 1 : -1);
    } else {
      startRackAnimation();
    }
  };

  dom.rackStage.addEventListener('pointerup', finishPointerDrag);
  dom.rackStage.addEventListener('pointercancel', finishPointerDrag);

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      closeMenu();
      closeBag();
      if (state.isDetailOpen) closeDetailMode();
      return;
    }

    if (!dom.searchOverlay.hidden || !dom.menuOverlay.hidden || !dom.bagOverlay.hidden) return;
    if (state.activeView !== 'rack') return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepSuit(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepSuit(-1);
    }
  });

  // Archive Filters & Inspector
  dom.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.archiveFilter = tab.dataset.filter;
      dom.filterTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      state.inspectorProductIndex = null;
      renderArchiveGrid();
    });
  });

  dom.inspectorCloseBtn.addEventListener('click', () => {
    state.inspectorProductIndex = null;
    renderArchiveGrid();
  });

  dom.inspectorAddBtn.addEventListener('click', () => {
    if (state.inspectorProductIndex !== null) {
      addToBag(state.inspectorProductIndex, state.selectedSize);
    }
  });

  dom.inspectorRackBtn.addEventListener('click', () => {
    if (state.inspectorProductIndex !== null) {
      state.isDetailOpen = false;
      setActiveIndex(state.inspectorProductIndex);
      switchView('rack');
    }
  });

  // Search Overlay
  dom.searchToggleBtn.addEventListener('click', openSearch);
  dom.searchCloseBtn.addEventListener('click', closeSearch);
  dom.searchOverlay.addEventListener('click', (e) => {
    if (e.target === dom.searchOverlay) closeSearch();
  });
  dom.searchInput.addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  // Menu Overlay
  dom.menuToggleBtn.addEventListener('click', openMenu);
  dom.menuCloseBtn.addEventListener('click', closeMenu);
  dom.menuOverlay.addEventListener('click', (e) => {
    if (e.target === dom.menuOverlay) closeMenu();
  });
  dom.menuNavItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      closeMenu();
      state.isDetailOpen = false;
      switchView(btn.dataset.view);
    });
  });

  // Bag Overlay
  dom.bagToggleBtn.addEventListener('click', openBag);
  dom.bagCloseBtn.addEventListener('click', closeBag);
  dom.bagOverlay.addEventListener('click', (e) => {
    if (e.target === dom.bagOverlay) closeBag();
  });

  // Manual Sheet Sync
  dom.refreshSheetBtn.addEventListener('click', () => {
    fetchProductsFromGoogleSheet(true);
  });

  // Responsive Resize Observer for Diagonal Rack Alignment
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => {
      updateRackGeometry();
    });
    observer.observe(dom.rackStage);
  } else {
    window.addEventListener('resize', updateRackGeometry);
  }
}

function renderAll() {
  buildRackDOM();
  updateRackGeometry();
  updateEditorialPanel();
  updateBagCounters();

  if (state.sheetSyncedAt && dom.sheetSyncStatus) {
    dom.sheetSyncStatus.textContent = `Live Google Sheet catalog synced (${state.products.length} suits loaded at ${state.sheetSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).`;
  }

  if (state.activeView === 'archive') {
    renderArchiveGrid();
  } else if (state.activeView === 'journal') {
    renderJournal();
  }
}

// Boot Application
bindEvents();
renderAll();
fetchProductsFromGoogleSheet(false);
