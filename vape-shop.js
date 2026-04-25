// =================== DATA ===================
const PRODUCTS = [
  {id:1,name:'Vaporesso XROS 4',cat:'pods',price:1899,oldPrice:2299,emoji:'💨',rating:4.8,reviews:234,stock:15,badge:'hot',desc:'The ultra-portable XROS 4 delivers a refined MTL experience with leak-resistant pod design and adjustable airflow.',specs:{'Wattage':'11W','Battery':'1000mAh','Pod Capacity':'2ml','Resistance':'0.8Ω / 1.2Ω'},tags:['MTL','Portable','Refillable']},
  {id:2,name:'SMOK Nord 5',cat:'pods',price:2499,oldPrice:null,emoji:'🔋',rating:4.7,reviews:189,stock:8,badge:'new',desc:'The Nord 5 packs a massive 2000mAh battery and supports both MTL and DTL vaping with its dual-coil system.',specs:{'Wattage':'80W','Battery':'2000mAh','Pod Capacity':'4.5ml','Screen':'0.96" TFT'},tags:['DTL','High Power','Dual Coil']},
  {id:3,name:'Lost Mary OS5000',cat:'devices',price:450,oldPrice:null,emoji:'🌀',rating:4.6,reviews:512,stock:50,badge:'hot',desc:'5000 puffs of smooth, consistent flavor. The Lost Mary OS5000 is the ultimate disposable for on-the-go vaping.',specs:{'Puffs':'5000','Nicotine':'5%','Battery':'550mAh','Capacity':'13ml'},tags:['Disposable','5000 Puffs','No Refill']},
  {id:4,name:'Nasty Juice Slow Blow',cat:'juice',price:649,oldPrice:799,emoji:'🧪',rating:4.9,reviews:341,stock:100,badge:'sale',desc:'Slow Blow is the iconic Nasty Juice flavor — a perfect blend of pineapple and lime with a frosty finish.',specs:{'Volume':'60ml','Nicotine':'3mg / 6mg','VG/PG':'70/30','Origin':'Malaysia'},tags:['Freebase','Fruity','Menthol']},
  {id:5,name:'GeekVape Aegis Legend 3',cat:'devices',price:4299,oldPrice:4899,emoji:'⚡',rating:4.8,reviews:98,stock:5,badge:'sale',desc:'IP68 waterproof and shockproof — the Aegis Legend 3 is built like a tank. Dual 18650 mod with 200W output.',specs:{'Wattage':'200W','Battery':'Dual 18650','Screen':'1.08" Color','Waterproof':'IP68'},tags:['Waterproof','High Power','Dual Battery']},
  {id:6,name:'Smok RPM 5 Coil Pack',cat:'coils',price:299,oldPrice:null,emoji:'🔩',rating:4.5,reviews:167,stock:200,badge:null,desc:'5-pack of authentic SMOK RPM 5 replacement coils. Compatible with all RPM 5 series pods.',specs:{'Pack':'5 coils','Resistance':'0.3Ω / 0.6Ω','Type':'Mesh','Compatibility':'RPM 5 Series'},tags:['Replacement','Mesh','5-Pack']},
  {id:7,name:'Voopoo Drag S Pro',cat:'devices',price:3499,oldPrice:null,emoji:'🚀',rating:4.7,reviews:143,stock:12,badge:'new',desc:'The Drag S Pro features GENE.TT chip, 60W output, and stunning OLED screen with real-time stats.',specs:{'Wattage':'60W','Battery':'2500mAh','Screen':'1.69" OLED','Pod Capacity':'6.5ml'},tags:['Semi-Mods','High Performance','OLED']},
  {id:8,name:'Nic Salt Bundle Pack',cat:'juice',price:999,oldPrice:1299,emoji:'🍓',rating:4.7,reviews:78,stock:30,badge:'sale',desc:'3 bottles of premium nic salts in your choice of flavor. Perfect for pod systems and MTL devices.',specs:{'Volume':'30ml x 3','Nicotine':'25mg / 50mg','VG/PG':'50/50','Flavors':'Assorted'},tags:['Nic Salt','Bundle','Pod-Friendly']},
  {id:9,name:'OXVA Xlim V3',cat:'pods',price:1699,oldPrice:null,emoji:'💎',rating:4.6,reviews:211,stock:20,badge:null,desc:'Sleek, ultra-thin pod system with adjustable airflow dial and rapid USB-C charging.',specs:{'Wattage':'30W','Battery':'1000mAh','Pod Capacity':'2ml','Charging':'USB-C 30min'},tags:['Slim','Adjustable AF','Fast Charge']},
  {id:10,name:'Drip Tip 510 Glass',cat:'accessories',price:149,oldPrice:null,emoji:'🎒',rating:4.3,reviews:56,stock:100,badge:null,desc:'Premium glass 510 drip tip with comfortable wide-bore design. Fits all 510 compatible RDAs and tanks.',specs:{'Material':'Borosilicate Glass','Bore':'Wide','Thread':'510','Color':'Various'},tags:['510','Glass','Universal']},
  {id:11,name:'Freemax Maxus Solo',cat:'devices',price:3799,oldPrice:4299,emoji:'🔥',rating:4.8,reviews:87,stock:7,badge:'sale',desc:'100W single 18650 mod with Freemax tea fiber cotton coils for unrivaled flavor.',specs:{'Wattage':'100W','Battery':'Single 18650','Screen':'0.96" TFT','Coil':'TX Mesh'},tags:['Flavor King','Single Battery','High Wattage']},
  {id:12,name:'Vape Carry Case',cat:'accessories',price:599,oldPrice:null,emoji:'👜',rating:4.4,reviews:34,stock:45,badge:'new',desc:'Hard-shell EVA carry case fits most pod systems, bottles, and accessories. Waterproof zipper closure.',specs:{'Size':'20x12x7cm','Material':'EVA Hard Shell','Zipper':'Waterproof','Color':'Black/Gray'},tags:['Storage','Travel','Waterproof']},
];

