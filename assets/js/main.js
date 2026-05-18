document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
    const themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');

    // Change the icons inside the button based on previous settings
    if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        themeToggleLightIcon.classList.remove('hidden');
        document.documentElement.classList.add('dark');
    } else {
        themeToggleDarkIcon.classList.remove('hidden');
    }

    themeToggleBtn.addEventListener('click', function() {
        // toggle icons inside button
        themeToggleDarkIcon.classList.toggle('hidden');
        themeToggleLightIcon.classList.toggle('hidden');

        // if set via local storage previously
        if (localStorage.getItem('color-theme')) {
            if (localStorage.getItem('color-theme') === 'light') {
                document.documentElement.classList.add('dark');
                localStorage.setItem('color-theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('color-theme', 'light');
            }

        // if NOT set via local storage previously
        } else {
            if (document.documentElement.classList.contains('dark')) {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('color-theme', 'light');
            } else {
                document.documentElement.classList.add('dark');
                localStorage.setItem('color-theme', 'dark');
            }
        }
    });

    // --- Common Inits ---
    initShop();
    initHomepageProducts();
    initProductDetail();
    updateCartCount();
    updateWishlistCount();

    // --- Tab Switching ---
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            
            // UI Update
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Content Update
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            document.getElementById(`tab-${target}`).classList.add('active');
        });
    });
});

