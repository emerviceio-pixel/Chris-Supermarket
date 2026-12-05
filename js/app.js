
// ============================================================
// SHOP SETTINGS
// ============================================================

// International format (no +).
// Ghana: 233 + number without the leading 0.
var SHOP_PHONE = "233551859209";

// Apply phone number to all call links.
Array.prototype.forEach.call(
    document.querySelectorAll("[data-call]"),
    function (link) {
        link.href = "tel:+" + SHOP_PHONE;
    }
);


// ============================================================
// HELPER FUNCTIONS
// ============================================================

// Convert text into a URL-friendly slug.
function slug(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

// Get an element by its ID.
function $(id) {
    return document.getElementById(id);
}

// Load saved order details for this customer.
var custKey = "shopCustomer:" + uid;
var cust = {};
try {
    cust = JSON.parse(sget(custKey) || "{}") || {};
} catch (error) {
    cust = {};
}

// Build the WhatsApp order text, optionally with customer details.
function waMessage(details) {

    var lines = [];
    var total = 0;
    var itemCount = 0;
    var firstImageUrl = "";

    Object.keys(cart).forEach(function (name) {
        var item = find(name);
        var quantity = cart[name];

        if (!item || !(quantity > 0)) {
            return;
        }

        var subtotal = item.p * quantity;
        total += subtotal;
        itemCount++;

        lines.push(
            "- " + quantity + " x " + item.n + " — GH₵ " + subtotal
        );

        // Capture the first product's public image URL.
        if (itemCount === 1) {
            try {
                firstImageUrl = new URL(item.img, location.href).href;
            } catch (error) {
                firstImageUrl = "";
            }
        }
    });

    // Only trust real http(s) URLs — skip during local dev.
    var isPublicUrl =
        /^https?:\/\//.test(firstImageUrl) &&
        !/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/.test(firstImageUrl);

    var message =
        "Hello, I would like to place an order.\n\n" +
        "Items:\n" +
        lines.join("\n") + "\n\n" +
        "Total: GH₵ " + total;

    // Attach image URL for single-product orders — WhatsApp
    // builds a preview card from the first URL it sees.
    if (itemCount === 1 && isPublicUrl) {
        message += "\n\nProduct image: " + firstImageUrl;
    }

    if (details && (details.phone || details.location || details.fulfil)) {
        message += "\n\nOrder details:";

        if (details.phone)    message += "\nPhone: "      + details.phone;
        if (details.location) message += "\nLocation: "   + details.location;
        if (details.fulfil)   message += "\nFulfilment: " + details.fulfil;
    }

    message += "\n\nOrder ref: " + uid;

    return message;
}

// Safely read from localStorage.
function sget(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

// Safely write to localStorage.
function sset(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {}
}

// Find a product by its full name.
function find(name) {
    for (var i = 0; i < items.length; i++) {
        if (items[i].n === name) {
            return items[i];
        }
    }
}


// ============================================================
// PRODUCT DATA
// ============================================================

var items = [];

data.forEach(function (aisle) {
    aisle[3].forEach(function (product) {

        items.push({
            n: product[0] + ", " + product[1],
            m: aisle[1],
            a: aisle[0],
            p: product[2],
            e: product[3],
            c: aisle[2],
            t: product[4],

            img:
                "images/" +
                slug(aisle[0]) +
                "/" +
                slug(product[0] + " " + product[1]) +
                ".jpg"
        });

    });
});

var box = $("products");


// ============================================================
// CUSTOMER IDENTIFICATION
// ============================================================

var uid = sget("shopUserId");

if (!uid) {

    var characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var randomCode = "";

    try {
        var randomValues = new Uint8Array(6);

        crypto.getRandomValues(randomValues);

        for (var i = 0; i < 6; i++) {
            randomCode += characters[
                randomValues[i] % characters.length
            ];
        }

    } catch (error) {

        randomCode = "";

        for (var i = 0; i < 6; i++) {
            randomCode += characters[
                Math.floor(Math.random() * characters.length)
            ];
        }
    }

    uid = "MES-" + randomCode;

    sset("shopUserId", uid);
}


// ============================================================
// SHOPPING CART INITIALIZATION
// ============================================================

var cart = {};

try {
    cart = JSON.parse(sget("shopCart") || "{}") || {};
} catch (error) {
    cart = {};
}


// ============================================================
// CART RENDERING
// ============================================================

function render() {

    var html = "";
    var total = 0;
    var count = 0;

    Object.keys(cart).forEach(function (name) {

        var item = find(name);
        var quantity = cart[name];

        // Remove invalid cart entries.
        if (!item || !(quantity > 0)) {
            delete cart[name];
            return;
        }

        var subtotal = item.p * quantity;

        total += subtotal;
        count += quantity;

        // Cart item HTML.
        html +=
            '<li>' +

                '<div>' +
                    '<b>' + item.n + '</b>' +
                    '<small>GH₵ ' + item.p + ' each</small>' +
                '</div>' +

                '<div class="qty">' +
                    '<button type="button" data-a="dec" data-n="' +
                        item.n +
                        '" aria-label="Remove one">−</button>' +

                    '<span>' + quantity + '</span>' +

                    '<button type="button" data-a="inc" data-n="' +
                        item.n +
                        '" aria-label="Add one">+</button>' +
                '</div>' +

                '<strong>GH₵ ' + subtotal + '</strong>' +

            '</li>';

    });


    // Update cart display.
    $("cartList").innerHTML = html;

    $("cartEmpty").style.display =
        count ? "none" : "block";

    $("cartCount").textContent = count;

    $("cartTotal").textContent =
        "GH₵ " + total;


    // Prepare WhatsApp order message.
    var message = waMessage();


    // Update WhatsApp order link.
    $("waBtn").href =
        "https://wa.me/" +
        SHOP_PHONE +
        "?text=" +
        encodeURIComponent(message);

    $("waBtn").setAttribute(
        "aria-disabled",
        count ? "false" : "true"
    );


    // Update call-to-order button.
    $("callBtn").setAttribute(
        "aria-disabled",
        count ? "false" : "true"
    );

    $("callBtn").textContent = count
        ? "Call to order (GH₵ " + total + ")"
        : "Call to order";


    // Save cart.
    sset("shopCart", JSON.stringify(cart));

}


// ============================================================
// CART DRAWER CONTROLS
// ============================================================

function openCart(open) {

    $("drawer").classList.toggle("open", open);

    $("scrim").classList.toggle("open", open);

    $("drawer").setAttribute(
        "aria-hidden",
        open ? "false" : "true"
    );

}


// Open cart.
$("cartBtn").onclick = function () {
    openCart(true);
};


// Close cart.
$("closeCart").onclick = function () {
    openCart(false);
};

$("scrim").onclick = function () {
    openCart(false);
};


// Close cart using Escape key.
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        openCart(false);
        openOrder(false);
    }

});


