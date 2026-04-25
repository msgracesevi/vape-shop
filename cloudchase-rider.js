// ── SHARED LOCALSTORAGE KEYS (must match vape-shop.js & admin.js) ──
const LS_ORDERS  = 'cc_orders';
const LS_USERS   = 'cc_users';
const LS_RIDER   = 'cc_rider';

// ── RIDER STATE ──
let rider = JSON.parse(localStorage.getItem(LS_RIDER) || 'null');
let isOnline = true;
let activeDelivery = null; // the order currently being delivered
let completedDeliveries = []; // this session's completed orders
let currentSheetOrder = null;
let deliveryStep = 0; // 0=Accepted,1=Picked Up,2=On the Way,3=Delivered

// ── LOGIN ──
function riderLogin() {
  const name  = document.getElementById('rider-name').value.trim();
  const phone = document.getElementById('rider-phone').value.trim();
  const plate = document.getElementById('rider-plate').value.trim();
  if (!name) { showToast('Please enter your name', 'error'); return; }
  rider = { name, phone: phone || '—', plate: plate || '—', since: new Date().toISOString() };
  localStorage.setItem(LS_RIDER, JSON.stringify(rider));
  bootApp();
}

function bootApp() {
  document.getElementById('login-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');
  const initials = rider.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
  document.getElementById('rider-avatar').textContent = initials;
  document.getElementById('rider-name-display').textContent = rider.name;
  refreshQueue();
  renderActive();
  renderHistory();
  renderEarnings();
  startPolling();
}

