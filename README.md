KHURAK CO WEBSITE — WHAT EACH FILE DOES
======================================

THE PAGES
  index.html        The home page. You should not need to open this.
  about.html        About us.
  contact.html      Phone, WhatsApp, email, hours.
  order.html        Order now. First it asks which of the two: a monthly
                    meal plan, or food off the cafe card. The plan side is
                    four steps, ending in bank transfer.
  cafe.html         The cafe menu, with the basket and the single-order
                    form. Drawn from cafe-menu.js. Each dish is a card
                    with a picture slot: two cards to a row on a phone,
                    four on a laptop.
  app.html          Get the app. The download button for the Android
                    app, how to install it, and what to do on an iPhone.
  khurak-co.apk     The Android app itself. 65 KB. This one file IS the
                    app; everything else about it lives off the website
                    (see THE ANDROID APP below).
  terms.html        Terms, allergen policy and privacy.
  offline.html      Shown if someone opens the app with no signal.
  styles.css        How everything looks. Every page shares it.
  nav.js            The menu button on phones. Every page shares it.
  order.js          The order form's workings. Only order.html uses it.
  app.js            Add to Home Screen. Every page loads it.
  offer.js          The first-month offer pop-up that appears a couple
                    of seconds after the home page opens. It reads the
                    prices out of menu.js, so changing them there
                    changes the pop-up too. It shows once a week per
                    visitor and never on the order page.
  sw.js             Keeps the site working with a weak signal.
  manifest.webmanifest  The app name and icon when it is on a home screen.
  app-icons/        The app icon, four sizes. Made from logo-mark.svg.
                    (Called app-icons and not icons on purpose: some
                    servers already use /icons/ for themselves.)
  logo-mark.svg     The chef hat logo. Also the browser tab icon.
  photos/           Dish photos. See photos/FILENAMES.txt for the names.
  place/            The three HFC garden photos under Our brands.
  team/             The chef's photo, beside the hygiene list. Swap the
                    files for a new photo of the same names and sizes.
  town/             The four Nowshera photos in the "Eighteen years in
                    this town" band. Swap a file for a better one of the
                    same name and the band updates itself.

THE TWO FILES YOU EDIT
  menu.js           The MEAL PLAN: its dishes, prices, photo names, AND
                    your bank details.
  cafe-menu.js      The CAFE CARD: every item and price on it, the cafe
                    hours and the delivery charges.

  deals.js          The cafe's DEALS. Empty by default. See "Deals on the
                    cafe menu" below.

FILES FOR GOOGLE AND FOR AI ASSISTANTS  (generated — do not hand-edit)
  sitemap.xml                         List of pages, for search engines.
  robots.txt                          Rules for crawlers.
  llms.txt                            Plain-text summary for AI assistants.
  index.md about.md contact.md
    terms.md cafe.md                  Markdown copies of the pages. cafe.md
                                      is written from cafe-menu.js, so the
                                      prices in it are always the real ones.
  .well-known/mcp/server-card.json    Tells AI tools about the lookup service.
  mcp-server/server.php               The lookup service itself (see below).
  mcp-server/data.json                What it answers from.
  .htaccess                           Server settings. See the warning below.

THE BUILDER
  tools/build-agent-files.js          Rebuilds everything in the two
                                      sections above from menu.js and
                                      cafe-menu.js.


CHANGING THE MENU OR THE PRICES
-------------------------------
1. Open menu.js in any text editor (Notepad works).
2. Change only the words between "quote marks".
3. Save.
4. Upload menu.js to Hostinger, replacing the old one.
5. Refresh the website.

The weekly menu table, the dish cards, the filter counts and the
prices all come from that one file. Change a dish name once and it
updates everywhere on the page.

To add a dish: copy one whole block from {  to  }, paste it after
the last one, put a comma between the two blocks, and edit it.
To remove a dish: delete its whole block and the comma before it.

If the menu ever disappears from the website, you broke a quote mark
or a comma in menu.js. Undo your last change and it comes back.

IMPORTANT — after any menu or price change, the AI files must be
rebuilt too, or Google and AI assistants will keep quoting the old
prices. Whoever manages the site runs this once, from this folder:

    node tools/build-agent-files.js

