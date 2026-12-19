// ========================================
// WISHERS PRODUCT DETAIL PAGE
// ========================================

const productContainer = document.getElementById("productDetails");

// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get("id");

// Convert Google Drive image links
function getProductImage(url) {
    if (!url) return "";

    const match = url.match(/\/d\/([^/]+)/);

    return match
        ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`
        : url;
}

// Load product from Google Sheets
function loadProductDetails() {

    if (!productId) {
        productContainer.innerHTML = "<h2>Product not found.</h2>";
        return;
    }

    window.receiveProductDetails = function(products) {

        delete window.receiveProductDetails;

        const product = products.find(
            item => String(item["Product ID"]) === productId
        );

        if (!product) {
            productContainer.innerHTML = "<h2>Product not found.</h2>";
            return;
        }

        displayProduct(product);
    };

    const script = document.createElement("script");

    script.src = API_URL + "?callback=receiveProductDetails";

    script.onerror = () => {
        productContainer.innerHTML =
            "<p>Unable to load product details. Please try again.</p>";

        delete window.receiveProductDetails;
    };

    document.body.appendChild(script);
}


// Display product information
function displayProduct(product) {

    productContainer.innerHTML = "";

    const regularPrice = Number(product["Regular Price"]) || 0;
    const salePrice = Number(product["Sale Price"]) || 0;
    const offer = String(product["Offer"] ?? "").trim();

    const finalPrice = getProductPrice(product);

    const images = [
        product["Image 1"],
        product["Image 2"],
        product["Image 3"]
    ].filter(Boolean);

    // IMAGE SECTION
    const imageSection = document.createElement("div");
    imageSection.className = "detail-images";

    const mainImage = document.createElement("img");
    mainImage.className = "main-product-image";
    mainImage.src = getProductImage(images[0]);
    mainImage.alt = product["Product Name"];

    imageSection.appendChild(mainImage);

    // IMAGE THUMBNAILS
    const thumbnails = document.createElement("div");
    thumbnails.className = "product-thumbnails";

    images.forEach(imageUrl => {

        const thumb = document.createElement("img");
        thumb.src = getProductImage(imageUrl);

        thumb.addEventListener("click", () => {
            mainImage.src = getProductImage(imageUrl);
        });

        thumbnails.appendChild(thumb);
    });

    imageSection.appendChild(thumbnails);


    // INFORMATION SECTION
    const infoSection = document.createElement("div");
    infoSection.className = "detail-info";

    const name = document.createElement("h1");
    name.textContent = product["Product Name"];

    const description = document.createElement("p");
    description.textContent = product["Description"] || "";

    // PRICE
    const price = document.createElement("div");
    price.className = "detail-price";

    if (offer !== "" && salePrice > 0) {

        price.innerHTML =
            `<span class="old-price">₹${regularPrice}</span>
             <span class="sale-price">₹${salePrice}</span>
             <span class="offer-badge">${offer}% OFF</span>`;

    } else {

        price.textContent = `₹${finalPrice}`;

    }

    // SIZE SELECTION
    const sizeLabel = document.createElement("h3");
    sizeLabel.textContent = "Select Size";

    const sizeSelect = document.createElement("select");
    sizeSelect.id = "productSize";

    const sizes = String(product["Available Sizes"] || "")
        .split(",")
        .map(size => size.trim())
        .filter(Boolean);

    sizeSelect.innerHTML = '<option value="">Choose Size</option>';

    sizes.forEach(size => {
        const option = document.createElement("option");
        option.value = size;
        option.textContent = size;
        sizeSelect.appendChild(option);
    });

    // COLOUR SELECTION
    const colourLabel = document.createElement("h3");
    colourLabel.textContent = "Select Colour";

    const colourSelect = document.createElement("select");
    colourSelect.id = "productColour";

    const colours = String(product["Available Colours"] || "")
        .split(",")
        .map(colour => colour.trim())
        .filter(Boolean);

    colourSelect.innerHTML = '<option value="">Choose Colour</option>';

    colours.forEach(colour => {
        const option = document.createElement("option");
        option.value = colour;
        option.textContent = colour;
        colourSelect.appendChild(option);
    });

    // STOCK AVAILABILITY
    const stock = document.createElement("p");

const stockQuantity = Number(product["Stock Quantity"]) || 0;

if (stockQuantity <= 0) {
    stock.textContent = "Out of Stock";
    stock.className = "stock-unavailable";

} else if (stockQuantity <= 5) {
    stock.textContent = "Low on Stock";
    stock.className = "stock-low";

} else {
    stock.textContent = "In Stock";
    stock.className = "stock-available";
}

    // ADD TO CART
    const addButton = document.createElement("button");

    addButton.textContent = "Add to Cart";
    addButton.disabled = stockQuantity <= 0;

    addButton.addEventListener("click", () => {

        const selectedSize = sizeSelect.value;
        const selectedColour = colourSelect.value;

        if (sizes.length && !selectedSize) {
            alert("Please select a size.");
            return;
        }

        if (colours.length && !selectedColour) {
            alert("Please select a colour.");
            return;
        }

        const cartId =
            `${product["Product ID"]}-${selectedSize}-${selectedColour}`;

        const existingItem = cart.find(item => item.id === cartId);

        if (existingItem) {

            if (existingItem.quantity >= stockQuantity) {
                alert("Sorry, maximum available stock reached.");
                return;
            }

            existingItem.quantity++;

        } else {

            cart.push({
                id: cartId,
                productId: product["Product ID"],
                name: product["Product Name"],
                price: finalPrice,
                image: product["Image 1"] || "",
                size: selectedSize,
                colour: selectedColour,
                quantity: 1
            });

        }

        saveCart();

        alert("Product added to your cart!");
    });


    // BUILD PRODUCT PAGE
    infoSection.append(
        name,
        price,
        description,
        sizeLabel,
        sizeSelect,
        colourLabel,
        colourSelect,
        stock,
        addButton
    );

    productContainer.append(imageSection, infoSection);
}


// START
loadProductDetails();
