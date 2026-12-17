/* Citra & Co. — shared product data, bag, wishlist, navigation and notifications.
   No external JavaScript framework is used. */
'use strict';
const PRODUCTS = [
    { id: 'amber-bud-vase', name: 'Amber Bud Vase', price: 48, category: 'vases', rating: 4.9, badge: 'STUDIO PICK', description: 'Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.', size: '14cm × 10cm', material: 'Stoneware' },
    { id: 'chalk-moon-vase', name: 'Chalk Moon Vase', price: 64, category: 'vases', rating: 4.8, badge: 'BESTSELLER', description: 'A round chalky white vessel with a matte mineral glaze. Made for olive branches.', size: '22cm × 22cm', material: 'Stoneware' },
    { id: 'peach-column-vase', name: 'Peach Column Vase', price: 42, category: 'vases', rating: 4.6, badge: '', description: 'Tall and slender in soft peach clay. Lovely in pairs on a shelf.', size: '24cm × 9cm', material: 'Ceramic' },
    { id: 'citrus-fruit-bowl', name: 'Citrus Fruit Bowl', price: 56, category: 'tableware', rating: 4.9, badge: 'NEW', description: 'A wide, deep bowl thrown for piles of seasonal fruit on the kitchen table.', size: '26cm × 12cm', material: 'Stoneware' },
    { id: 'morning-cup', name: 'Morning Cup', price: 18, category: 'tableware', rating: 4.7, badge: '', description: 'Holds a generous 300ml of tea or coffee. Glazed inside, raw clay outside.', size: '300ml', material: 'Stoneware' },
    { id: 'trinket-dish', name: 'Trinket Dish', price: 14, category: 'tableware', rating: 4.5, badge: '', description: 'A small shallow dish for rings, keys or a slice of something sweet.', size: '12cm × 4cm', material: 'Ceramic' },
    { id: 'golden-hour-candle', name: 'Golden Hour Candle', price: 24, category: 'candles', rating: 4.8, badge: 'BESTSELLER', description: 'Soy wax pillar scented with neroli, bergamot and warm amber.', size: '250g', material: 'Soy wax' },
    { id: 'orange-peel-tin', name: 'Orange Peel Tin', price: 16, category: 'candles', rating: 4.4, badge: '', description: 'A travel tin candle that smells like peeling a fresh orange.', size: '120g', material: 'Soy wax' },
    { id: 'dried-pampas-bundle', name: 'Dried Pampas Bundle', price: 22, category: 'botanicals', rating: 4.6, badge: '', description: 'Fluffy, naturally dried pampas stems that last for years.', size: '55cm stems', material: 'Dried grass' },
    { id: 'olive-stem-bunch', name: 'Olive Stem Bunch', price: 28, category: 'botanicals', rating: 4.7, badge: 'NEW', description: 'Preserved olive branches with silvery green leaves.', size: '60cm stems', material: 'Preserved olive' },
    { id: 'dried-citrus-garland', name: 'Dried Citrus Garland', price: 19, category: 'botanicals', rating: 4.5, badge: '', description: 'Slow-dried orange slices strung on cotton twine. Smells like the holidays.', size: '1.5m', material: 'Dried orange' },
    { id: 'morning-set', name: 'Morning Set', price: 96, category: 'sets', rating: 5.0, badge: 'SAVE 15%', description: 'Two morning cups, a trinket dish and a candle — the full slow-morning ritual.', size: '4-piece set', material: 'Mixed ceramics' }
];
const STORAGE_KEYS = { bag: 'citra_bag_v1', wishlist: 'citra_wishlist_v1', bookings: 'citra_bookings_v1', emails: 'citra_newsletter_v1' };
function readSaved(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
}
function save(key, val) {
    try {
        localStorage.setItem(key, JSON.stringify(val));
    } catch {
        toast('Browser storage unavailable');
    }
}
function imageFor(product) {
    return `images/${product.id}.svg`;
}
function getProduct(id) {
    return PRODUCTS.find(p => p.id === id);
}
function getBag() {
    const value = readSaved(STORAGE_KEYS.bag, {});
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function bagTotal() {
    return Object.entries(getBag()).reduce((sum, [id, qty]) => sum + (getProduct(id)?.price || 0) * Number(qty || 0), 0);
}
function getWishlist() {
    const value = readSaved(STORAGE_KEYS.wishlist, []);
    return Array.isArray(value) ? value : [];
}
function money(n) {
    return `$${Number(n).toFixed(0)}`;
}
function toast(message) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}
function addToBag(id, qty = 1) {
    const p = getProduct(id);
    if (!p) return;
    const bag = getBag();
    bag[id] = (bag[id] || 0) + Math.max(1, qty);
    save(STORAGE_KEYS.bag, bag);
    renderBag();
    toast(`${p.name} added to your bag`);
}
function updateBag(id, qty) {
    const bag = getBag();
    if (qty <= 0) delete bag[id];
    else bag[id] = Math.min(99, qty);
    save(STORAGE_KEYS.bag, bag);
    renderBag();
    if (qty <= 0) toast('Item removed from bag');
}
function toggleWish(id) {
    let list = getWishlist();
    const has = list.includes(id);
    list = has ? list.filter(x => x !== id) : [...list, id];
    save(STORAGE_KEYS.wishlist, list);
    document.dispatchEvent(new Event('citra:wishlist'));
    toast(has ? 'Removed from wishlist' : 'Added to wishlist');
    return !has;
}
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function renderBag() {
    const bag = getBag();
    const count = Object.values(bag).reduce((n, x) => n + Number(x), 0);
    document.querySelectorAll('.bag-count').forEach(e => e.textContent = count);
    const items = document.getElementById('bag-items');
    if (!items) return;
    const entries = Object.entries(bag).filter(([id, qty]) => getProduct(id) && qty > 0);
    items.innerHTML = entries.length ? entries.map(([id, qty]) => {
        const p = getProduct(id);
        return `<article class="bag-item"><img src="${imageFor(p)}" alt="${escapeHtml(p.name)}"><div class="bag-item-info"><h3>${escapeHtml(p.name.toUpperCase())}</h3><small>${p.category.toUpperCase()}</small><div><div class="quantity-control"><button data-bag-action="minus" data-id="${id}" aria-label="Decrease ${escapeHtml(p.name)}">−</button><span>${qty}</span><button data-bag-action="plus" data-id="${id}" aria-label="Increase ${escapeHtml(p.name)}">+</button></div></div></div><button class="bag-item-remove" data-bag-action="remove" data-id="${id}" aria-label="Remove ${escapeHtml(p.name)}">×</button><strong class="bag-item-price">${money(p.price * qty)}</strong></article>`;
    }).join('') : '<div class="bag-empty"><h2>Your bag is empty</h2><p>Beautiful little things are waiting in the shop.</p></div>';
    const total = bagTotal();
    document.getElementById('bag-subtotal').textContent = money(total);
    const remaining = Math.max(0, 80 - total);
    document.getElementById('shipping-message').textContent = remaining ? `Add ${money(remaining)} more for free shipping!` : 'Yay! Your order ships free.';
    document.getElementById('shipping-fill').style.width = `${Math.min(100, total / 80 * 100)}%`;
    document.getElementById('bag-checkout').disabled = !entries.length;
}
function showOverlay(id) {
    const el = document.getElementById(id);
    if (el) {
        el.hidden = false;
        document.body.classList.add('overlay-open');
    }
}
function closeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
    if (!document.querySelector('.overlay-backdrop:not([hidden]),.modal-backdrop:not([hidden])')) document.body.classList.remove('overlay-open');
}
function openBag() {
    renderBag();
    showOverlay('bag-backdrop');
}
function closeBag() {
    closeOverlay('bag-backdrop');
}
function setupShared() {
    document.querySelectorAll('.current-year').forEach(el => el.textContent = new Date().getFullYear());
    const overlay = document.getElementById('shared-overlays');
    overlay.innerHTML = `<div class="overlay-backdrop" id="bag-backdrop" hidden><aside class="bag-panel" role="dialog" aria-modal="true" aria-label="Shopping bag"><div class="bag-panel-header"><h2>YOUR BAG <span>(<span class="bag-count">0</span>)</span></h2><button class="icon-close" data-close-bag aria-label="Close bag">×</button></div><div class="shipping-progress"><strong id="shipping-message">Add $80 more for free shipping!</strong><div class="progress-track"><div class="progress-fill" id="shipping-fill"></div></div></div><div class="bag-items" id="bag-items"></div><div class="bag-bottom"><div class="bag-subtotal">SUBTOTAL <strong id="bag-subtotal">$0</strong></div><button id="bag-checkout" class="btn-orange">CHECKOUT</button><button class="continue-shopping" data-close-bag>CONTINUE SHOPPING</button></div></aside></div>`;
    document.querySelectorAll('[data-open-bag]').forEach(btn => btn.addEventListener('click', openBag));
    document.getElementById('bag-backdrop').addEventListener('click', event => {
        if (event.target.id === 'bag-backdrop' || event.target.closest('[data-close-bag]')) closeBag();
        const btn = event.target.closest('[data-bag-action]');
        if (!btn) return;
        const { id, bagAction } = btn.dataset;
        const q = getBag()[id] || 0;
        updateBag(id, bagAction === 'plus' ? q + 1 : bagAction === 'minus' ? q - 1 : 0);
    });
    document.getElementById('bag-checkout').addEventListener('click', () => {
        if (!Object.keys(getBag()).length) return;
        const order = `CT-${Date.now().toString().slice(-7)}`;
        save(STORAGE_KEYS.bag, {});
        renderBag();
        closeBag();
        toast(`Order ${order} placed! Thank you.`);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeBag();
    });
    const menu = document.querySelector('.mobile-menu-trigger');
    const nav = document.querySelector('.mobile-nav');
    menu?.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menu.textContent = open ? '×' : '☰';
        menu.setAttribute('aria-expanded', open);
    });
    nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        nav.classList.remove('open');
        menu.textContent = '☰';
        menu.setAttribute('aria-expanded', false);
    }));
    const topBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => topBtn?.classList.toggle('visible', window.scrollY > 480), { passive: true });
    topBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    renderBag();
}
document.addEventListener('DOMContentLoaded', setupShared);
