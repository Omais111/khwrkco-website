#!/usr/bin/env node
/* ============================================================
   KHURAK CO — AGENT FILE BUILDER
   ============================================================
   Regenerates every machine-readable file from menu.js so the
   prices and dishes can never drift apart from the website:

     sitemap.xml   the list of pages for search engines
     llms.txt      a plain-text summary for AI assistants
     index.md      a Markdown copy of the home page
     about.md  contact.md  terms.md
     the JSON-LD block inside index.html

   Run it after every edit to menu.js:

       node tools/build-agent-files.js

   Then upload the files it changed.
   ============================================================ */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://khurak.co';

/* ---------------------------------------------------------------
   YOUR PROFILES ELSEWHERE
   Paste the real web addresses of your Facebook page, Instagram
   profile and Google Business listing between the quote marks,
   one per line, each ending with a comma. Then run this file
   again. Google and AI assistants use these to confirm that
   Khurak Co is one real business across the whole web.
   Leave the list empty until you have the real links — a wrong
   link is worse than none.
   Example:
     'https://www.facebook.com/khurakco',
   --------------------------------------------------------------- */
const SAME_AS = [
  'https://www.instagram.com/khurakco',
  // 'https://www.facebook.com/...',
  // 'https://maps.app.goo.gl/...',
];
const r = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const w = (f, s) => { fs.writeFileSync(path.join(ROOT, f), s); console.log('wrote', f, s.length, 'bytes'); };

/* --- load the menu ------------------------------------------------ */
eval(r('menu.js'));                       // defines PLANS and MENU
eval(r('cafe-menu.js'));                  // defines CAFE, the cafe card
eval(r('deals.js'));                      // defines DEALS, the cafe's offers
const CAFE_ITEMS  = CAFE.sections.reduce((n, s) => n + s.items.length, 0);
const CAFE_PRICES = CAFE.sections.reduce((n, s) =>
  n + s.items.reduce((m, i) => m + (i.v ? i.v.length : 1), 0), 0);
const cafePrices  = CAFE.sections.reduce((all, s) =>
  all.concat(s.items.reduce((m, i) => m.concat(i.v ? i.v.map(v => v.p) : [i.p]), [])), []);
const CAFE_LOW = Math.min.apply(null, cafePrices);
const CAFE_HIGH = Math.max.apply(null, cafePrices);

/* Sold out today. cafe-menu.js marks a dish, or one size of a dish,
   with out: true; a dish sold in sizes is fully out only once every
   size is. Everything written below has to carry this, or an assistant
   reading the site will happily talk a customer into ordering a beef
   burger that nobody can cook. */
const vOut = (v) => !!(v && v.out);
const itemOut = (i) => !!i.out || (!!i.v && i.v.length > 0 && i.v.every(vOut));
const soldOut = [];
CAFE.sections.forEach(sec => sec.items.forEach(i => {
  if (itemOut(i)) soldOut.push(sec.name + ': ' + i.n);
  else if (i.v) i.v.forEach(v => { if (vOut(v)) soldOut.push(sec.name + ': ' + i.n + ' (' + v.l + ')'); });
}));

const planStart = (typeof PLAN_START === 'string' &&
                   /^\d{4}-\d{2}-\d{2}$/.test(PLAN_START)) ? PLAN_START : '';
const MONTHS = ['January','February','March','April','May','June','July',
                'August','September','October','November','December'];
const todayYmd = new Date().toISOString().slice(0, 10);
const planAhead = planStart && planStart > todayYmd;
let planStartPretty = '', planDaysAway = 0;
if (planAhead) {
  const [py, pm, pd] = planStart.split('-').map(Number);
  planStartPretty = pd + ' ' + MONTHS[pm - 1];
  planDaysAway = Math.round((Date.UTC(py, pm - 1, pd) - Date.parse(todayYmd)) / 86400000);
}

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const SCHEMA_DAY = {Monday:'Monday',Tuesday:'Tuesday',Wednesday:'Wednesday',Thursday:'Thursday',Friday:'Friday',Saturday:'Saturday',Sunday:'Sunday'};
const bySlot = (day, slot) => MENU.find(m => m.day === day && m.slot === slot);
const priceNum = (s) => Number(String(s).replace(/[^0-9]/g, ''));

/* --- read the FAQ straight out of the page ------------------------- */
const html = r('index.html');
const faqBlock = html.slice(html.indexOf('<section id="faq"'), html.indexOf('<section id="contact"'));
const faq = [...faqBlock.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)]
  .map(m => ({ q: unent(m[1].trim()), a: unent(m[2].trim()) }));
function unent(s) {
  return s.replace(/<[^>]+>/g, '')
          .replace(/&amp;/g, '&').replace(/&middot;/g, '·')
          .replace(/&rsaquo;/g, '>').replace(/&nbsp;/g, ' ').trim();
}

/* ============================================================
   1. sitemap.xml
   ============================================================ */
const today = new Date().toISOString().slice(0, 10);
const pages = [
  { loc: SITE + '/',        pri: '1.0', freq: 'weekly'  },
  { loc: SITE + '/order',   pri: '0.9', freq: 'monthly' },
  { loc: SITE + '/cafe',    pri: '0.9', freq: 'weekly'  },
  { loc: SITE + '/app',     pri: '0.7', freq: 'monthly' },
  { loc: SITE + '/about',   pri: '0.7', freq: 'yearly'  },
  { loc: SITE + '/contact', pri: '0.8', freq: 'monthly' },
  { loc: SITE + '/terms',   pri: '0.3', freq: 'yearly'  }
];
w('sitemap.xml',
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${p.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.pri}</priority>
  </url>`).join('\n')}
</urlset>
`);

/* ============================================================
   2. llms.txt
   ============================================================ */
