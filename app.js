/* Add to Home Screen, and the service worker that makes it work.
   ES5 on purpose, like the rest of the site: no build step, and it has to
   run on whatever phone walks in. Nothing here is required for the page to
   work — if any of it fails the site carries on exactly as before.        */
(function () {
  'use strict';

  /* ---- 1. register the service worker --------------------------------
     Only over https (or localhost). A failure is silent: an uninstallable
     site is a smaller problem than a broken one. */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  /* ---- 2. is it already installed? ----------------------------------- */
  /* Not on the order page: a sheet over the form mid-order costs an order,
     and whoever is filling it in has already found the site. */
  if (location.pathname.indexOf('/order') === 0) return;

  var standalone =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    navigator.standalone === true;
  if (standalone) return;                       /* nothing to offer */

  var STORE = 'khurak-a2hs-dismissed';
  try { if (localStorage.getItem(STORE)) return; } catch (e) {}

  var ua = navigator.userAgent || '';
  /* iPadOS 13+ reports itself as a Mac, so the touch check is the giveaway. */
  var isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  /* Chrome, Firefox and Edge on iOS cannot add to the home screen at all —
     only Safari can — so there is no point telling them how. */
  var iosSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);

  var deferred = null;          /* Chrome's own prompt, if it offers one */
  var sheet = null;

  function dismiss() {
    try { localStorage.setItem(STORE, '1'); } catch (e) {}
    if (sheet) { sheet.parentNode.removeChild(sheet); sheet = null; }
  }

  function build(bodyHTML, actionHTML) {
    if (sheet || document.querySelector('.a2hs')) return;
    /* Never two panels at once. The first-month pop-up is the thing we most
       want read; if it is still on screen, wait and offer the home screen
       after it has gone. */
    if (document.querySelector('.offerpop')) { setTimeout(function () {
      build(bodyHTML, actionHTML); }, 4000); return; }
    sheet = document.createElement('div');
    sheet.className = 'a2hs';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Add Khurak Co to your home screen');
    sheet.innerHTML =
      '<img src="/app-icons/icon-192.png" alt="" width="46" height="46">' +
      '<div class="a2hs-body">' + bodyHTML + '</div>' +
      '<div class="a2hs-act">' + actionHTML +
      '<button type="button" class="a2hs-no">Not now</button></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('.a2hs-no').addEventListener('click', dismiss);
    /* let the stylesheet animate it in rather than appearing mid-scroll */
    setTimeout(function () { sheet.classList.add('in'); }, 30);
  }

  /* ---- 3. Android and desktop Chrome: a real install button ----------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    build(
      '<b>Keep Khurak Co on your phone</b>' +
      '<span>Opens like an app — the weekly menu and ordering, one tap away.</span>',
      '<button type="button" class="a2hs-yes">Add</button>'
    );
    var yes = sheet && sheet.querySelector('.a2hs-yes');
    if (yes) {
      yes.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; dismiss(); });
      });
    }
  });

  window.addEventListener('appinstalled', dismiss);

  /* ---- 4. iPhone and iPad: Safari never offers a prompt ---------------
     The only route is Share > Add to Home Screen, so the sheet has to say
     so. It waits until someone has actually read a little of the page. */
  if (iosSafari) {
    var shown = false;
    var show = function () {
      if (shown) return;
      shown = true;
      build(
        '<b>Add Khurak Co to your Home Screen</b>' +
        '<span>Tap <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false" class="a2hs-share">' +
        '<path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ' +
        'd="M12 15V3m0 0L8.5 6.5M12 3l3.5 3.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg> ' +
        'at the bottom of Safari, then <b>Add to Home Screen</b>.</span>',
        ''
      );
    };
    var onScroll = function () {
      if (window.scrollY > 900) { show(); window.removeEventListener('scroll', onScroll); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(show, 25000);
  }
})();
