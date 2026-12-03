(() => {
  'use strict';

  ['heroVideo', 'menuBurgerVideo'].forEach((id) => {
    const vid = document.getElementById(id);
    if (vid) {
      vid.muted = true;
      vid.volume = 0;
    }
  });

  // =====================================================
  // Mobile Menu Toggle & Active Nav Pill
  // =====================================================
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

  mobileToggle?.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', String(open));
  });

  function setActiveNav(href) {
    navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === href));
    mobileLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === href));
  }

  [...navLinks, ...mobileLinks].forEach((link) => {
    link.addEventListener('click', () => {
      setActiveNav(link.getAttribute('href'));
      mobileMenu?.classList.remove('is-open');
      mobileToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll-spy for active pill
  const sections = ['#home', '#menu', '#story', '#combos', '#offers', '#contact']
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 180;
    let current = '#home';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) current = `#${sec.id}`;
    });
    setActiveNav(current);
  }, { passive: true });

  // =====================================================
  // Scroll Reveal for Editorial Featured Offers
  // =====================================================
  const revealEls = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // =====================================================
  // Interactive Order Bag / Cart Drawer
  // =====================================================
  const bagBtn = document.getElementById('bagBtn');
  const bagCount = document.getElementById('bagCount');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  const toastEl = document.getElementById('toast');

  const cart = new Map();
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2200);
  }

  function renderCart() {
    let totalCount = 0;
    let subtotal = 0;

    cart.forEach((item) => {
      totalCount += item.qty;
      subtotal += item.price * item.qty;
    });

    if (bagCount) bagCount.textContent = String(totalCount);
    if (cartSubtotalEl) cartSubtotalEl.textContent = `৳${Math.round(subtotal)}`;

    if (!cartItemsEl) return;
    if (cart.size === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your bag is empty. Add a featured combo or pizza to begin.</p>';
      return;
    }

    cartItemsEl.innerHTML = '';
    cart.forEach((item, name) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item-meta">
          <strong>${name}</strong>
          <span>৳${Math.round(item.price * item.qty)}</span>
        </div>
        <div class="cart-qty">
          <button class="qty-btn" data-act="dec" type="button" aria-label="Decrease quantity">&minus;</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-act="inc" type="button" aria-label="Increase quantity">+</button>
        </div>
      `;
      row.querySelector('[data-act="dec"]').addEventListener('click', () => {
        if (item.qty > 1) item.qty -= 1;
        else cart.delete(name);
        renderCart();
      });
      row.querySelector('[data-act="inc"]').addEventListener('click', () => {
        item.qty += 1;
        renderCart();
      });
      cartItemsEl.appendChild(row);
    });
  }

  function openCart() {
    cartDrawer?.classList.add('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    cartDrawer?.classList.remove('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'true');
  }

  bagBtn?.addEventListener('click', openCart);
  cartClose?.addEventListener('click', closeCart);

  document.querySelectorAll('.add-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      if (!name || Number.isNaN(price)) return;

      if (cart.has(name)) {
        cart.get(name).qty += 1;
      } else {
        cart.set(name, { price, qty: 1 });
      }
      renderCart();
      showToast(`${name} added to bag`);
    });
  });

  placeOrderBtn?.addEventListener('click', () => {
    if (cart.size === 0) {
      showToast('Add an item to your bag first');
      return;
    }
    cart.clear();
    renderCart();
    cartItemsEl.innerHTML = `
      <div class="cart-item">
        <div class="cart-item-meta">
          <strong>Order Confirmed!</strong>
          <span>Your burgers just hit the 550&deg;F cast iron.</span>
        </div>
      </div>
    `;
    showToast('Order placed! Preparing fresh.');
  });

  // =====================================================
  // Product Details Modal & View All Links
  // =====================================================
  const productModalBackdrop = document.getElementById('productModalBackdrop');
  const pmCloseBtn = document.getElementById('pmCloseBtn');
  const pmImg = document.getElementById('pmImg');
  const pmCategory = document.getElementById('pmCategory');
  const pmTitle = document.getElementById('pmTitle');
  const pmDesc = document.getElementById('pmDesc');
  const pmPrice = document.getElementById('pmPrice');
  const pmDec = document.getElementById('pmDec');
  const pmInc = document.getElementById('pmInc');
  const pmQtyVal = document.getElementById('pmQtyVal');
  const pmAddCartBtn = document.getElementById('pmAddCartBtn');

  let activeProduct = null;
  let activeQty = 1;

  function openProductModal(row) {
    const name = row.dataset.name;
    const price = parseFloat(row.dataset.price);
    const cat = row.dataset.cat;
    const img = row.dataset.img;
    const desc = row.dataset.desc;
    if (!name || Number.isNaN(price)) return;

    activeProduct = { name, price };
    activeQty = 1;
    if (pmImg) { pmImg.src = img; pmImg.alt = name; }
    if (pmCategory) pmCategory.textContent = cat;
    if (pmTitle) pmTitle.textContent = name;
    if (pmDesc) pmDesc.textContent = desc;
    if (pmPrice) pmPrice.textContent = `৳${price}`;
    if (pmQtyVal) pmQtyVal.textContent = '1';

    productModalBackdrop?.classList.add('is-open');
    productModalBackdrop?.setAttribute('aria-hidden', 'false');
  }

  function closeProductModal() {
    productModalBackdrop?.classList.remove('is-open');
    productModalBackdrop?.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.menu-row').forEach((row) => {
    row.addEventListener('click', () => openProductModal(row));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProductModal(row);
      }
    });
  });

  document.querySelectorAll('.view-all-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      const catRow = btn.closest('.menu-category-row');
      const firstItem = catRow?.querySelector('.menu-row');
      if (firstItem) openProductModal(firstItem);
    });
  });

  pmCloseBtn?.addEventListener('click', closeProductModal);
  productModalBackdrop?.addEventListener('click', (e) => {
    if (e.target === productModalBackdrop) closeProductModal();
  });

  pmDec?.addEventListener('click', () => {
    if (activeQty > 1) {
      activeQty -= 1;
      if (pmQtyVal) pmQtyVal.textContent = String(activeQty);
    }
  });

  pmInc?.addEventListener('click', () => {
    activeQty += 1;
    if (pmQtyVal) pmQtyVal.textContent = String(activeQty);
  });

  pmAddCartBtn?.addEventListener('click', () => {
    if (!activeProduct) return;
    if (cart.has(activeProduct.name)) {
      cart.get(activeProduct.name).qty += activeQty;
    } else {
      cart.set(activeProduct.name, { price: activeProduct.price, qty: activeQty });
    }
    renderCart();
    closeProductModal();
    openCart();
    showToast(`${activeProduct.name} added to bag`);
  });
})();
