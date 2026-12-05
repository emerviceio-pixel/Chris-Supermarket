
// ============================================================
// Products.js
// Product catalogue: categories, products, prices and tags.
//
// Category structure:
// [Category Name, Display Name, Theme Color, Products]
//
// Product structure:
// [Product Name, Size, Price (GH₵), Emoji, Optional Tag]
//
// Available tags:
// Best seller, Popular, Deal, New
//
// Products with tags also appear on the "Popular" tab.
// ============================================================

var data = [

    // --------------------------------------------------------
    // 1. GRAINS AND FLOUR
    // --------------------------------------------------------
    [
        "Grains and flour",
        "Grains",
        "#F5B82E",
        [
            ["Royal Aroma rice", "5 kg", 95, "🍚", "Best seller"],
            ["Royal Aroma rice", "25 kg", 440, "🍚"],
            ["Perfumed jasmine rice", "5 kg", 105, "🍚"],
            ["Local rice", "5 kg", 70, "🌾"]
        ]
    ],

    // --------------------------------------------------------
    // 2. TINS AND SAUCES
    // --------------------------------------------------------
    [
        "Tins and sauces",
        "Tins and sauces",
        "#D6402B",
        [
            ["Gino tomato paste", "400 g", 6, "🍅", "Best seller"],
            ["Gino tomato paste", "210 g", 4, "🍅"],
            ["Titus sardine", "125 g", 9, "🐟"],
            ["Enapa mackerel", "425 g", 18, "🐟"]
        ]
    ],

    // --------------------------------------------------------
    // 3. MILK AND BREAKFAST
    // --------------------------------------------------------
    [
        "Milk and breakfast",
        "Breakfast",
        "#4A90D9",
        [
            ["Peak milk tin", "170 g", 8, "🥛", "Best seller"],
            ["Peak milk tin", "400 g", 22, "🥛"],
            ["Peak milk powder", "400 g", 55, "🥛"],
            ["Milo", "400 g", 42, "☕", "Popular"]
        ]
    ],

    // --------------------------------------------------------
    // 4. DRINKS
    // --------------------------------------------------------
    [
        "Drinks",
        "Drinks",
        "#2BA3C4",
        [
            ["Voltic water", "Bag of 30", 14, "💧", "Best seller"],
            ["Aqua fina bottled water", "1.5 L, pack of 6", 24, "💧"],
            ["Aqua fina bottled water", "75 cl, pack of 12", 30, "💧"],
            ["Malta Guinness", "Pack of 6", 48, "🥤", "Popular"]
        ]
    ],

    // --------------------------------------------------------
    // 5. HOME AND BODY
    // --------------------------------------------------------
    [
        "Home and body",
        "Home and body",
        "#C86FA8",
        [
            ["Lux soap", "Pack of 3", 15, "🧼", "Popular"],
            ["Dettol soap", "Pack of 3", 20, "🧼"],
            ["Key soap", "Pack of 4", 15, "🧼"],
            ["Flora paper tissue", "10 rolls", 28, "🧻", "Best seller"]
        ]
    ]

];