Then upload every file it says it wrote. If nobody can run that,
send the changed menu.js to your web person and ask them to run it.


CHANGING THE CAFE MENU OR ITS PRICES
  Open cafe-menu.js. It is a long list, in the same order as the printed
  card, and each line is one thing you sell:

      { n: "Chicken Soup", p: 220 },

  n is the name. p is the price in rupees: write 220, not "220" and not
  "PKR 220". Change the number, save, and that is the price everywhere on
  the site.

  Something that comes in sizes or kinds looks like this instead:

      { n: "Rocket", v: [ { l: "Chicken", p: 1650 },
                          { l: "Beef",    p: 2000 } ] },

  l is the word the customer picks. Steaks, pizzas and the mojito flavours
  all work this way. To add a size, copy one of those lines and change the
  two values. To drop one, delete its line.

  TO ADD A NEW DISH
    Copy a whole line, paste it under, and change the name and the price.
    Keep the comma at the end of every line except the last one in a
    section.

  TO TAKE A DISH OFF FOR A WHILE
    Put // at the very start of its line. Nobody sees it. Take the // away
    when it is back.

  TO ADD A WHOLE NEW SECTION
    Copy a short one — "Tea" is the shortest — from its opening { to the
    line ending ]}, paste it where you want it in the order, and change
    the name, the id (lower case, no spaces) and the items.

  THE HOURS AND THE DELIVERY CHARGES
    At the top of the same file:

      hours: { from: 11, to: 23 }

    11 is 11am and 23 is 11pm. The page checks the time in Pakistan, so it
    says "open now" or "we cook it when we open at 11am" correctly however
    the customer's phone is set.

      delivery: { freeIn: "Nowshera Cantt", min: 50, max: 150,
                  town: "Nowshera" }

    Free inside freeIn, and between min and max everywhere else in town.
    The website never adds delivery to the total — it says the exact
    charge is confirmed on the phone — so these two numbers are only what
    the customer is told to expect.

  AFTER ANY CHANGE
    Run the builder (see above) and upload. The menu page, the Markdown
    copy, the search-engine data and the AI lookup service all follow by
    themselves.

HOW A CAFE ORDER REACHES YOU
  The customer taps + on whatever they want, and a black bar at the bottom
  keeps a running total. "See your order" opens the list, asks for a name,
  a phone number and an address, and whether they are inside Nowshera
  Cantt or not.

  "Send the order" does NOT send anything to us or to any server. It opens
  WhatsApp on their phone with the whole order already typed out — every
  item, the quantities, the total, their address — and they press send.
  It arrives on 0323 3338936 as an ordinary WhatsApp message.

  There is also an email link and a "copy the order" button for anyone
  without WhatsApp, and the phone number is on the same screen.

  Every order gets a reference like KC-261217-4821. Meal-plan orders start
  KH-, cafe orders start KC-, so you can tell them apart at a glance.

  THERE IS NO "PREPARING / ON THE WAY / DELIVERED" TRACKING YET.
  That needs a small program running on the Hostinger server to remember
  orders, and a password-protected page for the kitchen to tap the status
  on. It is not built. Say the word and it can be.


ADDING PHOTOS — THE 14 MEAL-PLAN DISHES
---------------------------------------
Put the photo in the photos folder, named exactly as listed in
photos/FILENAMES.txt. Nothing else to do — it appears by itself.
Until a photo is there, the card shows the Khurak Co logo instead,
so the site never looks broken.


ADDING PHOTOS — THE 117 CAFE DISHES
-----------------------------------
See "PICTURES OF THE FOOD — TWO FOLDERS" above for how the three
kinds of picture rank. To add one of your own:

  1. Take the photo on your phone.
  2. Save it as  cafe-photos/<section>/<dish>.jpg
     Example:    cafe-photos/burgers-chicken/zinger-burger.jpg
  3. Run the builder:  node tools/build-agent-files.js
  4. Upload.

The section and dish names come straight off cafe-menu.js, lower case,
spaces turned into hyphens. The builder prints the name of any file it
could not match to a dish, so a typo tells you about itself.

The full rules, worked examples, and an eight-point guide to taking
food photos on a phone that actually look good, are in

  cafe-photos/README.txt

Read that before a photo session. Do the burgers, pizzas, steaks,
shakes and mojitos first — they sell on looks more than anything else
on the card.

