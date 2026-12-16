KHURAK CO WEBSITE — WHAT EACH FILE DOES
======================================

THE PAGES
  index.html        The home page. You should not need to open this.
  about.html        About us.
  contact.html      Phone, WhatsApp, email, hours.
  terms.html        Terms, allergen policy and privacy.
  styles.css        How everything looks. All four pages share it.
  nav.js            The menu button on phones. All four pages share it.
  logo-mark.svg     The chef hat logo. Also the browser tab icon.
  photos/           Dish photos. See photos/FILENAMES.txt for the names.
  place/            The three HFC garden photos under Our brands.
  team/             The chef's photo, beside the hygiene list. Swap the
                    files for a new photo of the same names and sizes.
  town/             The four Nowshera photos in the "Eighteen years in
                    this town" band. Swap a file for a better one of the
                    same name and the band updates itself.

THE ONE FILE YOU EDIT
  menu.js           Dishes, prices, photo names.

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


BEFORE THE SITE GOES LIVE
-------------------------
Phone and WhatsApp: 0323-3338936  (links use 923233338936)
Email: khwrkco@gmail.com

Still a placeholder in index.html:
  - [Street address], Nowshera Cantt
Send the real street address and it goes into the page, the contact
page and the AI files.

The email on the site is khwrkco@gmail.com. That is the only address;
do not add another one.

The terms page says the kitchen is not allergen-free. Leave that in.
It is the honest answer and it protects you.
