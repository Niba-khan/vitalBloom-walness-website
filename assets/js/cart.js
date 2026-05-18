/* VitalBloom Cart Engine */

// --- Core Cart Logic ---
function getCart() {
    return JSON.parse(localStorage.getItem('vb_cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('vb_cart', JSON.stringify(cart));
    updateCartCounts();
    renderMiniCart();
}

function addToVB(id, qty = 1, silent = false) {
    const p = products.find(x => x.id == id);
    if (!p) return;

    let cart = getCart();
    const existing = cart.find(item => item.id == id);

    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({
            id: p.id,
            name: p.name,
            price: p.price,
            image: p.image,
            category: p.category,
            quantity: qty
        });
    }

    saveCart(cart);
    if (!silent) {
        showToast(p.name, p.image);
        openMiniCart();
    }
}

function removeFromVB(id) {
    let cart = getCart();
    cart = cart.filter(item => item.id != id);
    saveCart(cart);
    renderCartPage();
    renderMiniCart();
}

function updateVBQty(id, change) {
    let cart = getCart();
    const item = cart.find(i => i.id == id);
    if (item) {
        item.quantity += change;
        if (item.quantity < 1) item.quantity = 1;
        if (item.quantity > 10) item.quantity = 10;
    }
    saveCart(cart);
    renderCartPage();
    renderMiniCart();
}

// --- Mini Cart Controls ---
function openMiniCart() {
    const miniCart = document.getElementById('mini-cart');
    if (miniCart) {
        miniCart.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeMiniCart() {
    const miniCart = document.getElementById('mini-cart');
    if (miniCart) {
        miniCart.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function renderMiniCart() {
    const container = document.getElementById('mini-cart-items');
    if (!container) return;

    const cart = getCart();
    const subtotalEl = document.getElementById('mini-cart-subtotal');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="py-12 text-center">
                <p class="text-slate-400 font-bold">Your cart is empty.</p>
                <a href="shop.html" class="text-green-700 font-black mt-4 inline-block underline">Start Shopping</a>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = 'Rs. 0.00';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="flex items-center gap-6 group">
            <div class="relative">
                <img src="${item.image}" class="cart-item-img shadow-lg">
                <button onclick="removeFromVB(${item.id})" class="absolute -top-2 -right-2 w-6 h-6 bg-white shadow-md rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition border border-slate-100">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <div class="flex-1 min-w-0">
                <h4 class="text-sm font-black text-slate-900 truncate mb-1">${item.name}</h4>
                <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-slate-400">${item.quantity} x Rs. ${item.price}</span>
                    <span class="text-sm font-black text-green-700">Rs. ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <div class="flex items-center gap-4 mt-2">
                    <button onclick="updateVBQty(${item.id}, -1)" class="text-slate-300 hover:text-green-700 transition"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg></button>
                    <span class="text-xs font-black text-slate-900">${item.quantity}</span>
                    <button onclick="updateVBQty(${item.id}, 1)" class="text-slate-300 hover:text-green-700 transition"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg></button>
                </div>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    if (subtotalEl) subtotalEl.textContent = `Rs. ${subtotal.toFixed(2)}`;
}

// --- Toast Notifications ---
function showToast(name, img) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
        </div>
        <div class="flex-1">
            <p class="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Added to Bloom</p>
            <p class="text-sm font-black text-slate-900 truncate">${name}</p>
        </div>
        <img src="${img}" class="w-12 h-12 rounded-xl object-cover shadow-sm">
    `;

    container.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('active'), 100);

    // Auto remove
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// --- Global UI Updates ---
function updateCartCounts() {
    const cart = getCart();
    const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
    
    // Update all badges
    document.querySelectorAll('#cart-count').forEach(el => {
        el.textContent = totalQty;
        // Animation
        el.classList.add('count-bump');
        setTimeout(() => el.classList.remove('count-bump'), 300);
    });
}

// --- Cart Page Rendering ---
function renderCartPage() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    const cart = getCart();
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="py-24 text-center bg-slate-50 rounded-[4rem]">
                <div class="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <svg class="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                </div>
                <h3 class="text-4xl font-black text-slate-900 mb-6 tracking-tighter">Your cart is empty.</h3>
                <p class="text-slate-400 font-bold mb-10 text-xl">Start blooming by adding some premium wellness.</p>
                <a href="shop.html" class="inline-block bg-green-700 text-white px-12 py-6 rounded-[2rem] font-black text-xl hover:bg-green-800 transition shadow-2xl shadow-green-100">Browse Shop</a>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = 'Rs. 0.00';
        if (totalEl) totalEl.textContent = 'Rs. 0.00';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="group bg-white p-8 rounded-[3rem] border border-slate-100 flex flex-col md:flex-row items-center gap-10 hover:border-green-100 transition-all duration-500">
            <!-- Image -->
            <div class="w-40 h-40 flex-shrink-0 bg-slate-50 rounded-[2.5rem] overflow-hidden">
                <img src="${item.image}" class="w-full h-full object-cover transition duration-500 group-hover:scale-110">
            </div>

            <!-- Content -->
            <div class="flex-1 text-center md:text-left">
                <span class="text-[10px] font-black text-green-600 uppercase tracking-widest block mb-2">${item.category}</span>
                <h4 class="text-2xl font-black text-slate-900 mb-2">${item.name}</h4>
                <p class="text-2xl font-black text-green-700">Rs. ${item.price}</p>
            </div>

            <!-- Controls -->
            <div class="flex flex-col md:flex-row items-center gap-10">
                <!-- Quantity -->
                <div class="flex items-center bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <button onclick="updateVBQty(${item.id}, -1)" class="w-10 h-10 flex items-center justify-center font-bold text-xl hover:text-green-700 transition">-</button>
                    <span class="w-12 text-center font-black text-xl text-slate-900">${item.quantity}</span>
                    <button onclick="updateVBQty(${item.id}, 1)" class="w-10 h-10 flex items-center justify-center font-bold text-xl hover:text-green-700 transition">+</button>
                </div>

                <!-- Price & Delete -->
                <div class="flex items-center gap-6">
                    <span class="text-2xl font-black text-slate-900 w-24 text-right">Rs. ${(item.price * item.quantity).toFixed(2)}</span>
                    <button onclick="removeFromVB(${item.id})" class="p-4 text-slate-300 hover:text-red-500 transition hover:bg-red-50 rounded-2xl">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Update Totals
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    if (subtotalEl) subtotalEl.textContent = `Rs. ${subtotal.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `Rs. ${subtotal.toFixed(2)}`;
}

// --- Checkout Simulation ---
const checkoutForm = document.getElementById('checkout-form');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Show loading state on button
        const btn = checkoutForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span class="loading-spinner inline-block mr-2" style="display:inline-block"></span> Processing...`;
        btn.disabled = true;

        setTimeout(() => {
            localStorage.removeItem('vb_cart');
            window.location.href = 'success.html';
        }, 2000);
    });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCounts();
    renderCartPage();
    renderMiniCart();

    // Event Listeners for Mini Cart
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const overlay = document.getElementById('cart-overlay');

    if (cartToggle) cartToggle.addEventListener('click', openMiniCart);
    if (closeCart) closeCart.addEventListener('click', closeMiniCart);
    if (overlay) overlay.addEventListener('click', closeMiniCart);
});