/* ======================================================================
   THE LEAGUER CAFE MENU
   ======================================================================
   Everything the cafe sells, and what it costs. This is the only file
   you need to open to change a price, add a dish or take one off.

   One item looks like this:

       { n: "Chicken Soup", p: 220 }

   n is the name as it should appear, p is the price in rupees. Write the
   price as a plain number: 220, not "220" and not "PKR 220".

   An item that comes in more than one size or kind looks like this:

       { n: "Rocket", v: [ { l: "Chicken", p: 1650 },
                           { l: "Beef",    p: 2000 } ] }

   l is the label the customer picks. Use this for steaks (chicken or
   beef), for pizzas (small, medium, large) and for anything else where
   one name has several prices.

   SOMETHING RUN OUT? Add  out: true  to it:

       { n: "Beef Panini", p: 700, out: true },

   The dish stays on the menu where people can see it, greyed, with
   SOLD OUT across the picture and no way to add it to an order. That
   is deliberate: hiding it makes customers think you never had it,
   and they stop looking. Take the  out: true  away when it is back.

   For something sold in sizes or kinds, put it on the one that has
   run out and the rest stay on sale:

       { n: "Rocket", v: [ { l: "Chicken", p: 1650 },
                           { l: "Beef",    p: 2000, out: true } ] }

   If every size is out, the whole dish shows as sold out by itself.

   Anything already sitting in a customer's basket from an earlier
   visit is taken out of it the next time they open the page, so
   nobody can check out with something you cannot cook.

   To take an item off the menu ALTOGETHER, put // at the start of its
   line. To put it back, take the // away. Use  out: true  for "we are
   out today" and // for "we do not sell this any more".

   After any change here, the menu page and the order page both update
   themselves. Nothing else needs touching.
   ====================================================================== */

