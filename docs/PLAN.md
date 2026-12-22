# ChairThread landing page: build plan

Status: **approved, build chalu** | Date: 2026-12-21 | Progress: [TRACKER.md](TRACKER.md) | Proof: [RESEARCH.md](RESEARCH.md)

## 1. Goal

Barbershop owner (US) page khole, 10 second ma samje ke "maru potanu booking website, admin panel ane staff app male che", scroll karto rahe, ane **Book a demo** kare.

**Nam:** ChairThread (working name, admin mathi badlay). "Chair" = shop ni kharshi, "Thread" = page no connecting element. Domain kharidta pehla trademark check karvo.

**Positioning:** Your own shop online. Not a listing in someone else's marketplace.

**Hero copy (draft):**
- H1: *Your barbershop, under your own name.*
- Sub: *A booking website, a front-desk panel and a phone app for your barbers, set up for your shop. No marketplace listing, no fee for new clients.*
- Buttons: *Book a demo* / *Follow a booking*

## 2. Signature idea: "One booking, all day"

Page par **ek j** yaadgar vastu: ek appointment ticket (dhaaro *Jordan, skin fade, 2:30 PM, $35*) ek barber-pole-stripe vali line par scroll sathe niche jaay che. Darek section ma e **navu roop** le che:

```
 type shop name + tap a time  ->  ticket janme
            |
 client website  ->  admin calendar  ->  barber no app  ->  invoice + tip
            |                                                   |
 footer: receipt print thay, "Your shop is next"  <-  reports chart ma $35 umeray
```

Sathe be vastu:
- **Divas pasar thay:** 9:00 AM (ujlu) thi 9:00 PM (navy). Section na time ticket no j time che.
- **Visitor ni potani shop:** hero ma shop nu nam lakhe ane accent color pasand kare, etle badha mockups, ticket ane receipt ma **tenu nam** dekhay. Data browser ma j rahe; form submit kare to j server par jaay.

Aa mate mockups **HTML/SVG** ma banavishu (screenshot nahi): sharp, halka, animate thai shake. Real screenshots ni gallery pan hase jethi "aa sachu product che" e dekhay.

## 3. Page, top thi footer

| # | Time | Section | Su dekhay | Interaction / motion |
|---|---|---|---|---|
| 0 | | Nav | logo, Website, Admin, App, Pricing, FAQ, Book a demo | scroll par compact |
| 1 | 9:00 | Hero | H1, shop-name input, 3D tilt ma laptop + 2 phones | name live badlay; pointer par parallax; slot tap thi ticket bane (page no **ek** moto orchestrated moment) |
| 2 | 9:15 | Takleef | "Your shop in a crowd" vs "your own front door" | scroll par aaju-baaju ni listings hati jaay, tari shop rahe |
| 3 | 10:00 | Client website + booking | service, barber, time, confirm, booking tracking | pinned phone (desktop); visitor pote steps click kari shake |
| 4 | 11:30 | Admin calendar | barber wise columns, breaks, closures | booking par tap, pachi navo time ke barber tap (product ma drag nathi, etle page par pan nahi) |
| 5 | 1:00 | Staff app | Home, Calendar, POS, Reports, fingerprint lock | tabs; "lights off" toggle thi section dark; phone 3D tilt |
| 6 | 2:30 | Checkout | services, tip, tax, payment method record | 15% tip tap; total badlay; receipt print thay |
| 7 | 6:00 | Reports + team | revenue, tips, staff, roles | chart bharay; permission switch off karo to menu item gayab (real feature) |
| 8 | 7:00 | Badhu included + screenshots | SEO admin, gallery, testimonials, follow-up email, products | bento grid + swipe gallery |
| 9 | | Amari service | branding, data entry, domain/hosting, training, support | 4 steps (sachi sequence) |
| 10 | | Pricing | 3 plans USD + cost calculator | barbers slider, "what you pay today" |
| 11 | | FAQ | payments, SMS, iPhone, locations, data, cancel | accordion, honest javab |
| 12 | 9:00 PM | Demo form | receipt par visitor ni shop | success par receipt "stamp" |
| 13 | | Footer | moto wordmark, contact, privacy, terms | stripe line ahi puri thay |

**Kyay pan nahi:** banavti testimonials, banavta numbers, push notification animation, card payment screen (product ma nathi).

## 4. Design system

