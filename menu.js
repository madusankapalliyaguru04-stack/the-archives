/* The Archives: menu data.
   Source: the restaurant's own PDF menu ("tagf menu - 2026&27").
   To change a price or a dish, edit it here. Nothing else needs touching.
   Item format: ["Name", "Description", price]
   A price can be a number, or a list of [label, number] pairs. */

window.MENU = {
  Food: [
    ["Salads", [
      ["Pomelo salad", "Toasted coconut, peanuts, dried shrimp, citrus dressing", 1850],
      ["Banana blossom salad", "Crisp fried banana blossom, dried shrimp, tamarind vinaigrette", 1850],
      ["Mediterranean salad", "Lettuce, tomato, radish, olives, pita chips, hummus", 2400],
      ["Summer salad", "Greens, courgette ribbons, walnuts, aged parmesan, herb dressing", 2150]
    ]],
    ["Soups", [
      ["Seafood bisque", "Creamy, with golden sesame croutons", 2200],
      ["Cumin-infused lentil soup", "Warm, gently spiced", 1700]
    ]],
    ["Small plates", [
      ["Tuna tataki", "Lightly seared, sesame dressing", 2650],
      ["Tempura prawns", "Fried until golden, green papaya salad", 2950],
      ["Pandan chicken", "Wrapped and fried in pandan leaf, dipping sauce", 2550],
      ["Pâté", "Chicken liver, toasted baguette", 2450],
      ["Grilled cauliflower", "Smoky bell pepper hummus", 2650],
      ["Aubergine and feta whip", "Crumb-fried aubergine, buffalo curd cream, harissa oil", 2650],
      ["Mushroom risotto", "Local mushrooms, parmesan", 2850]
    ]],
    ["Local favourites", [
      ["Signature curry", "Slow-cooked in coconut, with tempered okra and steamed rice", [["Crab", 4550], ["Prawns", 3950], ["Fish", 3750], ["Pumpkin", 3250]]],
      ["Seafood platter", "Freshly caught and grilled, house dipping sauces. For two", 20500],
      ["Fresh warm water oysters", "Half a dozen, classic mignonette, citrus", 5150]
    ]],
    ["Mains", [
      ["Pan-fried barramundi", "Crisp skin, sweet potato purée, lemon butter", 3950],
      ["Grilled octopus", "Baby potatoes, arugula salad", 4650],
      ["Tiger prawns", "Tom yum olive oil, toasted bread", 4450],
      ["Tandoori chicken", "Buttery paratha", 3750],
      ["Zucchini spaghetti", "Parmesan, a little garlic", 3750],
      ["Sun-dried tomato aglio e olio", "Fresh spaghetti, parmesan, olive oil", 3650],
      ["Chicken or paneer makhani", "Rich, creamy makhani gravy", 3850],
      ["Grilled lamb chops", "Two chops, rosemary and garlic, herbed polenta mash", 12600],
      ["Grilled lobster", "Garlic butter. Price per 100 g", 3000]
    ]],
    ["Australian beef tenderloin", [
      ["Young Black Angus", "180 g, truffle fries, chimichurri or peppercorn demi-glace", 9900],
      ["Black Angus", "180 g, truffle fries, chimichurri or peppercorn demi-glace", 12500],
      ["Grain-fed Wagyu, marbling score 9", "180 g, truffle fries, chimichurri or peppercorn demi-glace", 29700]
    ]],
    ["Sides", [
      ["Fries", "", 1200],
      ["Hill country salad", "Local greens and garden vegetables", 1050],
      ["Garlic rice", "Roasted garlic, fresh herbs", 950],
      ["Paratha", "Per piece", 600],
      ["Buttery herbed mash", "", 1050]
    ]],
    ["Bar bites", [
      ["Mackerel cutlets", "Golden croquettes, scotch bonnet sauce", 1750],
      ["Lemongrass shrimp", "Batter-fried, prawn cracker, sweet chili", 2000],
      ["Beef samosas", "Spiced beef, mint sauce", 1800],
      ["Cheesy rolls", "Molten cheese, green chili sauce", 1750],
      ["Tuna tartare on crispy rice", "Sesame soy glaze", 2000]
    ]],
    ["Desserts", [
      ["Homemade coconut ice cream", "With crispy banana", 2100],
      ["Brownie", "Soft chocolate, vanilla ice cream", 1850],
      ["Baked Alaska", "Caramelised meringue, soft cake, local ice cream", 2200]
    ]]
  ],

  Drinks: [
    ["House cocktails", [
      ["G & Tea", "Gin, peach tea, honey", 2600],
      ["Fort Breeze", "Gin, basil, lemon", 2600],
      ["East Bound", "White rum, pandan", 2500],
      ["Pink Parrot Storm", "Rum, coconut milk, guava, lime", 2600],
      ["Earl of Everything", "Vodka, Earl Grey, local mandarin", 2600],
      ["Trade Winds", "Vodka, triple sec, cranberry, lime", 2800],
      ["Rampart Sunset", "Tequila, orange liqueur, peach, basil", 4600],
      ["South Post", "Tequila, citrus, ginger, cucumber", 4550],
      ["Amber Horizon", "Aperol, tequila, orange", 4600],
      ["Governor's Shenanigans", "Arrack, turmeric, ginger, lime", 2650],
      ["Old Ceylon", "Arrack, citrus, roasted almond, soda", 2800],
      ["Endless Coast", "Light, fragrant, refreshing", 3100]
    ]],
    ["Classics", [
      ["Aperol Spritz", "", 4650],
      ["Margarita", "", 4650],
      ["Martini", "Grapefruit, dirty or espresso", 4600],
      ["Mojito", "", 2600],
      ["Negroni", "", 3600],
      ["Piña Colada", "", 2650]
    ]],
    ["Mocktails", [
      ["Marvellously Marmalade", "Cold brew Earl Grey, marmalade, ginger, lemon", 2100],
      ["Peach Please", "Peach, cold brew tea, mint", 2100],
      ["Pink Blossoms", "Hibiscus tea, orange, rose", 1850],
      ["Elderflower Lemonade", "Elderflower, lime, soda", 1900],
      ["Lychee Ginger Beer", "Lemongrass, lime, lychee, ginger beer", 2100],
      ["Spiced Tamarind", "Tamarind chutney, ginger, fennel, ginger ale", 1850],
      ["Just Like a Piña Colada", "Pineapple, coconut milk, ginger, lemongrass", 2250],
      ["Island Water", "King coconut water, watermelon, mint", 1850]
    ]],
    ["Healthy blends", [
      ["Golden Goddess", "Carrot, pineapple, ginger, coconut milk, turmeric", 2000],
      ["Banana Matcha", "Banana, matcha, yogurt, milk", 2000],
      ["Gloriously Green", "Celery, cucumber, ginger, mint, pineapple", 2000],
      ["Berry-licious", "Watermelon, mixed berries, beetroot, spinach", 2050],
      ["Moringa Magic", "Mango, moringa, ginger, honey", 2050],
      ["Paradise Found", "Passionfruit, watermelon, pineapple, mango", 2050]
    ]],
    ["Milkshakes", [
      ["Chocolate or vanilla", "", 1900],
      ["Pineapple, mango or strawberry", "", 2000]
    ]],
    ["Coffee, by illy", [
      ["Espresso", "", 1550],
      ["Americano", "", 1550],
      ["Latte", "", 1700],
      ["Caramel or hazelnut latte", "", 1950],
      ["Cappuccino", "", 1750],
      ["Irish coffee", "", 3500],
      ["Affogato", "", 2350]
    ]],
    ["Tea and water", [
      ["Single estate tea, by Dilmah", "Ceylon black, Earl Grey, green or Moroccan mint", 550],
      ["Iced tea", "Jasmine green or peach", 1780],
      ["Still water", "", [["500 ml", 450], ["Clouds, 800 ml", 1100]]],
      ["Olu sparkling water", "330 ml", 900]
    ]],
    ["Beer and cider", [
      ["Lion Lager", "500 ml", 1150],
      ["Carlsberg Premium Pilsner", "500 ml", 1200],
      ["Carlsberg Smooth Draught", "500 ml", 1200],
      ["Somersby Apple", "", 1400],
      ["Somersby Mango and Lime", "", 1400]
    ]],
    ["Spirits, 25 ml", [
      ["Local gin, vodka, rum or arrack", "50 ml", 1750],
      ["Absolut", "", 2050],
      ["Grey Goose", "", 2950],
      ["Chivas", "", 2650],
      ["Glenmorangie", "", 3050],
      ["Black Label", "", 2450],
      ["Jack Daniel's", "", 2450],
      ["Jameson", "", 2250],
      ["Hennessy", "", 3250],
      ["Gordon's", "", 1850],
      ["Hendrick's", "", 2950],
      ["Tanqueray", "", 1850],
      ["Tequila", "", 1850],
      ["Baileys", "", 1900],
      ["Grappa", "", 2100],
      ["Kahlúa", "", 1950]
    ]],
    ["Mixers", [
      ["Coke, Sprite, Fanta or ginger beer", "", 570],
      ["Tonic or soda", "", 570],
      ["Diet Coke", "", 680]
    ]]
  ],

  Wine: [
    ["By the glass", [
      ["Santa Alicia Cabernet Sauvignon", "Central Valley, Chile", [["Glass", 2500], ["Bottle", 12000]]],
      ["False Bay Bush Vine Pinotage", "Stellenbosch, South Africa", [["Glass", 2950], ["Bottle", 14500]]],
      ["Santa Alicia Chardonnay", "Central Valley, Chile", [["Glass", 2500], ["Bottle", 12000]]],
      ["Santa Alicia Reserva Sauvignon Blanc", "Central Valley, Chile", [["Glass", 2500], ["Bottle", 12800]]]
    ]],
    ["Champagne", [
      ["Dom Pérignon", "Pinot Noir, Chardonnay", 230000],
      ["Moët & Chandon Impérial Brut NV", "Pinot Noir, Pinot Meunier, Chardonnay", 68000],
      ["Perrier-Jouët Grand Brut NV", "Chardonnay, Pinot Noir, Pinot Meunier", 55000]
    ]],
    ["Sparkling", [
      ["Bottega Il Vino dei Poeti Prosecco DOC", "Veneto, Italy", 19500],
      ["Bottega Il Vino dei Poeti Prosecco Rosé DOC", "Veneto, Italy", 21500],
      ["Zonin Prosecco DOC Rosé Extra Dry", "Veneto, Italy", 15200]
    ]],
    ["White", [
      ["Pascal Jolivet Pouilly-Fumé", "Sauvignon Blanc, Loire Valley, France", 33000],
      ["J. Moreau & Fils Gloire de Chablis", "Chardonnay, Burgundy, France", 31500],
      ["Alois Lageder Gewürztraminer", "Alto Adige, Italy", 33000],
      ["Craggy Range Te Muna Sauvignon Blanc", "Martinborough, New Zealand", 24000],
      ["Chateau Ste. Michelle Riesling", "Columbia Valley, Washington, USA", 18000],
      ["Bottega Pinot Grigio delle Venezie DOC", "Veneto, Italy", 15500],
      ["False Bay Windswept Sauvignon Blanc", "South Africa", 14000],
      ["De Bortoli Vivo Chardonnay", "Riverina, Australia", 13800],
      ["Santa Alicia Reserva Sauvignon Blanc", "Central Valley, Chile", 12800],
      ["Santa Alicia Chardonnay", "Central Valley, Chile", 12000],
      ["The Drover Sauvignon Blanc", "Riverina, Australia", 12000],
      ["The Drover Moscato", "Riverina, Australia", 12000]
    ]],
    ["Rosé", [
      ["Château d'Esclans Whispering Angel", "Côtes de Provence, France", 28000],
      ["Marcel Martin La Jaglerie Rosé d'Anjou", "Loire Valley, France", 16500],
      ["Bottega Pinot Grigio delle Venezie, blush", "Veneto, Italy", 13800]
    ]],
    ["Red", [
      ["Craggy Range Te Muna Road Pinot Noir", "Martinborough, New Zealand", 47500],
      ["Zenato Amarone della Valpolicella Classico", "Veneto, Italy", 47000],
      ["Jean-Pierre Moueix Pomerol", "Bordeaux, France", 41000],
      ["M. Chapoutier La Bernardine", "Châteauneuf-du-Pape, France", 35000],
      ["Château d'Armens Saint-Émilion Grand Cru", "Bordeaux, France", 33500],
      ["Bottega Acino d'Oro Chianti Classico Riserva", "Tuscany, Italy", 26500],
      ["Bottega Valpolicella Classico DOC", "Veneto, Italy", 23000],
      ["Oyster Bay Pinot Noir", "Marlborough, New Zealand", 18000],
      ["Trivento Reserve Malbec", "Mendoza, Argentina", 16000],
      ["Thistledown Gorgeous Grenache No. 1", "South Australia", 16000],
      ["False Bay Bush Vine Pinotage", "Stellenbosch, South Africa", 14500],
      ["Tempus Two Silver Series Shiraz", "South Eastern Australia", 13800],
      ["Santa Alicia Cabernet Sauvignon", "Central Valley, Chile", 12000],
      ["Santa Alicia Merlot", "Central Valley, Chile", 12000]
    ]],
    ["Alcohol removed", [
      ["Edenvale Cabernet Sauvignon", "Australia", 12500],
      ["Edenvale Sauvignon Blanc", "Australia", 12500],
      ["Bitburger Drive", "Non-alcoholic beer, Germany", 2100]
    ]]
  ]
};

