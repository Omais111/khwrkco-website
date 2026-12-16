/* The menu button on phones. Opens and closes the drop-down menu. */
(function () {
  var header = document.querySelector('header');
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('mainnav');
  if (!header || !btn || !nav) return;

  function setOpen(open) {
    header.setAttribute('data-nav', open ? 'open' : 'closed');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  }
  setOpen(false);

  btn.addEventListener('click', function () {
    setOpen(header.getAttribute('data-nav') !== 'open');
  });

  // Tapping a link closes it.
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  // Tapping anywhere else closes it.
  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) setOpen(false);
  });

  // Escape closes it.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  // Back on a wide screen, the menu is a normal row again.
  window.addEventListener('resize', function () {
    if (window.innerWidth > 899) setOpen(false);
  });
})();
