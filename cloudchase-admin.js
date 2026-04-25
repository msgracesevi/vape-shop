// ── SHARED STORAGE KEYS (must match vape-shop.js) ──
const LS_ORDERS   = 'cc_orders';
const LS_USERS    = 'cc_users';

// ── DEMO ORDERS (fallback if localStorage empty) ──
const DEMO_ORDERS = [
  { id:'CC-001247', customer:'Juan Dela Cruz', email:'juan@email.com', phone:'+63 912 345 6789', address:'Bulua, CDO', date:'2025-04-25 09:14', items:[{name:'SMOK RPM 5 Pro',qty:1,price:2800},{name:'Naked 100 Lava Flow 60ml',qty:2,price:450}], total:3700, payment:'GCash', status:'pending', userEmail:'juan@email.com' },
  { id:'CC-001246', customer:'Maria Santos',   email:'maria@email.com', phone:'+63 917 234 5678', address:'Lapasan, CDO', date:'2025-04-25 08:30', items:[{name:'Vaporesso XROS 3',qty:1,price:1850}], total:1900, payment:'COD', status:'processing', userEmail:'maria@email.com' },
  { id:'CC-001245', customer:'Carlo Reyes',    email:'carlo@email.com', phone:'+63 918 345 6780', address:'Divisoria, CDO', date:'2025-04-24 17:45', items:[{name:'Lost Mary BM600 x5',qty:5,price:280}], total:1450, payment:'Maya', status:'shipped', userEmail:'carlo@email.com' },
  { id:'CC-001244', customer:'Ana Lim',        email:'ana@email.com', phone:'+63 919 456 7891', address:'Carmen, CDO', date:'2025-04-24 14:22', items:[{name:'Vuse Alto Pods x3',qty:3,price:320}], total:1010, payment:'GCash', status:'delivered', userEmail:'ana@email.com' },
  { id:'CC-001243', customer:'Rico Fernandez', email:'rico@email.com', phone:'+63 920 567 8902', address:'Macasandig, CDO', date:'2025-04-24 11:05', items:[{name:'Smok Nord 5',qty:1,price:2200},{name:'Smok RPM Coil x5',qty:1,price:350}], total:2600, payment:'COD', status:'pending', userEmail:'rico@email.com' },
  { id:'CC-001242', customer:'Lea Cruz',       email:'lea@email.com', phone:'+63 921 678 9013', address:'Cogon, CDO', date:'2025-04-23 16:30', items:[{name:'Elf Bar BC5000',qty:2,price:650}], total:1350, payment:'Card', status:'delivered', userEmail:'lea@email.com' },
  { id:'CC-001241', customer:'Ben Torres',     email:'ben@email.com', phone:'+63 922 789 0124', address:'Nazareth, CDO', date:'2025-04-23 10:15', items:[{name:'Voopoo Drag S Pro',qty:1,price:3200}], total:3250, payment:'GCash', status:'cancelled', userEmail:'ben@email.com' },
  { id:'CC-001240', customer:'Jen Villanueva', email:'jen@email.com', phone:'+63 923 890 1235', address:'Puntod, CDO', date:'2025-04-22 09:00', items:[{name:'Uwell Caliburn G3',qty:1,price:1600}], total:1650, payment:'COD', status:'pending', userEmail:'jen@email.com' },
];