// ── GET ORDERS FROM LOCALSTORAGE (live shop orders) ──
function getShopOrders() {
  try {
    const raw = localStorage.getItem(LS_ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch(e) { return []; }
}

// ── ORDERS AVAILABLE TO RIDER: shipped status from shop/admin ──
function getQueueOrders() {
  const all = getShopOrders();
  // Rider sees: orders that admin has marked "shipped" (out for delivery) or "processing"
  // and aren't already being delivered by this rider
  const activeId = activeDelivery ? activeDelivery.id : null;
  return all.filter(o =>
    (o.status === 'shipped' || o.status === 'processing') &&
    o.id !== activeId &&
    !completedDeliveries.find(c => c.id === o.id)
  );
}

// ── REFRESH QUEUE UI ──
function refreshQueue() {
  const list = document.getElementById('queue-list');
  const empty = document.getElementById('queue-empty');
  const offlineNotice = document.getElementById('offline-notice');
  const badge = document.getElementById('queue-badge');

  if (!isOnline) {
    list.innerHTML = '';
    offlineNotice.classList.remove('hidden');
    empty.classList.add('hidden');
    badge.classList.remove('show');
    return;
  }

  offlineNotice.classList.add('hidden');
  const orders = getQueueOrders();

  // Update badge
  if (orders.length > 0) {
    badge.textContent = orders.length;
    badge.classList.add('show');
  } else {
    badge.classList.remove('show');
  }

  if (!orders.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.innerHTML = orders.map(o => buildOrderCard(o)).join('');
}

function buildOrderCard(o) {
  const shipping = o.shipping || {};
  const fullName = [shipping.fname, shipping.lname].filter(Boolean).join(' ') || 'Customer';
  const address  = [shipping.address, shipping.city].filter(Boolean).join(', ') || '—';
  const payment  = (o.payment || 'cod').toUpperCase();
  const time     = o.date ? formatTime(o.date) : '—';
  const isCod    = payment === 'COD';

  const itemsHTML = (o.items || []).slice(0, 4).map(it =>
    `<span class="item-tag"><span class="qty">×${it.qty}</span> ${it.name}</span>`
  ).join('') + (o.items && o.items.length > 4 ? `<span class="item-tag">+${o.items.length - 4} more</span>` : '');

  return `
  <div class="order-card" id="card-${o.id}">
    <div class="order-card-header">
      <div class="order-id-row">
        <span class="order-card-id">#${o.id}</span>
        <span class="order-time-badge">${time}</span>
      </div>
      <span class="status-pill ${o.status}">${capitalize(o.status)}</span>
    </div>
    <div class="order-card-body">
      <div class="order-address">
        <span class="addr-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </span>
        <div>
          <div class="addr-name">${fullName}</div>
          <div class="addr-text">${address}</div>
        </div>
      </div>
      <div class="order-meta">
        <div class="order-meta-item">
          <span class="icon">💰</span>
          <span class="val">₱${(o.total||0).toLocaleString()}</span>
        </div>
        <div class="order-meta-item">
          <span class="icon">📦</span>
          <span class="val">${(o.items||[]).length} item${(o.items||[]).length !== 1 ? 's' : ''}</span>
        </div>
        <div class="order-meta-item">
          ${isCod
            ? `<span class="cod-badge">COD</span>`
            : `<span class="gcash-badge">${payment}</span>`}
        </div>
      </div>
    </div>
    <div class="order-card-items">${itemsHTML}</div>
    <div class="order-card-footer">
      <div>
        <div class="order-total">₱${(o.total||0).toLocaleString()}</div>
        <div class="order-pay-method">${isCod ? '⚠ Collect cash on delivery' : '✓ Pre-paid'}</div>
      </div>
      <div class="card-actions">
        <button class="btn btn-ghost btn-sm" onclick="openOrderSheet('${o.id}')">Details</button>
        <button class="btn btn-primary btn-sm" onclick="acceptOrder('${o.id}')">Accept →</button>
      </div>
    </div>
  </div>`;
}

// ── ACCEPT ORDER ──
function acceptOrder(orderId) {
  if (activeDelivery) {
    showToast('Finish your current delivery first!', 'warn');
    return;
  }
  const all = getShopOrders();
  const order = all.find(o => o.id === orderId);
  if (!order) { showToast('Order not found', 'error'); return; }

  activeDelivery = { ...order, acceptedAt: new Date().toISOString() };
  deliveryStep = 0;

  closeSheet();
  switchTab('active');
  refreshQueue();
  renderActive();
  showToast(`Order #${orderId} accepted! 🛵`, 'success');
}

// ── RENDER ACTIVE DELIVERY ──
function renderActive() {
  const wrap = document.getElementById('active-delivery-wrap');
  const noActive = document.getElementById('no-active');

  if (!activeDelivery) {
    wrap.innerHTML = '';
    noActive.classList.remove('hidden');
    return;
  }

  noActive.classList.add('hidden');
  const o = activeDelivery;
  const shipping = o.shipping || {};
  const fullName = [shipping.fname, shipping.lname].filter(Boolean).join(' ') || 'Customer';
  const address  = [shipping.address, shipping.city].filter(Boolean).join(', ') || '—';
  const phone    = shipping.phone || '—';
  const payment  = (o.payment || 'cod').toUpperCase();
  const isCod    = payment === 'COD';

  const steps = ['Accepted', 'Picked Up', 'On the Way', 'Delivered'];
  const stepsHTML = steps.map((label, i) => {
    const isDone    = i < deliveryStep;
    const isCurrent = i === deliveryStep;
    const lineAfter = i < steps.length - 1;
    return `
      <div class="progress-step">
        <div class="step-dot ${isDone ? 'done' : isCurrent ? 'current' : ''}">
          ${isDone ? '✓' : i + 1}
        </div>
        <span class="step-label ${isDone ? 'done' : isCurrent ? 'current' : ''}">${label}</span>
      </div>
      ${lineAfter ? `<div class="progress-line ${isDone ? 'done' : ''}"></div>` : ''}
    `;
  }).join('');

  const itemsHTML = (o.items || []).map(it =>
    `<div class="active-item">
      <span class="active-item-name">${it.emoji || '📦'} ${it.name} ×${it.qty}</span>
      <span class="active-item-price">₱${(it.price * it.qty).toLocaleString()}</span>
    </div>`
  ).join('');

  const nextStep = deliveryStep < 3 ? steps[deliveryStep + 1] : null;
  const nextLabel = ['Confirm Pickup', 'Start Delivery', 'Mark Delivered'][deliveryStep] || '';

  wrap.innerHTML = `
  <div class="active-card">
    <div class="active-card-top">
      <div class="active-pulse"></div>
      <span class="active-label">ACTIVE DELIVERY</span>
      <span class="active-order-id">#${o.id}</span>
    </div>

    <div class="active-progress">
      <div class="progress-steps">${stepsHTML}</div>
    </div>

    <div class="active-info">
      <div class="active-info-row">
        <span class="ai-icon">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </span>
        <div>
          <div class="ai-label">CUSTOMER</div>
          <div class="ai-val"><strong>${fullName}</strong></div>
        </div>
      </div>
      <div class="active-info-row">
        <span class="ai-icon">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </span>
        <div>
          <div class="ai-label">DELIVER TO</div>
          <div class="ai-val">${address}</div>
        </div>
      </div>
      <div class="active-info-row">
        <span class="ai-icon">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 9.86 19.79 19.79 0 0 1 1.61 1.2 2 2 0 0 1 3.6 0h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.1A16 16 0 0 0 16 16.09l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 24 17z"/></svg>
        </span>
        <div>
          <div class="ai-label">CONTACT</div>
          <div class="ai-val">${phone}</div>
        </div>
      </div>
      <div class="active-info-row">
        <span class="ai-icon">💳</span>
        <div>
          <div class="ai-label">PAYMENT</div>
          <div class="ai-val">
            ${isCod
              ? `<span class="cod-badge">COD</span> <span style="color:var(--warn);font-size:12px;margin-left:4px">Collect ₱${(o.total||0).toLocaleString()}</span>`
              : `<span class="gcash-badge">${payment}</span> <span style="color:var(--accent);font-size:12px;margin-left:4px">Pre-paid ✓</span>`}
          </div>
        </div>
      </div>
    </div>

    <div style="padding:4px 16px 6px; font-family:var(--mono); font-size:10px; letter-spacing:0.08em; color:var(--text3);">ORDER ITEMS</div>
    <div class="active-items-list">${itemsHTML}</div>

    <div class="active-total-row">
      <span class="at-label">TOTAL</span>
      <span class="at-val">₱${(o.total||0).toLocaleString()}</span>
    </div>

    <div class="active-actions">
      ${deliveryStep < 3 ? `
        <button class="btn btn-primary btn-full" onclick="advanceStep()">
          ${nextLabel} →
        </button>` : ''}
      ${deliveryStep === 3 ? `
        <button class="btn btn-primary btn-full" onclick="confirmDelivered()">
          ✓ Confirm Delivered
        </button>` : ''}
      <button class="btn btn-outline btn-full" onclick="cancelActiveDelivery()">
        Cancel Delivery
      </button>
    </div>
  </div>`;
}

function advanceStep() {
  if (deliveryStep < 3) {
    deliveryStep++;
    renderActive();
    const msgs = ['Pickup confirmed! 🏪', 'On the way! 🛵', 'Almost there!'];
    showToast(msgs[deliveryStep - 1] || '', 'success');
  }
}

function confirmDelivered() {
  if (!activeDelivery) return;
  const o = activeDelivery;

  // Update status in localStorage → admin and vape-shop see it
  updateOrderStatus(o.id, 'delivered');

  // Record completion
  const completed = {
    ...o,
    completedAt: new Date().toISOString(),
    riderEarning: calculateEarning(o.total)
  };
  completedDeliveries.unshift(completed);

  // Reset active
  activeDelivery = null;
  deliveryStep = 0;

  renderActive();
  renderHistory();
  renderEarnings();
  refreshQueue();
  updateEarningsChip();

  showToast(`Delivered! +₱${calculateEarning(o.total)} earned 🎉`, 'success');
  switchTab('history');
}

function cancelActiveDelivery() {
  if (!confirm('Cancel this delivery?')) return;
  activeDelivery = null;
  deliveryStep = 0;
  renderActive();
  refreshQueue();
  switchTab('queue');
  showToast('Delivery cancelled');
}

// ── EARNINGS ──
const DELIVERY_FEE = 50; // rider earns ₱50 per delivery
const BONUS_THRESHOLD = 1500; // bonus ₱10 on orders over ₱1500

function calculateEarning(orderTotal) {
  return DELIVERY_FEE + (orderTotal >= BONUS_THRESHOLD ? 10 : 0);
}

function renderHistory() {
  const list  = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');
  const countEl = document.getElementById('history-count');

  countEl.textContent = `${completedDeliveries.length} deliveries`;

  if (!completedDeliveries.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.innerHTML = completedDeliveries.map(o => {
    const shipping = o.shipping || {};
    const fullName = [shipping.fname, shipping.lname].filter(Boolean).join(' ') || 'Customer';
    const address  = [shipping.address, shipping.city].filter(Boolean).join(', ') || '—';
    const time = o.completedAt ? formatTime(o.completedAt) : '—';
    const earning = o.riderEarning || DELIVERY_FEE;
    return `
    <div class="history-card">
      <div class="history-row">
        <span class="history-id">#${o.id}</span>
        <span class="history-earn">+₱${earning}</span>
      </div>
      <div class="history-row" style="margin-bottom:0">
        <span style="font-size:13px;color:var(--text2)">${fullName} · ${address}</span>
        <span class="history-total">₱${(o.total||0).toLocaleString()}</span>
      </div>
      <div class="history-meta" style="margin-top:6px">
        <span>Delivered ${time}</span>
        <span>${(o.payment||'COD').toUpperCase()}</span>
        <span class="status-pill delivered" style="padding:1px 7px;font-size:10px">Delivered</span>
      </div>
    </div>`;
  }).join('');
}

function renderEarnings() {
  const todayStr = new Date().toDateString();
  const weekAgo  = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);

  const todayDeliveries = completedDeliveries.filter(o => {
    try { return new Date(o.completedAt).toDateString() === todayStr; } catch(e) { return false; }
  });
  const weekDeliveries = completedDeliveries.filter(o => {
    try { return new Date(o.completedAt) >= weekAgo; } catch(e) { return false; }
  });

  const todayEarn = todayDeliveries.reduce((s, o) => s + (o.riderEarning || DELIVERY_FEE), 0);
  const weekEarn  = weekDeliveries.reduce((s, o) => s + (o.riderEarning || DELIVERY_FEE), 0);
  const total     = completedDeliveries.length;
  const avg       = total ? Math.round(completedDeliveries.reduce((s, o) => s + (o.riderEarning || DELIVERY_FEE), 0) / total) : 0;

  document.getElementById('earn-today').textContent = `₱${todayEarn}`;
  document.getElementById('earn-week').textContent  = `₱${weekEarn}`;
  document.getElementById('earn-trips').textContent = total;
  document.getElementById('earn-avg').textContent   = `₱${avg}`;

  const breakdown = document.getElementById('earnings-breakdown');
  const bEmpty    = document.getElementById('earnings-empty');

  if (!completedDeliveries.length) {
    breakdown.innerHTML = '';
    bEmpty.classList.remove('hidden');
    return;
  }

  bEmpty.classList.add('hidden');
  breakdown.innerHTML = completedDeliveries.map(o => {
    const earning = o.riderEarning || DELIVERY_FEE;
    const bonus   = earning > DELIVERY_FEE;
    const time    = o.completedAt ? formatTime(o.completedAt) : '—';
    return `
    <div class="earn-breakdown-item">
      <div class="ebi-left">
        <span class="ebi-id">#${o.id}</span>
        <span class="ebi-meta">${time} · ${(o.payment||'COD').toUpperCase()} · ₱${(o.total||0).toLocaleString()}</span>
      </div>
      <div style="text-align:right">
        <div class="ebi-earn">+₱${earning}</div>
        ${bonus ? `<div style="font-size:10px;color:var(--warn);font-family:var(--mono)">+₱10 bonus</div>` : ''}
      </div>
    </div>`;
  }).join('');
}

function updateEarningsChip() {
  const todayStr = new Date().toDateString();
  const todayEarn = completedDeliveries
    .filter(o => { try { return new Date(o.completedAt).toDateString() === todayStr; } catch(e) { return false; } })
    .reduce((s, o) => s + (o.riderEarning || DELIVERY_FEE), 0);
  document.getElementById('earnings-chip').textContent = `₱${todayEarn} today`;
}

// ── SYNC: write status back to localStorage ──
function updateOrderStatus(orderId, newStatus) {
  try {
    const orders = getShopOrders();
    const match  = orders.find(o => o.id === orderId);
    if (match) {
      match.status = newStatus;
      localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
    }
  } catch(e) {}
}

// ── ORDER DETAIL SHEET ──
function openOrderSheet(orderId) {
  const all   = getShopOrders();
  const order = all.find(o => o.id === orderId);
  if (!order) return;
  currentSheetOrder = order;

  const shipping = order.shipping || {};
  const fullName = [shipping.fname, shipping.lname].filter(Boolean).join(' ') || 'Customer';
  const address  = [shipping.address, shipping.city].filter(Boolean).join(', ') || '—';
  const phone    = shipping.phone || '—';
  const email    = shipping.email || order.userEmail || '—';
  const payment  = (order.payment || 'cod').toUpperCase();
  const isCod    = payment === 'COD';
  const time     = order.date ? new Date(order.date).toLocaleString('en-PH') : '—';

  document.getElementById('sheet-order-id').textContent = '#' + order.id;
  document.getElementById('sheet-order-time').textContent = time;

  document.getElementById('sheet-body').innerHTML = `
    <div class="sheet-section">
      <div class="sheet-section-title">Customer</div>
      <div class="sheet-row"><span class="label">Name</span><span class="val">${fullName}</span></div>
      <div class="sheet-row"><span class="label">Phone</span><span class="val">${phone}</span></div>
      <div class="sheet-row"><span class="label">Email</span><span class="val" style="font-size:12px">${email}</span></div>
    </div>
    <div class="sheet-section">
      <div class="sheet-section-title">Delivery Address</div>
      <div class="sheet-row"><span class="val" style="color:var(--text)">${address}</span></div>
    </div>
    <div class="sheet-section">
      <div class="sheet-section-title">Order Items</div>
      ${(order.items || []).map(it =>
        `<div class="sheet-row">
          <span class="label">${it.emoji||'📦'} ${it.name} ×${it.qty}</span>
          <span class="val">₱${(it.price * it.qty).toLocaleString()}</span>
        </div>`
      ).join('')}
      <div class="sheet-total-row">
        <span class="sheet-total-label">TOTAL</span>
        <span class="sheet-total-val">₱${(order.total||0).toLocaleString()}</span>
      </div>
    </div>
    <div class="sheet-section">
      <div class="sheet-section-title">Payment</div>
      <div class="sheet-row">
        <span class="label">Method</span>
        <span class="val">${isCod
          ? `<span class="cod-badge">COD</span>`
          : `<span class="gcash-badge">${payment}</span>`}</span>
      </div>
      ${isCod ? `<div class="sheet-row"><span class="label" style="color:var(--warn)">⚠ Collect from customer</span><span class="val" style="color:var(--warn)">₱${(order.total||0).toLocaleString()}</span></div>` : ''}
    </div>`;

  // Actions
  const isActive = activeDelivery && activeDelivery.id === order.id;
  const isAlreadyAccepted = !!activeDelivery;
  document.getElementById('sheet-actions').innerHTML = `
    ${!isActive && !isAlreadyAccepted ? `<button class="btn btn-primary btn-full" onclick="acceptOrder('${order.id}');closeSheet()">Accept This Order →</button>` : ''}
    ${isActive ? `<button class="btn btn-outline btn-full" onclick="switchTab('active');closeSheet()">View Active Delivery →</button>` : ''}
    ${isAlreadyAccepted && !isActive ? `<div style="font-size:12px;color:var(--text3);text-align:center;padding:4px">Finish your current delivery to accept a new one.</div>` : ''}
    <button class="btn btn-ghost btn-full" onclick="closeSheet()">Close</button>
  `;

  document.getElementById('sheet-overlay').classList.remove('hidden');
  document.getElementById('order-sheet').classList.add('open');
}

function closeSheet() {
  document.getElementById('sheet-overlay').classList.add('hidden');
  document.getElementById('order-sheet').classList.remove('open');
  currentSheetOrder = null;
}

// ── ONLINE / OFFLINE TOGGLE ──
function toggleStatus() {
  isOnline = !isOnline;
  const statusLabel = document.getElementById('rider-status-label');
  const toggleBtn   = document.getElementById('toggle-btn');
  if (isOnline) {
    statusLabel.textContent = '● ONLINE';
    statusLabel.classList.remove('offline');
    toggleBtn.textContent = 'Go Offline';
    showToast("You're online! Ready to deliver 🛵", 'success');
  } else {
    statusLabel.textContent = '○ OFFLINE';
    statusLabel.classList.add('offline');
    toggleBtn.textContent = 'Go Online';
    showToast("You're offline");
  }
  refreshQueue();
}

// ── TAB SWITCHING ──
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  document.getElementById('panel-' + name).classList.add('active');
}

// ── REAL-TIME SYNC ──
window.addEventListener('storage', function(e) {
  if (e.key === LS_ORDERS) {
    refreshQueue();
    showToast('New orders updated from shop', 'success');
  }
});

function startPolling() {
  setInterval(() => {
    refreshQueue();
  }, 5000);
}

// ── HELPERS ──
function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  } catch(e) { return iso || '—'; }
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function showToast(msg, type = '') {
  const container = document.getElementById('toast');
  const el = document.createElement('div');
  el.className = 'toast-msg' + (type ? ' ' + type : '');
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

// ── INIT: auto-login if rider session exists ──
if (rider) {
  bootApp();
}