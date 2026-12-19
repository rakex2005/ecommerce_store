// =====================================
// WISHERS - WEBSITE JAVASCRIPT
// =====================================


// GOOGLE SHEETS API
const API_URL = "https://script.google.com/macros/s/AKfycbzCYyJ_FAiXMzATbzbIySPO2o2bdx4lmbBGyhlDYseBBgy-LMLXlsV71v6RvhH-FY-R/exec";


// =====================================
// 1. HAMBURGER MENU
// =====================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");
const overlay = document.querySelector(".overlay");

if (menuToggle && sidebar && overlay) {

    menuToggle.addEventListener("click", function () {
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


// =====================================
// 2. BANNER SLIDER
// =====================================

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let currentSlide = 0;
let slideInterval;

function showSlide(index) {

    if (slides.length === 0) return;

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(slide => {
        slide.classList.remove("active");
    });

    dots.forEach(dot => {
        dot.classList.remove("active");
    });

    slides[currentSlide].classList.add("active");

    if (dots[currentSlide]) {
        dots[currentSlide].classList.add("active");
    }
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function previousSlide() {
    showSlide(currentSlide - 1);
}

function startSlider() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
}

if (slides.length > 0) {

    showSlide(0);
    startSlider();

    if (nextBtn) {
        nextBtn.addEventListener("click", function () {
            nextSlide();
            startSlider();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", function () {
            previousSlide();
            startSlider();
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener("click", function () {
            showSlide(index);
            startSlider();
        });
    });
}


// =====================================
// 3. GOOGLE SHEETS PRODUCT LOADER
// =====================================

function loadProducts() {

    const container = document.getElementById("productContainer");

    if (!container) return;

    container.innerHTML = "Loading products...";

    const callbackName = "receiveProducts";

    window[callbackName] = function (products) {

        delete window[callbackName];

        container.innerHTML = "";

        if (!products || products.length === 0) {
            container.innerHTML = "No products available.";
            return;
        }

        products.forEach(product => {

            const imageUrl = product["Image 1"] || "";

            // Convert Google Drive image link
            const imageId = imageUrl.match(/\/d\/([^/]+)/);

            const finalImage = imageId
                ? `https://drive.google.com/thumbnail?id=${imageId[1]}&sz=w1000`
                : imageUrl;

            // PRODUCT CARD
            const card = document.createElement("div");
            card.className = "product-card";

            // PRODUCT IMAGE
            const image = document.createElement("img");
            image.src = finalImage;
            image.alt = product["Product Name"] || "Product";
            image.loading = "lazy";

            image.onerror = function () {
                this.alt = "Image unavailable";
            };

            // PRODUCT NAME
            const name = document.createElement("h3");
            name.textContent = product["Product Name"] || "Unnamed Product";

            // PRODUCT PRICE
            const price = document.createElement("p");
            price.textContent = "₹" + (product["Sale Price"] || product["Regular Price"] || "0");

            // ADD TO CART BUTTON
            const button = document.createElement("button");
            button.textContent = "Add to Cart";

            button.addEventListener("click", function () {
                alert("Cart functionality will be added next!");
            });

            card.append(image, name, price, button);

            container.appendChild(card);

        });

    };

    // LOAD JSONP API
    const script = document.createElement("script");

    script.src = API_URL + "?callback=" + callbackName;

    script.onerror = function () {
        container.innerHTML = "Unable to load products. Please try again.";
        delete window[callbackName];
    };

    document.body.appendChild(script);
}


// =====================================
// 4. START WEBSITE
// =====================================

loadProducts();