The pictures on the menu today are the artwork from your own printed
menu card: one per dish, 117 of them, supplied by you. They are made
pictures, not photographs of a plate that left your kitchen, and the
site says so where a customer can see it. That is the deal they are
published under. A photograph of your own food, dropped into
cafe-photos/ under the same name, replaces one the moment you run the
builder, and that is still the thing worth having: it is yours, it is
exactly what arrives at the door, and nobody else on the internet has
it.


WHEN SOMETHING RUNS OUT
-----------------------
Open cafe-menu.js and add  out: true  to whatever has gone:

    { n: "Beef Panini", p: 700, out: true },

For a dish sold in sizes or kinds, put it on the one that has run out
and the rest stay on sale:

    { n: "Rocket", v: [ { l: "Chicken", p: 1650 },
                        { l: "Beef",    p: 2000, out: true } ] }

Run the builder. That is the whole job. Take the  out: true  away when
it is back and run the builder again.

WHAT HAPPENS THEN
  * the dish stays on the menu, greyed, with SOLD OUT TODAY across the
    picture and no way to add it to an order;
  * a size that has run out is struck through and the others still
    work, so a chicken steak sells while the beef one does not;
  * anything already sitting in a customer's basket from an earlier
    visit is taken out of it, and the basket says so rather than
    emptying itself in silence;
  * the chatbot names what is off before it recommends anything;
  * cafe.md, llms.txt and the MCP data say SOLD OUT, so ChatGPT and
    the rest do not talk somebody into ordering it;
  * the search-engine data marks it SoldOut instead of InStock.

WHY IT IS NOT JUST HIDDEN
  Hiding a dish makes a customer think you never had it, and they stop
  looking for it. Greying it says "we have this, just not today",
  which is true and brings them back tomorrow. It also saves the phone
  call asking whether the beef burger still exists.

OFF TODAY VERSUS OFF FOR GOOD
  out: true  means "we are out today".
  // at the start of the line means "we do not sell this any more".


WHEN THE MEAL PLAN STARTS
-------------------------
The plan is cooked in batches. The date of the next one is written in
ONE place:

    menu.js, near the top, the line   var PLAN_START = "2027-01-01";

Right now that is the 1st of January 2027. While that date is still in
the future, the whole site behaves as though the plan is opening rather
than running:

  * the order form's date box opens on that day and REFUSES anything
    earlier, so nobody can book a start when nothing will be cooked,
    and a line under it says why;
  * the plan section on the home page and the top of the order page
    carry a banner: "First batch starts 1 January. Booking is open
    now", with a link to the cafe for anyone hungry tonight;
  * the chatbot adds the same line to its answers about prices,
    ordering and trials;
  * llms.txt and the MCP data tell AI assistants, in capital letters,
    not to say the plan is running or that somebody can start
    tomorrow.

THE CAFE IS NOT AFFECTED BY ANY OF THIS. It cooks to order, every day,
and its pages never mention the batch date.

WHEN THE PLAN IS RUNNING EVERY DAY
  Change the date to the next batch, or set it to "" if people can
  start whenever they like. Run the builder. Every banner, note and
  warning above disappears by itself. There is nothing to undo by hand.

TO MOVE THE DATE
  Change it, run the builder, upload. That is the whole job.


TAKING PAYMENT BEFORE THE FOOD GOES OUT
---------------------------------------
The cafe menu can ask for the money before the order reaches you. It
is OFF right now, because turning it on needs account numbers and
nobody should be inventing those.

TO TURN IT ON
  Open cafe-menu.js and find the block marked "HOW THE CUSTOMER PAYS",
  just above the menu itself. Add a line for each way you can be paid:

      { label: "Easypaisa",   title: "Your Name", number: "0334 3338936" },
      { label: "Meezan Bank", title: "Leaguer Cafe",
        number: "0123 4567 8901 23",
        iban:   "PK00 MEZN 0000 0001 2345 6789" },

  Run the builder. That is the whole job.

