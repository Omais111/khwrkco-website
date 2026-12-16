/* The first-month offer pop-up.
   ES5, no library, like everything else here. It shows once per visitor
   per week, never on the order page (nobody who is already ordering needs
   selling to), and never to someone who has just clicked through from it.
   The numbers come from PLANS in menu.js where they are available, so a
   price change in that one file changes this too.                        */
(function () {
  'use strict';

  /* Someone already on their way to ordering is not a target. */
  if (location.pathname.indexOf('/order') === 0) return;

  /* Every class here starts "offerpop". Plain ".offer" is already the
     first-month note inside the plan card, and taking that name turned
     the paragraph into a full-screen overlay and stopped this pop-up
     from ever building. Check index.html before adding a class name. */
  var KEY = 'khurak-offer-seen';
  var WEEK = 7 * 24 * 60 * 60 * 1000;

  try {
    var last = Number(localStorage.getItem(KEY) || 0);
    if (last && Date.now() - last < WEEK) return;
  } catch (e) { /* private browsing: show it, once, this visit */ }

  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function digits(t) { return String(t || '').replace(/[^0-9]/g, ''); }
  function money(n) { return 'PKR ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* PLANS.full.offer is a whole sentence ("PKR 15,000 for your first
     month"), because the plan card prints it as one. Here only the amount
     is wanted, or it fills the card at 3rem and reads as a paragraph. */
  function amount(text, fallback) {
    var m = /PKR\s*[\d,]+/i.exec(String(text || ''));
    return m ? m[0].replace(/\s+/, ' ') : fallback;
  }

  var P = (window.PLANS && window.PLANS.full) || {};
  var was = amount(P.price, 'PKR 21,000');
  var now = amount(P.offer, 'PKR 15,000');
  var saving = '';
  if (digits(was) && digits(now)) {
    var diff = parseInt(digits(was), 10) - parseInt(digits(now), 10);
    if (diff > 0) saving = money(diff);
  }

  var box, lastFocus;

  function close() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    if (!box) return;
    box.classList.remove('in');
    document.documentElement.classList.remove('offerpop-open');
    window.setTimeout(function () {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      box = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, reduce ? 0 : 260);
  }

  function show() {
    if (document.querySelector('.offerpop')) return;
    lastFocus = document.activeElement;

    box = document.createElement('div');
    box.className = 'offerpop';
    box.innerHTML =
      '<div class="offerpop-back" data-close></div>' +
      '<div class="offerpop-card" role="dialog" aria-modal="true" aria-labelledby="offer-h">' +
        '<button class="offerpop-x" type="button" data-close aria-label="Close">&times;</button>' +
        '<span class="offerpop-flag">Starting month offer</span>' +
        '<h2 id="offer-h">Pehla mahina<br><span>' + esc(now) + '</span></h2>' +
        '<p class="offerpop-was">instead of <s>' + esc(was) + '</s>' +
          (saving ? ' — <b>' + esc(saving) + ' saved</b>' : '') + '</p>' +
        '<p class="offerpop-say">Lunch <em>and</em> dinner, 60 meals, at your door. ' +
          'That is <b>PKR 250 a meal</b> — less than one plate at any hotel in Nowshera.</p>' +
        '<ul class="offerpop-list">' +
          '<li>Hostel room, office floor or home</li>' +
          '<li>One person is enough — no minimum</li>' +
          '<li>Advance payment, first month only</li>' +
        '</ul>' +
        '<a class="btn btn-primary btn-shine" href="/order?plan=full">Lock in PKR 15,000</a>' +
        '<button class="offerpop-no" type="button" data-close>Baad mein dekhta hoon</button>' +
      '</div>';
    document.body.appendChild(box);
    document.documentElement.classList.add('offerpop-open');

    /* Price in the button follows menu.js too. */
    var cta = box.querySelector('.btn-primary');
    if (cta) cta.textContent = 'Lock in ' + now;

    box.addEventListener('click', function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-close')) close();
    });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape' || e.keyCode === 27) { close(); document.removeEventListener('keydown', onKey); }
    });

    window.setTimeout(function () {
      if (box) box.classList.add('in');
      var x = box && box.querySelector('.offerpop-x');
      if (x) x.focus();
    }, 20);
  }

  /* Long enough that the page has drawn and been seen, short enough that
     it still lands before anyone scrolls away. */
  if (document.readyState === 'complete') window.setTimeout(show, 2600);
  else window.addEventListener('load', function () { window.setTimeout(show, 2600); });
})();