// Clear all cart items.
$("clearCart").onclick = function () {
    cart = {};
    render();
};

// ============================================================
// ORDER DETAILS MODAL (OPTIONAL STEP BEFORE WHATSAPP)
// ============================================================

function openOrder(open) {
    $("orderModal").classList.toggle("open", open);
    $("orderModal").setAttribute("aria-hidden", open ? "false" : "true");
}

// Intercept the WhatsApp link to show the optional details step.
$("waBtn").addEventListener("click", function (event) {

    event.preventDefault();

    $("orderPhone").value    = cust.phone    || "";
    $("orderLocation").value = cust.location || "";

    Array.prototype.forEach.call(
        document.querySelectorAll('input[name="fulfil"]'),
        function (radio) {
            radio.checked = radio.value === (cust.fulfil || "Pickup");
        }
    );

    openOrder(true);
    $("orderModal").querySelector(".modal-card").focus();
});

$("closeOrder").onclick = function () {
    openOrder(false);
};

// Skip: send the standard order without details.
$("skipOrder").onclick = function () {

    openOrder(false);

    window.open(
        "https://wa.me/" + SHOP_PHONE +
        "?text=" + encodeURIComponent(waMessage()),
        "_blank"
    );
};

// Send with details: save per-user, then open WhatsApp.
$("sendOrder").onclick = function () {

    cust = {
        phone:    $("orderPhone").value.trim(),
        location: $("orderLocation").value.trim(),
        fulfil:   (document.querySelector('input[name="fulfil"]:checked') || {}).value || ""
    };

    sset(custKey, JSON.stringify(cust));

    openOrder(false);

    window.open(
        "https://wa.me/" + SHOP_PHONE +
        "?text=" + encodeURIComponent(waMessage(cust)),
        "_blank"
    );
};