function initProductDetail() {
    const container = document.getElementById('product-detail-container');
    if (!container) return;

    const id = new URLSearchParams(window.location.search).get('id');
    const p = products.find(x => x.id == id);
    if (!p) {
        container.innerHTML = `<div class="text-center py-20 text-slate-400 font-bold">Product not found. <a href="shop.html" class="text-green-700 underline">Back to Shop</a></div>`;
        return;
    }

    // Update Breadcrumbs & Meta
    document.title = `${p.name} | VitalBloom Wellness`;
    document.getElementById('breadcrumb-product-name').textContent = p.name;

    // Render Main Info
    container.innerHTML = `
        <div class="grid lg:grid-cols-2 gap-20 items-start">
            <!-- Left: Image Gallery -->
            <div class="space-y-6 sticky top-40">
                <div class="img-zoom-container rounded-[4rem] bg-slate-50 shadow-2xl border-8 border-white overflow-hidden relative group">
                    <img src="${p.image}" class="w-full h-full object-cover" id="main-product-img">
                    <div class="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-xl p-4 rounded-3xl opacity-0 group-hover:opacity-100 transition text-white text-center text-xs font-black uppercase tracking-widest">Roll over to zoom</div>
                </div>
                <div class="flex gap-4 justify-center">
                    <button class="w-24 h-24 rounded-3xl overflow-hidden border-4 border-green-700 p-1 bg-white"><img src="${p.image}" class="w-full h-full object-cover rounded-2xl"></button>
                    <button class="w-24 h-24 rounded-3xl overflow-hidden border-4 border-transparent p-1 bg-slate-50 hover:border-slate-200 transition"><img src="https://images.unsplash.com/photo-1576071804486-b8bc22106dbf?auto=format&fit=crop&q=80&w=400" class="w-full h-full object-cover rounded-2xl opacity-50"></button>
                </div>
            </div>

            <!-- Right: Product Info -->
            <div class="flex flex-col">
                <div class="flex justify-between items-start mb-6">
                    <span class="px-5 py-2 rounded-full bg-green-50 text-green-700 text-xs font-black uppercase tracking-widest">${p.category}</span>
                    <button onclick="toggleWishlist(${p.id})" class="p-4 rounded-full border border-slate-100 hover:bg-red-50 transition group">
                        <svg class="w-6 h-6 ${isInWishlist(p.id) ? 'text-red-500 fill-current' : 'text-slate-300 group-hover:text-red-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                    </button>
                </div>

                <h1 class="text-6xl md:text-7xl font-black text-slate-900 mb-8 leading-tight tracking-tighter">${p.name}</h1>
                
                <div class="flex items-center gap-6 mb-10">
                    <div class="flex text-yellow-400">
                        ${Array(5).fill().map((_, i) => `<svg class="w-5 h-5 fill-current ${i < Math.floor(p.rating) ? '' : 'text-slate-200'}" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>`).join('')}
                    </div>
                    <span class="text-slate-400 font-bold text-sm">${p.reviews} Verified Customer Reviews</span>
                </div>

                <div class="flex items-baseline gap-6 mb-12">
                    <span class="text-6xl font-black text-green-700">Rs. ${p.price}</span>
                    ${p.originalPrice ? `<span class="text-2xl text-slate-300 font-bold line-through">Rs. ${p.originalPrice}</span>` : ''}
                </div>

                <p class="text-xl text-slate-500 leading-relaxed mb-12">${p.description}</p>

                <!-- Configuration -->
                <div class="flex flex-col gap-10 mb-12">
                    <div>
                        <h4 class="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Quantity</h4>
                        <div class="flex items-center gap-6">
                            <div class="flex items-center bg-slate-50 p-2 rounded-2xl border border-slate-100">
                                <button onclick="updateQty(-1)" class="qty-btn font-bold text-xl">-</button>
                                <span class="w-16 text-center font-black text-xl text-slate-900" id="p-qty">1</span>
                                <button onclick="updateQty(1)" class="qty-btn font-bold text-xl">+</button>
                            </div>
                            <p class="text-sm font-bold text-slate-400">Limit 10 per customer.</p>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col sm:flex-row gap-6">
                    <button onclick="handleAddToCart(event, ${p.id})" class="flex-1 bg-slate-900 text-white py-7 rounded-[2.5rem] font-black text-xl hover:bg-green-700 transition shadow-2xl btn-luxury">Add to Cart</button>
                    <button class="flex-1 bg-green-700 text-white py-7 rounded-[2.5rem] font-black text-xl hover:bg-green-800 transition shadow-2xl shadow-green-100">Buy Now</button>
                </div>

                <!-- Trust Signals -->
                <div class="mt-16 grid grid-cols-2 gap-8 border-t border-slate-100 pt-16">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-green-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></div>
                        <span class="text-sm font-black text-slate-900">Free Express Shipping</span>
                    </div>
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-green-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg></div>
                        <span class="text-sm font-black text-slate-900">30-Day Pure Guarantee</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Fill Tab Content
    document.getElementById('detail-full-description').textContent = p.description + " Developed with elite athletes and bio-hackers in mind, this formula provides sustained releases of critical nutrients. It's not just a supplement; it's a lifestyle upgrade.";
    
    document.getElementById('detail-ingredients-list').innerHTML = p.ingredients.map(ing => `
        <div class="flex items-center gap-4 p-6 bg-slate-50 rounded-3xl">
            <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-700 font-black text-xs">BIO</div>
            <span class="font-black text-slate-900">${ing}</span>
        </div>
    `).join('');

    document.getElementById('detail-benefits-list').innerHTML = p.benefits.map(ben => `
        <div class="p-8 border-2 border-slate-50 rounded-[3rem] hover:border-green-100 transition">
            <div class="w-12 h-12 bg-green-700 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-green-100">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            </div>
            <h5 class="text-xl font-black text-slate-900">${ben}</h5>
        </div>
    `).join('');

    renderRelatedProducts(p.category, p.id);
}

function updateQty(change) {
    const el = document.getElementById('p-qty');
    let current = parseInt(el.textContent);
    current += change;
    if (current < 1) current = 1;
    if (current > 10) current = 10;
    el.textContent = current;
}

function renderRelatedProducts(category, excludeId) {
    const grid = document.getElementById('related-products-grid');
    if (!grid) return;

    const related = products.filter(p => p.category === category && p.id != excludeId).slice(0, 4);
    
    grid.innerHTML = related.map(p => {
        const badgeHTML = p.badge ? `<div class="badge ${p.badge === 'Best Seller' ? 'badge-best-seller' : 'badge-premium'}">${p.badge}</div>` : '';
        return `
        <div class="product-card bg-white rounded-[3rem] p-8 shadow-sm border border-slate-100 group reveal active relative">
            ${badgeHTML}
            <div class="relative h-64 mb-8 overflow-hidden rounded-[2.5rem] bg-slate-50">
                <img src="${p.image}" class="w-full h-full object-cover zoom-img">
                <button onclick="handleAddToCart(event, ${p.id})" class="absolute bottom-4 right-4 bg-green-700 text-white p-4 rounded-2xl shadow-2xl transform translate-y-12 group-hover:translate-y-0 transition duration-500">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                </button>
            </div>
            <a href="product-detail.html?id=${p.id}" class="block">
                <h3 class="text-lg font-black text-slate-900 mb-2 line-clamp-1">${p.name}</h3>
                <span class="text-xl font-black text-green-700">Rs. ${p.price}</span>
            </a>
        </div>
    `;}).join('');
}

// --- Shop State ---
let activeFilters = {
    category: 'All Products',
    price: 20000,
    rating: 0,
    search: '',
    sort: 'featured'
};

let currentProductsCount = 9;

function initShop() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    // Category Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilters.category = btn.getAttribute('data-category');
            applyFilters();
        });
    });

    // Price Range
    const priceRange = document.getElementById('price-range');
    const priceValue = document.getElementById('price-value');
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            activeFilters.price = parseInt(e.target.value);
            priceValue.textContent = `Rs. ${activeFilters.price}`;
            applyFilters();
        });
    }

    // Rating Filters
    document.querySelectorAll('input[name="rating"]').forEach(input => {
        input.addEventListener('change', (e) => {
            activeFilters.rating = parseFloat(e.target.value);
            applyFilters();
        });
    });

    // Search
    const searchInput = document.getElementById('product-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            activeFilters.search = e.target.value.toLowerCase();
            applyFilters();
        });
    }

    // Sort
    const sortSelect = document.getElementById('sort-products');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            activeFilters.sort = e.target.value;
            applyFilters();
        });
    }

    // Load More
    const loadMoreBtn = document.getElementById('load-more');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            currentProductsCount += 6;
            applyFilters();
        });
    }

    applyFilters();
}

function applyFilters() {
    let filtered = products.filter(p => {
        const catMatch = activeFilters.category === 'All Products' || p.category === activeFilters.category;
        const priceMatch = p.price <= activeFilters.price;
        const ratingMatch = p.rating >= activeFilters.rating;
        const searchMatch = p.name.toLowerCase().includes(activeFilters.search) || 
                           p.category.toLowerCase().includes(activeFilters.search);
        return catMatch && priceMatch && ratingMatch && searchMatch;
    });

    // Sorting
    if (activeFilters.sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
    if (activeFilters.sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
    if (activeFilters.sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

    const container = document.getElementById('load-more-container');
    if (container) {
        if (filtered.length <= currentProductsCount) container.classList.add('hidden');
        else container.classList.remove('hidden');
    }

    renderProducts(filtered.slice(0, currentProductsCount));
}

function renderProducts(toRender) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    if (toRender.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-20 text-center text-slate-500 text-xl font-bold">No matches found.</div>`;
        return;
    }
    grid.innerHTML = toRender.map(p => {
        const isWish = isInWishlist(p.id);
        const badgeHTML = p.badge ? `<div class="badge ${p.badge === 'Best Seller' ? 'badge-best-seller' : 'badge-premium'}">${p.badge}</div>` : '';
        return `
        <div class="product-card bg-white rounded-[3rem] p-8 shadow-sm border border-slate-100 group reveal active relative">
            ${badgeHTML}
            <div class="relative h-72 mb-8 overflow-hidden rounded-[2.5rem] bg-slate-50">
                <img src="${p.image}" class="w-full h-full object-cover zoom-img">
                <div class="absolute inset-0 bg-green-900/5 opacity-0 group-hover:opacity-100 transition duration-500 flex items-center justify-center">
                    <button onclick="openQuickView(${p.id})" class="quick-view-trigger bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-sm shadow-xl hover:bg-green-700 hover:text-white transition">Quick View</button>
                </div>
                <div class="absolute top-4 right-4 flex flex-col gap-3 transform translate-x-12 group-hover:translate-x-0 transition duration-500">
                    <button onclick="toggleWishlist(${p.id})" class="p-3 rounded-full bg-white shadow-lg ${isWish ? 'text-red-500' : 'text-slate-300'} hover:text-red-500 transition">
                        <svg class="w-5 h-5" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                    </button>
                </div>
                <button onclick="handleAddToCart(event, ${p.id})" class="absolute bottom-4 right-4 bg-green-700 text-white p-4 rounded-2xl shadow-2xl transform translate-y-12 group-hover:translate-y-0 transition duration-500 hover:bg-green-800">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                </button>
            </div>
            <a href="product-detail.html?id=${p.id}" class="block">
                <span class="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2 block">${p.category}</span>
                <h3 class="text-xl font-black text-slate-900 mb-4 line-clamp-1 group-hover:text-green-700 transition">${p.name}</h3>
                <div class="flex items-center justify-between">
                    <span class="text-3xl font-black text-slate-900">Rs. ${p.price}</span>
                    <div class="flex items-center text-accent">
                        <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                        <span class="ml-1 text-sm font-bold text-slate-400">${p.rating}</span>
                    </div>
                </div>
            </a>
        </div>
    `;}).join('');
}

