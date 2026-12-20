const COLLECTION_API_URL =
"https://script.google.com/macros/s/AKfycbzCYyJ_FAiXMzATbzbIySPO2o2bdx4lmbBGyhlDYseBBgy-LMLXlsV71v6RvhH-FY-R/exec";

const params = new URLSearchParams(window.location.search);

const collectionType = params.get("type");
const collectionValue = params.get("value");

const container = document.getElementById(
    "collectionProductContainer"
);

const title = document.getElementById("collectionTitle");

title.textContent = collectionValue || "Collection";

function normalize(value) {
    return String(value || "").trim().toLowerCase();
}

function loadCollection() {

    window.receiveCollectionProducts = function(products) {

        delete window.receiveCollectionProducts;

        container.innerHTML = "";

        if (!products || !products.length) {
            container.textContent = "No products available.";
            return;
        }

        const filteredProducts = products.filter(product => {

            if (collectionType === "gender") {

                return normalize(product["Gender"]) ===
                       normalize(collectionValue);

            }

            if (collectionType === "category") {

                const categories = String(
                    product["Category"] || ""
                ).split(/[,;|]/).map(normalize);

                return categories.includes(
                    normalize(collectionValue)
                );

            }

            return false;

        });

        if (filteredProducts.length === 0) {
            container.textContent =
                "No products found in this collection.";
            return;
        }

        filteredProducts.forEach(product => {

            const imageUrl = product["Image 1"] || "";

            const imageId = imageUrl.match(/\/d\/([^/]+)/);

            const finalImage = imageId
                ? `https://drive.google.com/thumbnail?id=${imageId[1]}&sz=w1000`
                : imageUrl;

            const card = document.createElement("div");
            card.className = "product-card";

            const offer = String(product["Offer"] || "").trim();

            if (offer !== "") {
                const badge = document.createElement("span");
                badge.className = "offer-badge";
                badge.textContent = `${offer}% OFF`;
                card.appendChild(badge);
            }

            const image = document.createElement("img");
            image.src = finalImage;
            image.alt = product["Product Name"] || "Product";
            image.loading = "lazy";

            const name = document.createElement("h3");
            name.textContent = product["Product Name"] || "Product";

            const price = document.createElement("div");
            price.className = "product-price";

            const regularPrice =
                Number(product["Regular Price"]) || 0;

            const salePrice =
                Number(product["Sale Price"]) || 0;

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

            const button = document.createElement("button");
            button.textContent = "Add to Cart";

            button.addEventListener("click", () => {
                addToCart(product);
            });

            [image, name, price].forEach(element => {

                element.style.cursor = "pointer";

                element.addEventListener("click", () => {

                    window.location.href =
                        `product.html?id=${encodeURIComponent(
                            product["Product ID"]
                        )}`;

                });

            });

            card.append(image, name, price, button);

            container.appendChild(card);

        });

    };

    const script = document.createElement("script");

    script.src =
        COLLECTION_API_URL +
        "?callback=receiveCollectionProducts";

    script.onerror = () => {
        container.textContent = "Unable to load products.";
        delete window.receiveCollectionProducts;
    };

    document.body.appendChild(script);
}

if (collectionValue && ["gender", "category"].includes(collectionType)) {
    loadCollection();
} else {
    container.textContent = "Invalid collection.";
}
