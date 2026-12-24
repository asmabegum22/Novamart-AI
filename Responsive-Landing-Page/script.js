
// ==========================================
// NOVAMART AI - COMPLETE INTERACTIVE WEB APPLICATION
// ==========================================

console.log("Welcome to NOVAMART AI!");

// ==========================================
// 1. HERO BUTTONS
// ==========================================

const exploreButton = document.getElementById("exploreProducts");
const discoverButton = document.getElementById("discoverAI");

exploreButton?.addEventListener("click", () => {
    document.querySelector("#products")?.scrollIntoView({
        behavior: "smooth"
    });
});

discoverButton?.addEventListener("click", () => {
    document.querySelector("#features")?.scrollIntoView({
        behavior: "smooth"
    });
});

// ==========================================
// 2. LOCAL STORAGE HELPERS
// ==========================================

function loadStorage(key, fallback) {
    try {
        const saved = JSON.parse(localStorage.getItem(key) || "null");
        return saved ?? fallback;
    } catch (error) {
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Could not save data:", error);
    }
}

// ==========================================
// 3. WISHLIST
// ==========================================

let wishlist = loadStorage("novamartWishlist", []);

if (!Array.isArray(wishlist)) {
    wishlist = [];
}

document.querySelectorAll(".wishlist-btn").forEach((button) => {
    const card = button.closest(".product-card");
    if (!card) return;

    const productName = card.querySelector("h3")?.textContent.trim();
    if (!productName) return;

    function updateWishlistButton() {
        const isActive = wishlist.includes(productName);

        button.classList.toggle("active", isActive);
        button.textContent = isActive ? "♥" : "♡";
        button.setAttribute("aria-pressed", String(isActive));
        button.setAttribute(
            "aria-label",
            isActive ? "Remove from wishlist" : "Add to wishlist"
        );
    }

    updateWishlistButton();

    button.addEventListener("click", () => {
        if (wishlist.includes(productName)) {
            wishlist = wishlist.filter(item => item !== productName);
        } else {
            wishlist.push(productName);
        }

        saveStorage("novamartWishlist", wishlist);
        updateWishlistButton();
    });
});

// ==========================================
// 4. PRODUCT SEARCH
// ==========================================

const searchInput = document.getElementById("productSearch");
const searchButton = document.getElementById("searchBtn");
const productSection = document.getElementById("products");

const productGrid = document.querySelector(
    ".products-section .product-grid"
);

const productCards = productGrid
    ? Array.from(productGrid.querySelectorAll(".product-card"))
    : [];

let activeCategory = "all";
let activeSearch = "";

let noResultsMessage = null;

if (productGrid) {
    noResultsMessage = document.createElement("p");

    noResultsMessage.id = "noProductResults";
    noResultsMessage.textContent =
        "No products found. Try another search or category.";

    Object.assign(noResultsMessage.style, {
        display: "none",
        textAlign: "center",
        padding: "25px",
        gridColumn: "1 / -1"
    });

    productGrid.appendChild(noResultsMessage);
}

function filterProducts() {
    let visibleProducts = 0;

    productCards.forEach((card) => {
        const productName = card.textContent.toLowerCase();

        const category = (
            card.dataset.category || ""
        ).toLowerCase();

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory;

        const matchesSearch =
            productName.includes(activeSearch);

        const shouldShow =
            matchesCategory && matchesSearch;

        card.style.display = shouldShow ? "" : "none";

        if (shouldShow) {
            visibleProducts++;
        }
    });

    if (noResultsMessage) {
        noResultsMessage.style.display =
            visibleProducts === 0 ? "block" : "none";
    }
}

function searchProducts() {
    if (!searchInput) return;

    activeSearch = searchInput.value.trim().toLowerCase();
    activeCategory = "all";

    filterProducts();

    productSection?.scrollIntoView({
        behavior: "smooth"
    });
}

searchButton?.addEventListener("click", searchProducts);

searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

searchInput?.addEventListener("input", () => {
    activeSearch = searchInput.value.trim().toLowerCase();
    activeCategory = "all";

    filterProducts();
});

// ==========================================
// 5. POPULAR SEARCH LINKS
// ==========================================