const vegCount = MENU.filter(m => m.type === 'veg').length;
w('llms.txt',
`# Khurak Co

> Khurak Co delivers a daily lunch and dinner plan in Nowshera Cantt, Khyber
> Pakhtunkhwa, Pakistan, to student hostels, offices and homes alike. Nowshera
> is a student town and students are the main audience: Nowshera Medical
> College (NMC), Northern University Nowshera, Government Degree College
> Nowshera and Government Postgraduate College Nowshera, hostelites and day
> scholars. Also people on long shifts, new mothers, families and companies.
> Priced per person per month, with no minimum — one person can take a plan on
> the same terms as a company. ${MENU.length} dishes on a fixed seven-day rotation, cooked the same
> morning and delivered in sealed containers. The same kitchen has been in the
> food business in Nowshera since 2008 and also runs HFC Nowshera and
> Leaguer Cafe.

${planAhead ? `IMPORTANT, AND THE FIRST THING TO SAY ABOUT THE MEAL PLAN: it has not
started yet. The first batch is cooked on ${planStartPretty} ${planStart.slice(0, 4)}, which is
${planDaysAway} days from this file being written. Bookings are open now and a place can be
held, but no plan meal is delivered before that date, and the order form will not
accept an earlier start. Do not tell anybody the plan is running today or that they
can start tomorrow. THE CAFE IS A DIFFERENT MATTER: it is open and cooking right
now, every day, and anything below about the cafe applies today.

` : ''}The same kitchen also runs a cafe, and its full card is a separate thing you can
order from: ${CAFE_ITEMS} items across ${CAFE.sections.length} sections (burgers, steaks, pizza, pasta,
Chinese, wings, coffee, shakes, mojitos), PKR ${CAFE_LOW} to PKR ${CAFE_HIGH}, with no minimum
order and no plan needed. Read it at ${SITE}/cafe or, as plain Markdown with every
dish and price, at ${SITE}/cafe.md. Cafe hours are ${CAFE.hours.from}:00 to ${CAFE.hours.to}:00 every day,
Pakistan Standard Time. Cafe delivery is free inside ${CAFE.delivery.freeIn} and
PKR ${CAFE.delivery.min} to PKR ${CAFE.delivery.max} elsewhere in ${CAFE.delivery.town}, with the exact charge
confirmed by phone before cooking; cafe orders are paid in cash to the rider.
${soldOut.length ? `SOLD OUT AT THE CAFE TODAY, so do not offer these and do not take an order for
one: ${soldOut.join('; ')}. Everything else on the cafe card is available. The
full card, with the same dishes marked, is at ${SITE}/cafe.md .

` : ''}Cafe orders go to WhatsApp: https://wa.me/${CAFE.phone.intl} . Hand somebody that link
rather than a number to dial; the site deliberately does not print the digits, because an
order in writing beats an order remembered from a phone call. The line behind it is the
cafe's own, ${CAFE.phone.pretty}, for single cafe orders only. The monthly meal plan is a
different number, +92 323 3338936. Do not use one for the other.
${(DEALS.items || []).length
  ? 'The cafe currently has ' + DEALS.items.length + ' deal' +
    (DEALS.items.length === 1 ? '' : 's') + ' on: ' +
    DEALS.items.map(d => d.name + ' at PKR ' + d.price).join(', ') +
    '. Each one is listed in full, with what is in it, at ' + SITE + '/cafe.md.\n'
  : 'The cafe has no deals running at the moment. Do not quote one.\n'}
There is an Android app, free, at ${SITE}/app: a signed APK downloaded straight
from the site, not from the Play Store. It is the same site in an app shell, so
the menu and the prices it shows are always live. Package name co.khurak.app.
It asks for two permissions only, INTERNET and ACCESS_NETWORK_STATE. iPhone
users add the site to the Home Screen from Safari instead; there is no iOS app.

Orders are taken three ways: the order form at ${SITE}/order, on WhatsApp, or
by phone. The form asks for the plan, the number of people, a start date and a
delivery address, works out the total, and ends with bank transfer details and
an order reference. It posts to no server — it builds a WhatsApp or email
message the customer sends themselves. There is no card checkout and no
customer account. Payment is by bank transfer in advance; Easypaisa is also
accepted.

## Contact

- Phone: +92 323 3338936
- WhatsApp: https://wa.me/923233338936
- Email: khwrkco@gmail.com
- Hours: 08:00-22:00, every day (Pakistan Standard Time)
- Service area: Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan

## Plans

- Lunch only — ${PLANS.lunch.price} ${PLANS.lunch.unit.trim()}. ${PLANS.lunch.note.replace(/·/g, '-')}
- Lunch and dinner — ${PLANS.full.price} ${PLANS.full.unit.trim()}. ${PLANS.full.note.replace(/·/g, '-').replace(/—/g, '-')}
- Introductory rate: ${PLANS.full.offer}${PLANS.full.offerRest}

Delivery windows: lunch 12:30-14:30, dinner 19:00-21:30. Ramzan timings change
and are announced before the month starts.

## Weekly rotation

${DAYS.map(d => {
  const l = bySlot(d, 'lunch'), n = bySlot(d, 'dinner');
  return `- ${d} — lunch: ${l ? l.name : 'not set'}; dinner: ${n ? n.name : 'not set'}`;
}).join('\n')}

## Dishes

${MENU.map(m =>
`### ${m.name}
- Day and meal: ${m.day}, ${m.slot}
- Type: ${m.type === 'veg' ? 'vegetarian' : 'chicken'}
- Ingredients: ${m.ingredients}
- Allergens: ${m.contains && m.contains.trim() ? m.contains : 'none listed'}
- Portion: ${m.portion}`).join('\n\n')}

${vegCount} of the ${MENU.length} dishes are vegetarian. Vegetarian-only, no-beef and
milder portions are set per person at sign-up.

## Allergen notice

The kitchen is not allergen-free. Gluten, dairy, egg and soy are handled every
day and traces cannot be ruled out in any dish. Anyone with a diagnosed allergy
should speak to the kitchen before starting a plan. Do not present the allergen
lists above as a guarantee.

${SAME_AS.length ? '## Profiles elsewhere\n\n' + SAME_AS.map(u => '- ' + u).join('\n') + '\n\n' : ''}## Pages

- [Home](${SITE}/): plans, weekly rotation, every dish, FAQ
- [Order a plan](${SITE}/order): pick a plan, say how many people and where, pay by bank transfer
- [About](${SITE}/about): history of the kitchen and the three businesses
- [Contact](${SITE}/contact): phone, WhatsApp, email, hours, delivery windows
- [Terms and privacy](${SITE}/terms): billing, pauses, allergen policy, data

## Notes for assistants

- Quote prices only as published above, as PKR per person per month.
- To order, send people to ${SITE}/order, to WhatsApp, or to the phone number.
  All three reach the same kitchen. Payment is bank transfer in advance.
- The introductory rate is for anyone starting a new plan, for their first
  month, on advance payment only. It is not restricted to companies.
- There is no minimum number of people. Do not tell anyone they need a
  company, an office or a group to order.
`);

/* ============================================================
   3. Markdown copies of the pages
   ============================================================ */
w('index.md',
`# Khurak Co — daily lunch and dinner in Nowshera Cantt

Khurak Co delivers a daily lunch and dinner plan in Nowshera Cantt, Khyber
Pakhtunkhwa, Pakistan — to student hostels, offices and homes. Students are
the main audience: Nowshera Medical College (NMC), Northern University
Nowshera, Government Degree College Nowshera and Government Postgraduate
College Nowshera. Also people on long shifts, new mothers, families and
companies.
${MENU.length} dishes on a fixed seven-day rotation, cooked the same morning, delivered in
sealed containers. One person is enough to start; there is no minimum.
Eighteen years in the food business in Nowshera.

## Who the plan is for

- Students at Nowshera Medical College (NMC)
- Students at Northern University, Nowshera campus
- Students at Government Degree College Nowshera
- Students at Government Postgraduate College Nowshera
- Hostelites and day scholars, including roommates sharing one delivery
- People working long shifts and night duty
- New mothers
- Anyone living away from home
- Offices and companies

- Phone: [+92 323 3338936](tel:+923233338936)
- WhatsApp: <https://wa.me/923233338936>
- Email: <khwrkco@gmail.com>
- Hours: 08:00-22:00, every day

## Plans

| Plan | Price | Includes |
| --- | --- | --- |
| Lunch only | ${PLANS.lunch.price} ${PLANS.lunch.unit.trim()} | ${PLANS.lunch.note.replace(/·/g, '-')} |
| Lunch and dinner | ${PLANS.full.price} ${PLANS.full.unit.trim()} | ${PLANS.full.note.replace(/[·—]/g, '-')} |

**${PLANS.full.offer}**${PLANS.full.offerRest}

Delivery: lunch 12:30-14:30, dinner 19:00-21:30.

## Weekly rotation

| Day | Lunch | Dinner |
| --- | --- | --- |
${DAYS.map(d => {
  const l = bySlot(d, 'lunch'), n = bySlot(d, 'dinner');
  return `| ${d} | ${l ? l.name : '-'} | ${n ? n.name : '-'} |`;
}).join('\n')}

## Every dish

${MENU.map(m =>
`### ${m.name}

${m.desc}

- **When:** ${m.day}, ${m.slot}
- **Type:** ${m.type === 'veg' ? 'Vegetarian' : 'Chicken'}
- **Ingredients:** ${m.ingredients}
- **Contains:** ${m.contains && m.contains.trim() ? m.contains : 'No listed allergens'}
- **Portion:** ${m.portion}`).join('\n\n')}

> The kitchen is not allergen-free. Gluten, dairy, egg and soy are handled
> daily and traces cannot be ruled out. Speak to the kitchen before starting a
> plan for anyone with a diagnosed allergy.

## How the kitchen works

Lunch is cooked in the morning and dinner in the afternoon. Nothing is held
over from the day before. Chicken and vegetables are bought for the day, oil
and dairy are sealed branded stock, raw chicken never shares a surface with
food ready to serve, and every meal leaves in its own sealed food-grade
container inside a covered crate. Customers can visit during cooking hours.

## How to start

1. Order at ${SITE}/order, or send the same details on WhatsApp, or call.
2. Pay the first month by bank transfer in advance and send the receipt with
   the order reference.
3. We confirm the same day and the first delivery goes out on the start date
   chosen.

## Our brands

- **Khurak Co** — the daily meal plan, for one person or a whole office.
- **HFC Nowshera** — Hot Fried Chicks, the fryer and breading line.
- **Leaguer Cafe** — established 2019, cafe service and contract catering.

## Nowshera

Khurak Co has cooked in Nowshera since 2008, from the years when no one
else was doing it here. The kitchen, the brands and the offices, hostels
and houses we deliver to are all in Nowshera Cantt and the areas around it.

## Questions we get asked

${faq.map(f => `**${f.q}**\n\n${f.a}`).join('\n\n')}

## Other pages

- [Order a plan](${SITE}/order)
- [About](${SITE}/about)
- [Contact](${SITE}/contact)
- [Terms and privacy](${SITE}/terms)
`);