const PRODUCTS = [
  { emoji:'💨', name:'SMOK RPM 5 Pro', sku:'DEV-001', cat:'Devices', price:2800, stock:3 },
  { emoji:'💨', name:'Vaporesso XROS 3', sku:'DEV-002', cat:'Devices', price:1850, stock:15 },
  { emoji:'💨', name:'Voopoo Drag S Pro', sku:'DEV-003', cat:'Devices', price:3200, stock:8 },
  { emoji:'🔋', name:'Uwell Caliburn G3', sku:'POD-001', cat:'Pod Systems', price:1600, stock:12 },
  { emoji:'🔋', name:'Vuse Alto', sku:'POD-002', cat:'Pod Systems', price:950, stock:20 },
  { emoji:'🧪', name:'Naked 100 Lava Flow 60ml', sku:'JUI-001', cat:'E-Liquids', price:450, stock:2 },
  { emoji:'🧪', name:'Dinner Lady Lemon Tart 60ml', sku:'JUI-002', cat:'E-Liquids', price:420, stock:18 },
  { emoji:'🔩', name:'Smok RPM Coil x5', sku:'COI-001', cat:'Coils', price:350, stock:30 },
  { emoji:'🔩', name:'Vaporesso GT Core x3', sku:'COI-002', cat:'Coils', price:280, stock:25 },
  { emoji:'🎒', name:'Vape Carry Case', sku:'ACC-001', cat:'Accessories', price:250, stock:14 },
];

const REV_DATA = [3200,4100,2800,5600,3900,4800,4820];
const REV_DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Today'];

// ── LIVE ORDER STATE ──
let ORDERS = [];
let filteredOrders = [];
let currentInvProduct = null;
let lastOrderCount = 0;

// ── LOAD & MERGE ORDERS FROM LOCALSTORAGE ──
function loadOrders() {
  const raw = localStorage.getItem(LS_ORDERS);
  let liveOrders = [];
  if (raw) {
    try { liveOrders = JSON.parse(raw); } catch(e) { liveOrders = []; }
  }

  const normalizedLive = liveOrders.map(o => {
    const shipping = o.shipping || {};
    const fullName = [shipping.fname, shipping.lname].filter(Boolean).join(' ') || o.userEmail || 'Customer';
    return {
      id: o.id,
      customer: fullName,
      email: shipping.email || o.userEmail || '',
      phone: shipping.phone || '',
      address: [shipping.address, shipping.city].filter(Boolean).join(', ') || '',
      date: o.date ? new Date(o.date).toLocaleString('en-PH', {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}) : '',
      items: (o.items || []).map(it => ({ name: it.name || 'Item', qty: it.qty||1, price: it.price||0 })),
      total: o.total || 0,
      payment: (o.payment || 'cod').toUpperCase(),
      status: o.status || 'processing',
      userEmail: o.userEmail || '',
      _fromShop: true
    };
  });

  const liveIds = new Set(normalizedLive.map(o => o.id));
  const demosToShow = DEMO_ORDERS.filter(d => !liveIds.has(d.id));
  ORDERS = [...normalizedLive, ...demosToShow];

  if (ORDERS.length > lastOrderCount && lastOrderCount > 0) {
    const newCount = ORDERS.length - lastOrderCount;
    flashNewOrderBanner(newCount);
  }
  lastOrderCount = ORDERS.length;
  filteredOrders = [...ORDERS];
}

// ── SAVE STATUS BACK TO LOCALSTORAGE ──
function saveOrderStatusToShop(orderId, newStatus) {
  const raw = localStorage.getItem(LS_ORDERS);
  if (!raw) return;
  try {
    const orders = JSON.parse(raw);
    const match = orders.find(o => o.id === orderId);
    if (match) {
      match.status = newStatus;
      localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
    }
  } catch(e) {}
}

// ── REAL-TIME SYNC via storage event (cross-tab) ──
window.addEventListener('storage', function(e) {
  if (e.key === LS_ORDERS) {
    loadOrders();
    refreshAllViews();
    updateBadges();
    renderSyncStatus();
  }
});

// ── SAME-TAB POLL every 3 seconds ──
function startPolling() {
  setInterval(() => {
    const raw = localStorage.getItem(LS_ORDERS);
    let currentCount = 0;
    try { currentCount = raw ? JSON.parse(raw).length : 0; } catch(e) {}
    if (currentCount !== lastOrderCount) {
      loadOrders();
      refreshAllViews();
      updateBadges();
      renderSyncStatus();
    }
  }, 3000);
}