document.querySelectorAll(".popular-search").forEach((link) => {
    link.addEventListener("click", () => {
        const searchTerm = link.dataset.search || "";

        if (searchInput) {
            searchInput.value = searchTerm;
        }

        activeSearch = searchTerm.toLowerCase();
        activeCategory = "all";

        filterProducts();
    });
});

// ==========================================
// 6. CATEGORY FILTERING
// ==========================================

document.querySelectorAll(".category-card").forEach((categoryCard) => {
    categoryCard.addEventListener("click", (event) => {

        if (event.target.closest("a")) {
            event.preventDefault();
        }

        activeCategory = (
            categoryCard.dataset.category || "all"
        ).toLowerCase();

        activeSearch = "";

        if (searchInput) {
            searchInput.value = "";
        }

        filterProducts();

        productSection?.scrollIntoView({
            behavior: "smooth"
        });
    });
});

// ==========================================
// 7. PRODUCT DETAILS EXTRACTION
// ==========================================

function getProductDetails(card) {

    const name =
        card.querySelector("h3")?.textContent.trim() || "Product";

    const sellingPriceElement =
        card.querySelector(".product-price strong");

    const priceText =
        sellingPriceElement?.textContent || "";

    const priceMatch = priceText.match(
        /₹\s*([\d,]+(?:\.\d{1,2})?)/
    );

    const price = priceMatch
        ? Number(priceMatch[1].replace(/,/g, ""))
        : 0;

    const image =
        card.querySelector(".product-image img")?.src || "";

    const oldPrice =
        card.querySelector(".product-price del")?.textContent.trim() || "";

    const category =
        card.querySelector(".product-category")?.textContent.trim() || "PRODUCT";

    const ratingElement =
        card.querySelector(".product-rating");

    const reviews =
        ratingElement?.querySelector("span")?.textContent.trim() ||
        "(0 reviews)";

    return {
        name,
        price,
        image,
        oldPrice,
        category,
        reviews
    };
}

// ==========================================
// 8. PRODUCT CATALOGUE
// ==========================================

const productCatalogue = new Map();

productCards.forEach((card) => {
    const product = getProductDetails(card);

    if (product.name && product.price > 0) {
        productCatalogue.set(product.name, product);
    }
});

// ==========================================
// 9. QUICK VIEW ELEMENTS
// ==========================================

const quickViewOverlay =
    document.getElementById("quickViewOverlay");

const quickViewImage =
    document.getElementById("quickViewImage");

const quickViewCategory =
    document.getElementById("quickViewCategory");

const quickViewName =
    document.getElementById("quickViewName");

const quickViewReviews =
    document.getElementById("quickViewReviews");

const quickViewPrice =
    document.getElementById("quickViewPrice");

const quickViewOldPrice =
    document.getElementById("quickViewOldPrice");

const quickViewDescription =
    document.getElementById("quickViewDescription");

const quickViewAddCart =
    document.getElementById("quickViewAddCart");

const closeQuickViewButton =
    document.getElementById("closeQuickView");

const quickViewQuantityDisplay =
    document.getElementById("quickViewQuantity");

const decreaseQuickViewQty =
    document.getElementById("decreaseQuickViewQty");

const increaseQuickViewQty =
    document.getElementById("increaseQuickViewQty");

let selectedQuickViewProduct = null;
let quickViewQuantity = 1;

const MAX_QUICK_VIEW_QUANTITY = 99;

// ==========================================
// 10. OPEN QUICK VIEW
// ==========================================