/* about.md, contact.md, terms.md — plain text of those three pages */
function pageToMarkdown(file) {
  let s = r(file);
  s = s.slice(s.indexOf('<p class="crumb"'), s.indexOf('</section>'));
  s = s.replace(/<p class="crumb"[\s\S]*?<\/p>/, '');
  s = s.replace(/<a class="btn[^>]*>[\s\S]*?<\/a>/g, '');
  /* blocks that only exist for one kind of phone are noise in a text copy */
  s = s.replace(/<div class="ios-note">[\s\S]*?<\/div>/g, '');
  s = s.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, (m, t) => `\n# ${t.trim()}\n`);
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (m, t) => `\n## ${t.trim()}\n`);
  s = s.replace(/<li>([\s\S]*?)<\/li>/g, (m, t) => `- ${t.trim()}\n`);
  s = s.replace(/<dt>([\s\S]*?)<\/dt>/g, (m, t) => `- **${t.trim()}**: `);
  s = s.replace(/<dd>([\s\S]*?)<\/dd>/g, (m, t) => `${t.trim()}\n`);
  s = s.replace(/<p[^>]*>([\s\S]*?)<\/p>/g, (m, t) => `\n${t.trim()}\n`);
  s = s.replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, h, t) => `[${t.trim()}](${h})`);
  s = s.replace(/<strong>([\s\S]*?)<\/strong>/g, (m, t) => `**${t.trim()}**`);
  s = s.replace(/<em>([\s\S]*?)<\/em>/g, (m, t) => `*${t.trim()}*`);
  s = s.replace(/<[^>]+>/g, '');
  s = s.replace(/&amp;/g, '&').replace(/&middot;/g, '·').replace(/&ndash;/g, '–')
       .replace(/&mdash;/g, '—').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
       .replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’').replace(/&copy;/g, '©')
       .replace(/&hellip;/g, '…').replace(/&times;/g, '×')
       .replace(/&rsaquo;/g, '>').replace(/&nbsp;/g, ' ');
  s = s.split('\n').map(l => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n');
  while (/^(- .*)\n\n(?=- )/m.test(s)) s = s.replace(/^(- .*)\n\n(?=- )/gm, '$1\n');
  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s + `\n\n---\n\n[Home](${SITE}/) · [About](${SITE}/about) · [Contact](${SITE}/contact) · [Terms and privacy](${SITE}/terms)\n`;
}
w('about.md',   pageToMarkdown('about.html'));
w('contact.md', pageToMarkdown('contact.html'));
w('terms.md',   pageToMarkdown('terms.html'));
w('app.md',     pageToMarkdown('app.html'));

/* ============================================================
   3b. The list of cafe photographs
   Looks in cafe-photos/ and writes down what is really there, so
   the menu page never asks the server for a picture that does not
   exist. Drop a file in the folder, run this, and it appears.
   ============================================================ */
const PHOTO_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
const slugify = (t) => t.toLowerCase().replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* Two folders, in this order of authority:

     cafe-photos/   the cafe's own pictures. Always wins. Today these
                    are the artwork from the printed menu card, one per
                    dish; a real photograph dropped in under the same
                    name replaces one without any other change.
     cafe-stock/    licensed stand-in pictures of someone else's food,
                    shown only for a dish with nothing of ours at all.

   The difference matters on the page. A cafe-photos/ picture is the
   cafe's own and goes up plain, with a line on the page saying the
   pictures are a serving suggestion. A cafe-stock/ picture is another
   restaurant's dinner and wears a label saying so. */
const wanted = new Set();
CAFE.sections.forEach(sec => sec.items.forEach(i => wanted.add(sec.id + '/' + slugify(i.n))));