function refreshAllViews() {
  renderDashOrders();
  renderOrders(filteredOrders);
  renderCustomersFromOrders();
  renderRevChart();
}

// ── NEW ORDER FLASH BANNER ──
function flashNewOrderBanner(count) {
  const existing = document.getElementById('new-order-banner');
  if (existing) existing.remove();
  const banner = document.createElement('div');
  banner.id = 'new-order-banner';
  banner.innerHTML = `
    <span class="banner-icon">🔔</span>
    <span><strong>${count} new order${count>1?'s':''} received!</strong> A customer just placed an order from the shop.</span>
    <button onclick="showPage('orders',document.getElementById('nav-orders'));this.parentElement.remove()">View Orders →</button>
    <button class="close-banner" onclick="this.parentElement.remove()">✕</button>
  `;
  document.getElementById('main').prepend(banner);
  setTimeout(() => { if (banner.parentElement) banner.remove(); }, 8000);
}

// ── NAVIGATION ──
function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  if (el) el.classList.add('active');
  const titles = {dashboard:'DASHBOARD',orders:'ORDERS',products:'PRODUCTS',inventory:'INVENTORY',customers:'CUSTOMERS',promotions:'PROMOTIONS',reports:'REPORTS',settings:'SETTINGS'};
  const subs = {dashboard:'Welcome back, Admin',orders:'Manage and process customer orders',products:'Manage your product catalog',inventory:'Track stock levels',customers:'View customer profiles',promotions:'Manage promo codes',reports:'Sales analytics',settings:'Store configuration'};
  document.getElementById('topbar-title').textContent = titles[id] || id.toUpperCase();
  document.getElementById('topbar-sub').textContent = subs[id] || '';
}

// ── BADGES ──
function updateBadges() {
  const pending = ORDERS.filter(x => x.status === 'pending').length;
  document.getElementById('pending-badge').textContent = pending;
  document.getElementById('dash-pending').textContent = pending;
  const lowCount = PRODUCTS.filter(x => x.stock > 0 && x.stock < 5).length;
  document.getElementById('lowstock-badge').textContent = lowCount;
}

// ── SYNC STATUS BAR ──
function renderSyncStatus() {
  const bar = document.getElementById('sync-status-bar');
  if (!bar) return;
  const liveCount = ORDERS.filter(o => o._fromShop).length;
  bar.innerHTML = `<span class="sync-dot"></span> LIVE SYNC ON &nbsp;·&nbsp; ${liveCount} live order${liveCount !== 1 ? 's' : ''} from shop`;
}

// ── RENDER: DASHBOARD ORDERS ──
function renderDashOrders() {
  const tbody = document.getElementById('dash-orders-tbody');
  tbody.innerHTML = ORDERS.slice(0,5).map(o => `
    <tr class="${o._fromShop ? 'live-order-row' : ''}">
      <td><span class="order-link" onclick="openOrder('${o.id}')">${o.id}</span>${o._fromShop ? ' <span class="live-tag">LIVE</span>' : ''}</td>
      <td>${o.customer}</td>
      <td class="text-mono text-bold">₱${o.total.toLocaleString()}</td>
      <td>${badgeHTML(o.status)}</td>
    </tr>`).join('');
}