function openQuickView(product) {

    if (!quickViewOverlay) {
        console.error("Quick View popup not found in HTML.");
        return;
    }

    if (
        !quickViewImage ||
        !quickViewName ||
        !quickViewPrice
    ) {
        console.error("Quick View elements are missing.");
        return;
    }

    selectedQuickViewProduct = product;

    quickViewQuantity = 1;

    if (quickViewQuantityDisplay) {
        quickViewQuantityDisplay.textContent = "1";
    }

    quickViewImage.src = product.image;
    quickViewImage.alt = product.name;

    if (quickViewCategory) {
        quickViewCategory.textContent = product.category;
    }

    quickViewName.textContent = product.name;

    if (quickViewReviews) {
        quickViewReviews.textContent = product.reviews;
    }

    quickViewPrice.textContent =
        `₹${product.price.toLocaleString("en-IN")}`;

    if (quickViewOldPrice) {
        quickViewOldPrice.textContent = product.oldPrice;
    }

    if (quickViewDescription) {
        quickViewDescription.textContent =
            `Discover the ${product.name} at NOVAMART AI. Add it to your cart and enjoy a smarter shopping experience.`;
    }

    if (quickViewAddCart) {
        quickViewAddCart.textContent = "Add to Cart";
        quickViewAddCart.disabled = false;
    }

    quickViewOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

// ==========================================
// 11. CLOSE QUICK VIEW
// ==========================================

function closeQuickView() {

    if (!quickViewOverlay) return;

    quickViewOverlay.classList.remove("active");

    selectedQuickViewProduct = null;

    quickViewQuantity = 1;

    if (quickViewQuantityDisplay) {
        quickViewQuantityDisplay.textContent = "1";
    }

    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
}

// ==========================================
// 12. QUICK VIEW BUTTONS
// ==========================================

document.querySelectorAll(".quick-view-btn").forEach((button) => {

    button.addEventListener("click", () => {

        const card = button.closest(".product-card");

        if (!card) return;

        const product = getProductDetails(card);

        openQuickView(product);
    });
});

// ==========================================
// 13. QUICK VIEW EVENT LISTENERS
// ==========================================

closeQuickViewButton?.addEventListener(
    "click",
    closeQuickView
);

quickViewOverlay?.addEventListener("click", (event) => {

    if (event.target === quickViewOverlay) {
        closeQuickView();
    }
});

// ==========================================
// 13A. QUICK VIEW QUANTITY CONTROLS
// ==========================================

decreaseQuickViewQty?.addEventListener("click", () => {

    if (quickViewQuantity > 1) {
        quickViewQuantity--;
    }

    if (quickViewQuantityDisplay) {
        quickViewQuantityDisplay.textContent = quickViewQuantity;
    }
});

increaseQuickViewQty?.addEventListener("click", () => {

    if (quickViewQuantity < MAX_QUICK_VIEW_QUANTITY) {
        quickViewQuantity++;
    }

    if (quickViewQuantityDisplay) {
        quickViewQuantityDisplay.textContent = quickViewQuantity;
    }
});

// ==========================================
// 14. LOAD AND CORRECT SAVED CART
// ==========================================

let cart = loadStorage("novamartCart", []);

if (!Array.isArray(cart)) {
    cart = [];
}

cart = cart
    .map((item) => {
        const currentProduct = productCatalogue.get(item.name);

        if (!currentProduct) {
            return null;
        }

        return {
            ...currentProduct,
            quantity: Math.max(
                1,
                Math.floor(Number(item.quantity) || 1)
            )
        };
    })
    .filter(Boolean);

// ==========================================
// 15. CART ELEMENTS
// ==========================================

const cartButton = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");

const cartItemsContainer =
    document.getElementById("cartItems");

const cartTotal =
    document.getElementById("cartTotal");

const closeCartButton =
    document.getElementById("closeCart");

const checkoutButton =
    document.getElementById("checkoutBtn");

const continueShoppingButton =
    document.getElementById("continueShopping");

// ==========================================
// 16. SAVE CART
// ==========================================

function saveCart() {
    saveStorage("novamartCart", cart);
}

// ==========================================
// 17. UPDATE CART COUNT
// ==========================================

function updateCartCount() {

    if (!cartCount) return;

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}

// ==========================================
// 18. RENDER CART
// ==========================================

function renderCart() {

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <span>🛒</span>
                <h3>Your cart is empty</h3>
                <p>
                    Discover something you love and add it here.
                </p>
            </div>
        `;
    }

    cart.forEach((item) => {

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent =
            `₹${item.price.toLocaleString("en-IN")}`;

        const quantityControls =
            document.createElement("div");

        quantityControls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "−";
        decrease.setAttribute(
            "aria-label",
            `Decrease ${item.name} quantity`
        );

        decrease.addEventListener("click", () => {
            changeQuantity(item.name, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.setAttribute(
            "aria-label",
            `Increase ${item.name} quantity`
        );

        increase.addEventListener("click", () => {
            changeQuantity(item.name, 1);
        });

        quantityControls.append(
            decrease,
            quantity,
            increase
        );

        const remove = document.createElement("button");
        remove.className = "remove-cart-item";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
            removeFromCart(item.name);
        });

        details.append(
            name,
            price,
            quantityControls,
            remove
        );

        cartItem.append(image, details);
        cartItemsContainer.appendChild(cartItem);
    });

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (cartTotal) {
        cartTotal.textContent =
            `₹${total.toLocaleString("en-IN")}`;
    }

    updateCartCount();
    saveCart();
}

// ==========================================
// 19. ADD TO CART
// ==========================================

function addToCart(product, quantityToAdd = 1) {

    if (!product || product.price <= 0) {
        alert("Sorry, this product price is unavailable.");
        return;
    }

    const amount = Math.max(
        1,
        Math.floor(Number(quantityToAdd) || 1)
    );

    const existingItem = cart.find(
        item => item.name === product.name
    );

    if (existingItem) {
        existingItem.quantity += amount;
    } else {
        cart.push({
            ...product,
            quantity: amount
        });
    }

    renderCart();
}

// ==========================================
// 20. QUICK VIEW ADD TO CART
// ==========================================

quickViewAddCart?.addEventListener("click", () => {

    if (!selectedQuickViewProduct) return;

    addToCart(
        selectedQuickViewProduct,
        quickViewQuantity
    );

    quickViewAddCart.textContent = "Added to Cart ✓";
    quickViewAddCart.disabled = true;

    setTimeout(() => {

        quickViewAddCart.textContent = "Add to Cart";
        quickViewAddCart.disabled = false;

        closeQuickView();

    }, 700);
});

// ==========================================
// 21. CHANGE PRODUCT QUANTITY
// ==========================================

function changeQuantity(productName, amount) {

    const item = cart.find(
        product => product.name === productName
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(
            product => product.name !== productName
        );
    }

    renderCart();
}

// ==========================================
// 22. REMOVE PRODUCT
// ==========================================

function removeFromCart(productName) {

    cart = cart.filter(
        item => item.name !== productName
    );

    renderCart();
}

// ==========================================
// 23. ADD TO CART BUTTONS
// ==========================================

document.querySelectorAll(".add-cart-btn").forEach((button) => {

    button.addEventListener("click", () => {

        const card = button.closest(".product-card");

        if (!card) return;

        const product = getProductDetails(card);

        addToCart(product);

        const originalText = button.textContent;

        button.textContent = "Added ✓";

        setTimeout(() => {
            button.textContent = originalText;
        }, 1000);
    });
});

// ==========================================
// 24. OPEN CART
// ==========================================

function openCart() {

    if (!cartOverlay) {
        console.error("Cart overlay not found in HTML.");
        return;
    }

    renderCart();

    cartOverlay.classList.add("active");

    document.body.style.overflow = "hidden";
}

// ==========================================
// 25. CLOSE CART
// ==========================================

function closeCart() {

    if (!cartOverlay) return;

    cartOverlay.classList.remove("active");

    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
}

// ==========================================
// 26. CART EVENT LISTENERS
// ==========================================

cartButton?.addEventListener("click", openCart);

closeCartButton?.addEventListener("click", closeCart);

continueShoppingButton?.addEventListener(
    "click",
    closeCart
);

cartOverlay?.addEventListener("click", (event) => {

    if (event.target === cartOverlay) {
        closeCart();
    }
});

// ==========================================
// 27. CHECKOUT
// ==========================================

checkoutButton?.addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your cart is empty. Add products before checkout.");
        return;
    }

    alert("Checkout will be implemented in a future step.");
});

// ==========================================
// 28. KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        if (quickViewOverlay?.classList.contains("active")) {
            closeQuickView();
        } else if (cartOverlay?.classList.contains("active")) {
            closeCart();
        }
    }
});

// ==========================================
// 29. INITIALIZE
// ==========================================

renderCart();

filterProducts();

console.log("NOVAMART AI features loaded successfully!");
