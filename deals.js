/* ======================================================================
   KHURAK CO — THE DEALS
   ======================================================================
   The offers that show in a row across the top of the cafe menu, the
   first thing anybody sees. This is the only file you open to change
   them.

   ONE DEAL LOOKS LIKE THIS

     {
       id:    "family-box",              <- short, lower case, hyphens.
                                            Never change it once a deal
                                            has gone out: it is also the
                                            photo's filename.
       name:  "Family Box",
       what:  ["4 Zinger Burgers", "2 Large Fries", "1.5L drink"],
       price: 2400,                      <- what the customer pays
       was:   2950,                      <- OPTIONAL. The normal price,
                                            only if it is genuinely what
                                            the same food costs off the
                                            card. The page works out the
                                            saving and prints it. Leave
                                            it out rather than invent one.
       tag:   "Feeds four",              <- OPTIONAL. Three or four words.
       until: "31 January"               <- OPTIONAL. When it ends.
     }

   TO ADD A DEAL
     Copy one of the blocks, change it, and put a comma after the
     closing brace of the one before it. Then run:
         node tools/build-agent-files.js

   TO TAKE A DEAL DOWN
     Put /* in front of it and *​/ after it, or delete it. The section
     disappears by itself when there are no deals left — the page never
     shows an empty "Deals" heading.

   A PICTURE FOR A DEAL
     deals-photos/<id>.jpg  — so deals-photos/family-box.jpg for the
     one above. Any of .jpg .jpeg .png .webp. Without one the deal
     still shows, with the brand tile behind it.

   THE ORDER THEY APPEAR IN is the order they are written here. Put the
   one you most want sold at the top.
   ====================================================================== */

var DEALS = {

  /* A line under the deals heading. Keep it short or leave it empty. */
  note: "",

  items: [

    /* ------------------------------------------------------------------
       NO DEALS ARE SET YET.

       Nothing invented has been put here on purpose: a price on this
       page is a price you have to honour at the door. Send the deals
       and they go in.

       Delete these lines when the first real deal is added.
       ------------------------------------------------------------------ */

  ]
};
