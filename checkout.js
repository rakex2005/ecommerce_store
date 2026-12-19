// ======================================
// WISHERS CHECKOUT SYSTEM
// Razorpay + Cloudflare Worker + COD
// ======================================

// IMPORTANT: Replace this with your actual Cloudflare Worker URL.
const WORKER_URL = "https://wishers-payment-api.rakeshbose2005.workers.dev";

const CART_KEY = "wishersCart";

const form = document.getElementById("checkoutForm");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const placeOrderButton = document.getElementById("placeOrderButton");


// ======================================
// LOAD CART
// ======================================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}


// ======================================
// DISPLAY CART
// ======================================

function displayCheckout() {
    const cart = getCart();

    checkoutItems.innerHTML = "";

    if (!cart.length) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        checkoutTotal.textContent = "0";
        placeOrderButton.disabled = true;
        return;
    }

    let total = 0;

    cart.forEach(item => {
        const price = Number(item.price || 0);
        const quantity = Number(item.quantity || 1);

        total += price * quantity;

        const div = document.createElement("div");
        div.className = "checkout-item";

        div.textContent =
            `${item.name || item.productName || "Product"} × ${quantity} — ₹${(price * quantity).toFixed(2)}`;

        checkoutItems.appendChild(div);
    });

    checkoutTotal.textContent = total.toFixed(2);
}


// ======================================
// LOAD RAZORPAY CHECKOUT SCRIPT
// ======================================

function loadRazorpay() {
    return new Promise((resolve, reject) => {

        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);

        script.onerror = () => {
            reject(new Error("Unable to load Razorpay. Please try again."));
        };

        document.body.appendChild(script);
    });
}


// ======================================
// GET CUSTOMER AND ORDER INFORMATION
// ======================================

function getOrderData() {

    const cart = getCart();

    const products = cart.map(item => ({
        productId: String(item.productId || item.id || ""),
        name: item.name || item.productName || "",
        quantity: Number(item.quantity || 1),
        size: item.size || "",
        colour: item.colour || item.color || ""
    }));

    return {
        customerName: document.getElementById("customerName").value.trim(),
        mobile: document.getElementById("mobile").value.trim(),
        email: document.getElementById("email").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        state: document.getElementById("state").value.trim(),
        pinCode: document.getElementById("pinCode").value.trim(),
        products: products
    };
}


// ======================================
// SEND REQUEST TO CLOUDFLARE WORKER
// ======================================

async function workerRequest(endpoint, data) {

    const response = await fetch(`${WORKER_URL}${endpoint}`, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || result.message || "Something went wrong.");
    }

    return result;
}


// ======================================
// COMPLETE ORDER
// ======================================

function completeOrder(message) {

    localStorage.removeItem(CART_KEY);

    alert(message);

    window.location.href = "index.html";
}


// ======================================
// HANDLE CHECKOUT SUBMISSION
// ======================================

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    if (!WORKER_URL.startsWith("https://")) {
        alert("Please configure your Cloudflare Worker URL first.");
        return;
    }

    const cart = getCart();

    if (!cart.length) {
        alert("Your cart is empty.");
        return;
    }

    const mobile = document.getElementById("mobile").value.trim();
    const pinCode = document.getElementById("pinCode").value.trim();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
    }

    if (!/^\d{6}$/.test(pinCode)) {
        alert("Please enter a valid 6-digit PIN code.");
        return;
    }

    const selectedPayment = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    if (!selectedPayment) {
        alert("Please select a payment method.");
        return;
    }

    const paymentMethod = selectedPayment.value;
    const orderData = getOrderData();

    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "Processing...";

    try {

        // ==================================
        // CASH ON DELIVERY
        // ==================================

        if (paymentMethod === "COD") {

            const result = await workerRequest(
                "/cod-order",
                orderData
            );

            if (!result.success) {
                throw new Error(result.message || "COD order failed.");
            }

            completeOrder(
                "Your Cash on Delivery order has been placed successfully!"
            );

            return;
        }


        // ==================================
        // RAZORPAY ONLINE PAYMENT
        // ==================================

        await loadRazorpay();

        // Ask Cloudflare to create a Razorpay order.

        const razorpayOrder = await workerRequest(
            "/create-order",
            orderData
        );

        if (!razorpayOrder.orderId || !razorpayOrder.key) {
            throw new Error("Unable to create Razorpay order.");
        }

        const options = {

            key: razorpayOrder.key,

            amount: razorpayOrder.amount,

            currency: razorpayOrder.currency || "INR",

            name: "Wishers",

            description: "Purchase from Wishers",

            order_id: razorpayOrder.orderId,

            prefill: {
                name: orderData.customerName,
                email: orderData.email,
                contact: orderData.mobile
            },

            theme: {
                color: "#000000"
            },

            handler: async function(paymentResponse) {

                placeOrderButton.disabled = true;
                placeOrderButton.textContent = "Verifying Payment...";

                try {

                    // Verify payment on Cloudflare.

                    const verification = await workerRequest(
                        "/verify-payment",
                        {
                            razorpay_order_id:
                                paymentResponse.razorpay_order_id,

                            razorpay_payment_id:
                                paymentResponse.razorpay_payment_id,

                            razorpay_signature:
                                paymentResponse.razorpay_signature,

                            orderData: orderData
                        }
                    );

                    if (!verification.success) {
                        throw new Error(
                            verification.message || "Payment verification failed."
                        );
                    }

                    completeOrder(
                        "Payment successful! Your Wishers order has been placed."
                    );

                } catch (error) {

                    alert(
                        "Payment was submitted, but order verification failed.\n\n" +
                        error.message +
                        "\n\nPlease do not pay again immediately. Contact Wishers with your payment ID: " +
                        paymentResponse.razorpay_payment_id
                    );

                    placeOrderButton.disabled = false;
                    placeOrderButton.textContent = "Place Order";
                }
            },

            modal: {
                ondismiss: function() {
                    placeOrderButton.disabled = false;
                    placeOrderButton.textContent = "Place Order";
                }
            }
        };

        const razorpay = new Razorpay(options);

        razorpay.on("payment.failed", function(response) {

            alert(
                "Payment failed: " +
                (response.error.description || "Please try again.")
            );

            placeOrderButton.disabled = false;
            placeOrderButton.textContent = "Place Order";
        });

        razorpay.open();

    } catch (error) {

        console.error("Checkout error:", error);

        alert("Checkout error: " + error.message);

        placeOrderButton.disabled = false;
        placeOrderButton.textContent = "Place Order";
    }

});


// ======================================
// INITIALIZE CHECKOUT
// ======================================

displayCheckout();
