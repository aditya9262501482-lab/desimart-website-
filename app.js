// ==================== INIT & SHARED ELEMENTS ====================

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartIcon       = document.querySelector(".cart-icon");
const cartModal      = document.getElementById("cart-modal");
const closeCart      = document.getElementById("close-cart");
const cartItemsDiv   = document.getElementById("cart-items");
const cartTotal      = document.getElementById("cart-total");
const cartCount      = document.getElementById("cart-count");
const placeOrderBtn  = document.getElementById("place-order");

const searchInput    = document.getElementById("search-input");
const productCards   = document.querySelectorAll(".product-card");

// ==================== LOGIN SYSTEM ====================

const loginLink     = document.getElementById("login-link");
const loginModal    = document.getElementById("login-modal");
const closeLogin    = document.getElementById("close-login");
const loginBtn      = document.getElementById("login-btn");
const phoneInput    = document.getElementById("login-phone");
const nameInput     = document.getElementById("login-name");
const areaInput     = document.getElementById("login-area");     // make sure id="login-area" in HTML
const pincodeInput  = document.getElementById("login-pincode");

function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.phone && user.name) {
        loginLink.innerHTML = `Hi, ${user.name.split(" ")[0]}`;
        loginLink.style.pointerEvents = "none";
        loginLink.style.color = "#555";           // optional: looks less like a link
        return true;
    }
    loginLink.innerHTML = "Login";
    loginLink.style.pointerEvents = "auto";
    loginLink.style.color = "var(--green)";   // optional
    return false;
}

// Open / close login
loginLink.addEventListener("click", () => {
    loginModal.classList.remove("hidden");
});

closeLogin.addEventListener("click", () => {
    loginModal.classList.add("hidden");
});

// Save user
loginBtn.addEventListener("click", () => {
    const phone   = phoneInput.value.trim();
    const name    = nameInput.value.trim();
    const area    = areaInput.value.trim();
    const pincode = pincodeInput.value.trim();

    if (phone.length !== 10 || !/^\d{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit mobile number");
        return;
    }
    if (name.length < 2) {
        alert("Please enter your full name");
        return;
    }
    if (pincode && (pincode.length !== 6 || !/^\d{6}$/.test(pincode))) {
        alert("Please enter a valid 6-digit pincode (or leave empty)");
        return;
    }

    const user = { phone, name, area: area || "—", pincode: pincode || "—" };
    localStorage.setItem("user", JSON.stringify(user));

    alert("Welcome to Desi Mart! You're now logged in.");
    loginModal.classList.add("hidden");
    checkLoginStatus();
});

// ==================== SEARCH ====================

if (searchInput) {
    searchInput.addEventListener("keyup", () => {
        const val = searchInput.value.toLowerCase().trim();
        productCards.forEach(card => {
            const name = card.querySelector(".product-name")?.textContent.toLowerCase() || "";
            card.style.display = name.includes(val) ? "block" : "none";
        });
    });
}

// ==================== CART FUNCTIONS ====================

function updateCartCount() {
    cartCount.innerText = cart.length;
}

function renderCart() {
    cartItemsDiv.innerHTML = "";
    let total = 0;

    cart.forEach(item => {
        const price = Number(item.price) || 0;
        const qty   = Number(item.qty)   || 1;
        total += price * qty;

        cartItemsDiv.innerHTML += `
            <div class="cart-item">
                <span>${item.name} ${qty > 1 ? `×${qty}` : ''}</span>
                <span>₹${price * qty}</span>
            </div>
        `;
    });

    cartTotal.innerText = total;
}

// ==================== CART EVENTS ====================

cartIcon.onclick = () => {
    cartModal.classList.remove("hidden");
    renderCart();
};

closeCart.onclick = () => {
    cartModal.classList.add("hidden");
};

document.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.onclick = () => {
        const card  = btn.closest(".product-card");
        if (!card) return;

        const name  = card.querySelector(".product-name")?.innerText.trim() || "Unknown";
        const priceStr = card.querySelector(".product-price")?.innerText || "0";
        const price = parseInt(priceStr.replace(/\D/g, "")) || 0;

        cart.push({ name, price, qty: 1 });
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartCount();

        // Optional nice feedback
        btn.textContent = "Added ✓";
        setTimeout(() => { btn.textContent = "Add"; }, 1200);
    };
});

// ==================== PLACE ORDER ====================

