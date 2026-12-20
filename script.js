// ========================================
// WISHERS WEBSITE JAVASCRIPT
// ========================================

const API_URL = "https://script.google.com/macros/s/AKfycbzCYyJ_FAiXMzATbzbIySPO2o2bdx4lmbBGyhlDYseBBgy-LMLXlsV71v6RvhH-FY-R/exec";

let allProducts = [];

let cart = JSON.parse(localStorage.getItem("wishersCart")) || [];

 
// ========================================
// 1. HAMBURGER MENU
// ========================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");
const overlay = document.querySelector(".overlay");

if (menuToggle && sidebar && overlay) {

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        overlay.classList.toggle("active");
    });

    overlay.addEventListener("click", closeMenu);

    function closeMenu() {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");
    }

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });
}


// ========================================
// 2. BANNER SLIDER
// ========================================

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let currentSlide = 0;
let slideInterval;

function showSlide(index) {

    if (!slides.length) return;

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    slides[currentSlide].classList.add("active");

    if (dots[currentSlide]) {
        dots[currentSlide].classList.add("active");
    }
}

function startSlider() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        showSlide(currentSlide + 1);
    }, 5000);
}

if (slides.length) {

    showSlide(0);
    startSlider();

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            showSlide(currentSlide + 1);
            startSlider();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            showSlide(currentSlide - 1);
            startSlider();
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            showSlide(index);
            startSlider();
        });
    });
}
 

// ========================================
// 3. LOAD PRODUCTS FROM GOOGLE SHEETS
// ========================================

// Get the correct selling price
function getProductPrice(product) {
    const offer = String(product["Offer"] ?? "").trim();

    const regularPrice = Number(product["Regular Price"]) || 0;
    const salePrice = Number(product["Sale Price"]) || 0;

    if (offer !== "" && salePrice > 0) {
        return salePrice;
    }

    return regularPrice;
}


function loadProducts() {

    const container = document.getElementById("productContainer");

    if (!container) return;

    container.innerHTML = `
    <div class="product-loader">
        <img src="loading.gif" alt="Loading products...">
        <p>Loading your collection...</p>
    </div>
`;

    window.receiveProducts = function(products) {

        delete window.receiveProducts;

        container.innerHTML = "";

        if (!products || !products.length) {
            container.innerHTML = "No products available.";
            return;
        }

       allProducts = products;

// Shuffle products only on the Shop page
if (document.body.classList.contains("shop-page")) {
    products = [...products].sort(() => Math.random() - 0.5);
}

        products.forEach(product => {

            // PRODUCT IMAGE
            const imageUrl = product["Image 1"] || "";
            const imageId = imageUrl.match(/\/d\/([^/]+)/);

            const finalImage = imageId
                ? `https://drive.google.com/thumbnail?id=${imageId[1]}&sz=w1000`
                : imageUrl;

            const card = document.createElement("div");
            card.className = "product-card";

            // IMAGE
            const image = document.createElement("img");
            image.src = finalImage;
            image.alt = product["Product Name"] || "Product";
            image.loading = "lazy";

            // OFFER BADGE
            const offer = String(product["Offer"] ?? "").trim();

            if (offer !== "") {
                const badge = document.createElement("span");
                badge.className = "offer-badge";
                badge.textContent = `${offer}% OFF`;
                card.appendChild(badge);
            }

           // PRODUCT NAME
const name = document.createElement("h3");
name.textContent = product["Product Name"] || "Product";

// PRODUCT CATEGORY
const category = document.createElement("p");
category.className = "product-category";
category.textContent =
    `${product["Category"] || ""} · ${product["Subcategory"] || ""}`;

// STOCK STATUS
const stock = document.createElement("p");
stock.className = "product-stock";

const stockQuantity = Number(product["Stock Quantity"]) || 0;

if (stockQuantity > 0) {
    stock.textContent = "● In Stock";
    stock.classList.add("in-stock");
} else {
    stock.textContent = "● Out of Stock";
    stock.classList.add("out-of-stock");
}

            // PRODUCT PRICE
            const price = document.createElement("div");
            price.className = "product-price";

            const regularPrice = Number(product["Regular Price"]) || 0;
            const salePrice = Number(product["Sale Price"]) || 0;

            if (offer !== "" && salePrice > 0) {

                const oldPrice = document.createElement("span");
                oldPrice.className = "old-price";
                oldPrice.textContent = `₹${regularPrice}`;

                const newPrice = document.createElement("span");
                newPrice.className = "sale-price";
                newPrice.textContent = `₹${salePrice}`;

                price.append(oldPrice, newPrice);

            } else {

                price.textContent = `₹${regularPrice}`;

            }
         // EXTRA CHARGES NOTE
const extraCharges = document.createElement("small");
extraCharges.className = "extra-charges";
extraCharges.textContent = "No Extra Charges";

      // PRODUCT CARD
card.append(
    image,
    name,
    category,
    price,
    extraCharges
);

// Open product page when clicking product details
[image, name, price].forEach(element => {
    element.style.cursor = "pointer";

    element.addEventListener("click", () => {
        window.location.href =
            `product.html?id=${encodeURIComponent(product["Product ID"])}`;
    });
});

container.appendChild(card);
// Open product page when clicking product details
[image, name, price].forEach(element => {
    element.style.cursor = "pointer";

    element.addEventListener("click", () => {
        window.location.href =
            `product.html?id=${encodeURIComponent(product["Product ID"])}`;
    });
});

            container.appendChild(card);

        });

        
    };

    const script = document.createElement("script");

    script.src = API_URL + "?callback=receiveProducts";

    script.onerror = () => {
        container.innerHTML = "Unable to load products.";
        delete window.receiveProducts;
    };

    document.body.appendChild(script);
}