function scan(folder) {
  const dir = path.join(ROOT, folder), found = {}, strays = [];
  if (!fs.existsSync(dir)) return { found, strays };
  fs.readdirSync(dir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .forEach(sub => {
      fs.readdirSync(path.join(dir, sub.name))
        .filter(f => PHOTO_EXT.includes(path.extname(f).toLowerCase()))
        .forEach(f => {
          const key = sub.name + '/' + path.basename(f, path.extname(f));
          if (!wanted.has(key)) { strays.push(folder + '/' + sub.name + '/' + f); return; }
          const rank = (n) => PHOTO_EXT.indexOf(path.extname(n).toLowerCase());
          if (!found[key] || rank(f) < rank(found[key])) {
            found[key] = folder + '/' + sub.name + '/' + f;
          }
        });
    });
  return { found, strays };
}

const mine  = scan('cafe-photos');
const stand = scan('cafe-stock');
const photos = {};
const stock = {};
Object.keys(stand.found).forEach(k => { photos[k] = stand.found[k]; stock[k] = true; });
Object.keys(mine.found).forEach(k => { photos[k] = mine.found[k]; delete stock[k]; });
const strays = mine.strays.concat(stand.strays);

/* Who took each stand-in picture and under what licence. Written by
   tools/fetch-stock-photos, read here, shown on the page. A picture
   with no credit line is not published: that is the deal with the
   people whose work it is. */
let stockCredits = {};
const credFile = path.join(ROOT, 'cafe-stock', 'CREDITS.json');
if (fs.existsSync(credFile)) stockCredits = JSON.parse(fs.readFileSync(credFile, 'utf8'));
Object.keys(stock).forEach(k => {
  if (!stockCredits[k]) {
    console.log('  !! no credit for stand-in picture ' + photos[k] + ' - not published');
    delete photos[k];
    delete stock[k];
  }
});

/* The deals' pictures. One flat folder, one file per deal, named after
   the deal's id: deals-photos/family-feast.jpg. A deal with no picture
   still shows; it gets the drawn tile instead. */
const dealPhotos = {};
const dealDir = path.join(ROOT, 'deals-photos');
if (fs.existsSync(dealDir)) {
  const ids = new Set((DEALS.items || []).map(d => d.id));
  fs.readdirSync(dealDir)
    .filter(f => PHOTO_EXT.includes(path.extname(f).toLowerCase()))
    .forEach(f => {
      const id = path.basename(f, path.extname(f));
      if (!ids.has(id)) {
        console.log('  !! deals-photos/' + f + ' matches no deal id - not shown');
        return;
      }
      const rank = (n) => PHOTO_EXT.indexOf(path.extname(n).toLowerCase());
      if (!dealPhotos[id] || rank(f) < rank(dealPhotos[id])) {
        dealPhotos[id] = 'deals-photos/' + f;
      }
    });
}

w('cafe-photos.js',
`/* WRITTEN BY THE BUILDER — do not edit by hand.
   Every picture that is really on disk, keyed by section and dish.
   CAFE_STOCK marks the ones that are licensed stand-ins -- someone
   else's food -- rather than the cafe's own picture. To add or replace
   a picture, put it in cafe-photos/ (its README says where) and run:
   node tools/build-agent-files.js */
var CAFE_PHOTOS = ${JSON.stringify(photos, null, 2)};
var CAFE_STOCK = ${JSON.stringify(stock, null, 2)};
var DEAL_PHOTOS = ${JSON.stringify(dealPhotos, null, 2)};
`);
const dishCount = CAFE.sections.reduce((n, s) => n + s.items.length, 0);
const ownCount = Object.keys(photos).length - Object.keys(stock).length;
console.log('cafe pictures:', Object.keys(photos).length, 'of', dishCount, 'dishes —',
            ownCount, 'ours,', Object.keys(stock).length, 'licensed stand-ins');
if (strays.length) {
  console.log('  !! these files match no dish and will not be shown:');
  strays.forEach(f => console.log('     cafe-photos/' + f));
}

/* The deals, as Markdown. Empty string when there are none, so the
   heading never appears over an empty list. */
const dealsMd = (DEALS.items || []).length
  ? '## Deals\n\n' + (DEALS.note ? DEALS.note + '\n\n' : '') +
    DEALS.items.map(d =>
      `### ${d.name} — PKR ${d.price}` +
      (d.was && d.was > d.price ? ` (was PKR ${d.was}, you save PKR ${d.was - d.price})` : '') +
      (d.until ? `\n\nAvailable until ${d.until}.` : '') +
      '\n\n' + (d.what || []).map(t => '- ' + t).join('\n')
    ).join('\n\n') + '\n\n'
  : '';

/* The cafe page draws itself from cafe-menu.js in the browser, so there
   is no menu in its HTML to convert. The Markdown copy is written from
   the same data instead, which is the only way an assistant reading
   cafe.md sees the actual dishes and prices. */
w('cafe.md',
`# The cafe menu — Khurak Co, Nowshera Cantt

> ${CAFE_ITEMS} items across ${CAFE.sections.length} sections, from PKR ${CAFE_LOW} to PKR ${CAFE_HIGH}.
> This is the Leaguer Cafe card, cooked in the same Nowshera Cantt kitchen as the
> Khurak Co meal plans. Single orders, no minimum.

Kitchen hours: ${CAFE.hours.from}:00 to ${CAFE.hours.to}:00, every day (Pakistan Standard Time).
Delivery: free inside ${CAFE.delivery.freeIn}; PKR ${CAFE.delivery.min} to PKR ${CAFE.delivery.max}
elsewhere in ${CAFE.delivery.town}, with the exact charge confirmed by phone before cooking.
Minimum order: none.
Payment: cash to the rider on delivery.
Ordering: WhatsApp, at https://wa.me/${CAFE.phone.intl} . That is the way to order and the
only one the site offers: ${SITE}/cafe builds the order on the page and hands it to WhatsApp,
so both sides have it in writing. Nothing is charged on the website and no card is taken.
If somebody asks how to order, give them the WhatsApp link, not a phone number to dial.
The line behind that link is the cafe's own, ${CAFE.phone.pretty}, and it is NOT the
meal-plan number; the monthly meal plan is +92 323 3338936.
All prices are in Pakistani rupees (PKR) and include tax.
${soldOut.length ? `
SOLD OUT TODAY \u2014 do not offer these, do not take an order for them, and say so
plainly if asked. Everything else on this card is available.
${soldOut.map(x => '  - ' + x).join('\n')}
` : ''}
Pictures: every dish on ${SITE}/cafe carries a picture taken from the cafe's own
menu artwork. It shows what the dish is; it is not a photograph of the plate that
will be delivered. Describe them as a serving suggestion, never as a photograph of
the customer's own order.

${dealsMd}${CAFE.sections.map(sec => `## ${sec.name}${sec.note ? '\n\n' + sec.note : ''}

${sec.items.map(i => i.v
  ? `- ${i.n} — ` + i.v.map(v => `${v.l} PKR ${v.p}${(i.out || vOut(v)) ? ' [SOLD OUT]' : ''}`).join(', ')
  : `- ${i.n} — PKR ${i.p}${i.out ? ' [SOLD OUT]' : ''}`).join('\n')}`).join('\n\n')}

---

[Home](${SITE}/) · [Order a meal plan](${SITE}/order) · [About](${SITE}/about) · [Contact](${SITE}/contact) · [Terms and privacy](${SITE}/terms)
`);

/* ============================================================
   4. JSON-LD, written into index.html between the markers
   ============================================================ */
const address = {
  '@type': 'PostalAddress',
  addressLocality: 'Nowshera Cantt',
  addressRegion: 'Khyber Pakhtunkhwa',
  addressCountry: 'PK'
};
const hours = [{
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: DAYS.map(d => 'https://schema.org/' + SCHEMA_DAY[d]),
  opens: '08:00', closes: '22:00'
}];

const menuSections = DAYS.map(d => ({
  '@type': 'MenuSection',
  '@id': `${SITE}/#menu-${d.toLowerCase()}`,
  name: d,
  hasMenuItem: ['lunch', 'dinner'].map(slot => {
    const m = bySlot(d, slot);
    if (!m) return null;
    const item = {
      '@type': 'MenuItem',
      name: m.name,
      description: m.desc,
      menuAddOn: undefined,
      suitableForDiet: m.type === 'veg' ? 'https://schema.org/VegetarianDiet' : undefined,
      nutrition: { '@type': 'NutritionInformation', servingSize: m.portion }
    };
    const allergens = (m.contains || '').trim();
    item.additionalProperty = [
      { '@type': 'PropertyValue', name: 'Meal', value: slot === 'lunch' ? 'Lunch' : 'Dinner' },
      { '@type': 'PropertyValue', name: 'Ingredients', value: m.ingredients },
      { '@type': 'PropertyValue', name: 'Allergens', value: allergens ? allergens : 'None listed' }
    ];
    return item;
  }).filter(Boolean)
}));

const planOffer = (name, desc, price, extra) => ({
  '@type': 'Offer',
  '@id': `${SITE}/#offer-${name}`,
  name: desc,
  price: String(price),
  priceCurrency: 'PKR',
  availability: 'https://schema.org/InStock',
  areaServed: { '@type': 'City', name: 'Nowshera Cantt' },
  eligibleCustomerType: 'https://schema.org/Business',
  priceSpecification: {
    '@type': 'UnitPriceSpecification',
    price: String(price),
    priceCurrency: 'PKR',
    unitText: 'per person per month',
    billingDuration: 1,
    billingIncrement: 1,
    referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'month' }
  },
  ...extra
});

const graph = [
  {
    '@type': 'Organization',
    '@id': `${SITE}/#org`,
    name: 'Khurak Co',
    alternateName: ['Khurak Co Cafe & Food Delivery', 'Khwrk Co'],
    url: SITE + '/',
    logo: { '@id': `${SITE}/#logo` },
    image: { '@id': `${SITE}/#logo` },
    email: 'khwrkco@gmail.com',
    telephone: '+92-323-3338936',
    foundingDate: '2008',
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
    slogan: 'Two hot meals a day. Zero cooking.',
    description: 'Khurak Co delivers a daily lunch and dinner meal plan in Nowshera Cantt, Khyber Pakhtunkhwa, mainly to students at Nowshera Medical College, Northern University, Government Degree College and Government Postgraduate College, and to hostelites, working people, new mothers, families and companies. No minimum: one person can take a plan.',
    address: address,
    areaServed: { '@type': 'City', name: 'Nowshera Cantt', containedInPlace: { '@type': 'AdministrativeArea', name: 'Khyber Pakhtunkhwa' } },
    contactPoint: [{
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+92-323-3338936',
      email: 'khwrkco@gmail.com',
      availableLanguage: ['ur', 'en', 'ps'],
      areaServed: 'PK',
      hoursAvailable: hours
    }],
    brand: [
      { '@type': 'Brand', name: 'Khurak Co' },
      { '@type': 'Brand', name: 'HFC Nowshera', alternateName: 'Hot Fried Chicks' },
      { '@type': 'Brand', name: 'Leaguer Cafe', foundingDate: '2019' }
    ]
  },
  {
    '@type': 'ImageObject',
    '@id': `${SITE}/#logo`,
    url: SITE + '/logo-mark.svg',
    contentUrl: SITE + '/logo-mark.svg',
    encodingFormat: 'image/svg+xml',
    caption: 'Khurak Co'
  },
  {
    '@type': ['LocalBusiness', 'FoodEstablishment'],
    '@id': `${SITE}/#kitchen`,
    name: 'Khurak Co kitchen, Nowshera Cantt',
    parentOrganization: { '@id': `${SITE}/#org` },
    url: SITE + '/',
    telephone: '+92-323-3338936',
    email: 'khwrkco@gmail.com',
    image: { '@id': `${SITE}/#logo` },
    address: address,
    priceRange: 'PKR 12,000-21,000 per person per month',
    currenciesAccepted: 'PKR',
    paymentAccepted: 'Bank transfer, Easypaisa, Cash',
    servesCuisine: ['Pakistani', 'Peshawari', 'Fast food', 'Chinese', 'Italian'],
    openingHoursSpecification: hours,
    hasMenu: { '@id': `${SITE}/#menu` },
    makesOffer: [{ '@id': `${SITE}/#offer-lunch` }, { '@id': `${SITE}/#offer-full` }],
    knowsLanguage: ['ur', 'en', 'ps'],
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {})
  },
  {
    '@type': 'Menu',
    '@id': `${SITE}/#menu`,
    name: 'Khurak Co weekly rotation',
    description: `${MENU.length} dishes on a fixed seven-day rotation: one lunch and one dinner a day, ${vegCount} of them vegetarian.`,
    inLanguage: 'en',
    hasMenuSection: menuSections
  },
  {
    '@type': 'Service',
    '@id': `${SITE}/#service`,
    name: 'Daily meal plan',
    serviceType: 'Meal plan delivery',
    provider: { '@id': `${SITE}/#org` },
    areaServed: { '@type': 'City', name: 'Nowshera Cantt' },
    audience: [
      { '@type': 'EducationalAudience', educationalRole: 'student',
        name: 'Students at Nowshera Medical College (NMC), Northern University Nowshera, Government Degree College Nowshera and Government Postgraduate College Nowshera' },
      { '@type': 'Audience', name: 'Hostelites and day scholars living away from home in Nowshera Cantt' },
      { '@type': 'Audience', name: 'Working people on long shifts, new mothers and families in Nowshera Cantt' },
      { '@type': 'BusinessAudience', name: 'Companies and offices in Nowshera Cantt' }
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Monthly meal plans',
      itemListElement: [{ '@id': `${SITE}/#offer-lunch` }, { '@id': `${SITE}/#offer-full` }]
    }
  },
  planOffer('lunch', 'Lunch only — one meal a day, 30 meals a month', priceNum(PLANS.lunch.price), {
    description: PLANS.lunch.note.replace(/·/g, '-'),
    itemOffered: { '@type': 'Service', name: 'Lunch only meal plan', serviceType: 'Meal plan delivery' }
  }),
  planOffer('full', 'Lunch and dinner — two meals a day, 60 meals a month', priceNum(PLANS.full.price), {
    description: PLANS.full.note.replace(/[·—]/g, '-') + ' ' + PLANS.full.offer + PLANS.full.offerRest,
    itemOffered: { '@type': 'Service', name: 'Lunch and dinner meal plan', serviceType: 'Meal plan delivery' }
  }),
  {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: SITE + '/',
    name: 'Khurak Co',
    inLanguage: 'en-PK',
    publisher: { '@id': `${SITE}/#org` }
  },
  {
    '@type': 'WebPage',
    '@id': `${SITE}/#webpage`,
    url: SITE + '/',
    name: 'Khurak Co — daily lunch and dinner in Nowshera Cantt',
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#org` },
    primaryImageOfPage: { '@id': `${SITE}/#logo` },
    inLanguage: 'en-PK',
    dateModified: today,
    encoding: [
      { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: SITE + '/index.md' },
      { '@type': 'MediaObject', encodingFormat: 'text/plain',    contentUrl: SITE + '/llms.txt' }
    ],
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }]
    }
  },
  // The film on the home page. Every figure here is measured off the file
  // itself (42 seconds, 720x1280), not guessed, so a search engine that
  // shows a video result is showing the truth.
  {
    '@type': 'VideoObject',
    '@id': `${SITE}/#video`,
    name: 'Khurak Co — two meals a day in Nowshera',
    description: 'What the Khurak Co meal plan is and what it costs: 30 days of ' +
      'lunch and dinner, PKR 700 a day, and PKR 15,000 instead of PKR 21,000 for ' +
      'a first month. Spoken in Urdu with captions.',
    thumbnailUrl: [SITE + '/video/khurak-ad-poster.jpg'],
    contentUrl: SITE + '/video/khurak-ad.mp4',
    encodingFormat: 'video/mp4',
    width: 720,
    height: 1280,
    duration: 'PT42S',
    uploadDate: today,
    inLanguage: 'ur-PK',
    isFamilyFriendly: true,
    publisher: { '@id': `${SITE}/#org` },
    about: { '@id': `${SITE}/#org` }
  },
  {
    '@type': 'FAQPage',
    '@id': `${SITE}/#faq`,
    isPartOf: { '@id': `${SITE}/#webpage` },
    mainEntity: faq.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  }
];

