PICTURES FOR THE DEALS
======================

One picture per deal. The filename is the deal's id in deals.js, and
nothing else:

    deals.js says   id: "family-box"
    so the file is  deals-photos/family-box.jpg

Any of .jpg .jpeg .png .webp. A deal with no picture still shows on the
page; it gets the brand tile instead, so nothing breaks while you wait
for the photograph.

SHAPE: wide, not square. The slot is 16:9, so about 960 x 540 pixels.
Anything wider or narrower is cropped from the middle. Photograph the
whole tray so people can see they are getting several things.

AFTER YOU ADD OR CHANGE ONE, run this once:

    node tools/build-agent-files.js

That is what puts the picture on the page. Until you run it the page
does not know the file exists.

A file in here whose name matches no deal id is ignored, and the builder
says so when it runs, so a typo is caught rather than silently dropped.