WHAT THE CUSTOMER THEN SEES
  They pick their food, fill in name, phone and address, and press
  "Place the order". The screen then shows:

    * the amount, printed large, so nobody sends 800 for an 850 order
    * your account details, each with a Copy button -- a tapped button
      cannot mistype an account number, a thumb can
    * a plain instruction to screenshot the payment
    * a button: "I have paid -- send it on WhatsApp"

  That button opens WhatsApp to 0334 3338936 with the whole order
  already written out, including a PAYMENT block saying the amount and
  which account it went to. The customer attaches their screenshot and
  sends it. A web page cannot attach the picture for them -- nobody's
  can -- which is why the screen asks for it in words first.

TWO THINGS TO DECIDE BEFORE YOU SWITCH IT ON
  1. The site currently promises CASH AT THE DOOR in several places:
     the flying banner on the menu, the "How it works" strip, the
     terms page, and the answers the chatbot and the AI assistants
     give. If orders must be paid in advance, all of that becomes
     untrue and has to change with it. Say the word and it changes.
  2. Delivery outside Nowshera Cantt is PKR 50-150 and the exact
     figure is only known once you have seen the address. So the
     amount on the payment screen covers the FOOD, and the screen says
     the rider takes the delivery charge. Inside the Cantt delivery is
     free and the question does not arise.

A WARNING, BECAUSE THIS IS MONEY
  Whatever you type into that block is what customers send rupees to.
  One wrong digit pays a stranger and you still owe somebody dinner.
  Read it back off your own banking app before you save the file.


THE CAFE'S OWN PHONE NUMBER
---------------------------
The cafe takes its orders on 0334 3338936. The monthly meal plan takes
its orders on 0323 3338936. They are deliberately different lines.

It is written in ONE place:

    cafe-menu.js, near the top, the "phone" block

Change it there, run the builder, and it changes on the menu page, in
the WhatsApp message the order button builds, on the home page, in the
Markdown copy of the menu and in everything the AI assistants read.
Nothing else needs touching.

Do not put the plan's number on the cafe page or the cafe's number on
the plan pages. A customer ringing the wrong line is an order lost.


HOW THE CAFE MENU IS LAID OUT, AND WHY
--------------------------------------
The food comes first. The page opens with the title, one button, and
then the dishes. The hours, the delivery charges, the minimum order,
the payment and the "this is the Leaguer Cafe card" note all sit at the
FOOT of the page, under the menu, in a section called "How it works".
They used to be at the top and they pushed the first dish off the
screen on a phone.

The red strip that slides past under the title is the ticker. Its words
are in cafe.html, written twice in a row so the loop has no seam -- if
you change one copy, change the other. It stands still for anyone whose
phone is set to reduce motion.

THE NUMBER IS NOT PRINTED ANYWHERE
----------------------------------
Every way of ordering on the site goes to WhatsApp: the big button at
the top of the cafe menu, the one at the foot, the one on the home
page, and the basket when you send an order. The digits are not shown.
That is deliberate -- an order on WhatsApp is in writing, so neither
you nor the customer has to remember what was said on a call, and you
have the address and the list to read back.

The one exception is in the order sheet, after an order is built: a
small "call the cafe" link for somebody with no WhatsApp. It dials
without showing the number.

The number itself lives in ONE place, cafe-menu.js, and everything else
reads it from there. See "The cafe's own phone number" below.

DEALS ON THE CAFE MENU
----------------------
Open deals.js. That file alone. It explains itself at the top: copy a
block, change the words and the price, then run

    node tools/build-agent-files.js

Running the builder is the part people forget; without it nothing on
the site changes.

A deal shows as a wide card in a row across the top of /cafe, above
every section, with a "Deals" chip first in the jump strip. People can
put one straight in the basket like any dish, and the WhatsApp order
says "(Deal)" after the name so the kitchen knows what it is.

If you give a deal a "was" price the page works out the saving itself
and prints it on the corner of the card. Only put a "was" price in if
it is honestly what the same food costs off the card. An invented one
is the sort of thing people notice.

A picture is optional: deals-photos/<the deal's id>.jpg. There is a
README in that folder.

WHEN THERE ARE NO DEALS, and right now there are none, the whole thing
disappears: no row, no "Deals" chip, no empty heading, nothing on the
home page. The site never advertises an offer that does not exist. The
deals also go into cafe.md, llms.txt and the MCP data, so an assistant
asked "any deals on?" either quotes a real one or says there are none.

