/* Shop: data-driven catalogue, combined filters, sorting, wishlist and quick-view modal. */
'use strict';
document.addEventListener('DOMContentLoaded', () => {
    const categories = ['all', 'vases', 'tableware', 'candles', 'botanicals', 'sets'];
    let activeCategory = 'all', query = '', maxPrice = 100, wishlistOnly = false, sortBy = 'featured';
    const grid = document.getElementById('products-grid');
    const qs = new URLSearchParams(location.search);
    if (categories.includes(qs.get('cat'))) activeCategory = qs.get('cat');
    const buttons = document.getElementById('category-buttons');
    categories.forEach(cat => {
        const count = cat === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === cat).length;
        const btn = document.createElement('button');
        btn.dataset.cat = cat;
        btn.textContent = `${cat.toUpperCase()} ${count}`;
        btn.addEventListener('click', () => {
            activeCategory = cat;
            history.replaceState(null, '', cat === 'all' ? 'shop.html' : `?cat=${cat}`);
            renderProducts();
        });
        buttons.append(btn);
    });
    function highlight(text, term) {
        const clean = escapeHtml(text);
        if (!term) return clean;
        const pos = text.toLowerCase().indexOf(term.toLowerCase());
        if (pos < 0) return clean;
        return escapeHtml(text.slice(0, pos)) + '<mark>' + escapeHtml(text.slice(pos, pos + term.length)) + '</mark>' + escapeHtml(text.slice(pos + term.length));
    }
    function renderProducts() {
        const wishes = getWishlist();
        const found = PRODUCTS.filter(p => (activeCategory === 'all' || p.category === activeCategory) && p.price <= maxPrice && (!wishlistOnly || wishes.includes(p.id)) && `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase()));
        const sorts = { 'price-low': (a, b) => a.price - b.price, 'price-high': (a, b) => b.price - a.price, 'rating': (a, b) => b.rating - a.rating, 'name': (a, b) => a.name.localeCompare(b.name) };
        if (sorts[sortBy]) found.sort(sorts[sortBy]);
        buttons.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.cat === activeCategory));
        grid.innerHTML = found.map(p => `<article class="product-card"><div class="product-image"><img loading="lazy" src="${imageFor(p)}" alt="${escapeHtml(p.name)}">${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}<button class="product-heart ${wishes.includes(p.id) ? 'active' : ''}" data-action="wish" data-id="${p.id}" aria-label="Toggle wishlist for ${escapeHtml(p.name)}">${wishes.includes(p.id) ? '♥' : '♡'}</button></div><div class="product-info"><div class="product-upper"><small class="product-category">${p.category.toUpperCase()}</small><span class="rating">★ ${p.rating.toFixed(1)}</span></div><h3>${highlight(p.name.toUpperCase(), query)}</h3><p>${highlight(p.description, query)}</p><div class="product-bottom"><strong class="product-price">${money(p.price)}</strong><button data-action="view" data-id="${p.id}">VIEW</button><button data-action="add" data-id="${p.id}">ADD</button></div></div></article>`).join('');
        document.getElementById('result-count').textContent = `${found.length} OF ${PRODUCTS.length} PIECES`;
        document.getElementById('wishlist-count').textContent = wishes.length;
        document.getElementById('empty-state').classList.toggle('hidden', !!found.length);
    }
    grid.addEventListener('click', event => {
        const btn = event.target.closest('button[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;
        if (action === 'wish') toggleWish(id);
        if (action === 'add') addToBag(id);
        if (action === 'view') openQuickview(id);
    });
    document.addEventListener('citra:wishlist', () => {
        renderProducts();
        if (currentProduct) renderQuickview();
    });
    document.getElementById('product-search').addEventListener('input', e => {
        query = e.target.value.trim();
        renderProducts();
    });
    document.getElementById('product-sort').addEventListener('change', e => {
        sortBy = e.target.value;
        renderProducts();
    });
    document.getElementById('price-filter').addEventListener('input', e => {
        maxPrice = Number(e.target.value);
        document.getElementById('price-label').textContent = money(maxPrice);
        renderProducts();
    });
    document.getElementById('wishlist-only').addEventListener('change', e => {
        wishlistOnly = e.target.checked;
        renderProducts();
    });
    document.getElementById('clear-filters').addEventListener('click', () => {
        activeCategory = 'all';
        query = '';
        maxPrice = 100;
        wishlistOnly = false;
        sortBy = 'featured';
        document.getElementById('product-search').value = '';
        document.getElementById('product-sort').value = 'featured';
        document.getElementById('price-filter').value = 100;
        document.getElementById('price-label').textContent = '$100';
        document.getElementById('wishlist-only').checked = false;
        history.replaceState(null, '', 'shop.html');
        renderProducts();
    });
    let currentProduct = null, quantity = 1;
    const backdrop = document.getElementById('quickview-backdrop');
    function renderQuickview() {
        const p = currentProduct;
        if (!p) return;
        document.getElementById('quickview-image').src = imageFor(p);
        document.getElementById('quickview-image').alt = p.name;
        document.getElementById('quickview-category').textContent = p.category.toUpperCase();
        document.getElementById('quickview-rating').textContent = `★ ${p.rating.toFixed(1)}`;
        document.getElementById('quickview-name').textContent = p.name.toUpperCase();
        document.getElementById('quickview-price').textContent = money(p.price);
        document.getElementById('quickview-description').textContent = p.description;
        document.getElementById('quickview-size').textContent = p.size;
        document.getElementById('quickview-material').textContent = p.material;
        document.getElementById('quickview-quantity').textContent = quantity;
        document.getElementById('quickview-add').textContent = `ADD — ${money(p.price * quantity)}`;
        const wish = getWishlist().includes(p.id);
        const heart = document.getElementById('quickview-heart');
        heart.textContent = wish ? '♥' : '♡';
        heart.classList.toggle('active', wish);
    }
    function openQuickview(id) {
        const p = getProduct(id);
        if (!p) return;
        currentProduct = p;
        quantity = 1;
        renderQuickview();
        showOverlay('quickview-backdrop');
        const url = new URL(location.href);
        url.searchParams.set('product', id);
        history.replaceState(null, '', url);
        document.getElementById('quickview-close').focus();
    }
    function closeQuickview() {
        closeOverlay('quickview-backdrop');
        currentProduct = null;
        const url = new URL(location.href);
        url.searchParams.delete('product');
        history.replaceState(null, '', url);
    }
    document.getElementById('quickview-close').addEventListener('click', closeQuickview);
    backdrop.addEventListener('click', e => {
        if (e.target === backdrop) closeQuickview();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !backdrop.hidden) closeQuickview();
    });
    document.getElementById('quickview-minus').addEventListener('click', () => {
        quantity = Math.max(1, quantity - 1);
        renderQuickview();
    });
    document.getElementById('quickview-plus').addEventListener('click', () => {
        quantity = Math.min(99, quantity + 1);
        renderQuickview();
    });
    document.getElementById('quickview-add').addEventListener('click', () => {
        if (currentProduct) {
            addToBag(currentProduct.id, quantity);
            closeQuickview();
        }
    });
    document.getElementById('quickview-heart').addEventListener('click', () => {
        if (currentProduct) toggleWish(currentProduct.id);
    });
    renderProducts();
    if (qs.has('product')) openQuickview(qs.get('product'));
});