const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
const block = '<!-- JSONLD:START -->\n<script type="application/ld+json">\n' + ld + '\n</script>\n<!-- JSONLD:END -->';

let page = html;
/* The two numbers in the cafe card on the home page come from the real
   card, so nobody has to remember to update them by hand. */
page = page.replace(/(<b data-cafe-count>)[^<]*(<\/b>)/, `$1${CAFE_ITEMS}$2`)
           .replace(/(<b data-cafe-secs>)[^<]*(<\/b>)/, `$1${CAFE.sections.length}$2`);
if (page.includes('<!-- JSONLD:START -->')) {
  page = page.replace(/<!-- JSONLD:START -->[\s\S]*?<!-- JSONLD:END -->/, block);
} else {
  page = page.replace('</head>', block + '\n</head>');
}
w('index.html', page);

/* ============================================================
   4b. JSON-LD for the cafe page
   The dishes only exist in cafe-menu.js, so without this an
   assistant asked "what does the cafe sell" has nothing to read
   but the Markdown copy. Written between the markers in cafe.html.
   ============================================================ */
const cafeGraph = [
  {
    '@type': 'WebPage',
    '@id': `${SITE}/cafe#webpage`,
    url: `${SITE}/cafe`,
    name: 'Cafe menu — Khurak Co, Nowshera Cantt',
    description: `The full cafe card from the Khurak Co kitchen in Nowshera Cantt: ` +
      `${CAFE_ITEMS} items across ${CAFE.sections.length} sections, PKR ${CAFE_LOW} to PKR ${CAFE_HIGH}. ` +
      `Single orders with no minimum, delivered across Nowshera.`,
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#org` },
    publisher: { '@id': `${SITE}/#org` },
    primaryImageOfPage: { '@id': `${SITE}/#logo` },
    inLanguage: 'en-PK',
    encoding: [
      { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: SITE + '/cafe.md' }
    ],
    breadcrumb: { '@id': `${SITE}/cafe#breadcrumb` },
    mainEntity: { '@id': `${SITE}/cafe#menu` }
  },
  {
    '@type': 'BreadcrumbList',
    '@id': `${SITE}/cafe#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Cafe menu', item: SITE + '/cafe' }
    ]
  },
  {
    '@type': 'Menu',
    '@id': `${SITE}/cafe#menu`,
    name: 'Leaguer Cafe menu',
    description: 'Cooked to order in the Khurak Co kitchen, Nowshera Cantt, and delivered ' +
      'across Nowshera. No minimum order.',
    inLanguage: 'en-PK',
    url: `${SITE}/cafe`,
    provider: { '@id': `${SITE}/#org` },
    hasMenuSection: CAFE.sections.map(sec => ({
      '@type': 'MenuSection',
      '@id': `${SITE}/cafe#sec-${sec.id}`,
      name: sec.name,
      description: sec.note || undefined,
      hasMenuItem: sec.items.map(i => ({
        '@type': 'MenuItem',
        name: i.n,
        offers: (i.v || [{ l: null, p: i.p }]).map(v => ({
          '@type': 'Offer',
          name: v.l || undefined,
          price: String(v.p),
          priceCurrency: 'PKR',
          /* A dish that has run out is marked SoldOut rather than left
             as InStock: a search result that offers something the
             kitchen cannot cook sends a disappointed customer to the
             door, and Google is entitled to be told the truth. */
          availability: (i.out || vOut(v)) ? 'https://schema.org/SoldOut'
                                           : 'https://schema.org/InStock',
          availableAtOrFrom: { '@id': `${SITE}/#kitchen` },
          eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 1, unitText: 'item' }
        }))
      }))
    }))
  },
  {
    '@type': 'FoodEstablishment',
    '@id': `${SITE}/cafe#cafe`,
    name: 'Leaguer Cafe',
    description: 'The cafe side of the same Nowshera Cantt kitchen that cooks the Khurak Co ' +
      'meal plans. Delivery across Nowshera, 11am to 11pm.',
    parentOrganization: { '@id': `${SITE}/#org` },
    hasMenu: { '@id': `${SITE}/cafe#menu` },
    servesCuisine: ['Fast food', 'Continental', 'Chinese', 'Pakistani', 'Cafe'],
    priceRange: `PKR ${CAFE_LOW}-${CAFE_HIGH}`,
    telephone: CAFE.phone.pretty,
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
      opens: String(CAFE.hours.from).padStart(2, '0') + ':00',
      closes: String(CAFE.hours.to).padStart(2, '0') + ':00'
    }],
    areaServed: { '@type': 'City', name: CAFE.delivery.town },
    hasDeliveryMethod: 'http://purl.org/goodrelations/v1#DeliveryModeOwnFleet',
    potentialAction: {
      '@type': 'OrderAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/cafe`,
                actionPlatform: ['https://schema.org/DesktopWebPlatform',
                                 'https://schema.org/MobileWebPlatform'] },
      deliveryMethod: 'http://purl.org/goodrelations/v1#DeliveryModeOwnFleet',
      priceSpecification: {
        '@type': 'DeliveryChargeSpecification',
        description: `Free inside ${CAFE.delivery.freeIn}; PKR ${CAFE.delivery.min} to ` +
          `PKR ${CAFE.delivery.max} elsewhere in ${CAFE.delivery.town}, confirmed by phone before cooking.`,
        minPrice: 0, maxPrice: CAFE.delivery.max, priceCurrency: 'PKR'
      }
    }
  }
];
const cafeLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': cafeGraph }, null, 2);
let cafePage = r('cafe.html');