PICTURES OF THE FOOD
--------------------
Every one of the 117 dishes has a picture. They came from the photo
pack you sent, which matches your printed menu card, and each one was
looked at by eye against the dish it is named after before it went up.
One was held back: the pack's "Chef's Special Roll" is a plate of
sushi, and that dish is a PKR 650 wrap sold beside three other wraps,
so it kept the older picture of a wrap. If you do serve a sushi-style
roll, say so and it goes in.

WHAT THESE PICTURES ARE, AND WHAT THE SITE SAYS THEY ARE
  They are made pictures, not photographs of plates that left your
  kitchen. You can tell: every bowl in a section is the same bowl, the
  light never changes, and the backgrounds repeat. That is fine and
  normal for a menu card, but a website is read by people who have
  never been to the cafe, so the site does not call them photographs.
  Under the menu it says the pictures are a serving suggestion and the
  plate is cooked fresh to order; under the six pictures on the home
  page it says they are from the menu card. The copies that AI
  assistants read say the same, so nobody's chatbot tells a customer
  it is a photograph of their dinner.

  That wording is what makes them safe to publish. Leave it there.

  A real photograph still beats all of it. It is yours, it is exactly
  what arrives at the door, and a customer who orders from it is never
  surprised. Start with the burgers, pizzas, steaks, shakes and
  mojitos — they sell on looks more than anything else on the card.

    cafe-photos/   the cafe's own pictures. These always win.
    cafe-stock/    licensed stand-ins — someone else's food, credited.

A dish shows, in this order: the cafe's own picture if there is one,
else a licensed stand-in, else a drawn line icon of that kind of food.
Right now every dish has one of ours, so cafe-stock/ is empty and the
credits panel at the foot of the menu is gone.

    EVERY REAL PHOTOGRAPH YOU ADD REPLACES ONE, AUTOMATICALLY.

Put the photo in cafe-photos/<section>/<dish>.jpg, run the builder, and
it takes over. You never have to delete anything.

cafe-photos/README.txt has the naming rules and a guide to taking food
photographs on a phone. Read it before a photo session.


THE ANDROID APP
---------------
There is a real Android app. People download it from khurak.co/app,
install it, and it sits on their Home Screen with your chef hat icon.

What it actually is: the website itself, wrapped so it opens like an
app. That is deliberate and it is the right way round for you —

  - You never have to release a new app for a price change. The app
    reads the live site, so this morning's menu is what it shows.
  - Nothing to pay. No Play Store account, no yearly fee, no review.
  - 65 KB, so it downloads on hostel wifi in a second.

What it does NOT do: no card payment, no customer account, no live
"preparing / on the way / delivered" tracking. Orders still arrive by
WhatsApp or phone, exactly as they do from the website.

There is no iPhone version and there cannot be one — Apple only allows
apps from the App Store. iPhone users get the same thing by opening
khurak.co in Safari and tapping Share, then "Add to Home Screen". The
app page explains this to them.

TO PUT A NEW VERSION OF THE APP ON THE SITE
  Replace khurak-co.apk, run the builder, upload. The builder reads
  the new file's size and writes it into the page by itself, so there
  is no number for you to remember to change.

THE SIGNING KEY — THIS MATTERS
  An Android app is signed with a key file. Yours is in the project
  archive you were sent (keystore/khurak-release.jks, and its password
  in keystore/password.txt).

  Keep that archive somewhere safe and backed up — Google Drive, an
  email to yourself, a USB stick. If you lose it, nobody can ever
  publish an update to this app again: Android will refuse to install
  a new version signed with a different key, and everyone who has it
  would have to delete the app and install the new one by hand.

  Never put the key or the password in the GitHub repository. The
  repository is public. Anyone with that key could sign a fake app
  that claims to be yours.


YOUR FACEBOOK, INSTAGRAM AND GOOGLE BUSINESS LINKS
--------------------------------------------------
Open tools/build-agent-files.js and find the block near the top
headed "YOUR PROFILES ELSEWHERE". Paste the real web addresses in,
then run the builder. This is what tells Google and AI assistants
that the page, the Facebook page and the Google listing are all the
same real business. Leave it empty until you have the real links.