var CAFE = {

  /* The cafe's OWN phone number — not the meal-plan number.
     Cafe orders, on WhatsApp and by phone, go here; the monthly meal
     plan still goes to 0323 3338936. Change it in this one place and
     it changes on the menu page, in the WhatsApp message, in the
     Markdown copy and in everything the AI assistants read.

       display  how it is printed on the page
       intl     the same number for WhatsApp and tel: links, country
                code first, no plus, no spaces, no leading zero
       pretty   the international way of writing it                   */
  phone: {
    display: "0334 3338936",
    intl:    "923343338936",
    pretty:  "+92 334 3338936"
  },

  /* The hours the kitchen takes cafe orders. 11 means 11am, 23 means
     11pm. Outside these hours the page still takes the order but says
     plainly that it will be cooked when the cafe opens. */
  hours: { from: 11, to: 23 },

  /* What delivery costs. Free inside the area named here; everywhere
     else in Nowshera it is between min and max depending on how far,
     and the exact figure is given when the order is confirmed. */
  delivery: {
    freeIn: "Nowshera Cantt",
    min: 50,
    max: 150,
    town: "Nowshera"
  },

  /* ------------------------------------------------------------------
     HOW THE CUSTOMER PAYS

     Fill this in and the cafe menu grows a payment step: after someone
     fills in their name and address, the page shows these details, asks
     them to pay, and only then hands the order to WhatsApp with a line
     saying what was paid and a reminder to attach the screenshot.

     Leave `methods` empty and there is NO payment step at all. The
     order goes to WhatsApp exactly as it does today and the customer
     pays the rider at the door. Nothing else on the site changes.

     Add one line per way you can be paid. Easypaisa and JazzCash want
     a title and a mobile number; a bank wants a title, an account
     number and usually an IBAN. Write the numbers exactly as the app
     shows them -- spaces are fine, they are easier to read and the
     copy button strips them for you:

       { label: "Easypaisa",   title: "Omais Ahmed", number: "0334 3338936" },
       { label: "Meezan Bank", title: "Leaguer Cafe",
         number: "0123 4567 8901 23",
         iban:   "PK00 MEZN 0000 0001 2345 6789" },

     The FIRST one in the list is the one shown largest, so put the one
     you would rather be paid on at the top.

     A word of warning, because this is money. Whatever you write here
     is what a customer will send their rupees to, and a wrong digit
     means somebody else gets paid and you still owe them dinner. Read
     it back off your own banking app before you save this file.
     ------------------------------------------------------------------ */
  pay: {
    methods: [
      /* NOTHING HERE YET -- see above. No invented account numbers are
         sitting in this file, and none ever should be. */
    ],
    /* One short line under the account details, if you want one.
       For example: "Send the exact amount so we can match it to your
       order." Leave it empty for none. */
    note: ""
  },

  sections: [

    { id: "soups", name: "Soups", items: [
      { n: "Fish Cracker",      p: 140 },
      { n: "Chicken Soup",      p: 220 },
      { n: "Hot & Sour",        p: 250 },
      { n: "Thai Clear",        p: 250 },
      { n: "Cream of Mushroom", p: 350 },
      { n: "Soup of the Day",   p: 360 }
    ]},

    { id: "appetizers", name: "Appetizers", items: [
      { n: "Nachos",             p: 550 },
      { n: "Chicken Bites",      p: 490 },
      { n: "Crispy Wings",       p: 550 },
      { n: "Buffalo Wings",      p: 550 },
      { n: "BBQ Wings",          p: 600 },
      { n: "Honey Chilli Wings", p: 650 },
      { n: "Finger Fish",        p: 650 },
      { n: "Fish & Chips",       p: 800 }
    ]},

    { id: "fries", name: "Fries", items: [
      { n: "Pizza Fries",  p: 580 },
      { n: "Loaded Fries", p: 480 },
      { n: "Garlic Mayo",  p: 400 },
      { n: "Masala",       p: 370 },
      { n: "Plain",        p: 330 }
    ]},

    { id: "sandwiches", name: "Sandwiches", items: [
      { n: "Sicilian",       p: 850 },
      { n: "Club",           p: 760 },
      { n: "Grill Chicken",  p: 550 },
      { n: "Chef's Special", p: 750 },
      { n: "Crunch Panini",  p: 600 },
      { n: "Special Panini", p: 650 },
      { n: "Beef Panini",    p: 700, out: true }
    ]},

    { id: "burgers-chicken", name: "Burgers — Chicken", items: [
      { n: "Two Cheese Melt",  p: 800 },
      { n: "Crispy Jalapeno",  p: 780 },
      { n: "Cheesy Stun",      p: 780 },
      { n: "Tower",            p: 850 },
      { n: "Grill Chicken",    p: 700 },
      { n: "Golden Star",      p: 700 },
      { n: "Chef's Special",   p: 900 }
    ]},

    { id: "burgers-beef", name: "Burgers — Beef", items: [
      { n: "Apache", p: 850, out: true },
      { n: "Smoked", p: 920, out: true },
      { n: "Smash",  p: 800, out: true }
    ]},

    { id: "pasta", name: "Pasta", items: [
      { n: "Alfredo",                  p: 830 },
      { n: "Oven Baked",               p: 920 },
      { n: "Jalapeno",                 p: 850 },
      { n: "Rigatoni",                 p: 760 },
      { n: "Penne Arrabiata",          p: 830 },
      { n: "Chicken Mushroom Lasagna", p: 950 }
    ]},

    { id: "steaks", name: "Steaks", note: "Chicken only at the moment \u2014 beef is out of stock.", items: [
      { n: "Rocket",     v: [ { l: "Chicken", p: 1650 }, { l: "Beef", p: 2000, out: true } ] },
      { n: "BBQ",        v: [ { l: "Chicken", p: 1550 }, { l: "Beef", p: 1800, out: true } ] },
      { n: "Mexican",    v: [ { l: "Chicken", p: 1650 }, { l: "Beef", p: 1800, out: true } ] },
      { n: "Twin Grill", v: [ { l: "Chicken", p: 1700 }, { l: "Beef", p: 1900, out: true } ] },
      { n: "Mushroom",   v: [ { l: "Chicken", p: 1750 }, { l: "Beef", p: 1800, out: true } ] },
      { n: "Pepper",     v: [ { l: "Chicken", p: 1600 }, { l: "Beef", p: 1800, out: true } ] },
      /* Rosemary is on the card as beef only; there is no chicken price. */
      { n: "Rosemary",   v: [ { l: "Beef", p: 2250, out: true } ] }
    ]},

    { id: "grilled-rice", name: "Grilled chicken with rice", items: [
      { n: "Chicken Cheese Volvo",     p: 1020 },
      { n: "Teriyaki",                 p: 1190 },
      { n: "Creamy Chicken Tarragon",  p: 1190 },
      { n: "Moroccan",                 p: 1190 },
      { n: "Parmigiana with Spaghetti",p: 1250 }
    ]},

    { id: "twisters", name: "Twisters", items: [
      { n: "Crunch Wrap",        p: 600 },
      { n: "Spicy Wrap",         p: 550 },
      { n: "BBQ Wrap",           p: 600 },
      { n: "Chef's Special Roll",p: 650 }
    ]},

    { id: "fish", name: "Special fish", items: [
      { n: "Crispy Fried Fish with Pasta", p: 1200 }
    ]},

    { id: "pizza", name: "Pizza", note: "Small, medium or large.", items: [
      { n: "Thin Crust",       v: [ { l: "Small", p: 700 }, { l: "Medium", p: 1200 }, { l: "Large", p: 1850 } ] },
      { n: "Chicken Tikka",    v: [ { l: "Small", p: 700 }, { l: "Medium", p: 1200 }, { l: "Large", p: 1850 } ] },
      { n: "Chicken BBQ",      v: [ { l: "Small", p: 700 }, { l: "Medium", p: 1200 }, { l: "Large", p: 1850 } ] },
      { n: "Chicken Tandoori", v: [ { l: "Small", p: 700 }, { l: "Medium", p: 1200 }, { l: "Large", p: 1850 } ] },
      { n: "Chicken Fajita",   v: [ { l: "Small", p: 700 }, { l: "Medium", p: 1200 }, { l: "Large", p: 1850 } ] }
    ]},

    { id: "signature-pizza", name: "Signature pizza", note: "Medium or large.", items: [
      { n: "Deep Dish",      v: [ { l: "Medium", p: 1400 }, { l: "Large", p: 2000 } ] },
      { n: "Crown Crust",    v: [ { l: "Medium", p: 1400 }, { l: "Large", p: 2000 } ] },
      { n: "Calzone",        v: [ { l: "Medium", p: 1400 }, { l: "Large", p: 2000 } ] },
      { n: "Creamy Melt",    v: [ { l: "Medium", p: 1400 }, { l: "Large", p: 2000 } ] },
      { n: "Chef's Special", v: [ { l: "Medium", p: 1400 }, { l: "Large", p: 2000 } ] }
    ]},

    { id: "chinese", name: "Chinese", items: [
      { n: "Chicken Shashlick with Rice", p: 700 },
      { n: "Chicken Manchurian",          p: 650 },
      { n: "Spicy Panako",                p: 750 },
      { n: "Cashew Nut Chicken",          p: 800 },
      { n: "Stroganoff",                  p: 800 },
      { n: "Chicken Fried Rice",          p: 500 },
      { n: "Chicken Chilli Dry",          p: 800 },
      { n: "Beef Chilli Dry",             p: 900, out: true },
      { n: "Special Chowmein",            p: 650 }
    ]},

    { id: "hot-drinks", name: "Hot beverages", items: [
      { n: "Affogato",        p: 500 },
      { n: "Cappuccino",      p: 550 },
      { n: "Cafe Latte",      p: 550 },
      { n: "Cafe Mocha",      p: 600 },
      { n: "Espresso",        p: 250 },
      { n: "Flat White",      p: 500 },
      { n: "Macchiato",       p: 550 },
      { n: "Hot Chocolate",   p: 650 },
      { n: "Flavored Coffee", p: 600 }
    ]},

    { id: "cold-coffee", name: "Cold coffee", items: [
      { n: "Flavored Coffee", p: 700 },
      { n: "Ice Latte",       p: 800 },
      { n: "Ice Americano",   p: 500 }
    ]},

    { id: "tea", name: "Tea", items: [
      { n: "Cardamom", p: 150 },
      { n: "Green",    p: 80  },
      { n: "Milk",     p: 100 }
    ]},

    { id: "ice-tea", name: "Ice tea", items: [
      { n: "Lemon",         p: 500, out: true },
      { n: "Passion Fruit", p: 600, out: true },
      { n: "Peach",         p: 600, out: true }
    ]},

    { id: "shakes", name: "Shakes", items: [
      { n: "Chocolate",  p: 500 },
      { n: "Strawberry", p: 400 },
      { n: "Vanilla",    p: 500 },
      { n: "Kitkat",     p: 500 },
      { n: "Nutella",    p: 500 },
      { n: "Oreo",       p: 500 },
      { n: "Mint Oreo",  p: 550 },
      { n: "Lotus",      p: 650 },
      { n: "Protein",    p: 500 }
    ]},

    { id: "mocktails", name: "Mocktails", items: [
      { n: "Green Flash",     p: 250, out: true },
      { n: "Sour Hour",       p: 250, out: true },
      { n: "Red Lime Affair", p: 300, out: true },
      { n: "Midnight Berry",  p: 350, out: true },
      { n: "Sunkissed Pina",  p: 400, out: true },
      { n: "Lady N Rose",     p: 300 },
      { n: "Blue Pineapple",  p: 300, out: true },
      { n: "Blue Lagoon",     p: 400, out: true },
      { n: "Coconut Kiss",    p: 450, out: true },
      { n: "Sunrise",         p: 300, out: true },
      { n: "Fresh Lime",      p: 150, out: true }
    ]},

    { id: "mojitos", name: "Mojitos", note: "Every flavour is PKR 450.", items: [
      /* Every flavour is fruit, so the line goes as a whole
         rather than eight separate out: true marks. */
      { n: "Mojito", out: true, v: [
        { l: "Strawberry",   p: 450 },
        { l: "Raspberry",    p: 450 },
        { l: "Mango",        p: 450 },
        { l: "Pineapple",    p: 450 },
        { l: "Watermelon",   p: 450 },
        { l: "Classic",      p: 450 },
        { l: "Passion Fruit",p: 450 },
        { l: "Coconut",      p: 450 }
      ]}
    ]}

  ]
};
