// GOOGLE SHEETS API
const API_URL = "https://script.google.com/macros/s/AKfycbzCYyJ_FAiXMzATbzbIySPO2o2bdx4lmbBGyhlDYseBBgy-LMLXlsV71v6RvhH-FY-R/exec";

// LOAD PRODUCTS
function loadProducts() {

    const container = document.getElementById("productContainer");

    container.innerHTML = "Loading products...";

    const callbackName = "receiveProducts";

    window[callbackName] = function(products) {

        delete window[callbackName];

        container.innerHTML = "";

        if (!products || products.length === 0) {
            container.innerHTML = "No products available.";
            return;
        }

        products.forEach(product => {

            const imageUrl = product["Image 1"] || "";

            const imageId = imageUrl.match(/\/d\/([^/]+)/);

            const finalImage = imageId
                ? `https://drive.google.com/uc?export=view&id=${imageId[1]}`
                : imageUrl;

            const card = document.createElement("div");

            card.className = "product-card";

            const image = document.createElement("img");
            image.src = finalImage;
            image.alt = product["Product Name"] || "Product";
            image.loading = "lazy";

            const name = document.createElement("h3");
            name.textContent = product["Product Name"];

            const price = document.createElement("p");
            price.textContent = "₹" + product["Sale Price"];

            const button = document.createElement("button");
            button.textContent = "Add to Cart";

            card.append(image, name, price, button);

            container.appendChild(card);

        });

    };

    const script = document.createElement("script");

    script.src = API_URL + "?callback=" + callbackName;

    script.onerror = function() {
        container.innerHTML = "Unable to load products. Please try again.";
        delete window[callbackName];
    };

    document.body.appendChild(script);
}

loadProducts();