UPLOADING TO HOSTINGER
----------------------
1. hPanel  ->  Files  ->  File Manager
2. Open public_html
3. Turn on "Show hidden files" in the File Manager settings, or
   .htaccess and the .well-known folder will not show up.
4. Upload, keeping this exact structure:

     public_html/
       index.html
       about.html
       contact.html
       terms.html
       order.html
       cafe.html
       app.html
       khurak-co.apk
       styles.css
       nav.js
       menu.js
       cafe-menu.js
       cafe-photos.js
       cafe.js
       order.js
       offer.js
       app.js
       sw.js
       manifest.webmanifest
       logo-mark.svg
       index.md
       about.md
       contact.md
       terms.md
       cafe.md
       app.md
       llms.txt
       robots.txt
       sitemap.xml
       .htaccess
       .well-known/
         assetlinks.json
         mcp/
           server-card.json
       cafe-photos/
         (your cafe dish photos, in their section folders)
       cafe-stock/
         CREDITS.json
         (the stand-in pictures, in their section folders)
       app-icons/
         (the icons — leave them alone)
       mcp-server/
         server.php
         data.json
       photos/
         (your .jpg files)
       brands/
         hfc-nowshera.jpg
         leaguer-cafe.jpg
       place/
         hfc-garden.webp   hfc-garden.jpg
         hfc-tables.webp   hfc-tables.jpg
         hfc-path.webp     hfc-path.jpg
       team/
         chef-680.webp
         chef-1086.webp
         chef-1086.jpg
       town/
         taj-building.jpg
         nowshera-aerial.jpg
         kashti-pul.jpg
         bazaar.jpg

5. Open your domain.

The folders must stay folders. If you drop their contents loose into
public_html, nothing in them works.


WHY A CHANGE SHOWS UP STRAIGHT AWAY NOW
---------------------------------------
Phones keep a copy of a website so it loads faster. That used to
mean a change could take up to a WEEK to appear on a phone that had
visited before.

The builder now puts a short code on the end of each file name in
the pages, like  styles.css?v=36f0fbc3  . The code is made from the
file's own contents, so the moment you change a file the code
changes and every phone fetches the new one at once.

This is why you must run

    node tools/build-agent-files.js

after editing menu.js, and upload the four .html pages as well as
menu.js. If you upload menu.js on its own, phones that visited
before will keep showing the old menu.


IF THE SITE BREAKS RIGHT AFTER UPLOADING
----------------------------------------
It will be .htaccess. Rename it to  .htaccess-off  in the File
Manager and the site comes straight back. Then tell your web person.

.htaccess is what makes /about work instead of /about.html, what
sends every visitor to https://khurak.co, and what runs the AI
lookup service at /mcp. The rest of the site works without it.


THE AI LOOKUP SERVICE
---------------------
mcp-server/server.php lets AI assistants look up the plans, the
weekly rotation and the dishes directly, instead of guessing from
the page. It needs PHP switched on for the site — on Hostinger
shared hosting it already is.

It is READ ONLY. It cannot take an order, change one or take money.
It needs no password and stores nothing about anyone.

To check it is alive after uploading, open this in a browser:
    https://khurak.co/.well-known/mcp/server-card.json