// =================== STATE ===================
let state = {
  user: JSON.parse(localStorage.getItem('cc_user') || 'null'),
  users: JSON.parse(localStorage.getItem('cc_users') || '[]'),
  cart: JSON.parse(localStorage.getItem('cc_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('cc_wish') || '[]'),
  orders: JSON.parse(localStorage.getItem('cc_orders') || '[]'),
  currentProduct: null,
  discount: 0,
};

function save(){
  localStorage.setItem('cc_cart', JSON.stringify(state.cart));
  localStorage.setItem('cc_wish', JSON.stringify(state.wishlist));
  localStorage.setItem('cc_orders', JSON.stringify(state.orders));
  if(state.user) localStorage.setItem('cc_user', JSON.stringify(state.user));
  localStorage.setItem('cc_users', JSON.stringify(state.users));
}

// =================== AGE GATE ===================
function enterSite(){
  document.getElementById('age-gate').style.display='none';
  init();
}

// =================== INIT ===================
function init(){
  renderNav();
  renderFeatured();
  renderBestsellers();
  renderShop();
  renderDeals();
  renderWishlist();
  renderHistory();
  loadSettings();
  updateCartBadge();
}

// =================== NAVIGATION ===================
function showPage(p){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.getElementById('page-'+p).classList.add('active');
  if(p==='checkout') renderCheckout();
  if(p==='history') renderHistory();
  if(p==='wishlist') renderWishlist();
  window.scrollTo(0,0);
  closeCart();
}

function setActive(el){
  document.querySelectorAll('.sidebar-link').forEach(l=>l.classList.remove('active'));
  el.classList.add('active');
}

function requireLogin(fn){
  if(!state.user){showModal('login');return;}
  fn();
}

// =================== MODALS ===================
function showModal(m){document.getElementById('modal-'+m).style.display='flex';}
function closeModal(m){document.getElementById('modal-'+m).style.display='none';}

// =================== AUTH ===================
function renderNav(){
  if(state.user){
    document.getElementById('guest-btns').style.display='none';
    document.getElementById('user-area').style.display='block';
    const initials = (state.user.fname||'U')[0].toUpperCase();
    document.getElementById('nav-avatar').textContent=initials;
    document.getElementById('dd-name').textContent=state.user.fname+' '+state.user.lname;
    document.getElementById('dd-email').textContent=state.user.email;
  }else{
    document.getElementById('guest-btns').style.display='flex';
    document.getElementById('user-area').style.display='none';
  }
}

function login(){
  const email=document.getElementById('login-email').value.trim();
  const pw=document.getElementById('login-pw').value;
  const err=document.getElementById('login-error');
  if(!email||!pw){err.textContent='Please fill in all fields';err.style.display='block';return;}
  const found=state.users.find(u=>u.email===email&&u.pw===pw);
  if(!found){
    if(pw==='password123'){
      const demo={fname:'Demo',lname:'User',email,pw,joined:new Date().toISOString()};
      if(!state.users.find(u=>u.email===email)) state.users.push(demo);
      state.user=demo;
    } else {
      err.textContent='Invalid email or password';err.style.display='block';return;
    }
  } else { state.user=found; }
  save();closeModal('login');renderNav();toast('Welcome back, '+state.user.fname+'! 👋','success');loadSettings();
}

function register(){
  const fname=document.getElementById('reg-fname').value.trim();
  const lname=document.getElementById('reg-lname').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const pw=document.getElementById('reg-pw').value;
  const cpw=document.getElementById('reg-cpw').value;
  const age=document.getElementById('reg-age').checked;
  const err=document.getElementById('reg-error');
  if(!fname||!lname||!email||!pw){err.textContent='Please fill in all fields';err.style.display='block';return;}
  if(pw!==cpw){err.textContent='Passwords do not match';err.style.display='block';return;}
  if(pw.length<8){err.textContent='Password must be at least 8 characters';err.style.display='block';return;}
  if(!age){err.textContent='You must confirm you are 18+';err.style.display='block';return;}
  if(state.users.find(u=>u.email===email)){err.textContent='Email already registered';err.style.display='block';return;}
  const newUser={fname,lname,email,pw,joined:new Date().toISOString()};
  state.users.push(newUser);state.user=newUser;save();
  closeModal('register');renderNav();toast('Account created! Welcome, '+fname+'! 🎉','success');loadSettings();
}

function logout(){
  state.user=null;localStorage.removeItem('cc_user');renderNav();closeDropdown();
  toast('Logged out. See you soon!');showPage('home');
}

function toggleProfileDropdown(){
  document.getElementById('profile-dropdown').classList.toggle('hidden');
}
function closeDropdown(){
  document.getElementById('profile-dropdown').classList.add('hidden');
}
document.addEventListener('click',function(e){
  const dd=document.getElementById('profile-dropdown');
  const av=document.getElementById('nav-avatar');
  if(dd&&av&&!dd.contains(e.target)&&!av.contains(e.target)){dd.classList.add('hidden');}
});

// =================== PRODUCTS ===================
function productCard(p,extra=''){
  const inWish=state.wishlist.includes(p.id);
  const oos=p.stock===0;
  return `<div class="product-card ${oos?'out-of-stock':''}" onclick="openProduct(${p.id})">
    ${p.badge?`<div class="product-badge badge-${p.badge}">${p.badge.toUpperCase()}</div>`:''}
    <button class="wish-btn ${inWish?'active':''}" onclick="event.stopPropagation();toggleWish(${p.id})" title="Wishlist">${inWish?'❤️':'🤍'}</button>
    <div class="product-img">${p.emoji}</div>
    <div class="product-body">
      <div class="product-cat">${p.cat}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-rating"><span>★</span> ${p.rating} (${p.reviews})</div>
      ${p.stock>0&&p.stock<10?`<div class="stock-badge">⚠️ Only ${p.stock} left</div>`:''}
      <div class="product-footer">
        <div class="product-price">${p.oldPrice?`<span class="old">₱${p.oldPrice.toLocaleString()}</span>`:''}₱${p.price.toLocaleString()}</div>
        <button class="add-cart-btn" onclick="event.stopPropagation();addToCart(${p.id})">${oos?'Out of Stock':'+ Add'}</button>
      </div>
    </div>
  </div>`;
}

function renderFeatured(){
  const items=PRODUCTS.filter(p=>p.badge).slice(0,4);
  document.getElementById('featured-grid').innerHTML=items.map(p=>productCard(p)).join('');
}
function renderBestsellers(){
  const items=[...PRODUCTS].sort((a,b)=>b.reviews-a.reviews).slice(0,4);
  document.getElementById('bestseller-grid').innerHTML=items.map(p=>productCard(p)).join('');
}
function renderShop(list=PRODUCTS){
  document.getElementById('shop-grid').innerHTML=list.length?list.map(p=>productCard(p)).join(''):`<div class="empty-state" style="grid-column:1/-1"><div class="icon">🔍</div><h3>No products found</h3><p>Try adjusting your filters or search terms.</p></div>`;
  document.getElementById('results-count').textContent=`Showing ${list.length} product${list.length!==1?'s':''}`;
}
function renderDeals(){
  const items=PRODUCTS.filter(p=>p.oldPrice||p.badge==='sale'||p.badge==='hot');
  document.getElementById('deals-grid').innerHTML=items.map(p=>productCard(p)).join('');
}

let currentFilter='all', currentSort='default';
function filterCategory(cat){
  currentFilter=cat;applyFilters();showPage('shop');
  document.getElementById('cat-select').value=cat;
}
function filterByCategory(cat){currentFilter=cat;applyFilters();}
function sortProducts(sort){currentSort=sort;applyFilters();}
function applyFilters(){
  let list=currentFilter==='all'?[...PRODUCTS]:PRODUCTS.filter(p=>p.cat===currentFilter);
  if(currentSort==='price-asc') list.sort((a,b)=>a.price-b.price);
  else if(currentSort==='price-desc') list.sort((a,b)=>b.price-a.price);
  else if(currentSort==='rating') list.sort((a,b)=>b.rating-a.rating);
  else if(currentSort==='newest') list.sort((a,b)=>b.id-a.id);
  renderShop(list);
}

// =================== PRODUCT DETAIL ===================
function openProduct(id){
  const p=PRODUCTS.find(x=>x.id===id);
  state.currentProduct=p;
  const specs=Object.entries(p.specs).map(([k,v])=>`<div class="spec-row"><span class="sk">${k}</span><span>${v}</span></div>`).join('');
  document.getElementById('product-detail-content').innerHTML=`
    <div class="product-detail">
      <div class="product-detail-img">${p.emoji}</div>
      <div class="product-detail-info">
        <div class="product-cat">${p.cat.toUpperCase()}</div>
        <div class="product-name">${p.name}</div>
        <div class="pd-rating-row">
          <div class="pd-rating-stars">★★★★★</div>
          <span class="pd-rating-text">${p.rating} · ${p.reviews} reviews</span>
        </div>
        <div class="price-lg">₱${p.price.toLocaleString()} ${p.oldPrice?`<span class="pd-old-price">₱${p.oldPrice.toLocaleString()}</span>`:''}</div>
        <p class="pd-desc">${p.desc}</p>
        <div class="product-tags">${p.tags.map(t=>`<span class="product-tag">${t}</span>`).join('')}</div>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span class="qty-val" id="pd-qty">1</span>
          <button class="qty-btn" onclick="changeQty(1)">+</button>
          <span class="pd-stock-label">${p.stock} in stock</span>
        </div>
        <div class="pd-add-row">
          <button class="btn btn-primary" onclick="addToCartQty(${p.id})">Add to Cart 🛒</button>
          <button class="btn btn-outline btn-icon" onclick="toggleWish(${p.id})" id="pd-wish">${state.wishlist.includes(p.id)?'❤️':'🤍'}</button>
        </div>
        <div class="spec-list">
          <div class="pd-spec-heading">Specifications</div>
          ${specs}
        </div>
      </div>
    </div>`;
  showPage('product');
}

let pdQty=1;
function changeQty(d){
  pdQty=Math.max(1,pdQty+d);
  document.getElementById('pd-qty').textContent=pdQty;
}
function addToCartQty(id){addToCart(id,pdQty);pdQty=1;if(document.getElementById('pd-qty'))document.getElementById('pd-qty').textContent=1;}

// =================== WISHLIST ===================
function toggleWish(id){
  const idx=state.wishlist.indexOf(id);
  if(idx>-1) state.wishlist.splice(idx,1);
  else state.wishlist.push(id);
  save();renderWishlist();updateWishCount();
  document.querySelectorAll(`.wish-btn`).forEach(btn=>{
    const pid=parseInt(btn.getAttribute('onclick')?.match(/\d+/)?.[0]);
    if(pid===id){btn.textContent=state.wishlist.includes(id)?'❤️':'🤍';btn.classList.toggle('active',state.wishlist.includes(id));}
  });
  toast(state.wishlist.includes(id)?'Added to wishlist ❤️':'Removed from wishlist');
}
function updateWishCount(){
  const c=state.wishlist.length;
  document.getElementById('wish-nav-count').textContent=c;
  document.getElementById('wish-nav-count').style.display=c?'inline':'none';
}
function renderWishlist(){
  updateWishCount();
  const items=PRODUCTS.filter(p=>state.wishlist.includes(p.id));
  const grid=document.getElementById('wishlist-grid');
  if(!grid) return;
  grid.innerHTML=items.length?items.map(p=>productCard(p)).join(''):`<div class="empty-state" style="grid-column:1/-1"><div class="icon">🤍</div><h3>Your wishlist is empty</h3><p>Browse products and tap the heart icon to save items here.</p><button class="btn btn-primary" onclick="showPage('shop')">Browse Shop</button></div>`;
}

// =================== CART ===================
function addToCart(id, qty=1){
  const p=PRODUCTS.find(x=>x.id===id);
  if(!p||p.stock===0) return;
  const existing=state.cart.find(x=>x.id===id);
  if(existing) existing.qty=Math.min(existing.qty+qty, p.stock);
  else state.cart.push({id,qty});
  save();updateCartBadge();renderCartDrawer();toast(p.name+' added to cart 🛒','success');
}

function updateCartBadge(){
  const total=state.cart.reduce((s,x)=>s+x.qty,0);
  const badge=document.getElementById('cart-badge');
  badge.textContent=total;badge.style.display=total?'flex':'none';
  document.getElementById('cart-count-drawer').textContent=total;
}

function removeFromCart(id){
  state.cart=state.cart.filter(x=>x.id!==id);
  save();updateCartBadge();renderCartDrawer();
}

function changeCartQty(id,d){
  const item=state.cart.find(x=>x.id===id);
  const p=PRODUCTS.find(x=>x.id===id);
  if(!item) return;
  item.qty=Math.max(1,Math.min(item.qty+d, p.stock));
  if(item.qty===0) removeFromCart(id);
  else{save();updateCartBadge();renderCartDrawer();}
}

function getCartTotals(){
  const sub=state.cart.reduce((s,x)=>{const p=PRODUCTS.find(pr=>pr.id===x.id);return s+(p?p.price*x.qty:0);},0);
  const shipping=50;
  const disc=Math.round(sub*state.discount);
  const total=sub+shipping-disc;
  return{sub,shipping,disc,total};
}

function renderCartDrawer(){
  const list=document.getElementById('cart-items-list');
  if(!state.cart.length){
    list.innerHTML=`<div class="cart-empty"><div class="icon">🛒</div><p>Your cart is empty</p><button class="btn btn-primary" onclick="showPage('shop');closeCart()" style="margin-top:12px">Start Shopping</button></div>`;
  }else{
    list.innerHTML=state.cart.map(item=>{
      const p=PRODUCTS.find(x=>x.id===item.id);
      if(!p) return '';
      return `<div class="cart-item">
        <div class="cart-item-img">${p.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">₱${(p.price*item.qty).toLocaleString()}</div>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" onclick="changeCartQty(${p.id},-1)">−</button>
            <span class="cart-qty-val">${item.qty}</span>
            <button class="cart-qty-btn" onclick="changeCartQty(${p.id},1)">+</button>
          </div>
        </div>
        <button class="remove-item" onclick="removeFromCart(${p.id})">✕</button>
      </div>`;
    }).join('');
  }
  const t=getCartTotals();
  document.getElementById('cart-subtotal').textContent='₱'+t.sub.toLocaleString();
  document.getElementById('cart-total').textContent='₱'+t.total.toLocaleString();
}

function openCart(){
  renderCartDrawer();
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-overlay').classList.add('show');
}
function closeCart(){
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('show');
}
function goCheckout(){
  if(!state.cart.length){toast('Your cart is empty!','error');return;}
  requireLogin(()=>{closeCart();showPage('checkout');});
}

// =================== CHECKOUT ===================
function renderCheckout(){
  const summary=document.getElementById('checkout-summary');
  summary.innerHTML=state.cart.map(item=>{
    const p=PRODUCTS.find(x=>x.id===item.id);
    if(!p) return '';
    return `<div class="order-summary-item"><span>${p.emoji} ${p.name} <span class="muted-qty">x${item.qty}</span></span><span class="mono">₱${(p.price*item.qty).toLocaleString()}</span></div>`;
  }).join('');
  renderCheckoutTotals();
  if(state.user){
    document.getElementById('co-fname').value=state.user.fname||'';
    document.getElementById('co-lname').value=state.user.lname||'';
    document.getElementById('co-email').value=state.user.email||'';
  }
}

function renderCheckoutTotals(){
  const t=getCartTotals();
  document.getElementById('checkout-totals').innerHTML=`
    <div class="order-total-row"><span>Subtotal</span><span>₱${t.sub.toLocaleString()}</span></div>
    ${t.disc?`<div class="order-total-row discount-row"><span>Discount</span><span>-₱${t.disc.toLocaleString()}</span></div>`:''}
    <div class="order-total-row"><span>Shipping</span><span>₱${t.shipping.toLocaleString()}</span></div>
    <div class="order-total-row final"><span>Total</span><span>₱${t.total.toLocaleString()}</span></div>`;
}

function applyPromo(){
  const code=document.getElementById('promo-input').value.trim().toUpperCase();
  const msg=document.getElementById('promo-msg');
  const codes={CLOUD15:.15,VAPE10:.10,WELCOME20:.20};
  if(codes[code]){
    state.discount=codes[code];
    msg.style.color='var(--success)';msg.textContent=`✓ Code applied! ${Math.round(codes[code]*100)}% off`;
    renderCheckoutTotals();toast('Promo code applied! 🎉','success');
  }else{
    msg.style.color='var(--danger)';msg.textContent='Invalid promo code';
    state.discount=0;renderCheckoutTotals();
  }
}

function copyCode(code){
  navigator.clipboard.writeText(code).catch(()=>{});
  toast('Code copied: '+code+' 📋','success');
}

function placeOrder(){
  const fname=document.getElementById('co-fname').value.trim();
  const lname=document.getElementById('co-lname').value.trim();
  const email=document.getElementById('co-email').value.trim();
  const phone=document.getElementById('co-phone').value.trim();
  const address=document.getElementById('co-address').value.trim();
  const city=document.getElementById('co-city').value.trim();
  if(!fname||!lname||!email||!phone||!address||!city){toast('Please fill in all shipping fields','error');return;}
  if(!state.cart.length){toast('Your cart is empty','error');return;}
  const payment=document.querySelector('input[name="payment"]:checked')?.value||'cod';
  const t=getCartTotals();
  const orderId='CC-'+Date.now().toString().slice(-6);
  const order={
    id:orderId,date:new Date().toISOString(),
    items:state.cart.map(x=>{const p=PRODUCTS.find(pr=>pr.id===x.id);return{name:p.name,emoji:p.emoji,qty:x.qty,price:p.price};}),
    total:t.total,payment,
    shipping:{fname,lname,email,phone,address,city},
    status:'processing',userEmail:state.user?.email
  };
  state.orders.unshift(order);
  state.cart=[];state.discount=0;save();
  updateCartBadge();renderCartDrawer();
  document.getElementById('success-order-id').textContent='#'+orderId;
  showModal('success');
}

// =================== ORDER HISTORY ===================
function renderHistory(){
  const el=document.getElementById('history-list');
  if(!el) return;
  // Re-read from localStorage so admin status updates (shipped/delivered) reflect here
  try { state.orders=JSON.parse(localStorage.getItem('cc_orders')||'[]'); } catch(e) {}
  const userOrders=state.orders.filter(o=>!state.user||o.userEmail===state.user?.email);
  if(!userOrders.length){
    el.innerHTML=`<div class="empty-state"><div class="icon">📦</div><h3>No orders yet</h3><p>You haven't placed any orders. Start shopping to see your order history here.</p><button class="btn btn-primary" onclick="showPage('shop')">Shop Now</button></div>`;
    return;
  }
  el.innerHTML=userOrders.map(o=>{
    const statusClass={processing:'processing',shipped:'shipped',delivered:'delivered'}[o.status]||'processing';
    return `<div class="history-item">
      <div class="history-header">
        <div><div class="order-id">#${o.id}</div><div class="order-date">${new Date(o.date).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'})}</div></div>
        <span class="order-status status-${statusClass}">${o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span>
      </div>
      <div class="history-products">${o.items.map(i=>`<span class="history-product-tag">${i.emoji} ${i.name} x${i.qty}</span>`).join('')}</div>
      <div class="history-footer">
        <div class="order-date">Payment: ${o.payment.toUpperCase()} · ${o.shipping.city}</div>
        <div class="history-total">₱${o.total.toLocaleString()}</div>
      </div>
    </div>`;
  }).join('');
}

// =================== SETTINGS ===================
function showSettingsPanel(id, el){
  document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('settings-'+id).classList.add('active');
  document.querySelectorAll('.settings-nav-item').forEach(n=>n.classList.remove('active'));
  el.classList.add('active');
}

function loadSettings(){
  if(!state.user) return;
  document.getElementById('s-fname').value=state.user.fname||'';
  document.getElementById('s-lname').value=state.user.lname||'';
  document.getElementById('s-email').value=state.user.email||'';
  document.getElementById('s-phone').value=state.user.phone||'';
  renderSavedAddresses();
}

function saveProfile(){
  if(!state.user){toast('Please login first','error');return;}
  state.user.fname=document.getElementById('s-fname').value.trim();
  state.user.lname=document.getElementById('s-lname').value.trim();
  state.user.phone=document.getElementById('s-phone').value.trim();
  const idx=state.users.findIndex(u=>u.email===state.user.email);
  if(idx>-1) state.users[idx]=state.user;
  save();renderNav();toast('Profile saved! ✓','success');
}

function changePassword(){
  if(!state.user) return;
  const oldpw=document.getElementById('s-oldpw').value;
  const newpw=document.getElementById('s-newpw').value;
  const conpw=document.getElementById('s-conpw').value;
  if(oldpw!==state.user.pw){toast('Current password is incorrect','error');return;}
  if(newpw.length<8){toast('New password must be 8+ characters','error');return;}
  if(newpw!==conpw){toast('Passwords do not match','error');return;}
  state.user.pw=newpw;
  const idx=state.users.findIndex(u=>u.email===state.user.email);
  if(idx>-1) state.users[idx].pw=newpw;
  save();toast('Password updated! 🔒','success');
}

function saveAddress(){
  if(!state.user){toast('Please login first','error');return;}
  const addr=document.getElementById('s-addr').value.trim();
  const city=document.getElementById('s-addr-city').value.trim();
  const zip=document.getElementById('s-addr-zip').value.trim();
  if(!addr||!city){toast('Please fill address fields','error');return;}
  if(!state.user.addresses) state.user.addresses=[];
  state.user.addresses.push({addr,city,zip});
  save();renderSavedAddresses();toast('Address saved! 📍','success');
}

function renderSavedAddresses(){
  const el=document.getElementById('saved-addresses');
  if(!el||!state.user) return;
  const addrs=state.user.addresses||[];
  if(!addrs.length){el.innerHTML='<p class="no-addresses">No saved addresses yet.</p>';return;}
  el.innerHTML=addrs.map((a,i)=>`<div class="saved-address-item"><span>📍 ${a.addr}, ${a.city} ${a.zip}</span><button class="btn btn-sm btn-danger" onclick="deleteAddress(${i})">✕</button></div>`).join('');
}

function deleteAddress(i){
  state.user.addresses.splice(i,1);save();renderSavedAddresses();toast('Address removed');
}

function clearHistory(){
  if(!confirm('Clear all order history? This cannot be undone.')) return;
  state.orders=state.orders.filter(o=>o.userEmail!==state.user?.email);
  save();renderHistory();toast('Order history cleared');
}

function deleteAccount(){
  if(!confirm('Delete your account? This is permanent!')) return;
  state.users=state.users.filter(u=>u.email!==state.user.email);
  state.orders=state.orders.filter(o=>o.userEmail!==state.user.email);
  state.user=null;localStorage.removeItem('cc_user');save();
  renderNav();showPage('home');toast('Account deleted.');
}

// =================== CONTACT ===================
function sendContactForm(){
  const name=document.getElementById('contact-name').value.trim();
  const email=document.getElementById('contact-email').value.trim();
  const msg=document.getElementById('contact-msg').value.trim();
  if(!name||!email||!msg){toast('Please fill in all fields','error');return;}
  toast('Message sent! We\'ll get back to you soon 📧','success');
  document.getElementById('contact-name').value='';
  document.getElementById('contact-email').value='';
  document.getElementById('contact-msg').value='';
}

// =================== SEARCH ===================
function handleSearch(q){
  const res=document.getElementById('search-results');
  if(!q.trim()){res.classList.remove('show');return;}
  const matches=PRODUCTS.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.cat.toLowerCase().includes(q.toLowerCase())||p.tags.some(t=>t.toLowerCase().includes(q.toLowerCase())));
  if(!matches.length){
    res.innerHTML='<div class="search-no-results">No results found</div>';
    res.classList.add('show');
    return;
  }
  res.innerHTML=matches.slice(0,6).map(p=>`<div class="search-item" onclick="openProduct(${p.id});document.getElementById('search-input').value='';document.getElementById('search-results').classList.remove('show')">
    <div class="search-item-emoji">${p.emoji}</div>
    <div style="flex:1"><div class="name">${p.name}</div><div class="price">₱${p.price.toLocaleString()}</div></div>
  </div>`).join('');
  res.classList.add('show');
}

document.addEventListener('click',function(e){
  const sr=document.getElementById('search-results');
  const si=document.getElementById('search-input');
  if(sr&&si&&!sr.contains(e.target)&&!si.contains(e.target)) sr.classList.remove('show');
});

// =================== TOAST ===================
function toast(msg,type=''){
  const t=document.getElementById('toast');
  const el=document.createElement('div');
  el.className='toast-msg'+(type?' '+type:'');
  el.textContent=msg;t.appendChild(el);
  setTimeout(()=>{el.style.animation='fadeOut .3s ease forwards';setTimeout(()=>el.remove(),300)},3000);
}

// =================== SIDEBAR TOGGLE (MOBILE) ===================
function toggleSidebar(){
  const s=document.getElementById('sidebar');
  s.classList.toggle('open');s.classList.toggle('hidden');
  if(!s.classList.contains('hidden')) document.getElementById('main').classList.add('full');
  else document.getElementById('main').classList.remove('full');
}

if(window.innerWidth<=768){
  document.getElementById('main').classList.add('full');
  document.getElementById('footer').classList.add('full');
}

window.addEventListener('resize',()=>{
  const toggle=document.getElementById('menu-toggle');
  if(toggle) toggle.style.display=window.innerWidth<=768?'block':'none';
});

// =================== ADMIN SYNC: listen for status updates from admin tab ──
window.addEventListener('storage', function(e) {
  if (e.key === 'cc_orders') {
    // Re-read orders so status changes made in admin reflect in Order History
    try { state.orders = JSON.parse(e.newValue || '[]'); } catch(err) {}
    // If user is currently on the history page, refresh it
    const histPage = document.getElementById('page-history');
    if (histPage && histPage.classList.contains('active')) {
      renderHistory();
    }
  }
});
