KHURAK CO WEBSITE — WHAT EACH FILE DOES
======================================

THE PAGES
  index.html        The home page. You should not need to open this.
  about.html        About us.
  contact.html      Phone, WhatsApp, email, hours.
  order.html        The order form. Four steps, ending in bank transfer.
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

THE ONE FILE YOU EDIT
  menu.js           Dishes, prices, photo names, AND your bank details.

FILES FOR GOOGLE AND FOR AI ASSISTANTS  (generated — do not hand-edit)
  sitemap.xml                         List of pages, for search engines.
  robots.txt                          Rules for crawlers.
  llms.txt                            Plain-text summary for AI assistants.
  index.md about.md contact.md
    terms.md                          Markdown copies of the four pages.
  .well-known/mcp/server-card.json    Tells AI tools about the lookup service.
  mcp-server/server.php               The lookup service itself (see below).
  mcp-server/data.json                What it answers from.
  .htaccess                           Server settings. See the warning below.

THE BUILDER
  tools/build-agent-files.js          Rebuilds everything in the two
                                      sections above from menu.js.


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


ADDING PHOTOS
-------------
Put the photo in the photos folder, named exactly as listed in
photos/FILENAMES.txt. Nothing else to do — it appears by itself.
Until a photo is there, the card shows the Khurak Co logo instead,
so the site never looks broken.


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
       styles.css
       nav.js
       menu.js
       logo-mark.svg
       index.md
       about.md
       contact.md
       terms.md
       llms.txt
       robots.txt
       sitemap.xml
       .htaccess
       .well-known/
         mcp/
           server-card.json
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