function handleAddToCart(e, id) {
    const btn = e.currentTarget;
    const card = btn.closest('.product-card') || btn.closest('.carousel-item') || btn.closest('.grid');
    const img = card ? card.querySelector('img') : null;
    const cartIcon = document.getElementById('cart-toggle');
    const qty = parseInt(document.getElementById('p-qty')?.textContent || 1);

    if (!img || !cartIcon) {
        addToVB(id, qty);
        return;
    }

    const clone = img.cloneNode();
    const rect = img.getBoundingClientRect();
    const cartRect = cartIcon.getBoundingClientRect();
    clone.classList.add('fly-item');
    clone.style.width = rect.width + 'px';
    clone.style.height = rect.height + 'px';
    clone.style.top = rect.top + 'px';
    clone.style.left = rect.left + 'px';
    document.body.appendChild(clone);

    setTimeout(() => {
        clone.style.width = '20px';
        clone.style.height = '20px';
        clone.style.top = cartRect.top + 'px';
        clone.style.left = (cartRect.left + 10) + 'px';
        clone.style.opacity = '0';
    }, 10);

    setTimeout(() => {
        clone.remove();
        addToVB(id, qty);
    }, 800);
}

function openQuickView(id) {
    const p = products.find(x => x.id === id);
    const body = document.getElementById('quick-view-body');
    const modal = document.getElementById('quick-view-modal');
    
    // Show Loading Skeleton first
    body.innerHTML = `
        <div class="grid lg:grid-cols-2 gap-20">
            <div class="skeleton-img skeleton"></div>
            <div class="space-y-6">
                <div class="skeleton-text skeleton w-1/4"></div>
                <div class="skeleton-title skeleton"></div>
                <div class="skeleton-text skeleton w-1/3"></div>
                <div class="skeleton-text skeleton"></div>
                <div class="skeleton-text skeleton"></div>
                <div class="skeleton-text skeleton w-1/2"></div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Simulate loading
    setTimeout(() => {
        body.innerHTML = `
            <div class="grid lg:grid-cols-2 gap-20 items-center">
                <div class="relative group">
                    <div class="absolute -inset-4 bg-green-500/10 rounded-[4rem] blur-2xl group-hover:bg-green-500/20 transition duration-500"></div>
                    <img src="${p.image}" class="relative z-10 w-full h-[500px] object-cover rounded-[3.5rem] shadow-2xl border-8 border-white dark:border-slate-800">
                </div>
                <div class="flex flex-col">
                    <span class="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest mb-6 w-fit">${p.category}</span>
                    <h2 class="text-6xl font-black text-slate-900 mb-6 leading-tight tracking-tighter">${p.name}</h2>
                    <div class="flex items-center gap-6 mb-8">
                        <span class="text-5xl font-black text-green-700">Rs. ${p.price}</span>
                        <div class="flex text-yellow-400">
                            ${Array(5).fill().map((_, i) => `<svg class="w-5 h-5 fill-current ${i < Math.floor(p.rating) ? '' : 'text-slate-200'}" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>`).join('')}
                        </div>
                    </div>
                    <p class="text-xl text-slate-500 mb-12 leading-relaxed">${p.description}</p>
                    <div class="flex gap-6">
                        <button onclick="addToVB(${p.id}); closeQuickView();" class="flex-1 bg-slate-900 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-green-700 transition shadow-2xl">Add to Cart</button>
                        <a href="product-detail.html?id=${p.id}" class="px-10 py-6 rounded-[2rem] border-2 border-slate-100 font-black text-slate-900 hover:bg-slate-50 transition flex items-center justify-center">Details</a>
                    </div>
                </div>
            </div>
        `;
    }, 600);
}

function closeQuickView() {
    const modal = document.getElementById('quick-view-modal');
    if(modal) modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// --- Back to Top ---
window.addEventListener('scroll', () => {
    const btn = document.getElementById('back-to-top');
    if (window.scrollY > 500) {
        btn.classList.add('visible');
    } else {
        btn.classList.remove('visible');
    }
});

document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function bumpIcon(id) {
    const el = document.getElementById(id);
    if (el) {
        el.classList.add('count-bump');
        setTimeout(() => el.classList.remove('count-bump'), 300);
    }
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const el = document.getElementById('cart-count');
    if (el) el.textContent = count;
}

function updateWishlistCount() {
    const count = (JSON.parse(localStorage.getItem('wishlist')) || []).length;
    const el = document.getElementById('wishlist-count');
    if (el) el.textContent = count;
}

function isInWishlist(id) {
    return (JSON.parse(localStorage.getItem('wishlist')) || []).includes(id);
}

function toggleWishlist(id) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const idx = wishlist.indexOf(id);
    if (idx === -1) wishlist.push(id);
    else wishlist.splice(idx, 1);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    initProductDetail(); // refresh icons on detail page
}

function initHomepageProducts() {
    const carousel = document.getElementById('featured-carousel');
    if (!carousel) return;
    const bestSellers = products.filter(p => p.rating >= 4.7).slice(0, 6);
    carousel.innerHTML = bestSellers.map(product => {
        const badgeHTML = product.badge ? `<div class="badge ${product.badge === 'Best Seller' ? 'badge-best-seller' : 'badge-premium'}">${product.badge}</div>` : '';
        return `
        <div class="carousel-item flex-shrink-0 w-80">
            <div class="product-card bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 group hover:border-green-200 transition-all duration-500 relative">
                ${badgeHTML}
                <div class="relative h-64 mb-8 overflow-hidden rounded-3xl bg-slate-50">
                    <img src="${product.image}" class="w-full h-full object-cover zoom-img">
                    <button onclick="handleAddToCart(event, ${product.id})" class="absolute bottom-4 right-4 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl transform translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
                    </button>
                </div>
                <a href="product-detail.html?id=${product.id}">
                    <span class="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2 block">${product.category}</span>
                    <h3 class="text-xl font-black text-slate-900 mb-4 line-clamp-1 group-hover:text-green-700 transition">${product.name}</h3>
                    <span class="text-2xl font-black text-slate-900">Rs. ${product.price}</span>
                </a>
            </div>
        </div>
    `;}).join('');
}