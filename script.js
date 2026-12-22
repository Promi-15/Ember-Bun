(() => {
  'use strict';

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  window.addEventListener('load', () => window.scrollTo(0, 0));

  ['heroVideo', 'menuBurgerVideo', 'menuFriesVideo', 'menuShawarmaVideo'].forEach((id) => {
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

  // =====================================================
  // Live User Location & OSRM Delivery Distance Map
  // =====================================================
  const liveMapEl = document.getElementById('live-map');
  if (liveMapEl && typeof L !== 'undefined') {
    const kitchenCoords = [23.7937, 90.4043];
    const statusTitle = document.getElementById('status-title');
    const statusSubtitle = document.getElementById('status-subtitle');
    const liveDot = document.getElementById('live-dot');
    const locationInput = document.getElementById('location-input');
    const searchBtn = document.getElementById('search-btn');
    const gpsBtn = document.getElementById('gps-btn');
    const directionsBtn = document.getElementById('directions-btn');

    const map = L.map('live-map', {
      center: kitchenCoords,
      zoom: 14,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const kitchenIcon = L.divIcon({
      className: '',
      html: `
        <div class="kitchen-pin-wrapper">
          <div class="kitchen-label">EMBER &amp; BUN &bull; Flagship Kitchen</div>
          <div class="pin-pulse"></div>
          <div class="pin-dot"></div>
        </div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
    L.marker(kitchenCoords, { icon: kitchenIcon }).addTo(map);

    let userMarker = null;
    let routeGlowLine = null;
    let routeDashLine = null;
    let bikeMarker = null;
    let animFrame = null;

    const userIcon = L.divIcon({
      className: '',
      html: `<div class="user-pin-dot"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });

    const bikeIcon = L.divIcon({
      className: '',
      html: `
        <div class="bike-marker">
          <svg width="16" height="16" fill="none" stroke="#F5B841" stroke-width="2" viewBox="0 0 24 24">
            <circle cx="5.5" cy="17.5" r="2.8" />
            <circle cx="18.5" cy="17.5" r="2.8" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 6h2l1.5 6.5M5.5 17.5l3-6.5h6l-2 6.5M8.5 11L7 8H5" />
          </svg>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    function startBikeAnimation(path) {
      if (path.length < 2) return;
      bikeMarker = L.marker(path[0], { icon: bikeIcon }).addTo(map);

      let i = 0;
      let progress = 0;
      const stepSpeed = 0.22;

      function move() {
        const start = path[i];
        const end = path[i + 1];
        const lat = start[0] + (end[0] - start[0]) * progress;
        const lng = start[1] + (end[1] - start[1]) * progress;
        bikeMarker.setLatLng([lat, lng]);

        progress += stepSpeed;
        if (progress >= 1) {
          progress = 0;
          i++;
          if (i >= path.length - 1) i = 0;
        }
        animFrame = requestAnimationFrame(move);
      }
      move();
    }

    async function setUserLocation(lat, lng, labelText = '') {
      localStorage.setItem('ember_user_location', JSON.stringify({ lat, lng, labelText }));

      if (directionsBtn) {
        directionsBtn.href = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${kitchenCoords[0]},${kitchenCoords[1]}`;
      }

      if (userMarker) {
        userMarker.setLatLng([lat, lng]);
      } else {
        userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map);
      }

      if (statusTitle) statusTitle.textContent = 'Calculating Route...';
      if (statusSubtitle) statusSubtitle.textContent = 'Finding fastest path from kitchen';
      if (liveDot) liveDot.className = 'rider-live-dot rider-live-dot--amber';

      if (routeGlowLine) map.removeLayer(routeGlowLine);
      if (routeDashLine) map.removeLayer(routeDashLine);
      if (bikeMarker) map.removeLayer(bikeMarker);
      if (animFrame) cancelAnimationFrame(animFrame);

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${kitchenCoords[1]},${kitchenCoords[0]};${lng},${lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();

        if (!data.routes || data.routes.length === 0) throw new Error('No route found');

        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(([cLng, cLat]) => [cLat, cLng]);
        const distanceKm = (route.distance / 1000).toFixed(2);
        const durationMins = Math.max(5, Math.round(route.duration / 60) + 10);

        routeGlowLine = L.polyline(coords, { color: '#F5B841', weight: 8, opacity: 0.18 }).addTo(map);
        routeDashLine = L.polyline(coords, { color: '#F5B841', weight: 3, opacity: 0.95, dashArray: '6, 8' }).addTo(map);

        map.fitBounds(routeDashLine.getBounds(), { padding: [55, 55] });

        if (liveDot) liveDot.className = 'rider-live-dot';
        if (statusTitle) statusTitle.textContent = `${distanceKm} km from Kitchen`;
        if (statusSubtitle) statusSubtitle.textContent = `Est. delivery ~${durationMins} mins${labelText ? ' • ' + labelText : ''}`;

        startBikeAnimation(coords);
      } catch (err) {
        if (statusTitle) statusTitle.textContent = 'Route unavailable';
        if (statusSubtitle) statusSubtitle.textContent = 'Try picking another location nearby';
        if (liveDot) liveDot.className = 'rider-live-dot rider-live-dot--error';
      }
    }

    async function searchAddress() {
      const query = locationInput?.value.trim();
      if (!query) return;

      if (searchBtn) searchBtn.textContent = '...';
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        const results = await res.json();
        if (results.length > 0) {
          const { lat, lon, display_name } = results[0];
          const shortName = display_name.split(',')[0];
          setUserLocation(parseFloat(lat), parseFloat(lon), shortName);
        } else {
          if (statusTitle) statusTitle.textContent = 'Address not found';
          if (statusSubtitle) statusSubtitle.textContent = 'Try adding area name (e.g. Banani, Dhaka)';
        }
      } catch (e) {
        if (statusTitle) statusTitle.textContent = 'Search error';
        if (statusSubtitle) statusSubtitle.textContent = 'Please try again';
      } finally {
        if (searchBtn) searchBtn.textContent = 'Find';
      }
    }

    searchBtn?.addEventListener('click', searchAddress);
    locationInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') searchAddress();
    });

    gpsBtn?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser');
        return;
      }
      if (statusTitle) statusTitle.textContent = 'Detecting GPS...';
      if (statusSubtitle) statusSubtitle.textContent = 'Allow location access in browser';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (locationInput) locationInput.value = 'My Current Location';
          setUserLocation(pos.coords.latitude, pos.coords.longitude, 'Your GPS');
        },
        () => {
          if (statusTitle) statusTitle.textContent = 'Location permission denied';
          if (statusSubtitle) statusSubtitle.textContent = 'Search your address or click map instead';
        }
      );
    });

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      if (locationInput) locationInput.value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      setUserLocation(lat, lng, 'Pinned Spot');
    });

    const saved = localStorage.getItem('ember_user_location');
    if (saved) {
      try {
        const { lat, lng, labelText } = JSON.parse(saved);
        if (locationInput) locationInput.value = labelText || '';
        setUserLocation(lat, lng, labelText);
      } catch {}
    }
  }
})();