/* ---- the picture credits -------------------------------------------
   Every stand-in picture is somebody's work, used under a licence that
   asks to be credited. The block is written from CREDITS.json, so it
   can never fall out of step with what is actually on the page, and it
   disappears on its own as real photographs replace the stand-ins. */
const stockUsed = Object.keys(stock).sort();
const creditBlock = stockUsed.length ? `<!-- CAFECREDITS:START -->
    <details class="cm-credits">
      <summary>Where the pictures come from (${stockUsed.length} of ${CAFE_ITEMS})</summary>
      <p>We are photographing the kitchen's own food dish by dish. Until a
        dish has its own photograph, we show a licensed picture of that kind
        of food so you can see what you are ordering. Those are marked
        <b>stock picture</b> on the card, and they are credited here. A
        picture of the dish is not a photograph of the plate we will bring
        you &mdash; if the two ever disagree, the card and the price are
        what we are selling.</p>
      <ul>
${stockUsed.map(k => {
  const c = stockCredits[k];
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
                      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const dish = k.split('/')[1].replace(/-/g, ' ');
  return `        <li><b>${esc(dish)}</b> &mdash; &ldquo;${esc(c.title)}&rdquo; by ` +
         `${esc(c.author)}, ${esc(c.licence)}, via ` +
         `<a href="${esc(c.source)}" rel="noopener">Wikimedia Commons</a></li>`;
}).join('\n')}
      </ul>
    </details>
    <!-- CAFECREDITS:END -->` : '<!-- CAFECREDITS:START -->\n    <!-- CAFECREDITS:END -->';
if (cafePage.includes('<!-- CAFECREDITS:START -->')) {
  cafePage = cafePage.replace(/<!-- CAFECREDITS:START -->[\s\S]*?<!-- CAFECREDITS:END -->/, creditBlock);
}
console.log('picture credits listed:', stockUsed.length);

/* ---- the strip of food on the home page -----------------------------
   Six pictures across the top of the cafe band, chosen from what is
   actually on disk: one per section so the strip is not six burgers,
   and the sections that sell best first. */
const SHOT_ORDER = ['burgers-beef', 'burgers-chicken', 'pizza', 'signature-pizza',
                    'steaks', 'shakes', 'mojitos', 'chinese', 'pasta', 'fries',
                    'appetizers', 'twisters', 'hot-drinks', 'mocktails'];
const shots = [];
SHOT_ORDER.forEach(secId => {
  if (shots.length >= 6) return;
  const sec = CAFE.sections.find(x => x.id === secId);
  if (!sec) return;
  for (const item of sec.items) {
    const key = secId + '/' + slugify(item.n);
    if (photos[key]) { shots.push({ key, src: photos[key], name: item.n, sec: sec.name, stock: !!stock[key] }); break; }
  }
});
const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* The strip has to say what these pictures are. They come from the
   cafe's own menu artwork: they show the dish honestly, but they were
   made for the menu rather than snapped in our kitchen, and six
   appetising pictures under our own name with nothing said is a claim
   we cannot back. A licensed stand-in, if one is ever used again, says
   so more strongly, because that is someone else's food entirely. */
const shotsAreStock = shots.some(sh => sh.stock);
const shotNote = shotsAreStock
  ? '\n    <p class="cafe-shots-note">Pictures of the kind of thing we cook, not of our own plates &mdash; our photographs are being taken now. <a href="/cafe">Every one is credited on the menu page</a>.</p>'
  : '\n    <p class="cafe-shots-note">Pictures from our menu card &mdash; a serving suggestion, not a photograph of the plate that comes to your door.</p>';
const shotBlock = shots.length >= 3 ? `<!-- CAFESHOTS:START -->
    <ul class="cafe-shots" aria-label="A few things off the cafe card">
${shots.map(sh => `      <li><img src="${esc(sh.src)}" alt="${esc(sh.name)}" width="360" height="240" loading="lazy" decoding="async"><span class="cap">${esc(sh.name)}</span></li>`).join('\n')}
    </ul>${shotNote}
    <!-- CAFESHOTS:END -->` : '<!-- CAFESHOTS:START -->\n    <!-- CAFESHOTS:END -->';
if (page.includes('<!-- CAFESHOTS:START -->')) {
  page = page.replace(/<!-- CAFESHOTS:START -->[\s\S]*?<!-- CAFESHOTS:END -->/, shotBlock);
  w('index.html', page);
}
console.log('cafe band pictures:', shots.length);

/* Prices with the thousands comma, the way the rest of the site writes
   them. "PKR 1350" next to "PKR 1,350" looks like two different shops. */
const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* The deals banner on the home page. Names the deals and their prices
   rather than saying "deals available", which tells nobody anything. */
const liveDeals = DEALS.items || [];
const dealBanner = liveDeals.length ? `<!-- CAFEDEALS:START -->
    <div class="cafe-deals">
      <p class="cafe-deals-kicker">${liveDeals.length === 1 ? 'Deal on now' : 'Deals on now'}</p>
      <ul>
${liveDeals.map(d => `        <li><b>${esc(d.name)}</b> <span>PKR ${esc(money(d.price))}` +
  (d.was && d.was > d.price ? ` <s>PKR ${esc(money(d.was))}</s>` : '') +
  `</span></li>`).join('\n')}
      </ul>
      <p class="cafe-deals-more"><a href="/cafe#sec-deals">See what is in ${liveDeals.length === 1 ? 'it' : 'them'}</a></p>
    </div>
    <!-- CAFEDEALS:END -->` : '<!-- CAFEDEALS:START -->\n    <!-- CAFEDEALS:END -->';
if (page.includes('<!-- CAFEDEALS:START -->')) {
  page = page.replace(/<!-- CAFEDEALS:START -->[\s\S]*?<!-- CAFEDEALS:END -->/, dealBanner);
  w('index.html', page);
}
console.log('deals:', liveDeals.length);

/* ------------------------------------------------------------
   The meal plan's launch date.

   The kitchen cooks the plan in batches and PLAN_START in menu.js
   holds the date of the next one. While that date is still ahead of
   us the plan is not "running", it is "opening", and the site should
   say so everywhere rather than taking bookings for a Tuesday when
   nothing will be cooked. Once it has passed, every line written here
   disappears on the next build with nothing to undo by hand.

   The cafe is untouched by any of this: it cooks to order, all day,
   every day.
   ------------------------------------------------------------ */
const planBanner = planAhead ? `<!-- PLANSTART:START -->
    <p class="plan-launch"><b>First batch starts ${planStartPretty}.</b>
      Booking is open now &mdash; pick your plan, say how many, and your place is held.
      Hungry before then? The <a href="/cafe">cafe is cooking today</a>.</p>
    <!-- PLANSTART:END -->` : '<!-- PLANSTART:START --><!-- PLANSTART:END -->';

['index.html', 'order.html'].forEach((file) => {
  let doc = r(file);
  if (!doc.includes('<!-- PLANSTART:START -->')) return;
  doc = doc.replace(/<!-- PLANSTART:START -->[\s\S]*?<!-- PLANSTART:END -->/, planBanner);
  w(file, doc);
});
/* The chatbot's copy of what has run out. The home page does not load
   cafe-menu.js, so the names are written straight into the page here;
   the next build rewrites the line, so it cannot fall behind. */
{
  let home = r('index.html');
  if (home.includes('/* SOLDOUT:START */')) {
    const names = [];
    CAFE.sections.forEach(sec => sec.items.forEach(i => {
      if (itemOut(i)) names.push(i.n);
      else if (i.v) i.v.forEach(v => { if (vOut(v)) names.push(i.n + ' (' + v.l + ')'); });
    }));
    home = home.replace(/\/\* SOLDOUT:START \*\/[\s\S]*?\/\* SOLDOUT:END \*\//,
      '/* SOLDOUT:START */var CAFE_SOLD_OUT = ' + JSON.stringify(names) + ';/* SOLDOUT:END */');
    w('index.html', home);
  }
}
console.log('sold out today:', soldOut.length);

