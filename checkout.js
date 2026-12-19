// ========================================
// WISHERS CHECKOUT SYSTEM
// ========================================

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");

let checkoutCart = JSON.parse(
    localStorage.getItem("wishersCart") || "[]"
);

function displayCheckout() {

    checkoutItems.innerHTML = "";

    if (checkoutCart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        checkoutTotal.textContent = "0";
        return;
    }

    let total = 0;

    checkoutCart.forEach(item => {

        const subtotal = Number(item.price) * Number(item.quantity);

        total += subtotal;

        const row = document.createElement("div");

        row.className = "checkout-item";

        row.innerHTML = `
            <h4>${item.name}</h4>
            <p>Price: ₹${item.price}</p>
            <p>Quantity: ${item.quantity}</p>
            <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
            <hr>
        `;

        checkoutItems.appendChild(row);

    });

    checkoutTotal.textContent = total.toFixed(2);
}

displayCheckout();