| Token | Hex | Vapar |
|---|---|---|
| Ink navy | `#101B2D` | dark sections, text |
| Porcelain | `#F3F5F4` | light background |
| Brass | `#C69A45` | khali primary action (app na gold sathe mele). Light background par text tarike nahi (contrast ochho) |
| Pole red | `#C63D32` | thread stripe, nani highlights |
| Pole blue | `#2456A6` | thread stripe, links |

- **Font:** Archivo variable (ek j family). Headlines heavy ane width badli ne "shop signage" feel; body normal width. Self-hosted, Latin subset.
- **Icons:** Phosphor (MIT) + 6 custom barber icons (clipper, comb, razor, chair, pole, receipt), inline SVG.
- **3D:** (a) CSS `perspective` thi device tilt ane layers, (b) Blender ma render karela 3-4 props (clipper, comb, token) transparent WebP, parallax ma. **v1 ma WebGL / Three.js nahi**, speed mate. App no practice 3D pole nathi vaparta.
- **Copy:** English (US), sentence case, saral shabdo, `$`.

## 5. Motion rules

1. Darek animation nu kaam hovu joiye: batave, samjave ke confirm kare.
2. Khali `transform` ane `opacity`.
3. GSAP + ScrollTrigger (pinned sections ane thread), Lenis (khali desktop mouse par), simple reveals mate CSS.
4. Desktop par vadhu ma vadhu 3 pinned sections. **Phone par pinning ke scroll hijack nahi.**
5. `prefers-reduced-motion`: puru page static ane puru vanchay evu.
6. JS fail thay to pan badho content dekhay.
7. Offscreen animation pause.

## 6. Responsive

Test widths: 360, 390, 430, 768, 1024, 1280, 1440, 1920, ane phone landscape.

| | Desktop | Phone |
|---|---|---|
| Thread | vachche thi vaankto, ticket sathe | left edge par patli line; ticket darek section ma inline |
| Calendar | tap, tap | tap, tap |
| Hero devices | 3 devices, pointer parallax | 1 phone, halki tilt |
| Hover effects | che | tap states |

## 7. Speed budget (hard requirement)

| Metric | Target |
|---|---|
| LCP (mid-range phone, 4G) | 2.0s thi ochhu |
| INP | 200ms thi ochhu |
| CLS | 0.05 thi ochhu |
| JS (public page, gzip) | 120 KB sudhi |
| CSS / fonts | 40 KB / 100 KB sudhi |
| First load / puru page | 600 KB / 2 MB sudhi |
| Lighthouse mobile | Performance 90+, Accessibility/SEO/Best practices 95+ |
| Scroll | Samsung phone par lag vagar |

Kevi rite: server-rendered HTML + page cache, images WebP/AVIF sathe width/height, niche na sections lazy, preloader screen nahi, third-party scripts nahi (analytics optional). Darek phase na ante measure karvanu.

## 8. Pricing (maru suchan, client confirm kare)

| Plan | Setup | Monthly | Su male |
|---|---|---|---|
| Website | $499 | $49 | booking website + admin panel |
| Website + App (highlight) | $999 | $79 | upar nu + staff app |
| Custom | from $2,499 | from $129 | custom design, SEO, extra kaam |

Flat price, barber dith extra charge nahi.

**Sachi hakikat:** "sastu" hamesha nathi. 3 varsh no kharch, Booksy na published price sathe: Website + App plan **5 ke vadhu barbers** par sasto pade, Website plan **3+** par. Nani shop mate apne "potanu brand + website" vechiye, savings nahi. Agency na website-only bhav karta aa ghanu ochhu che.

**Calculator:** visitor potano haal no monthly kharch nakhe; e j number sathe 3 varsh ni sarkhamni. Competitor nu nam nahi, ane apne monghu hoie to pan sachu batave. Admin mathi band thai shake.

## 9. Admin panel (dynamic)

Laravel + Filament admin, `/admin` par.

| Screen | Su badli shakay |
|---|---|
| Settings | nam, logo, colors, email, phone, WhatsApp, buttons na label/link, socials, SEO title/description/share image |
| Switches | iPhone: *Available / Coming soon / Hidden*; pricing show/hide; calculator; testimonials; founding offer |
| Sections | heading, text, order, show/hide |
| Features, Services, FAQs | add, edit, delete, order |
| Plans | prices, features list, highlight |
| Media | screenshots upload (auto WebP, alt text) |
| Leads | demo requests, status (New, Contacted, Won, Lost), CSV export, email alert |
| Legal pages | privacy, terms |