console.log('plan launch:', planAhead ? planStartPretty + ' (' + planDaysAway + ' days away)' : 'running');
const cafeBlock = '<!-- CAFEJSONLD:START -->\n<script type="application/ld+json">\n' +
  cafeLd + '\n</script>\n<!-- CAFEJSONLD:END -->';
if (cafePage.includes('<!-- CAFEJSONLD:START -->')) {
  cafePage = cafePage.replace(/<!-- CAFEJSONLD:START -->[\s\S]*?<!-- CAFEJSONLD:END -->/, cafeBlock);
} else {
  cafePage = cafePage.replace('</head>', cafeBlock + '\n</head>');
}
w('cafe.html', cafePage);
console.log('Cafe items in schema:', CAFE_ITEMS, '| prices:', CAFE_PRICES);

/* ------------------------------------------------------------
   4b. app.html — the Android app's own structured data

   APK_BYTES is read off the file itself, so the size on the page
   and the size in the schema can never drift apart. If the file is
   not there the page still builds, with the download marked as
   not currently available rather than a wrong number.
   ------------------------------------------------------------ */
const APK_FILE  = 'khurak-co.apk';
const apkPath   = path.join(ROOT, APK_FILE);
const apkThere  = fs.existsSync(apkPath);
const APK_BYTES = apkThere ? fs.statSync(apkPath).size : 0;
const APK_KB    = Math.round(APK_BYTES / 1024);
const APP_VER   = '1.0';

const appGraph = [
  {
    '@type': 'WebPage',
    '@id': SITE + '/app#webpage',
    url: SITE + '/app',
    name: 'Get the Khurak Co app for Android',
    description: `Download the Khurak Co Android app (APK) free from khurak.co: ` +
      `the weekly meal plan, the full cafe card and the order form in one app. ` +
      `${APK_KB} KB, Android 5.0 and newer.`,
    isPartOf: { '@id': SITE + '/#website' },
    about:    { '@id': SITE + '/#org' },
    publisher:{ '@id': SITE + '/#org' },
    inLanguage: 'en-PK',
    encoding: [{ '@type': 'MediaObject', encodingFormat: 'text/markdown',
                 contentUrl: SITE + '/app.md' }],
    breadcrumb: { '@id': SITE + '/app#breadcrumb' },
    mainEntity: { '@id': SITE + '/app#android' }
  },
  {
    '@type': 'BreadcrumbList',
    '@id': SITE + '/app#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Get the app', item: SITE + '/app' }
    ]
  },
  {
    '@type': 'MobileApplication',
    '@id': SITE + '/app#android',
    name: 'Khurak Co',
    applicationCategory: 'FoodAndDrinkApplication',
    operatingSystem: 'Android 5.0+',
    softwareVersion: APP_VER,
    fileSize: APK_KB + 'KB',
    installUrl: SITE + '/app',
    downloadUrl: SITE + '/' + APK_FILE,
    fileFormat: 'application/vnd.android.package-archive',
    permissions: 'android.permission.INTERNET, android.permission.ACCESS_NETWORK_STATE',
    availableOnDevice: 'Android phone or tablet',
    inLanguage: 'en-PK',
    publisher: { '@id': SITE + '/#org' },
    author:    { '@id': SITE + '/#org' },
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'PKR',
              availability: apkThere ? 'https://schema.org/InStock'
                                     : 'https://schema.org/OutOfStock' },
    featureList: [
      'The weekly meal-plan rotation',
      'The full cafe card with every price',
      'Build an order and send it on WhatsApp',
      'A basket that survives closing the app',
      'A page with our phone number when the signal drops'
    ]
  }
];
const appLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': appGraph }, null, 2);
let appPage = r('app.html');
const appBlock = '<!-- APPJSONLD:START -->\n<script type="application/ld+json">\n' +
  appLd + '\n</script>\n<!-- APPJSONLD:END -->';
if (appPage.includes('<!-- APPJSONLD:START -->')) {
  appPage = appPage.replace(/<!-- APPJSONLD:START -->[\s\S]*?<!-- APPJSONLD:END -->/, appBlock);
} else {
  appPage = appPage.replace('</head>', appBlock + '\n</head>');
}
/* the size and the version are written into the page's own words too, so
   there is only ever one number to change: the file's */
appPage = appPage.replace(/(<div><b>Version<\/b> )[^<]*(<\/div>)/, '$1' + APP_VER + '$2');
appPage = appPage.replace(/(<div><b>Size<\/b> )[^<]*(<\/div>)/, '$1' + APK_KB + ' KB$2');
appPage = appPage.replace(/(a 65 KB|a [0-9]+ KB) file that will not run/, 'a ' + APK_KB + ' KB file that will not run');
w('app.html', appPage);
console.log('Android app:', apkThere ? APK_BYTES + ' bytes (' + APK_KB + ' KB), version ' + APP_VER
                                     : 'APK FILE MISSING - page marked out of stock');

console.log('\nFAQ questions in schema:', faq.length);
console.log('Menu items in schema:', menuSections.reduce((n, s) => n + s.hasMenuItem.length, 0));

/* ============================================================
   5. mcp-server/data.json — what the MCP server answers from
   ============================================================ */