// ========================================
// 4. ADD TO CART
// ========================================

function addToCart(product) {

    const productId = String(product["Product ID"]);

    const existingItem = cart.find(
        item => String(item.id) === productId
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: productId,
            name: product["Product Name"],
            price: getProductPrice(product),
            image: product["Image 1"] || "",
            quantity: 1
        });
    }

    saveCart();

    alert("Product added to your cart!");
}


// ========================================
// 5. SAVE CART
// ========================================

function saveCart() {

    localStorage.setItem(
        "wishersCart",
        JSON.stringify(cart)
    );

    updateCart();
}


// ========================================
// 6. UPDATE CART DISPLAY
// ========================================

function updateCart() {

    const cartCount = document.getElementById("cartCount");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    if (!cartItems || !cartTotal) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML =
            '<p class="empty-cart">Your cart is empty.</p>';

        cartTotal.textContent = "0";
        return;
    }

    let total = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

       const name = document.createElement("h4");
name.textContent = item.name;

const variant = document.createElement("p");
variant.textContent =
    `Size: ${item.size || "N/A"} | Colour: ${item.colour || "N/A"}`;

const price = document.createElement("p");
price.textContent = "₹" + item.price;

        const quantity = document.createElement("div");
        quantity.className = "cart-quantity";

        const minus = document.createElement("button");
        minus.textContent = "−";

        minus.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const count = document.createElement("span");
        count.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";

        plus.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.className = "remove-item";

        remove.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        quantity.append(minus, count, plus);

        row.append(name, variant, price, quantity, remove);

        cartItems.appendChild(row);
    });

    cartTotal.textContent = total.toFixed(2);
}


// ========================================
// 7. CHANGE QUANTITY
// ========================================

function changeQuantity(id, amount) {

    const item = cart.find(
        item => String(item.id) === String(id)
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    saveCart();
}


// ========================================
// 8. REMOVE PRODUCT
// ========================================

function removeFromCart(id) {

    cart = cart.filter(
        item => String(item.id) !== String(id)
    );

    saveCart();
}


// ========================================
// 9. OPEN AND CLOSE CART
// ========================================

const cartButton = document.getElementById("cartButton");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");

function openCart() {

    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
}

function hideCart() {

    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
}

if (cartButton) {
    cartButton.addEventListener("click", openCart);
}

if (closeCart) {
    closeCart.addEventListener("click", hideCart);
}

if (cartOverlay) {
    cartOverlay.addEventListener("click", hideCart);
}


// ========================================
// 10. CHECKOUT BUTTON
// ========================================

const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {

    checkoutButton.addEventListener("click", () => {

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        window.location.href = "checkout.html";
    });
}


// ========================================
// 11. START WEBSITE
// ========================================

updateCart();
loadProducts();