Animation ane layout admin mathi nahi badlay (e code che). Contact details khali hoy to te button page par dekhay j nahi. Default button: **Book a demo** form, je leads ma save thay; client pachi bijo rasto kahe to admin mathi badlay.

**iPhone:** page par include thase. iOS build haju verify nathi, etle koi client paisa aape te pehla build taiyar karvo, ke switch ne "Coming soon" karvo.

## 10. Tech

```
Laravel 13 (PHP 8.3+)   Blade pages, lead form (validation, rate limit, honeypot)
Filament 5              admin panel
SQLite                  content + leads (halku, backup sehlu)
Vite, saadu CSS         CSS/JS build (public page mate Tailwind ni jarur nahi)
GSAP, ScrollTrigger, Lenis
Herd                    local: chairthread.test
```

Hosting par PHP 8.3 na hoy to Laravel 12 (PHP 8.2) vaparishu. Phase 1 ma check.

**Skills:** RESEARCH.md section 6 na rules vaparishu. Official GSAP ane frontend-design skill install karvi hoy to tu kahe tyare.

## 11. Screenshots ane client nu nam nahi

1. Web project ane lab app ni **navi copy** banavvani; original ne hath nahi.
2. Fake data: shop "Your Barbershop", fake staff/clients, 555-01xx phones, `example.com` emails, navo logo, stock ke generated photos.
3. Copy ma "GST" ne "Sales tax".
4. script thi public output ma client shop nu nam ane owners na nam search (0 aavva joiye), pachi darek image aankh thi check.

## 12. Product readiness (page je vachan aape te product ma hovu joiye)

Aa landing page nu kaam nathi, pan bija client ne vechta pehla joiye:

| Priority | Item |
|---|---|
| **Turant** | Follow-up email dar minute schedule che ane "sent" flag nathi. Server par cron chalu hoy to customers ne ek j email vaaramvaar jaay. Live server check karvo |
| High | `/mail`, `/cache-clear`, `/storage-link` public routes band karva |
| High | Email subject, logo, crest, colors ma juni shop nu branding setting thi aave |
| High | "GST" ne "Sales tax" |
| Sale pehla | iPhone build + Apple Developer account |
| Sale pehla | App distribution: **suchan** ek j app + "shop code" login (ghana accounts ane rejection thi bachay). App ma code change joiye |
| Sale pehla | Navi shop setup karvani repeatable process (har shop nu alag install) |
| Pachi | Online payment, SMS reminder, push (market ma common che) |

## 13. Phases

Darek phase pachi tu phone ane laptop par joi ne OK aape, pachi agal.

| Phase | Kaam | "Done" kyare |
|---|---|---|
| 1. Foundation | Laravel + Filament + Vite, git init, tokens, font, icons, Herd site | khali page ane admin login chale |
| 2. Demo brand + screenshots | section 11 | brand check 0, screenshots folder taiyar |
| 3. Static page | badha 14 sections, responsive, animation vagar | badha widths par saru dekhay; copy approve |
| 4. Admin + dynamic | models, Filament screens, seed content, lead form | admin ma badlo te page par dekhay; test lead aave |
| 5. Signature | hero personalization, thread + ticket, divas no light change | phone par smooth; reduced-motion chale |
| 6. Interactions | booking demo, calendar reschedule, app tabs, checkout, permissions, calculator | mouse, touch, keyboard trane thi chale |
| 7. 3D + polish | Blender props, micro-interactions, icons | budget andar |
| 8. QA | speed, accessibility, cross-browser, real phone, tests | section 7 na targets pass |
| 9. Client review | nam, price, contact, services | client na javab admin ma |
| 10. Launch | domain, hosting, email (SMTP), backup, sitemap, analytics | live ane lead email male |

## 14. Tari requirement kya che

| Te kahyu | Plan ma |
|---|---|
| Million dollar look, best UI/UX | 2, 4 |
| Scroll par wow, interactive animations | 3, 5 |
| 3D effects, icons | 4 |
| Ek connecting element | 2 |
| Responsive | 6 |
| Fast, smooth | 7 |
| Dollars | 8 |
| Admin, dynamic | 9 |
| iPhone include | 9 |
| Client nu nam nahi | 11 |
| Tracking file | TRACKER.md |

## 15. Pachi client ne puchvanu

Nam, prices, kai services kharekhar aapso, contact (email, phone, WhatsApp), domain, hosting, founding-shop offer joiye ke nahi.