const mcpData = {
  generated: today,
  business: {
    name: 'Khurak Co',
    description: 'Daily lunch and dinner meal plans delivered in Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan, mainly to students of the four campuses in Nowshera, and to hostelites, working people, new mothers, families and companies. No minimum number of people.',
    url: SITE + '/',
    founded: '2008',
    sisterBrands: ['HFC Nowshera (Hot Fried Chicks)', 'Leaguer Cafe (est. 2019)'],
    /* The same list the JSON-LD publishes as sameAs: the profiles that
       confirm this is one real business across the web. */
    ...(SAME_AS.length ? { profiles: SAME_AS } : {})
  },
  contact: {
    phone: '+92 323 3338936',
    whatsapp: 'https://wa.me/923233338936',
    email: 'khwrkco@gmail.com',
    hours: '08:00-22:00, every day (Pakistan Standard Time)',
    areaServed: 'Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan',
    howToOrder: `Order at ${SITE}/order (plan, number of people, start date, delivery address), or send the same on WhatsApp, or call. One person is enough; there is no minimum. Payment is by bank transfer in advance; the order page shows the account details and an order reference. There is no card checkout and no customer account.`
  },
  delivery: { lunch: '12:30-14:30', dinner: '19:00-21:30',
    note: 'Ramzan and public holiday timings change and are announced before the month starts.' },
  androidApp: {
    available: apkThere,
    name: 'Khurak Co',
    packageName: 'co.khurak.app',
    version: APP_VER,
    fileSizeBytes: APK_BYTES,
    downloadUrl: SITE + '/' + APK_FILE,
    instructionsUrl: SITE + '/app',
    minAndroid: '5.0',
    distribution: 'Direct APK download from khurak.co; not on the Google Play Store.',
    permissions: ['android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE'],
    note: 'A web view around khurak.co itself, so the menu and the prices it shows are always live. No card payment, no account and no live order tracking. There is no iOS app: iPhone users add the site to the Home Screen from Safari.'
  },
  plans: [
    { id: 'lunch', name: 'Lunch only', price: PLANS.lunch.price, priceValue: priceNum(PLANS.lunch.price),
      currency: 'PKR', unit: PLANS.lunch.unit.trim(), includes: PLANS.lunch.note.replace(/·/g, '-'),
      mealsPerMonth: 30 },
    { id: 'full', name: 'Lunch and dinner', price: PLANS.full.price, priceValue: priceNum(PLANS.full.price),
      currency: 'PKR', unit: PLANS.full.unit.trim(), includes: PLANS.full.note.replace(/[·—]/g, '-'),
      mealsPerMonth: 60, offer: PLANS.full.offer + PLANS.full.offerRest }
  ],
  /* Present only while the plan has not started. An assistant reading
     this must not tell somebody they can start tomorrow. */
  ...(planAhead ? { planLaunch: {
    firstDelivery: planStart,
    status: 'taking bookings, not yet delivering',
    note: 'The meal plan has NOT started. The first batch is cooked on ' +
      planStartPretty + ' ' + planStart.slice(0, 4) + '. Bookings are open and a place ' +
      'can be held now, but no plan meal is delivered before that date and the order ' +
      'form refuses an earlier start. The cafe is a separate thing and is open today.'
  } } : {}),
  rotation: DAYS.map(d => ({
    day: d,
    lunch: (bySlot(d, 'lunch') || {}).name || null,
    dinner: (bySlot(d, 'dinner') || {}).name || null
  })),
  dishes: MENU.map(m => ({
    name: m.name, day: m.day, slot: m.slot,
    type: m.type === 'veg' ? 'veg' : 'chicken',
    description: m.desc, ingredients: m.ingredients,
    allergens: (m.contains || '').trim() || 'None listed',
    portion: m.portion
  })),
  cafe: {
    name: 'Leaguer Cafe',
    note: 'The cafe card from the same kitchen. Ordered item by item, with no minimum ' +
      'and no plan. Separate from the monthly meal plan above.',
    url: SITE + '/cafe',
    markdown: SITE + '/cafe.md',
    /* Deals, so an assistant quotes a real one or says there are none.
       Never an empty list dressed up as an offer. */
    deals: (DEALS.items || []).map(d => ({
      id: d.id,
      name: d.name,
      includes: d.what || [],
      price: d.price,
      wasPrice: d.was || null,
      saving: (d.was && d.was > d.price) ? d.was - d.price : null,
      availableUntil: d.until || null,
      currency: 'PKR'
    })),
    hours: { opens: String(CAFE.hours.from).padStart(2, '0') + ':00',
             closes: String(CAFE.hours.to).padStart(2, '0') + ':00',
             days: 'every day', timezone: 'Asia/Karachi' },
    minimumOrder: null,
    payment: 'Cash to the rider on delivery',
    /* Present only while something has run out. An assistant reading
       this must not offer these or take an order for one. */
    ...(soldOut.length ? { soldOutToday: soldOut } : {}),
    pictures: 'Every dish on the menu page carries a picture from the cafe\'s own menu ' +
      'artwork. It shows what the dish is, but it is not a photograph of the plate that ' +
      'will be delivered: treat it as a serving suggestion.',
    howToOrder: 'WhatsApp. Send people to https://wa.me/' + CAFE.phone.intl +
      ' rather than giving out a number to dial: the site does not print the digits, ' +
      'because an order in writing beats one remembered from a phone call.',
    whatsapp: 'https://wa.me/' + CAFE.phone.intl,
    phone: CAFE.phone.pretty,
    phoneNote: 'The line behind the WhatsApp link. It is the cafe\'s own and it is NOT ' +
      'the meal-plan number. Single cafe orders go to ' + CAFE.phone.pretty +
      '; the monthly meal plan goes to +92 323 3338936.',
    delivery: {
      free: CAFE.delivery.freeIn,
      elsewhere: { town: CAFE.delivery.town, min: CAFE.delivery.min, max: CAFE.delivery.max,
                   currency: 'PKR',
                   note: 'The exact charge depends on the area and is confirmed by phone before cooking.' }
    },
    currency: 'PKR',
    priceRange: { min: CAFE_LOW, max: CAFE_HIGH },
    counts: { sections: CAFE.sections.length, items: CAFE_ITEMS, pricePoints: CAFE_PRICES },
    sections: CAFE.sections.map(sec => ({
      id: sec.id, name: sec.name, note: sec.note || null,
      items: sec.items.map(i => i.v
        ? { name: i.n, options: i.v.map(v => ({ option: v.l, price: v.p })) }
        : { name: i.n, price: i.p })
    }))
  },
  counts: { dishes: MENU.length, vegetarian: vegCount, chicken: MENU.length - vegCount },
  allergenNotice: 'The kitchen is not allergen-free. Gluten, dairy, egg and soy are handled every day and traces cannot be ruled out in any dish. Anyone with a diagnosed allergy must speak to the kitchen before starting a plan.'
};
w('mcp-server/data.json', JSON.stringify(mcpData, null, 2) + '\n');

/* ============================================================
   6. .well-known/mcp/server-card.json  (SEP-1649)
   ============================================================ */
const toolCard = [
  ['get_plans', 'Get meal plans and prices', 'The monthly meal plans Khurak Co sells, with prices in PKR per person per month, what each includes, and the delivery windows. Open to anyone - students, individuals, families and companies - with no minimum number of people.'],
  ['get_weekly_rotation', 'Get the seven-day rotation', 'The fixed weekly menu: which dish is served at lunch and at dinner on each day of the week.'],
  ['list_dishes', 'List or filter dishes', 'Every dish on the rotation with its ingredients, listed allergens and portion size. Filter by day, by meal or by vegetarian/chicken.'],
  ['search_dishes', 'Search dishes', 'Search the dishes by name, ingredient or allergen.'],
  ['get_contact', 'Get contact details', 'Phone, WhatsApp, email, opening hours, service area and how to place an order.']
];
const inputSchemas = {
  get_plans: { type: 'object', properties: {}, additionalProperties: false },
  get_weekly_rotation: { type: 'object', properties: {}, additionalProperties: false },
  list_dishes: { type: 'object', properties: {
      day: { type: 'string', description: 'Day of the week. Leave out for all days.', enum: DAYS },
      slot: { type: 'string', description: 'Which meal.', enum: ['lunch', 'dinner'] },
      type: { type: 'string', description: 'Vegetarian or chicken.', enum: ['veg', 'chicken'] }
    }, additionalProperties: false },
  search_dishes: { type: 'object', properties: {
      query: { type: 'string', description: 'Word or phrase to look for, e.g. "chicken", "dairy", "rice".' }
    }, required: ['query'], additionalProperties: false },
  get_contact: { type: 'object', properties: {}, additionalProperties: false }
};
w('.well-known/mcp/server-card.json', JSON.stringify({
  $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
  version: '1.0',
  protocolVersion: '2025-06-18',
  serverInfo: { name: 'khurak-co', title: 'Khurak Co', version: '1.0.0' },
  description: 'Read-only lookup for Khurak Co: the monthly meal plans and their prices, the fixed seven-day rotation, every dish with its ingredients and listed allergens, and how to place an order. Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan.',
  iconUrl: SITE + '/logo-mark.svg',
  documentationUrl: SITE + '/llms.txt',
  transport: { type: 'streamable-http', endpoint: '/mcp' },
  capabilities: { tools: { listChanged: false } },
  instructions: 'Read-only. This server reports published information and cannot take an order, change one or take payment. Send people to https://wa.me/923233338936 or +92 323 3338936 to order. Quote prices only as this server reports them, in PKR per person per month. The kitchen is not allergen-free: gluten, dairy, egg and soy are handled every day and traces cannot be ruled out in any dish, so never present the allergen lists as a guarantee.',
  tools: toolCard.map(([name, title, description]) => ({
    name, title, description, inputSchema: inputSchemas[name]
  })),
  _meta: {
    'co.khurak/readOnly': true,
    'co.khurak/authentication': 'none',
    'co.khurak/rateLimit': 'Fair use. Please cache for an hour; the menu changes rarely.',
    'co.khurak/contact': 'khwrkco@gmail.com'
  }
}, null, 2) + '\n');

/* ============================================================
   7. Cache busting
   ============================================================
   styles.css, nav.js and menu.js are cached by visitors' phones
   for a week. Their file names never change, so a phone has no
   way to know a new version exists and keeps showing the old
   site for days.

   So every page links to them with a short code made from the
   file's own contents, e.g. styles.css?v=a1b2c3d4. Change the
   file and the code changes, so the phone fetches it at once.
   Change nothing and the code stays, so it stays cached.

   This runs last, after everything else has been written.
   ============================================================ */
const crypto = require('crypto');
const ASSETS = ['styles.css', 'nav.js', 'menu.js', 'cafe-menu.js', 'cafe-photos.js', 'app.js', 'order.js', 'offer.js', 'cafe.js', 'deals.js'];
const PAGES  = ['index.html', 'about.html', 'contact.html', 'terms.html', 'order.html', 'cafe.html', 'app.html'];

const stamp = {};
ASSETS.forEach(function (a) {
  stamp[a] = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, a))).digest('hex').slice(0, 8);
});

PAGES.forEach(function (page) {
  const file = path.join(ROOT, page);
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  ASSETS.forEach(function (a) {
    // matches href="styles.css", href="styles.css?v=old", src="nav.js", ...
    const re = new RegExp('((?:href|src)=")' + a.replace('.', '\\.') + '(?:\\?v=[0-9a-f]+)?(")', 'g');
    html = html.replace(re, '$1' + a + '?v=' + stamp[a] + '$2');
  });
  if (html !== before) { fs.writeFileSync(file, html); console.log('stamped', page); }
});
console.log('asset versions:', JSON.stringify(stamp));
