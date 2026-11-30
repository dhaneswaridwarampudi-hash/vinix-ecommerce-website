
// ======================================
// SHOPEASE - DATABASE CONNECTED WEBSITE
// ======================================

let products = [];
let selectedCategory = "All";

// Get HTML elements
const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const categoryButtons = document.querySelectorAll(".category-btn");

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const cartButton = document.getElementById("cart-button");
const checkoutButton = document.getElementById("checkout-button");

// ======================================
// LOAD SAVED CART
// ======================================

function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("shopease-cart")
        );

        if (!Array.isArray(savedCart)) return [];

        return savedCart.filter(item =>
            Number.isSafeInteger(item?.id) &&
            Number.isSafeInteger(item?.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 20
        );
    } catch {
        return [];
    }
}

let cart = loadCart();

function saveCart() {
    localStorage.setItem(
        "shopease-cart",
        JSON.stringify(cart)
    );
}

// ======================================
// LOAD PRODUCTS FROM DATABASE
// ======================================

async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid product data.");
        }

        products = data;

        const validIds = new Set(
            products.map(product => product.id)
        );

        cart = cart.filter(item => validIds.has(item.id));

        saveCart();

        displayProducts();
        displayCart();

    } catch (error) {
        console.error("Product loading error:", error);

        const message = document.createElement("p");
        message.textContent =
            "Unable to load products. Please refresh the page.";

        productGrid.replaceChildren(message);
    }
}

// ======================================
// DISPLAY PRODUCTS
// ======================================

function displayProducts() {
    const searchText =
        searchInput.value.trim().toLowerCase();

    let filteredProducts = products.filter(product => {
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    if (sortSelect.value === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortSelect.value === "name") {
        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    productGrid.replaceChildren();

    if (filteredProducts.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No products found.";
        productGrid.appendChild(message);
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const visual = document.createElement("div");
        visual.className = "product-visual";
        visual.textContent = product.emoji;

        const info = document.createElement("div");
        info.className = "product-info";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = product.category;

        const description = document.createElement("p");
        description.textContent = product.description;

        const price = document.createElement("div");
        price.className = "product-price";
        price.textContent =
            `₹${product.price.toLocaleString("en-IN")}`;

        const button = document.createElement("button");
        button.className = "add-cart-btn";
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(product.id);
        });

        info.append(
            title,
            category,
            description,
            price,
            button
        );

        card.append(visual, info);
        productGrid.appendChild(card);
    });
}

// ======================================
// CATEGORY FILTERING
// ======================================

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayProducts();
    });
});

// ======================================
// SEARCH AND SORT
// ======================================

searchInput.addEventListener("input", displayProducts);

sortSelect.addEventListener("change", displayProducts);

// ======================================
// ADD TO CART
// ======================================

function addToCart(productId) {
    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        if (existingItem.quantity >= 20) {
            alert("Maximum quantity reached.");
            return;
        }

        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

// ======================================
// CHANGE QUANTITY
// ======================================

function changeQuantity(productId, change) {
    const item = cart.find(
        item => item.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(
            item => item.id !== productId
        );
    }

    if (item.quantity > 20) {
        item.quantity = 20;
    }

    saveCart();
    displayCart();
}

// ======================================
// REMOVE FROM CART
// ======================================

function removeFromCart(productId) {
    cart = cart.filter(
        item => item.id !== productId
    );

    saveCart();
    displayCart();
}

// ======================================
// DISPLAY CART
// ======================================

function displayCart() {
    cartItemsContainer.replaceChildren();

    let total = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-cart";
        message.textContent =
            "Your cart is empty. Start shopping!";

        cartItemsContainer.appendChild(message);
    }

    cart.forEach(item => {
        const product = products.find(
            product => product.id === item.id
        );

        if (!product) return;

        total += product.price * item.quantity;
        totalQuantity += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            `₹${product.price.toLocaleString("en-IN")} each`;

        details.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "-";
        decrease.addEventListener("click", () => {
            changeQuantity(product.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.addEventListener("click", () => {
            changeQuantity(product.id, 1);
        });

        controls.append(decrease, quantity, increase);

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
            removeFromCart(product.id);
        });

        cartItem.append(details, controls, remove);
        cartItemsContainer.appendChild(cartItem);
    });

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = total.toFixed(2);

    checkoutButton.disabled = cart.length === 0;
}

// ======================================
// CART NAVIGATION
// ======================================

cartButton.addEventListener("click", () => {
    document.getElementById("cart").scrollIntoView({
        behavior: "smooth"
    });
});

// ======================================
// DEMO CHECKOUT - SAVE ORDER TO SQLITE
// ======================================

checkoutButton.addEventListener("click", async () => {
    if (cart.length === 0) return;

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Processing...";

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                items: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Unable to place order."
            );
        }

        alert(
            `${result.message}\nOrder ID: ${result.orderId}\nTotal: ₹${result.total}`
        );

        cart = [];
        saveCart();
        displayCart();

    } catch (error) {
        alert(error.message);
    } finally {
        checkoutButton.textContent = "Proceed to Checkout";
        checkoutButton.disabled = cart.length === 0;
    }
});

// ======================================
// START WEBSITE
// ======================================

displayCart();
loadProducts();