// ── RENDER: ORDERS TABLE ──
function renderOrders(list) {
  const tbody = document.getElementById('orders-tbody');
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><div class="icon">📭</div><p>No orders found</p></div></td></tr>`; return; }
  tbody.innerHTML = list.map(o => `
    <tr class="${o._fromShop ? 'live-order-row' : ''}">
      <td><span class="order-link" onclick="openOrder('${o.id}')">${o.id}</span>${o._fromShop ? ' <span class="live-tag">LIVE</span>' : ''}</td>
      <td>${o.customer}</td>
      <td class="text-xs-muted text-mono">${o.date}</td>
      <td class="text-sm">${o.items.length} item${o.items.length>1?'s':''}</td>
      <td class="text-mono text-bolder">₱${o.total.toLocaleString()}</td>
      <td><span class="text-sm-muted">${o.payment}</span></td>
      <td>${badgeHTML(o.status)}</td>
      <td>
        <select class="action-select" title="Update order status" onchange="updateStatus('${o.id}',this.value)">
          <option value="">— Update —</option>
          <option value="processing">Processing</option>
          <option value="shipped">Mark Shipped</option>
          <option value="delivered">Mark Delivered</option>
          <option value="cancelled">Cancel</option>
        </select>
      </td>
    </tr>`).join('');
}

// ── RENDER: PRODUCTS ──
function renderProducts() {
  const tbody = document.getElementById('products-tbody');
  tbody.innerHTML = PRODUCTS.map(p => `
    <tr>
      <td><div class="product-thumb"><div class="thumb-img">${p.emoji}</div><div><div class="thumb-name">${p.name}</div><div class="thumb-sku">${p.sku}</div></div></div></td>
      <td><span class="text-sm-muted">${p.cat}</span></td>
      <td class="text-mono text-bold">₱${p.price.toLocaleString()}</td>
      <td class="text-mono">${p.stock}</td>
      <td>${p.stock === 0 ? '<span class="badge out">Out of Stock</span>' : p.stock < 5 ? '<span class="badge low-stock">Low Stock</span>' : '<span class="badge in-stock">In Stock</span>'}</td>
      <td><div class="product-actions">
        <button class="btn btn-ghost btn-xs" onclick="showToast('Edit product — coming soon!','warn')">Edit</button>
        <button class="btn btn-danger btn-xs" onclick="showToast('Product removed','err')">Del</button>
      </div></td>
    </tr>`).join('');
}

// ── RENDER: INVENTORY ──
function renderInventory() {
  const tbody = document.getElementById('inventory-tbody');
  tbody.innerHTML = PRODUCTS.map((p,i) => `
    <tr>
      <td><div class="product-thumb"><div class="thumb-img">${p.emoji}</div><div class="thumb-name">${p.name}</div></div></td>
      <td><span class="text-mono-xs">${p.sku}</span></td>
      <td><span class="text-sm-muted">${p.cat}</span></td>
      <td class="text-mono text-bolder">${p.stock}</td>
      <td>${p.stock === 0 ? '<span class="badge out">Out</span>' : p.stock < 5 ? '<span class="badge low-stock">Low</span>' : '<span class="badge in-stock">OK</span>'}</td>
      <td><button class="btn btn-ghost btn-xs" onclick="openInvAdjust(${i})">Adjust</button></td>
    </tr>`).join('');
}

// ── RENDER: CUSTOMERS (merged from orders + shop users) ──
function renderCustomersFromOrders() {
  let shopUsers = [];
  try { shopUsers = JSON.parse(localStorage.getItem(LS_USERS) || '[]'); } catch(e) {}

  const emailMap = {};
  ORDERS.forEach(o => {
    const email = o.email || o.userEmail;
    if (!email) return;
    if (!emailMap[email]) {
      emailMap[email] = { name: o.customer, email, phone: o.phone || '', orders: 0, spent: 0, joined: o.date };
    }
    emailMap[email].orders++;
    emailMap[email].spent += o.total || 0;
  });

  shopUsers.forEach(u => {
    if (!emailMap[u.email]) {
      emailMap[u.email] = {
        name: (u.fname||'') + ' ' + (u.lname||''),
        email: u.email, phone: u.phone||'—',
        orders: 0, spent: 0,
        joined: u.joined ? new Date(u.joined).toLocaleDateString('en-PH') : '—'
      };
    } else {
      if (u.phone) emailMap[u.email].phone = u.phone;
    }
  });

  const rows = Object.values(emailMap);
  const tbody = document.getElementById('customers-tbody');
  tbody.innerHTML = rows.map(c => `
    <tr>
      <td><div class="customer-name">${c.name}</div></td>
      <td class="text-sm-muted">${c.email}</td>
      <td class="text-sm text-mono">${c.phone || '—'}</td>
      <td class="text-mono text-center">${c.orders}</td>
      <td class="text-mono text-bolder text-accent">₱${c.spent.toLocaleString()}</td>
      <td class="text-xs-muted text-mono">${c.joined || '—'}</td>
    </tr>`).join('');
}

// ── RENDER: REVENUE CHART ──
function renderRevChart() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push(d.toDateString());
  }
  const dayLabels = ['6d ago','5d','4d','3d','2d','Yest','Today'];
  const dayRevenue = days.map(dayStr =>
    ORDERS.filter(o => { try { return new Date(o.date).toDateString() === dayStr; } catch(e) { return false; } })
          .reduce((s, o) => s + (o.total || 0), 0)
  );
  const useData = dayRevenue.every(v => v === 0) ? REV_DATA : dayRevenue;
  const useLabels = dayRevenue.every(v => v === 0) ? REV_DAYS : dayLabels;
  const max = Math.max(...useData, 1);
  document.getElementById('rev-chart').innerHTML = useData.map((v,i) => `
    <div class="rev-bar-wrap">
      <div class="rev-bar${i===6?' today':''}" style="height:${Math.round((v/max)*100)}%" title="₱${v.toLocaleString()}"></div>
      <span class="rev-month">${useLabels[i]}</span>
    </div>`).join('');
}

// ── BADGE HELPER ──
function badgeHTML(status) {
  return `<span class="badge ${status}">${status.charAt(0).toUpperCase()+status.slice(1)}</span>`;
}

// ── ORDER MODAL ──
function openOrder(id) {
  const o = ORDERS.find(x => x.id === id);
  if (!o) return;
  document.getElementById('modal-order-id').textContent = '#' + o.id;
  document.getElementById('modal-order-date').textContent = 'Placed on ' + o.date + (o._fromShop ? '  🟢 Live from Shop' : '');
  document.getElementById('modal-order-body').innerHTML = `
    <div class="order-body order-body-no-pad">
      <div class="order-section">
        <div class="order-section-title">Customer & Shipping</div>
        <div class="customer-info">
          <p><strong>${o.customer}</strong></p>
          <p><span>${o.email}</span></p>
          <p><span>${o.phone}</span></p>
          <p><span>📍 ${o.address}</span></p>
        </div>
      </div>
      <div class="order-section">
        <div class="order-section-title">Order Items</div>
        ${o.items.map(it => `
          <div class="order-item-row">
            <span>${it.name} × ${it.qty}</span>
            <span class="item-price">₱${(it.price*it.qty).toLocaleString()}</span>
          </div>`).join('')}
        <div class="order-total-row"><span>Subtotal</span><span class="order-subtotal">₱${(o.total-50).toLocaleString()}</span></div>
        <div class="order-total-row"><span>Shipping</span><span class="order-subtotal">₱50</span></div>
        <div class="order-total-row grand"><span>Total</span><span>₱${o.total.toLocaleString()}</span></div>
      </div>
      <div class="order-section">
        <div class="order-section-title">Update Status</div>
        <div class="flex-gap-8-wrap">
          <span>Current: ${badgeHTML(o.status)}</span>
          <select class="action-select" title="Change order status" onchange="updateStatus('${o.id}',this.value);closeOrderModal()">
            <option value="">— Change Status —</option>
            <option value="processing">Processing</option>
            <option value="shipped">Mark Shipped</option>
            <option value="delivered">Mark Delivered</option>
            <option value="cancelled">Cancel Order</option>
          </select>
        </div>
      </div>
      <div class="order-section">
        <div class="order-section-title">Order Timeline</div>
        <div class="timeline">
          <div class="tl-item"><div class="tl-dot done">✓</div><div class="tl-content"><div class="tl-event">Order Placed</div><div class="tl-time">${o.date}</div></div></div>
          ${o.status !== 'pending' ? `<div class="tl-item"><div class="tl-dot done">✓</div><div class="tl-content"><div class="tl-event">Processing</div><div class="tl-time">In progress</div></div></div>` : ''}
          ${['shipped','delivered'].includes(o.status) ? `<div class="tl-item"><div class="tl-dot done">✓</div><div class="tl-content"><div class="tl-event">Shipped</div><div class="tl-time">Out for delivery</div></div></div>` : ''}
          ${o.status === 'delivered' ? `<div class="tl-item"><div class="tl-dot done">✓</div><div class="tl-content"><div class="tl-event">Delivered</div><div class="tl-time">Complete</div></div></div>` : ''}
          ${o.status === 'cancelled' ? `<div class="tl-item"><div class="tl-dot cancelled">✕</div><div class="tl-content"><div class="tl-event cancelled">Cancelled</div></div></div>` : ''}
        </div>
      </div>
    </div>`;
  document.getElementById('order-modal').classList.add('open');
}

function closeOrderModal() {
  document.getElementById('order-modal').classList.remove('open');
}

// ── STATUS UPDATE ──
function updateStatus(id, newStatus) {
  if (!newStatus) return;
  const o = ORDERS.find(x => x.id === id);
  if (!o) return;
  o.status = newStatus;
  saveOrderStatusToShop(id, newStatus); // sync back to vape-shop
  renderOrders(filteredOrders);
  renderDashOrders();
  updateBadges();
  showToast(`Order #${id} → ${newStatus}`);
}

