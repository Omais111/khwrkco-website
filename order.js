/* The order form.
   ES5, no framework, no build step — the same rules as the rest of the site.
   Nothing is sent to a server: the site is static files, so there is nowhere
   to send it. What this does instead is build the order, work out the total
   from PLANS in menu.js, show the bank details from BANK in menu.js, and
   hand the whole thing to WhatsApp or email, which is how the kitchen takes
   orders anyway. The customer keeps a copy in their own browser.          */
(function () {
  'use strict';

  var form = document.getElementById('order-form');
  if (!form) return;

  var PHONE_INTL = '923233338936';
  var EMAIL = 'khwrkco@gmail.com';

  function $(id) { return document.getElementById(id); }
  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* "PKR 12,000" -> 12000. The prices live as text in menu.js so the owner
     can edit them without thinking about numbers; the arithmetic happens
     here instead. */
  function toNumber(priceText) {
    var digits = String(priceText || '').replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }
  function money(n) {
    return 'PKR ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  var PLANS = window.PLANS || {};
  var BANK = window.BANK || {};

  /* ---- step 1: fill the two cards from menu.js ----------------------- */
  function setText(id, t) { var e = $(id); if (e && t) e.textContent = t; }
  if (PLANS.lunch) {
    setText('opt-lunch-price', PLANS.lunch.price);
    setText('opt-lunch-note', PLANS.lunch.note);
  }
  if (PLANS.full) {
    setText('opt-full-price', PLANS.full.price);
    setText('opt-full-note', PLANS.full.note);
    if (PLANS.full.offer) {
      $('order-offer').innerHTML = '<strong>' + esc(PLANS.full.offer) + '</strong>' +
        esc(PLANS.full.offerRest || '');
    } else {
      $('order-offer').hidden = true;
    }
  }

  /* ---- the start date: tomorrow at the earliest ---------------------- */
  var startEl = $('start');
  function ymd(d) {
    return d.getFullYear() + '-' +
      ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  var horizon = new Date(); horizon.setDate(horizon.getDate() + 120);
  /* The kitchen cooks the plan in batches, and the date of the next one
     is set in menu.js. Until that day comes round, tomorrow is not a
     start date anybody can have: somebody who picked it would be
     promised sixty meals beginning on a morning when nothing is
     cooked. So the earliest start is the later of the two. With no
     batch date set, the plan runs every day and tomorrow is right. */
  var earliest = tomorrow;
  if (typeof PLAN_START === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(PLAN_START) &&
      PLAN_START > ymd(tomorrow)) {
    var p = PLAN_START.split('-');
    earliest = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  if (horizon < earliest) { horizon = new Date(earliest); horizon.setDate(horizon.getDate() + 120); }
  if (startEl) {
    startEl.min = ymd(earliest);
    startEl.max = ymd(horizon);
    startEl.value = ymd(earliest);
  }
  /* Say why the date box will not go back any further. A greyed-out
     day with no explanation reads as a broken form; one line saying
     the first batch starts then reads as a queue worth joining. */
  var startNote = $('start-note');
  if (startNote && earliest !== tomorrow) {
    var MON = ['January','February','March','April','May','June','July',
               'August','September','October','November','December'];
    startNote.hidden = false;
    startNote.innerHTML = 'The first batch is cooked on <b>' + earliest.getDate() + ' ' +
      MON[earliest.getMonth()] + '</b>, so that is the earliest start. ' +
      'Book now and your place is held.';
  }

  /* ---- the people stepper -------------------------------------------- */
  var peopleEl = $('people');
  Array.prototype.forEach.call(document.querySelectorAll('.step-btn'), function (b) {
    b.addEventListener('click', function () {
      var n = parseInt(peopleEl.value, 10);
      if (isNaN(n)) n = 1;
      n += parseInt(b.getAttribute('data-delta'), 10);
      peopleEl.value = Math.min(500, Math.max(1, n));
      peopleEl.dispatchEvent(new Event('change'));
    });
  });

  /* ---- moving between steps ------------------------------------------ */
  var steps = Array.prototype.slice.call(form.querySelectorAll('.step'));
  var crumbs = Array.prototype.slice.call(document.querySelectorAll('#steps li'));
  var at = 1;
  var drawn = false;        /* the first show() must not scroll the page */

  function show(n) {
    at = n;
    steps.forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== n; });
    crumbs.forEach(function (c) {
      var i = Number(c.getAttribute('data-step'));
      c.className = i === n ? 'on' : (i < n ? 'done' : '');
    });
    if (n === 4) review();
    /* Put the top of the form on screen, not the top of the page: the
       heading and the step bar are already read by then. Not on the
       first draw, though — nobody has asked to move yet. */
    if (!drawn) { drawn = true; return; }
    var box = form.getBoundingClientRect();
    if (box.top < 0 || box.top > window.innerHeight * 0.4) {
      window.scrollTo({ top: window.scrollY + box.top - 90, behavior: 'smooth' });
    }
    var first = steps[n - 1].querySelector('input:not([type=radio]),select,textarea');
    if (first && n > 1 && window.innerWidth > 760) first.focus();
  }

  /* The browser's own validity check, but with a message people can act on
     and the focus put on the field that is wrong. */
  function valid(stepEl) {
    var fields = stepEl.querySelectorAll('input,select,textarea');
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (f.willValidate && !f.checkValidity()) {
        f.focus();
        if (f.reportValidity) f.reportValidity();
        return false;
      }
    }
    return true;
  }

  form.addEventListener('click', function (e) {
    var t = e.target;
    if (t.classList.contains('next')) {
      if (valid(steps[at - 1])) show(at + 1);
    } else if (t.classList.contains('back')) {
      show(at - 1);
    }
  });
  crumbs.forEach(function (c) {
    c.addEventListener('click', function () {
      var i = Number(c.getAttribute('data-step'));
      if (i < at) show(i);              /* back only — never skip ahead */
    });
  });

  /* ---- what the order actually is ------------------------------------ */
  function read() {
    var planKey = (form.querySelector('input[name=plan]:checked') || {}).value || 'full';
    var plan = PLANS[planKey] || {};
    var people = Math.max(1, parseInt(peopleEl.value, 10) || 1);
    var normal = toNumber(plan.price);
    /* The first-month rate is a per-person price too, and it is only on the
       full plan. If the offer is ever taken off menu.js this falls back to
       the normal rate on its own. */
    var firstMonth = plan.offer ? toNumber(plan.offer) : 0;
    var rate = firstMonth || normal;
    return {
      planKey: planKey,
      planName: planKey === 'lunch' ? 'Lunch only' : 'Lunch and dinner',
      meals: planKey === 'lunch' ? 30 : 60,
      people: people,
      rate: rate,
      normal: normal,
      isOffer: !!firstMonth && firstMonth < normal,
      total: rate * people,
      start: (startEl && startEl.value) || '',
      diet: $('diet').value.trim(),
      name: $('name').value.trim(),
      phone: $('phone').value.trim(),
      email: $('email').value.trim(),
      area: $('area').value,
      address: $('address').value.trim()
    };
  }

  function prettyDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return iso;
    var months = ['January','February','March','April','May','June','July',
                  'August','September','October','November','December'];
    var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
  }

  /* ---- step 4: the summary, the total and the bank block -------------- */
  function bankHTML() {
    if (!BANK.account && !BANK.iban) {
      /* No account number has been put in menu.js yet, so none is invented.
         The order still goes through; the details follow by WhatsApp. */
      return '<p class="bank-pending">We will send the account details with your ' +
        'confirmation on WhatsApp, usually within the hour.</p>';
    }
    var rows = '';
    function row(label, value) {
      if (!value) return '';
      return '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
    }
    rows += row('Bank', BANK.bank);
    rows += row('Account title', BANK.title);
    rows += row('Account number', BANK.account);
    rows += row('IBAN', BANK.iban);
    return '<dl class="bank">' + rows + '</dl>' +
      (BANK.note ? '<p class="bank-note">' + esc(BANK.note) + '</p>' : '');
  }

  function review() {
    var o = read();
    var rows = [
      ['Plan', o.planName + ' — ' + o.meals + ' meals a month'],
      ['People', o.people + (o.people === 1 ? ' person' : ' people')],
      ['Rate', money(o.rate) + ' per person' + (o.isOffer ? ' (first month)' : '')],
      ['First delivery', prettyDate(o.start)],
      ['Name', o.name],
      ['Phone', o.phone]
    ];
    if (o.email) rows.push(['Email', o.email]);
    rows.push(['Area', o.area]);
    rows.push(['Address', o.address]);
    if (o.diet) rows.push(['Notes', o.diet]);

    $('summary').innerHTML = rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');

    $('total').textContent = money(o.total);
    $('total-note').textContent = o.isOffer
      ? 'First month at ' + money(o.rate) + ' a person on advance payment. ' +
        'After that it is ' + money(o.normal) + ' a person a month.'
      : money(o.rate) + ' a person a month.';
    $('bank-details').innerHTML = bankHTML();
  }

  /* ---- the reference: readable, and unique enough for a kitchen ------- */
  function reference() {
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) +
      ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var tail = Math.floor(Math.random() * 9000 + 1000);
    return 'KH-' + stamp + '-' + tail;
  }

  function asText(o, ref) {
    var lines = [
      'KHURAK CO — NEW ORDER',
      'Reference: ' + ref,
      '',
      'Plan: ' + o.planName + ' (' + o.meals + ' meals a month)',
      'People: ' + o.people,
      'Rate: ' + money(o.rate) + ' per person' + (o.isOffer ? ' (first month)' : ''),
      'Total to transfer: ' + money(o.total),
      'First delivery: ' + prettyDate(o.start),
      '',
      'Name: ' + o.name,
      'Phone: ' + o.phone
    ];
    if (o.email) lines.push('Email: ' + o.email);
    lines.push('Area: ' + o.area);
    lines.push('Address: ' + o.address);
    if (o.diet) lines.push('Notes: ' + o.diet);
    lines.push('', 'Placed on khurak.co');
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!valid(steps[3]) || !valid(steps[2]) || !valid(steps[1]) || !valid(steps[0])) {
      $('form-error').hidden = false;
      $('form-error').textContent = 'Something above is still missing. Go back and check the red field.';
      return;
    }
    var o = read();
    var ref = reference();
    var text = asText(o, ref);

    $('ref').textContent = ref;
    $('ref-total').textContent = money(o.total);
    $('bank-details-2').innerHTML = bankHTML();
    /* "the account below" only makes sense when an account is below. */
    var where = $('where-to');
    if (where) where.textContent = (BANK.account || BANK.iban)
      ? 'to the account below'
      : 'to the account we send you';
    $('order-dump').textContent = text;
    $('wa-send').href = 'https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text);
    $('mail-send').href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('New order ' + ref + ' — ' + o.name) +
      '&body=' + encodeURIComponent(text);

    /* The customer's own copy, on their own phone. Nothing leaves here. */
    try { localStorage.setItem('khurak-last-order', JSON.stringify({ ref: ref, text: text })); } catch (err) {}

    form.hidden = true;
    $('steps').hidden = true;
    $('placed').hidden = false;
    window.scrollTo({ top: Math.max(0, $('placed').getBoundingClientRect().top + window.scrollY - 80), behavior: 'smooth' });
  });

  $('copy-order').addEventListener('click', function () {
    var text = $('order-dump').textContent;
    var done = function () {
      $('copied').hidden = false;
      setTimeout(function () { $('copied').hidden = true; }, 2400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (err) {}
      document.body.removeChild(ta);
    }
  });

  /* ---- a plan chosen on the home page arrives as ?plan=lunch ---------- */
  var want = (location.search.match(/[?&]plan=(lunch|full)/) || [])[1];
  if (want) {
    var r = form.querySelector('input[name=plan][value=' + want + ']');
    if (r) r.checked = true;
  }

  show(1);
})();
