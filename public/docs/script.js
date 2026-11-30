
// SHOP EASE - STATIC WEBSITE VERSION

const products = [
    { id: 1, name: "Wireless Headphones", category: "Electronics", price: 1499, emoji: "🎧", description: "Clear sound and comfortable listening." },
    { id: 2, name: "Smart Watch", category: "Electronics", price: 2499, emoji: "⌚", description: "Track your daily activities." },
    { id: 3, name: "Casual T-Shirt", category: "Fashion", price: 599, emoji: "👕", description: "Comfortable everyday casual wear." },
    { id: 4, name: "Stylish Shoes", category: "Fashion", price: 1799, emoji: "👟", description: "Modern shoes for everyday comfort." },
    { id: 5, name: "Table Lamp", category: "Home", price: 899, emoji: "💡", description: "Add a warm touch to your room." },
    { id: 6, name: "Coffee Mug", category: "Home", price: 299, emoji: "☕", description: "A mug for your favourite drink." },
    { id: 7, name: "Travel Backpack", category: "Accessories", price: 1299, emoji: "🎒", description: "A useful bag for daily travel." },
    { id: 8, name: "Sunglasses", category: "Accessories", price: 799, emoji: "🕶️", description: "Stylish everyday eyewear." }
];

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const categoryButtons = document.querySelectorAll(".category-btn");

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const cartButton = document.getElementById("cart-button");
const checkoutButton = document.getElementById("checkout-button");

let selectedCategory = "All";

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("shopease-cart"));
        if (!Array.isArray(saved)) return [];

        return saved.filter(item =>
            Number.isSafeInteger(item.id) &&
            Number.isSafeInteger(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 20 &&
            products.some(product => product.id === item.id)
        );
    } catch {
        return [];
    }
}

let cart = loadCart();

function saveCart() {
    localStorage.setItem("shopease-cart", JSON.stringify(cart));
}

// DISPLAY PRODUCTS
function displayProducts() {
    const search = searchInput.value.trim().toLowerCase();

    let filtered = products.filter(product => {
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search);

        return matchesCategory && matchesSearch;
    });

    if (sortSelect.value === "low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "high") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortSelect.value === "name") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    productGrid.replaceChildren();

    if (filtered.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No products found.";
        productGrid.appendChild(message);
        return;
    }

    filtered.forEach(product => {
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
        price.textContent = `₹${product.price.toLocaleString("en-IN")}`;

        const button = document.createElement("button");
        button.className = "add-cart-btn";
        button.textContent = "Add to Cart";
        button.addEventListener("click", () => addToCart(product.id));

        info.append(title, category, description, price, button);
        card.append(visual, info);
        productGrid.appendChild(card);
    });
}

// CATEGORY FILTERS
categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        categoryButtons.forEach(item => item.classList.remove("active"));
        button.classList.add("active");

        displayProducts();
    });
});

// SEARCH AND SORT
searchInput.addEventListener("input", displayProducts);
sortSelect.addEventListener("change", displayProducts);

// SHOPPING CART
function addToCart(id) {
    const item = cart.find(entry => entry.id === id);

    if (item) {
        if (item.quantity >= 20) {
            alert("Maximum quantity reached.");
            return;
        }
        item.quantity++;
    } else {
        cart.push({ id, quantity: 1 });
    }

    saveCart();
    displayCart();
}

function changeQuantity(id, amount) {
    const item = cart.find(entry => entry.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(entry => entry.id !== id);
    }

    saveCart();
    displayCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    displayCart();
}

// DISPLAY CART
function displayCart() {
    cartItemsContainer.replaceChildren();

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-cart";
        message.textContent = "Your cart is empty. Start shopping!";
        cartItemsContainer.appendChild(message);
    }

    cart.forEach(item => {
        const product = products.find(product => product.id === item.id);
        if (!product) return;

        total += product.price * item.quantity;
        count += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = `₹${product.price.toLocaleString("en-IN")} each`;

        details.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "-";
        decrease.setAttribute("aria-label", "Decrease quantity");
        decrease.addEventListener("click", () => changeQuantity(product.id, -1));

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.setAttribute("aria-label", "Increase quantity");
        increase.addEventListener("click", () => changeQuantity(product.id, 1));

        controls.append(decrease, quantity, increase);

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => removeFromCart(product.id));

        row.append(details, controls, remove);
        cartItemsContainer.appendChild(row);
    });

    cartCount.textContent = count;
    cartTotal.textContent = total.toFixed(2);
    checkoutButton.disabled = cart.length === 0;
}

// CART NAVIGATION
cartButton.addEventListener("click", () => {
    document.getElementById("cart").scrollIntoView({
        behavior: "smooth"
    });
});

// DEMO CHECKOUT ONLY
checkoutButton.addEventListener("click", () => {
    if (cart.length === 0) return;

    alert(
        "This is a demonstration checkout. No real order or payment has been submitted."
    );
});

// INITIALIZE
displayProducts();
displayCart();
