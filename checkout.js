// ========================================
// WISHERS CHECKOUT SYSTEM
// ========================================

// Your Google Apps Script URL
const API_URL = "https://script.google.com/macros/s/AKfycbzCYyJ_FAiXMzATbzbIySPO2o2bdx4lmbBGyhlDYseBBgy-LMLXlsV71v6RvhH-FY-R/exec";

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");

let checkoutCart = JSON.parse(
    localStorage.getItem("wishersCart") || "[]"
);

// DISPLAY ORDER SUMMARY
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


// SUBMIT ORDER
checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (checkoutCart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const paymentMethod = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    if (!paymentMethod) {
        alert("Please select a payment method.");
        return;
    }

    const totalAmount = checkoutCart.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    const orderData = {

        customerName: document.getElementById("customerName").value.trim(),

        mobile: document.getElementById("mobile").value.trim(),

        email: document.getElementById("email").value.trim(),

        address: document.getElementById("address").value.trim(),

        city: document.getElementById("city").value.trim(),

        state: document.getElementById("state").value.trim(),

        pinCode: document.getElementById("pinCode").value.trim(),

        products: checkoutCart,

        totalAmount: totalAmount,

        paymentMethod: paymentMethod.value

    };

    console.log("Order details:", orderData);

    alert("Order details collected successfully! Database connection testing comes next.");

});
