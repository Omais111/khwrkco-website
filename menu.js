/* ============================================================
   KHURAK CO — MENU AND PRICES
   ============================================================
   This is the only file you need to edit to change the website.
   Edit it, save it, upload it to Hostinger. Nothing else changes.

   RULES — the page breaks if you ignore these:
     - Keep every "quote mark" and , comma exactly where it is.
     - Only change the words BETWEEN the quote marks.
     - type must be exactly  "chicken"  or  "veg"  (lowercase).
     - slot must be exactly  "lunch"  or  "dinner"  (lowercase).
     - photo is the file name inside the photos folder.

   TO ADD A DISH: copy one whole block from {  to  }, paste it
   under the last one, put a comma between them, and edit it.
   ============================================================ */

/* --------------------------------------------------------------
   PHOTOS
   Leave this as  false  until the dish photos are actually in the
   photos folder. While it is false the cards show the Khurak Co
   logo instead, and the website does not go looking for pictures
   that are not there.
   When every photo in photos/FILENAMES.txt is uploaded, change
   false to true and upload this file again.
   -------------------------------------------------------------- */
/* ----------------------------------------------------------------------
   THE VIDEO ON THE HOME PAGE
   The film that plays in the "See it for yourself" section. It is our own
   file, sitting in the video folder of this website, not a link to
   Instagram or YouTube.

   To show a different film: put the new file in the video folder and write
   its name here. An MP4 is what every phone and computer can play.
   To take the section off the page: set this to "" (nothing between the
   quotes).

   Whoever makes the new file should also give you a still picture from it
   for the poster, saved over video/khurak-ad-poster.jpg at the same size.
   ---------------------------------------------------------------------- */
var VIDEO = "video/khurak-ad.mp4";

var PHOTOS_UPLOADED = false;

/* ----------------------------------------------------------------------
   BANK DETAILS FOR ORDERS
   Fill these four lines in and the order page shows them on the last step,
   so a customer can transfer straight away. While they are empty the page
   says the details will be sent with the confirmation instead — it never
   shows a made-up account number. Nothing else needs changing.
   ---------------------------------------------------------------------- */
var BANK = {
  bank:    "",   /* e.g. "Meezan Bank" */
  title:   "",   /* the account title, exactly as the bank has it */
  account: "",   /* account number */
  iban:    "",   /* IBAN, if you want to show one */
  note:    "Send the transfer receipt on WhatsApp and we start the next day."
};

/* ----------------------------------------------------------------------
   WHEN THE FIRST PLAN DELIVERIES START

   The kitchen cooks the meal plan in batches. Write the date the NEXT
   batch starts and the order page will not let anybody pick a day
   before it: the date box opens on that day, refuses anything earlier,
   and the plan sections of the site say when cooking begins instead of
   pretending it is already running.

   Write it as YEAR-MONTH-DAY, e.g. "2027-01-01" for the 1st of January
   2027. Get the year right.

   Once the plan is running every day and somebody can start whenever
   they like, set this to "" and the page goes back to offering
   tomorrow as the earliest start. Nothing else needs changing.

   This does NOT touch the cafe. Cafe orders are cooked and delivered
   the same day, all year, and have nothing to do with this date.
   ---------------------------------------------------------------------- */
var PLAN_START = "2027-01-01";

var PLANS = {
  lunch: {
    price: "PKR 12,000",
    unit: "/ person / month",
    note: "30 meals · PKR 400 a meal"
  },
  full: {
    price: "PKR 21,000",
    unit: "/ person / month",
    note: "60 meals · PKR 350 a meal — save PKR 50 on every meal",
    offer: "PKR 15,000 for your first month",
    offerRest: " when you pay in advance. Anyone starting a new plan, first month only."
  }
};