// ── ORDER FILTERS ──
function filterOrders(q) {
  const s = q.toLowerCase();
  filteredOrders = ORDERS.filter(o => o.id.toLowerCase().includes(s) || o.customer.toLowerCase().includes(s));
  renderOrders(filteredOrders);
}

function filterOrdersByStatus(status) {
  filteredOrders = status === 'all' ? [...ORDERS] : ORDERS.filter(o => o.status === status);
  renderOrders(filteredOrders);
}

// ── PRODUCT MODAL ──
function openAddProduct() {
  document.getElementById('product-modal').classList.add('open');
}

function addProduct() {
  const name = document.getElementById('p-name').value.trim();
  if (!name) { showToast('Product name is required','err'); return; }
  showToast(`"${name}" added to catalog!`);
  document.getElementById('product-modal').classList.remove('open');
  ['p-name','p-price','p-stock','p-desc'].forEach(id => { document.getElementById(id).value = ''; });
}

// ── INVENTORY ADJUST ──
function openInvAdjust(i) {
  currentInvProduct = i;
  document.getElementById('inv-modal-name').textContent = PRODUCTS[i].name + ' — Current stock: ' + PRODUCTS[i].stock;
  document.getElementById('inv-qty').value = '';
  document.getElementById('inv-note').value = '';
  document.getElementById('inv-modal').classList.add('open');
}

function saveStockAdjust() {
  if (currentInvProduct === null) return;
  const type = document.getElementById('inv-adj-type').value;
  const qty = parseInt(document.getElementById('inv-qty').value) || 0;
  const p = PRODUCTS[currentInvProduct];
  if (type === 'add') p.stock += qty;
  else if (type === 'remove') p.stock = Math.max(0, p.stock - qty);
  else if (type === 'set') p.stock = qty;
  renderInventory();
  updateBadges();
  showToast(`Stock updated: ${p.name} → ${p.stock} units`);
  document.getElementById('inv-modal').classList.remove('open');
}

// ── TOAST ──
function showToast(msg, type='') {
  const container = document.getElementById('toast');
  const el = document.createElement('div');
  el.className = 'toast-item' + (type ? ' '+type : '');
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── CLOSE MODAL ON OVERLAY CLICK ──
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
});

// ── INIT ──
loadOrders();
renderDashOrders();
renderRevChart();
renderOrders(filteredOrders);
renderProducts();
renderInventory();
renderCustomersFromOrders();
updateBadges();
renderSyncStatus();
startPolling();