/* The twelve house cocktails on the shelf.
   glass: coupe | tall | rocks | martini | wine.  a/b: top and bottom colour of the drink. */
window.COCKTAILS = [
  { n: "G & Tea", s: "Gin", p: 2600, glass: "rocks", a: "#f3b56a", b: "#d9772f", g: "peach", d: "Gin, peach tea and honey. A slow golden afternoon in a glass." },
  { n: "Fort Breeze", s: "Gin", p: 2600, glass: "coupe", a: "#e6eea0", b: "#a9c95a", g: "basil", d: "Gin with basil and lemon. Sharp, green and cold." },
  { n: "East Bound", s: "Rum", p: 2500, glass: "martini", a: "#a4dc7c", b: "#3f9a4e", g: "pandan", d: "White rum and sweet pandan syrup. As green as it sounds." },
  { n: "Pink Parrot Storm", s: "Rum", p: 2600, glass: "tall", a: "#ffd3d3", b: "#f0687e", g: "lime", d: "Rum, creamy coconut milk, guava, lime and a splash of sparkling water." },
  { n: "Earl of Everything", s: "Vodka", p: 2600, glass: "coupe", a: "#f7b04a", b: "#c8591c", g: "orange", d: "Vodka, Earl Grey and local mandarins. A nod to the hill country." },
  { n: "Trade Winds", s: "Vodka", p: 2800, glass: "martini", a: "#f2647a", b: "#b00f2f", g: "lime", d: "Vodka, triple sec, cranberry and lime. Named for the winds that brought the ships." },
  { n: "Rampart Sunset", s: "Tequila", p: 4600, glass: "wine", a: "#ffc65c", b: "#e2413a", g: "basil", d: "Tequila, orange liqueur, peach purée and fresh basil. Golden hour on the fort wall." },
  { n: "South Post", s: "Tequila", p: 4550, glass: "tall", a: "#e3f0b4", b: "#9cc77a", g: "cucumber", d: "Tequila, citrus, warm ginger and cool cucumber." },
  { n: "Amber Horizon", s: "Tequila", p: 4600, glass: "rocks", a: "#ff9a3d", b: "#e5481d", g: "orange", d: "Aperol, tequila and orange. Bittersweet, made for dusk." },
  { n: "Governor's Shenanigans", s: "Arrack", p: 2650, glass: "rocks", a: "#ffd84f", b: "#dd9a12", g: "lime", d: "Local arrack with turmeric, ginger and lime." },
  { n: "Old Ceylon", s: "Arrack", p: 2800, glass: "tall", a: "#f6e3a8", b: "#d8a748", g: "orange", d: "Arrack, bright citrus, a little roasted almond, topped with soda." },
  { n: "Endless Coast", s: "House secret", p: 3100, glass: "coupe", a: "#d3f3f0", b: "#5fb9c4", g: "flower", d: "Light and fragrant. Ask at the bar what goes into it." }
];