You should see text starting with {"$schema". If you see a download
box or an error, PHP or .htaccess is not set up.

If you ever decide you do not want it, delete the mcp-server folder
AND the .well-known folder. Deleting only one leaves the card
pointing at nothing, which is worse than not having it.


PUTTING YOUR BANK DETAILS ON THE ORDER PAGE
-------------------------------------------
Open menu.js. Near the top there is a block called BANK with four empty
lines. Fill them in, save, upload menu.js, and the last step of the order
form shows them:

  var BANK = {
    bank:    "Meezan Bank",
    title:   "Khurak Co",
    account: "01234567890123",
    iban:    "PK00MEZN0001234567890123",
    note:    "Send the transfer receipt on WhatsApp and we start the next day."
  };

Leave any line as "" to hide that row. While they are ALL empty the order
page does not invent an account number — it tells the customer the details
will come with the confirmation on WhatsApp. So the form works today and
gets better the moment you fill this in.

Run the builder afterwards (node tools/build-agent-files.js) and upload the
four HTML pages as well, the same as for a price change.


HOW THE ORDER FORM WORKS
------------------------
It does NOT send anything to a server — the site is plain files, there is
nowhere for it to send. What it does instead:

  1. The customer picks the plan, the number of people, a start date and
     the delivery address.
  2. It works out the total from the prices in menu.js, including the
     first-month rate.
  3. It gives them an order reference like KH-261216-4821, shows your bank
     details, and turns the whole order into a WhatsApp message they send
     to 0323-3338936 with one tap. There is an email button too.

So every order still lands in your WhatsApp, exactly as before — but now
it arrives complete and tidy, with the amount already worked out, instead
of you asking four questions to get it.

Nothing is stored anywhere except on the customer's own phone.


CHANGING THE VIDEO ON THE HOME PAGE
-----------------------------------
The "See it for yourself" section plays our own film. The file lives in
the video folder of this website -- it is not a link to Instagram or
YouTube, so nobody else is involved in it and nobody else can take it
down.

Which file plays is one line near the top of menu.js:

    var VIDEO = "video/khurak-ad.mp4";

To put up a new film:

  1. Save it as an MP4. Every phone and computer can play an MP4.
     Keep it tall (portrait), the same shape as the one there now.
  2. Put it in the video folder with a new name, e.g.
     video/khurak-ramzan.mp4
  3. Write that name in the line above.
  4. Ask whoever made the film for one still picture out of it, and save
     it over video/khurak-ad-poster.jpg. That still is what people see
     before they press play, so pick a good moment -- ideally one with
     the price on screen.

To take the section off the page entirely, set it to "" (nothing between
the quotes).

HOW IT PLAYS
The film starts on its own when somebody scrolls down to it, and stops
when they scroll past. It starts SILENT, and that is not a choice we
made: no phone or computer will let a website start a video with sound
by itself. A "Tap for sound" button sits in the corner of the picture,
and one tap turns the sound on.

While it is silent it loops. The moment somebody turns the sound on, it
stops looping, so a voice does not start again from the beginning.

Three kinds of visitor get a red play button instead, and the film waits
for them: anyone whose phone is in data-saver mode, anyone who has asked
their phone to reduce motion, and anyone on a very old browser.

A note on size: the film is about 5 MB, and it is downloaded when
somebody reaches that part of the page -- not when the page opens. So
reading the rest of the site costs nothing. Keep a new one under about
10 MB all the same, or people on a weak signal will give up waiting.


TURNING THE OFFER POP-UP OFF
----------------------------
When the first-month offer ends, delete this one line from the bottom
of index.html, about.html, contact.html and terms.html, and the pop-up
stops appearing:

    <script src="offer.js" defer></script>

(The version stamp after offer.js changes every time the builder runs,
so look for the file name, not the whole line.) Leave the file itself
alone — put the line back and the pop-up returns.

While it is running, the wording and the prices come from menu.js:
whatever PKR figures are in PLANS.full are the ones the pop-up shows.


THE STUDENT SECTIONS
--------------------
"Students first. Everyone else too." on the home page names four
campuses by hand: Nowshera Medical College, Northern University,
Government Degree College and Government Postgraduate College. They
are plain text in index.html, in the list with class "campus". If you
start delivering to another campus, copy one of those four lines and
change the two pieces of text in it. The same four names also appear
in about.html, contact.html and in the files the builder writes, so
run the builder afterwards.


ADD TO HOME SCREEN
------------------
Anyone can keep the site on their phone like an app.

  iPhone:   Safari only. Tap the Share button at the bottom, then
            "Add to Home Screen". The site shows a reminder saying so
            after someone has scrolled a bit.
  Android:  Chrome offers an "Add" button itself; the site shows a small
            card with it.

Once added it opens full screen with the chef hat icon and no browser bar.
If the signal drops it still opens and shows your phone number.


BEFORE THE SITE GOES LIVE
-------------------------
Phone and WhatsApp: 0323-3338936  (links use 923233338936)
Email: khwrkco@gmail.com

Still a placeholder in index.html:
  - [Street address], Nowshera Cantt
Bank details in menu.js are still empty — see the section above.
Send the real street address and it goes into the page, the contact
page and the AI files.

The email on the site is khwrkco@gmail.com. That is the only address;
do not add another one.

The terms page says the kitchen is not allergen-free. Leave that in.
It is the honest answer and it protects you.