placeOrderBtn.onclick = () => {
    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    }

    if (!checkLoginStatus()) {
        alert("Please login first");
        loginModal.classList.remove("hidden");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));

    const confirmMsg = 
        `Order for ${user.name}\n` +
        `Phone: ${user.phone}\n` +
        `Address: ${user.area}, Pin: ${user.pincode}\n\n` +
        `Items: ${cart.length}   Total: ₹${cart.reduce((sum, i) => sum + (i.price * (i.qty||1)), 0)}\n\n` +
        `Place order?`;

    if (!confirm(confirmMsg)) return;

    const order = {
        items: cart,
        user,
        status: "📦 Packed",
        date: new Date().toLocaleString("en-IN")
    };

    localStorage.setItem("order", JSON.stringify(order));
    localStorage.removeItem("cart");
    cart = [];
    updateCartCount();
    cartModal.classList.add("hidden");

    alert("🎉 Order placed successfully!\nWe'll contact you soon.");
};

// ==================== ORDER STATUS ====================

// ==================== PLACE ORDER ====================

placeOrderBtn.onclick = () => {
    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    }

    if (!checkLoginStatus()) {
        alert("Please login first");
        loginModal.classList.remove("hidden");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    const total = cart.reduce((sum, i) => sum + (i.price * (i.qty||1)), 0);

    // Get selected payment method
    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || "cod";

    const confirmMsg = 
        `Order Summary:\n` +
        `Customer: ${user.name}\n` +
        `Phone: ${user.phone}\n` +
        `Address: ${user.area}, Pin: ${user.pincode}\n\n` +
        `Items: ${cart.length}   Total: ₹${total}\n` +
        `Payment: ${paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}\n\n` +
        `Confirm & place order?`;

    if (!confirm(confirmMsg)) return;

    // Simulate UPI (just record choice)
    let paymentNote = paymentMethod === "cod" 
        ? "Cash on Delivery – pay when you receive" 
        : "UPI Payment – pay to desimart@upi (demo mode)";

    const order = {
        items: cart,
        user,
        total,
        payment: paymentMethod,
        paymentNote,
        status: "📦 Packed",                // initial fake status
        date: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        orderId: "DM" + Date.now().toString().slice(-6)   // fake order ID
    };

    localStorage.setItem("order", JSON.stringify(order));
    localStorage.removeItem("cart");
    cart = [];
    updateCartCount();
    cartModal.classList.add("hidden");

    alert(`🎉 Order placed successfully!\nOrder ID: ${order.orderId}\n${paymentNote}\nWe'll contact you soon.`);

    // Refresh order display
    showOrderDetails();
};

// ==================== SHOW ORDER DETAILS ====================

function showOrderDetails() {
    const statusEl   = document.getElementById("order-status");
    const dateEl     = document.getElementById("order-date");
    const paymentEl  = document.getElementById("order-payment");
    const itemsEl    = document.getElementById("order-items");

    if (!statusEl) return;

    const order = JSON.parse(localStorage.getItem("order"));

    if (order && order.items?.length > 0) {
        statusEl.innerHTML   = `<strong>Order ID:</strong> ${order.orderId}<br><strong>Status:</strong> ${order.status}`;
        dateEl.innerHTML     = `<strong>Date:</strong> ${order.date}`;
        paymentEl.innerHTML  = `<strong>Payment:</strong> ${order.payment === "cod" ? "Cash on Delivery" : "UPI"}<br><small>${order.paymentNote}</small>`;
        
        let itemsHtml = "<strong>Items:</strong><ul style='margin:8px 0; padding-left:20px;'>";
        order.items.forEach(item => {
            itemsHtml += `<li>${item.name} ×${item.qty||1} - ₹${item.price * (item.qty||1)}</li>`;
        });
        itemsHtml += "</ul>";
        itemsEl.innerHTML = itemsHtml;
    } else {
        document.getElementById("order-details").innerHTML = "<p>No active order</p>";
    }
}

// ==================== UPI Radio Toggle ====================

document.addEventListener("change", (e) => {
    if (e.target.name === "payment") {
        const upiDiv = document.getElementById("upi-instructions");
        const upiAmount = document.getElementById("upi-amount");
        
        if (e.target.value === "upi") {
            upiDiv.style.display = "block";
            upiAmount.textContent = cart.reduce((sum, i) => sum + (i.price * (i.qty||1)), 0);
        } else {
            upiDiv.style.display = "none";
        }
    }
});

// ==================== PAGE LOAD ====================

checkLoginStatus();
updateCartCount();
showOrderDetails();   // ← add this line at the end                                                                                                                                                                                             

// ==================== PAGE LOAD ====================

checkLoginStatus();
updateCartCount();