// ============================================================
// CART QUANTITY CONTROLS
// ============================================================

$("cartList").addEventListener("click", function (event) {

    var button = event.target.closest("button[data-a]");

    if (!button) {
        return;
    }

    var name = button.dataset.n;

    var change = button.dataset.a === "inc" ? 1 : -1;

    cart[name] = (cart[name] || 0) + change;

    render();

});


// ============================================================
// ADD PRODUCTS TO CART
// ============================================================

box.addEventListener("click", function (event) {

    var button = event.target.closest(".add");

    if (!button) {
        return;
    }

    var name = items[button.dataset.i].n;

    cart[name] = (cart[name] || 0) + 1;

    render();


    // Show temporary confirmation.
    button.textContent = "Added ✓";

    setTimeout(function () {
        button.textContent = "Add to cart";
    }, 1000);

});


// Initial cart rendering.
render();


// ============================================================
// PRODUCT FILTERING SETTINGS
// ============================================================

var view = "Popular";
var q = "";

var PAGE = 12;
var shown = PAGE;


// ============================================================
// PRODUCT DISPLAY
// ============================================================

function draw() {

    // Filter products by search or selected category.
    var filtered = items.filter(function (item) {

        if (q) {
            return item.n.toLowerCase().indexOf(q) > -1;
        }

        return view === "Popular"
            ? !!item.t
            : item.a === view;

    });


    // Generate product cards.
    box.innerHTML = filtered
        .slice(0, shown)
        .map(function (item) {

            var index = items.indexOf(item);

            return (

                '<article class="card">' +

                    // Product image.
                    '<div class="thumb" style="--c:' +
                        item.c +
                        '" aria-hidden="true">' +

                        item.e +

                        '<img src="' +
                            item.img +
                            '" alt="" loading="lazy" ' +
                            'onerror="this.remove()">' +

                    '</div>' +


                    // Product information.
                    '<div class="body">' +

                        (item.t
                            ? '<span class="tag">' +
                                item.t +
                              '</span>'
                            : ''
                        ) +

                        '<h3>' + item.n + '</h3>' +

                        '<span class="meta">' +
                            item.m +
                        '</span>' +


                        // Price and cart button.
                        '<div class="row">' +

                            '<span class="price">' +
                                'GH₵ ' + item.p +
                            '</span>' +

                            '<button class="add" data-i="' +
                                index +
                                '" type="button">' +
                                'Add to cart' +
                            '</button>' +

                        '</div>' +

                    '</div>' +

                '</article>'

            );

        })
        .join("") || '<p class="empty">No products found.</p>';


    // Update pagination and product count.
    $("more").hidden = filtered.length <= shown;

    $("count").textContent =
        filtered.length + " items";

}


// ============================================================
// CATEGORY / AISLE NAVIGATION
// ============================================================

function setView(category) {

    view = category;

    q = "";

    shown = PAGE;


    // Reset search input.
    $("search").value = "";


    // Update active category tab.
    Array.prototype.forEach.call(
        $("tabs").children,
        function (tab) {

            tab.classList.toggle(
                "on",
                tab.textContent === category
            );

        }
    );


    draw();

}


// Generate category tabs.
$("tabs").innerHTML = ["Popular"]
    .concat(data.map(function (aisle) {
        return aisle[0];
    }))
    .map(function (category) {

        return (
            '<button class="chip' +
                (category === view ? ' on' : '') +
                '" type="button">' +
                category +
            '</button>'
        );

    })
    .join("");


// Handle category tab clicks.
$("tabs").onclick = function (event) {

    var button = event.target.closest(".chip");

    if (button) {
        setView(button.textContent);
    }

};


// ============================================================
// PRODUCT SEARCH
// ============================================================

$("search").oninput = function (event) {

    q = event.target.value.trim().toLowerCase();

    shown = PAGE;

    draw();

};


// ============================================================
// LOAD MORE PRODUCTS
// ============================================================

$("more").onclick = function () {

    shown += PAGE;

    draw();

};


// ============================================================
// AISLE SHORTCUTS
// ============================================================

Array.prototype.forEach.call(
    document.querySelectorAll(".aisle"),
    function (aisle) {

        aisle.addEventListener("click", function () {

            var category =
                aisle.querySelector("b").textContent;

            setView(category);

        });

    }
);


// ============================================================
// INITIAL PRODUCT DISPLAY
// ============================================================

draw();