var MENU = [
  {
    day: "Monday", slot: "lunch", type: "chicken",
    name: "Peshawari Chicken Pulao Bowl",
    desc: "Slow-cooked pulao with tender chicken, in the Peshawari style.",
    ingredients: "Rice, bone-in chicken, onion, yogurt, ginger, garlic",
    contains: "Dairy",
    portion: "130 g rice, 105 g chicken",
    photo: "peshawari-chicken-pulao-bowl.jpg"
  },
  {
    day: "Monday", slot: "dinner", type: "chicken",
    name: "Crispy Zinger Stack + Fries",
    desc: "Crispy zinger fillet in a bun with mayo and slaw, with fries.",
    ingredients: "Boneless chicken, bun, mayo, cabbage, potato",
    contains: "Gluten, egg",
    portion: "70 g chicken, 120 g fries",
    photo: "crispy-zinger-stack-fries.jpg"
  },
  {
    day: "Tuesday", slot: "lunch", type: "chicken",
    name: "Chicken Tikka Paratha Roll",
    desc: "Spiced tikka chicken, slaw and sauce rolled in a paratha.",
    ingredients: "Boneless chicken, paratha, yogurt, mayo, onion, cabbage",
    contains: "Gluten, dairy, egg",
    portion: "70 g chicken",
    photo: "chicken-tikka-paratha-roll.jpg"
  },
  {
    day: "Tuesday", slot: "dinner", type: "veg",
    name: "Spicy Chana Rice Bowl",
    desc: "Spiced chickpeas in a tomato masala, over rice.",
    ingredients: "Chickpeas, rice, tomato, onion, ginger, garlic",
    contains: "None",
    portion: "90 g chickpeas, 120 g rice",
    photo: "spicy-chana-rice-bowl.jpg"
  },
  {
    day: "Wednesday", slot: "lunch", type: "veg",
    name: "Tadka Daal Rice Bowl",
    desc: "Daal mash finished with a garlic and chilli tadka, over rice.",
    ingredients: "Daal mash, rice, onion, tomato, garlic, ginger",
    contains: "None",
    portion: "80 g daal, 120 g rice",
    photo: "tadka-daal-rice-bowl.jpg"
  },
  {
    day: "Wednesday", slot: "dinner", type: "chicken",
    name: "Chapli Chicken Wrap",
    desc: "Chapli-spiced chicken in a wrap with yogurt sauce and slaw.",
    ingredients: "Boneless chicken, shawarma bread, tomato, onion, yogurt, mayo",
    contains: "Gluten, dairy, egg",
    portion: "65 g chicken",
    photo: "chapli-chicken-wrap.jpg"
  },
  {
    day: "Thursday", slot: "lunch", type: "chicken",
    name: "Peshawari Chicken Karahi + Roti",
    desc: "Karahi cooked in tomato, ginger and green chilli, with two rotis.",
    ingredients: "Bone-in chicken, tomato, ginger, garlic, green chilli, roti",
    contains: "Gluten, dairy",
    portion: "100 g chicken, 2 rotis",
    photo: "peshawari-chicken-karahi-roti.jpg"
  },
  {
    day: "Thursday", slot: "dinner", type: "veg",
    name: "Dragon Chilli Potato + Egg Fried Rice",
    desc: "Crispy potato tossed in a sweet-hot chilli sauce, with egg fried rice.",
    ingredients: "Potato, egg, rice, capsicum, soy, chilli sauce, cabbage",
    contains: "Egg, soy",
    portion: "160 g potato, 110 g rice, 1 egg",
    photo: "dragon-chilli-potato-egg-fried-rice.jpg",
    label: "Vegetarian (egg)"
  },
  {
    day: "Friday", slot: "lunch", type: "chicken",
    name: "Dum Chicken Biryani Box",
    desc: "Dum-cooked biryani with a raita cup.",
    ingredients: "Super-kernel basmati, bone-in chicken, yogurt, potato, onion, tomato",
    contains: "Dairy",
    portion: "100 g rice, 90 g chicken",
    photo: "dum-chicken-biryani-box.jpg"
  },
  {
    day: "Friday", slot: "dinner", type: "veg",
    name: "Creamy Pink Sauce Veggie Pasta",
    desc: "Penne in a creamy tomato sauce with capsicum and mozzarella.",
    ingredients: "Penne, tomato, milk, butter, mozzarella, capsicum",
    contains: "Gluten, dairy",
    portion: "95 g penne",
    photo: "creamy-pink-sauce-veggie-pasta.jpg"
  },
  {
    day: "Saturday", slot: "lunch", type: "veg",
    name: "Wok-Tossed Egg Chowmein",
    desc: "Noodles wok-tossed with egg and crunchy vegetables.",
    ingredients: "Noodles, egg, cabbage, carrot, capsicum, soy",
    contains: "Gluten, egg, soy",
    portion: "100 g noodles, 1 egg",
    photo: "wok-tossed-egg-chowmein.jpg",
    label: "Vegetarian (egg)"
  },
  {
    day: "Saturday", slot: "dinner", type: "chicken",
    name: "Loaded Cheesy Fries + Chicken Popcorn",
    desc: "Fries under a mozzarella cheese sauce, with crispy chicken popcorn.",
    ingredients: "Potato, mozzarella, milk, boneless chicken",
    contains: "Gluten, dairy, egg",
    portion: "160 g potato, 45 g chicken",
    photo: "loaded-cheesy-fries-chicken-popcorn.jpg"
  },
  {
    day: "Sunday", slot: "lunch", type: "veg",
    name: "Kabuli Chana Pulao Bowl",
    desc: "Kabuli-style pulao with chickpeas, carrot and raisins.",
    ingredients: "Super-kernel basmati, chickpeas, carrot, raisins, onion",
    contains: "None",
    portion: "120 g rice, 80 g chickpeas",
    photo: "kabuli-chana-pulao-bowl.jpg"
  },
  {
    day: "Sunday", slot: "dinner", type: "chicken",
    name: "Garlic Mayo Chicken Shawarma + Fries",
    desc: "Chicken shawarma with garlic mayo and slaw, with fries.",
    ingredients: "Boneless chicken, shawarma bread, mayo, yogurt, cabbage, potato",
    contains: "Gluten, dairy, egg",
    portion: "65 g chicken, 100 g fries",
    photo: "garlic-mayo-chicken-shawarma-fries.jpg"
  }
];
