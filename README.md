# Khurak Co — website

Daily meal plans for companies in Nowshera Cantt.
Static site: no database, no build step, no framework. Open `index.html` to view it locally.

Deploy on Hostinger with **File Manager** or **Dashboard -> Advanced -> Git**,
target directory `public_html`. This is not a Node.js app, so it does not go
through Hostinger's framework deployment screen.

---

```
KHURAK CO WEBSITE — WHAT EACH FILE DOES
======================================

index.html      The website. You should not need to open this.
menu.js         THE ONLY FILE YOU EDIT. Dishes, prices, photo names.
logo-mark.svg   The chef hat logo. Also the browser tab icon.
photos/         Dish photos. See photos/FILENAMES.txt for the exact names.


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


ADDING PHOTOS
-------------
Put the photo in the photos folder, named exactly as listed in
photos/FILENAMES.txt. Nothing else to do — it appears by itself.
Until a photo is there, the card shows the Khurak Co logo instead,
so the site never looks broken.


UPLOADING TO HOSTINGER
----------------------
1. hPanel  ->  Files  ->  File Manager
2. Open public_html
3. Upload, keeping this exact structure:

     public_html/
       index.html
       menu.js
       logo-mark.svg
       photos/
         (your .jpg files)

4. Open your domain.

The photos folder must stay a folder. If you drop the photos loose
into public_html they will not show.


BEFORE THE SITE GOES LIVE
-------------------------
The phone number is still a placeholder: 92XXXXXXXXXX
It appears in index.html in five places — both plan buttons, the
sticky bar at the bottom on phones, and twice in the contact block.
Search index.html for  XXXXXXXXXX  and replace all of them with the
real number. WhatsApp links need the country code and no zero, like
923001234567.

Also still a placeholder in index.html:
  - [Street address], Nowshera Cantt

The email on the site is khwrkco@gmail.com. That is the only address;
do not add another one.
```
