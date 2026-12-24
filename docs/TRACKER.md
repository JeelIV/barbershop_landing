# Tracker

Plan: [PLAN.md](PLAN.md) | Research: [RESEARCH.md](RESEARCH.md)

Legend: `[x]` done, `[~]` chalu, `[ ]` baki, `[!]` atkyu / dhyan aapo.
Niyam: kaam puru thay ane check thay pachi j `[x]`. Darek session na ante "Log" ma ek line.

**Current:** Phase 1, 3, 4, 5, 6 nu kaam thayu. Tari review ni rah. Pachi Phase 2 (real screenshots) ane 7 (3D props).

## Phase 0: Research + plan
- [x] Banne projects ni tapas (read-only)
- [x] Research (market, pricing, design, motion, skills, Apple niyam)
- [x] PLAN.md, RESEARCH.md, TRACKER.md
- [x] Plan approval

## Phase 1: Foundation
- [x] Laravel 13 + Filament 5 + SQLite + Vite (saadu CSS)
- [ ] `git init` (tu karis, jyare tane thik lage)
- [x] Herd site `chairthread.test`
- [x] Color tokens, Archivo font, icons (inline SVG)
- [ ] Hosting nu PHP version jaanvu

## Phase 2: Demo brand + screenshots
- [ ] Web ni copy, fake data, navo logo
- [ ] App ni copy, fake brand, build
- [ ] Web screenshots: home, booking steps, tracking, dashboard, calendar, invoice, reports
- [ ] App screenshots: home, calendar, appointments, POS, reports, lock, dark
- [ ] Brand check script + aankh thi check

## Phase 3: Static page (responsive)
- [x] Nav, Hero, Takleef
- [x] Website + booking, Admin calendar, Staff app
- [x] Checkout, Reports + team
- [x] Included + gallery, Services
- [x] Pricing, FAQ, Demo form, Footer
- [ ] English copy review (tu / client)
- [x] Widths check (Chrome): 360 thi 1920 ane phone landscape, scroll karta aadu scroll nathi. Real device baki (Phase 8)

## Phase 4: Admin + dynamic
- [x] Settings + switches
- [x] Sections, Features, Services, Plans, FAQs, Testimonials
- [x] Media upload (WebP, alt)
- [x] Lead form (validation, rate limit, honeypot, consent)
- [x] Leads screen, email alert, CSV
- [x] Content cache, admin save par clear
- [x] Privacy, Terms
- [x] Tests

## Phase 5: Signature
- [x] Shop name + accent color personalization
- [x] Thread line + ticket journey
- [x] Morning thi night light change
- [x] Reduced motion + no-JS fallback

## Phase 6: Interactions
- [x] Booking demo
- [x] Calendar reschedule (tap, tap)
- [x] App tabs + lights-off
- [x] Checkout + receipt
- [x] Permission switch + charts
- [x] Cost calculator

## Phase 7: 3D + polish
- [ ] Blender props render
- [x] Parallax, tilt, micro-interactions

## Phase 8: QA
- [x] Speed budget (PLAN section 7)
- [~] Accessibility: Lighthouse 100; keyboard ane screen reader haath thi check baki
- [~] Chrome thayu; Safari, Firefox, Edge baki
- [ ] Real Android phone, iPhone
- [ ] Brand check fari (screenshots umerya pachi; page text nu test pass che)

## Phase 9: Client review
- [ ] Nam + trademark check + domain
- [ ] Prices
- [ ] Services list
- [ ] Contact details + button

## Phase 10: Launch
- [ ] Hosting deploy, SSL, SMTP
- [ ] Backup, sitemap, analytics
- [ ] Live test lead

## Launch pehla page par
- [ ] Privacy ane Terms draft che, vanchi ne sudharva
- [ ] SMTP settings + "Send new demo requests to" email
- [ ] Contact details (khali che, etle dekhata nathi)

## Product readiness (bija client ne vechta pehla)
- [!] Follow-up email dar minute schedule, "sent" flag nathi: live server par cron check karvo
- [ ] Public `/mail`, `/cache-clear`, `/storage-link` routes band
- [ ] Branding settings thi (email subject, logo, colors, app crest)
- [ ] "GST" ne "Sales tax"
- [ ] iOS build + Apple Developer account (tya sudhi switch ma "Coming soon" no option che)
- [ ] App distribution nirnay (shop code vs har shop nu account)
- [ ] Navi shop setup process

## Decisions
| Date | Decision |
|---|---|
| 2026-12-21 | Currency USD |
| 2026-12-21 | Admin panel joiye; badlay evi vastu dynamic |
| 2026-12-21 | iPhone page par include |
| 2026-12-21 | App no practice 3D pole nahi vapravo |
| 2026-12-21 | Button/contact client ne puchi ne pachi |
| 2026-12-21 | Plan approve. Nam ChairThread, Laravel + Filament, suggested pricing (client confirm baki) |
| 2026-12-21 | Git haal nahi; user pote push karse |
| 2026-12-21 | Calendar ma drag nahi (product ma nathi), tap thi reschedule |
| 2026-12-21 | 3D: haal CSS 3D; Blender props Phase 7 ma |

## Log
- 2026-12-21: Research ane plan taiyar. Koi code nathi lakhyu; juna projects ma kai badlyu nathi.
- 2026-12-21: Page, admin, lead form, animations banavya. 23 tests pass. Lighthouse (local, Herd toolbar block): mobile 100 / desktop 100 performance, 168 KB, CLS 0.
- 2026-12-21: 961/1024 par aadu scroll ane hero na nana phones ma kapatu lakhan thik karyu. 23 tests pass, Lighthouse mobile 99 / desktop 100.
- 2026-12-21: Feedback: V1 sadho lage che. Award sites kholi research karyo; journey concept [DESIGN-V2.md](DESIGN-V2.md) ma, approval baki. Code ma kai badlyu nathi.
- 2026-12-21: V1 backup lai ne V2 (real-time Three.js journey) main page par banavyu. Feedback: concept saro, pan 3D cartoon jevu lage che; visually outstanding thay to j aa concept aagad. Badha devices par no lag joi ae.
- 2026-12-21: Photoreal test (Blender Cycles + Poly Haven CC0 models, free): [desktop](proof/photoreal-desktop.jpg), [mobile](proof/photoreal-mobile.jpg). Real footage options: [sheet](proof/real-footage-options.jpg). Approval baki; website ma haju lagavyu nathi. Juno V1 show mate `~/Documents/barbershop_landing_v1_show` thi port 8100 par.
- 2026-12-21: Client ne journey concept gamyo. Photoreal kaam band. Website, admin ane app no code vanchi flows lakhya: [PRODUCT-FLOWS.md](PRODUCT-FLOWS.md). Journey plan discuss chalu; build baki.
- 2026-12-21: Journey storyboard taiyar: [STORYBOARD.md](STORYBOARD.md), approval baki (user + client). Build nathi kari.
- 2026-12-21: Storyboard approve. Page fari banavyu: 24 stops (problems, turn, customer, bookings, barber, checkout, owner), text have vastu ne line thi point kare che, jump bar, product screens interactive. Follow-up email hide karyu. 25 tests pass; browser ma 360px thi 1920px joyu; asli phone par check baki. Aagla version no backup: `~/Documents/barbershop_landing_backup_v2_2026-12-21`.
- 2026-12-21: Feedback: shuru na problems ochha ane ajanya, mobile par demo aakhu screen roke che, saru samjatu nathi ke su vechiye chiye. Sudharyu: pehli screen par seedhu product, 6 problems, potana number valu calculator, 4 products, darek label par konu screen ane kayo problem fix thay, booking 7 ne badle 4 steps, Before vs After table, mobile par upar shop ane niche khali jaruri screen. 27 tests pass; browser ma 360x640 thi 1920x1080 ane landscape joyu; asli phone par check baki. Aagla version no backup: `~/Documents/barbershop_landing_backup_v3_2026-12-21`.
- 2026-12-21: Feedback: scroll ma kyarek point kudi jay, kyarek kai na thay; up/down key joie. Sudharyu: ek scroll/swipe/key = ek point (`resources/js/steps.js`). Simulated wheel, trackpad, keyboard ane touch ma tested; asli trackpad ane phone par check baki.
- 2026-12-22: Feedback: journey nu 3D haju sundar joie. Sudharyu: manso navi rite (chehro, vaal, haath, kapda; `resources/js/world/people.js`), room ma panelling, kamaan vali baari ane tadko, divaal na lamp, neon, rug, arisa, naram padchhayo (`decor.js`), andharu dim layer halvu, bahar phool, bulb ni mala, biju jhaad. 27 tests pass, scroll checks pass; CPU 4x/6x dhimu karine median 17ms. Asli phone par check baki.
- 2026-12-22: Feedback: haju vadhare sudharo joie. Internet research pachhi umeryu: khuna ma naram padchhayo ane color grade (`resources/js/world/look.js`, khali computer par), floor/divaal/lakda ma texture, eent ni divaal, shuru ma camera fly-in, point vachche camera crane movement. Glow wali bhari pass try kari ne kadhi (atakto hato). 27 tests ane scroll checks pass. Desktop par effects thi thodo bhaar vadhe che; dhimi machine par aene jate bandh thay che. Asli phone ane asli laptop par check baki.
- 2026-12-22: Navi changes pehla aakha code no backup: `~/Documents/barbershop_landing_backup_v4_2026-12-22` (3D sudhara vala, commit nathi thayela pan andar che).
- 2026-12-22: Client feedback: scroll bahu lambu, dareak part video jem jate chale (camera, voice, music), customer ghare thi book kare, text card ni jagya e After Effects jevu, problems tunka. Vigatvar plan: [VIDEO_PLAN.md](VIDEO_PLAN.md). Approval baki, code nathi lakhyo.
- 2026-12-22: Plan approve. Tabakko 1a: 'phone ringing' shot video jevo (camera cuts, barber phone taraf jove, text animation, AI voice, music, effects), hero par 'Watch it with sound'. Code: `resources/js/film/`, sound tools: `tools/audio/` (license ni vigat tya). 27 tests ane scroll checks pass; asli phone par ane kaan thi audio check baki.
- 2026-12-23: Tabakko 1b: 6 problems have 2 video ma (4 + 2), slips no lost-slip scene sathe, calculator niche na page ma. Feedback: text ane audio thi problem saaf samjati nathi. Sudharyu: saada vakya (migrations `2026_12_22_*`, `2026_12_23_*`), problem nu naam, 3 vakya voice sathe ane ant sudhi, "What it costs you" card, voice screen na j words bole, music dhimu. Dareak vakya puru dekhaya pachhi 3s+ rahe (pehla 0.8–1.7s). 27 tests, scroll/keyboard/touch, sound, no-3D ane film chhodvana checks pass. Video lambi thai: pehli ~51s, biji ~38s. Kaan thi audio ane asli phone par check baki.
- 2026-12-23: Feedback: pachha upar javay tyare video farithi puro vage ane rah jovi pade; khali video jevu lage, website jevu nahi. Umeryu: ek scroll = agli problem; joyeli problem puri dekhay (replay nahi); naam vala tabs + Pause/Replay; Yes/No ("N of 6", demo form ma lakhai jay, browser ma yaad rahe); "See the fix" + "Back". Sathe juno bug sudharyo: film mathi be point jaldi kudta camera vachche atki jato ane text na dekhato. Chrome ma 1440 thi 360px, tablet, landscape joyu; chapter, tap, scroll, sound, no-3D ane speed checks pass; 27 tests pass. No-3D / reduced-motion vala ne tabs ane Yes/No nathi dekhata. Kaan thi audio ane asli phone par check baki.
- 2026-12-23: Problems vala video ok (user). Tabakka 2 (Jordan ghare thi book kare) no plan lakhyo: [VIDEO_PLAN_2.md](VIDEO_PLAN_2.md). Approval baki, code nathi lakhyo.
- 2026-12-23: Tabakko 2a (khali dekhav, text/voice vagar): raat ni bandh shop, upar thi aakhu city, ek garam bari, Jordan sofa par phone sathe, khabha pachhal thi phone, ane soneri dori pachhi shop sudhi. Code: `world/city.js`, `world/home.js`, `film/scenes/home.js`; preview `/preview` (local j). Website no customer bhag haju juno j che. Plan thi farak: phone table par thi nahi, khola mathi uthe che; 5 ne badle 6 chitra. Speed: 4x dhima phone (Chrome) ane retina laptop par 95% frame 17ms; laptop na najik na shots mate khuna-shadow no ghero maryadit karyo. 27 tests, chapter ane scroll checks pass. Aagla code no backup: `~/Documents/barbershop_landing_backup_v5_2026-12-23`. Asli phone par check baki.
- 2026-12-23: Tabakko 2b ane 2c: customer bhag have ek video, 4 tabs (At home, Your website, Pick a time, Booked), voice, music, lila "This fixes" card. Phone ni screen video pote chalave che ane visitor tap kare to video thobhe ane screen emni thay. "See the fix" links sacha tab par jay. Booking have raat na 9 vage, calendar bije divse 9 vage. Code: `film/scenes/{jordan,site,time,booked}.js`, `story.js`, `screens.js`, migration `2026_12_23_100000`. Sathe be bug sudharya: phone par tap karta screen khasi jati hati; scroll bar thodu khenchi ne muko to camera atki jato ane text na aavto. 28 tests; scroll 41/41; chapters 0 fail; customer video na click checks desktop ane phone size par pass; 1440x900, 1280x640, 1024x768, 768x1024, 390x844, 360x640, 844x390, reduced-motion ane no-3D joya; 4x dhima phone (Chrome) par aakhi video ma median 17ms. Asli phone ane kaan thi audio check baki.
- 2026-12-23: Tabakko 3: front desk (Your calendar, Confirm), barber ane checkout (The app, Next up, Cut done, Checkout, Invoice) ane owner + ending (Today’s money, Permissions, Your shop, The end) have video chhe, customer vala jem (tabs, voice, music, visitor tap kare to video thobhe). Text badha screen par voice jetlu j. Sathe fix thayela bug: ubha phone par Confirm button dekhatu nahotu; niche thi upar aavta chhelli video farithi chalti; "Your shop" na labels lakhan par chadhta; "reduce motion" ma chhellu card niche na section thi dhankatu. Code: `resources/js/film/scenes/{desk,barber,checkout,owner}.js`, migration `2026_12_23_200000`. Aagla code no backup: `~/Documents/barbershop_landing_backup_v6_2026-12-23`.
- 2026-12-23: Client: owner na aankda wall na board par nahi, pan owner login ma (computer ane mobile app) batavva. Have: admin login → Reports (Total Revenue, Total Appointment, Total Tips, revenue by barber) → mobile app (amount "Show amount" sudhi chhupayelu); Permissions e j computer par. Wall na board par have shop no services price list. Line badli: "On your computer or your phone: ..." (migration `2026_12_23_300000`, voice farithi banavyo). Asli app/admin na labels vaparya; sample data lakhelu chhe.
- 2026-12-23: Pehli vaar aavela visitor jem test (computer 1440, phone 390): price sudhi 29 scroll (computer), 34 (phone); 6 video ma 23 bhag, kul ~4 min 10s; "Meet ChairThread" ~75s pachhi; phone header ma Pricing link nathi; pehli screen par scroll no ishaaro nathi. Suggestion: ek scroll = ek aakhi video, videos ~1.5 min, price ek tap door. Approval baki, code nathi badlyu.
- 2026-12-23: Suggestion approve (ek scroll = ek video, tunka videos, price ek tap door). Sudharyu: chapters jate agal vadhe, tab thi game te bhag; upar aavta joyelu replay nahi. Videos ~4 min 10s thi ~2 min 10s (28, 23, 27, 10, 20, 22s); target ~1.5 min hatu, problem vanchva mate thoda vadhare rakhya. Dar problem na Yes/No ane "See the fix" button ni jagya e video na ant ma checklist (pehli video: 4 problem + "See how it’s fixed"; biji: 2 problem, "Meet ChairThread" par). "Next up" bhag "The app" ma bhelvyo (admin ma section chhupayelo chhe). Text tunka (migration `2026_12_23_400000`, voice farithi). Phone header ma Pricing, parts bar ma "Skip to price", pehli screen par "Swipe up / Scroll to watch". Videos pachhi nikalva 7 gesture (pehla price sudhi 29/34; have 12/17, ke 1 tap). Sathe sudharyu: website bhag par hint ni jagya e "true" lakhatu. Code: `director.js`, `words.js`, `scenes/*`, `steps.js`, `story.js`. 31 tests; browser ma 360x640 thi 1440x900 ane landscape; tap, sound, speed (computer ane 4x dhimo phone, median 17ms), reduced-motion, no-3D joya. Aagla code no backup: `~/Documents/barbershop_landing_backup_v7_2026-12-23`. Asli phone ane kaan thi audio check baki.
- 2026-12-23: Feedback: problem vala videos ni pacing ane avaaz fast; pehli screen nu lakhan samjatu nathi. Sudharyu: problem videos pacha approve thayela roop ma (vakya puraa, 3je vakya "cost" pan bolay, ek problem ~11s; turn "There is a simpler way..." thi sharu), avaaz badhe thodo dhimo (0.94 → 0.9) ane badha clips farithi banavya. Baki videos na tunka bhag ma ~1s vadharyu. Videos: 54, 40, 31, 13, 23, 25s (kul ~3 min 5s; "ek scroll = ek video" em j). Hero: "A booking website and app for your barbershop." + saadu lakhan, button "Watch how it works" (migration `2026_12_23_500000`; `2026_12_23_400000` mathi problem vali lines kaadhi). Nani/nichi screen mate "Meet ChairThread" screen gothvi. 31 tests; scroll, tap, sound, voice checks pass; 360x640 thi 1440x900 joyu. Aagla code no backup: `~/Documents/barbershop_landing_backup_v8_2026-12-23`. Asli phone ane kaan thi audio check baki.
- 2026-12-23: Request: video puri thay tyare "scroll karo" no animated popup, pehli screen par sound button, ane aakha page no time + research. Sudharyu: video puri thay etle popup (computer par mouse, phone par aangli no animation; dabavo to agli video; phone par tabs ni jagya e, juni joyeli video par nahi); hero ma "Turn sound on" / "Sound off" button (tap pachhi scroll kare to avaaz sathe chale, ek nano avaaz confirm kare). 31 tests; popup + sound end-to-end test computer ane phone par pass; 360x640 thi 1440x900 joyu. Time: hero ~10s + 6 videos 3m05s + niche nu page 672 shabd (puru vanche to ~2m50s); "Meet ChairThread" ~1m35s pachhi aave chhe. Suggestion (approval baki, code nathi badlyu): solution pehli 20-30s ma, "video 1 of 6 + lambai", problems ghataadva (speed nahi), skip button, analytics thi kya chhodi jay chhe e mapvu.
- 2026-12-23: Problems ghataadva na badle 6 e rakhi ne navi tunki script (user approve): dareak problem 2 vakya (su thay chhe → su jay chhe), screen par e j je bolay; avaaz speed ane vakya vachche no aaram em j. Problem videos 70s → 48s; video 1 54 → 39s, video 2 40 → 33s; badha videos ~2 min 43s; "Meet ChairThread" ~1 min 12s par. Migration `2026_12_23_600000` (admin ma edit karel problem ne nathi adti), seeder, voice (6 clips), scene timing. 31 tests; scroll, popup, sound checks pass; computer ane phone screenshots joya. Aagla code no backup: `~/Documents/barbershop_landing_backup_v9_2026-12-23`. Kaan thi audio ane asli phone check baki.
- 2026-12-23: Client feedback: style barabar, pan vastu jota khabar nathi padti ke su chhe. 3D ni badhi vastu ek var tapasi ne navi banavi, style e j. Rasto: car ma darvaja, light, kaanch, paida, taxi nu board; baju ni dukano ma naam ane baari ma maal (cafe, bakery, books, flowers, pizza, toys); jhaad, phool, hydrant, mailbox, meter. Dukan: barber chair, gol dial vado phone, cash register, card machine, tip jar, label vala products, blue comb jar, clippers, dryer, towels, hair wash chairs, magazines, licence, booking book, cape. Manso: vaal, daadhi, aankh, aangli vala haath, collar, apron; barber na haath ma clippers. Padi gayeli slip par have "Skin fade $35" vanchay chhe. Code: nava `world/{labels,goods,fixtures,vehicles,street}.js`, `people.js` farithi, `kit.js` ma halki geometry. Vajan: ek scene ma triangles 66-124k thi 153-261k, draw calls 42-214 thi 56-250; 4x dhima processor par dukan banva no samay 1.05s thi 1.2s; film median 17ms (computer ane 4x dhimo phone, Chrome). Badha 22 part desktop 1280x720 ane phone 390x844 par joya. Aagla code no backup: `~/Documents/barbershop_landing_backup_v10_2026-12-23`. Asli phone par check baki.
- 2026-12-23: Feedback: "aatli lambi video kon joshe, loko skip karshe". Research kari ne 3 level nu banavyu (user approve). (1) Pehli screen par ~15s nu trailer jate chale (silent, mota shabdo: phone vage, $35 gayu, client online book kare, calendar ma aave, ChairThread); pause/play again button; naam lakhva jao to thobhe. (2) "Which of these happens in your shop?": 6 photo button, dareak par problem + eno fix, 13 thi 17s; ant ma "Book a demo" ane "Next: ..."; dabavel problem demo form ma lakhai jay. (3) Aakhi story (2:43, 6 video) "Watch the full story" pachhal; "What your shop gets" na 4 product button thi pan khule; khule tyare pehla jevi j chale. Have hero pachhi 2 scroll ma normal page (pehla 7). Navu normal section: 4 products. Admin > Page sections: "Opening: the 15-second trailer" (dar line = ek scene nu lakhan, visible off = trailer bandh), "Choose a problem" (off karo to story pehla jem sidhi scroll ma), "The four products". Code: `film/scenes/trailer.js`, `film/plan.js`, `director.js`, `story.js`, `sections/products.blade.php`, migration `2026_12_23_700000`. Problem na photo `public/img/problems/*.webp` 3D video mathi j lidhela chhe: 3D badlay to navaa levana. Text trailer ma navi voice nathi (sound on karo to effects + music). 35 tests; wheel, swipe, keys, tap, phone rotate, reload, link, no-3D, reduced-motion pass; 360x640 thi 1920x1080 joyu; 4x dhimo phone (Chrome) median 17ms. Aagla code no backup: `~/Documents/barbershop_landing_backup_v11_2026-12-23`. Asli phone, kaan thi audio, ane asli visitor na aankda baki.
- 2026-12-23: Request: low-end PC ane low-end phone par lag check, ane khulti vakhte custom loader. Mapyu (gzip vala built page par; nabdu graphics chip = ek frame ghani var dori ne, dhimu processor ane 4G = Chrome throttling): PC 1366x768 par 7x nabdu chip 36 → 60 frames/s, 13x nabdu 20 → 60; phone 360x720 par 40x nabdu chip 21 → 30 draws/s (steady). Slow 4G + 6x dhimo phone: pehlu drashya 1.7s → 0.4s, 3D 5.9s → ~4.5-5s, 2.8s nu freeze gayu. Sudharyu: (1) `world/index.js`: loader ni pachhal shader taiyar (`warm`), 1 frame no kharcho mapi ne quality 0-3 nakki thay, chalta chalta pan ghate/vadhe, bahu nabda par steady 30 draws; ek pan step ma navo shader nathi etle atkatu nathi. (2) Graphics chip vagar (software) ke bahu j nabdu hoy to 3D bandh ane dukan no photo (`public/img/shop-wide.webp`, `shop-tall.webp`). (3) Loader (`partials/loader-head`, `partials/loader`): dukan nu shutter ane barber pole je kharekhar na kaam pramane bharay; taiyar thay etle shutter upar jay ane camera andar aave. 7s ma jate khule, 3.5-5s par "Go straight in" button, #pricing jevi link par rahe nahi, reduced motion ma fade, JavaScript vagar dekhay nahi, legal pages par nathi. 38 tests; page na badha flows (computer, phone, keys, reduced motion, 3D vagar) ane loader na cases pass. Aagla code no backup: `~/Documents/barbershop_landing_backup_v12_2026-12-23`. Baki: asli sasta phone/PC par check. Idea (approval baki): hero ma jamni baju 4 nana trailer.
- 2026-12-23: Hero ma 4 nana trailer (user approve): Booking website, Front desk, Barber app, Owner view; dareak ~10s, 3 line, avaaz vagar pan samjay. Computer par jamni baju ubhi line ma 4 picture: mouse lai jao to su chhe e lakhay, click thi trailer e j jagya e chale, fari click thi pause. Phone par headline niche 4 nana button. Joyela par lilu nishan; puru thay etle dukan pachi aave ane gol button thi 15s nu mukhya trailer fari chale. 3D vagar ke reduced motion ma nathi dekhata. Admin > Page sections, "Small trailer: ..." (4 line): naam, hover nu lakhan, 3 line; visible off = e trailer nathi. Picture `public/img/tours/*.webp` 3D mathi lidhela chhe: 3D badlay to navaa levana. 900-1199px par hero nu "Book a demo" button chhupayu (caption ni jagya; menu ma e j button chhe) ane dukan thodi dabi baju khase chhe jethi board aakhu dekhay. Sathe juno bug sudharyo: computer ardhi second atke to ek scroll ma be bhag kudi jata (`steps.js`). Code: `film/scenes/tours.js`, `director.js`, `story.js`, `stop.blade.php`, migration `2026_12_23_800000`. 39 tests; chare trailer shuru thi ant sudhi, click, keyboard, sound, scroll, phone tap ane juna flows pass; 360x640 thi 1920x1080 joyu; 4x dhimo phone (Chrome) median 17ms. Aagla code no backup: `~/Documents/barbershop_landing_backup_v13_2026-12-23`. Baki: asli phone/PC ane kaan thi audio check.
- 2026-12-24: Feedback: "pick a problem" ma click pachhi khabar nathi padti ke problem kyare chale chhe ane fix kyare sharu thay chhe. Sudharyu (user approve): 6 e nani video have be saaf bhaag ma. Lal "THE PROBLEM" (avaaz "The problem."), pachhi aakhi screen par lilu "THE FIX" card (chime, avaaz "The fix.", juni problem nu naam kapelu), pachhi lilo bhaag. Badge, kinari, screen no rang ane upar na tab pan lal/lila. Dareak problem no potano fix scene ane potanu vakya (pehla long story no scene vaprato hato, je bija vishay ni vaat karto). Lambai 16.5-18.7s, etle lakhan "Under 20 seconds each". Lambi story (2:43) badli nathi. Saadi page (3D vagar) par pan dareak problem niche "The fix: ...". Admin > Page sections > "Problem: ..." ma navu field "The fix, in its short video" (3 line: naam, vakya, result); boltu vakya badlo to e bhaag avaaz vagar chale, navo avaaz `tools/audio/voice.mjs` thi. Navu: `film/scenes/fixes.js`, 8 voice file, migration `2026_12_24_000000` (live server par `php artisan migrate`). 40 tests; 6 video avaaz sathe ant sudhi, speech-to-text e badha vakya barabar vanchya; 360 thi 1366px screenshots; 4x dhima phone page par 60 frames/s. Aagla code no backup: `~/Documents/barbershop_landing_backup_v14_2026-12-24`. Kaan thi avaaz ane asli phone check baki. Commit nathi karyu.
- 2026-12-24: Request: product ma ghanu 6e je landing page batavti nathi (commission, products par commission), pan lambo video nathi joito. Banne projects no code vanchyo, ane "Also in the box" ni jagya e navo section "And that's not all." (user approve): 6 picture card (service commission, product commission, barber ni potani kamai, su vechay, dareak barber na hours, ek booking ma be service), dareak ma 3D dukan no photo + nani screen je card dekhay tyare ek vaar chale; niche "Also included" ma 13 nana naam (nava: Discounts, First available barber). Phone par card baju ma swipe thay. Admin > Features: "Picture card" pasand karo to card, nahi to khali naam; lakhan, kram, visible tya j. "Visits and spend" → "Every visit" (website total khoto gane 6e), "SEO settings" → "Page titles for Google". Navu: migration `2026_12_24_100000` (live server par `php artisan migrate`), `partials/extra.blade.php`, `public/img/extras/*.webp` (3D mathi, 3D badlay to nava levana). Uchai: computer 848 → 1113px, phone (390) 1505 → 1111px. 43 tests; 360 thi 1920px, swipe, reduced motion, 3D vagar, JavaScript vagar joyu; 4x dhima phone page par scroll 60 frames/s. DHYAN: website na staff reports sarkhi rakam ek j vaar gane 6e, etle demo ma commission batavta pehla product ma sudharvu (PRODUCT-FLOWS.md section 10). Backup: `~/Documents/barbershop_landing_backup_v15_2026-12-24`. Commit nathi karyu.
- 2026-12-24: Request: hero ma thi 4 nana trailer kadhi nakhva; ek j trailer chale ane ema badhi mukhya vastu dekhay. Have ek j trailer, 22.7s, jate chale: phone vage → $35 gayu → Booking website → Front desk → Barber app → Owner view → dukan ane naam. Vachla 4 scene ma caption upar product nu naam (nani brass patti). Gol button thi pause/fari. Admin > Page sections > "Opening: the trailer": 6 line (dareak scene ni ek) ane heading (chhellu vakya). Navu: migration `2026_12_24_200000` ("tour-*" lines kadhe, 2 navi line umere; admin e lakheli line rahe; live server par `php artisan migrate`). Kadhyu: `film/scenes/tours.js`, `public/img/tours`, tours ni css, admin fields. Trailer ma phone ni screen have jamni baju, etle baju ma barber dekhay; hero nu "Book a demo" have fakt 900-999px par chhupay. 42 tests; darek scene 360x640 thi 1920x1080 joyo; juna flows, loader, calm ane 3D vagar pass; 4x dhimo phone (Chrome) median 17ms, worst 33ms. Aagla code no backup: `~/Documents/barbershop_landing_backup_v16_2026-12-24`.
- 2026-12-24: Feedback: mobile par hero na amuk bhaag dhankai jay chhe, 3D zankhu lage chhe, ane mobile layout sudharvu. Karan: phone na screen 3x hoy ane 3D 1.4x par (nabda phone par 1.0/0.8x) dorati hati; divaal/lakda/eent nu texture ganatri thi banatu hatu, je sauthi moto kharcho hato. Sudharyu, quality: texture have nanu taiyar 3D noise (`kit.js`), phone par lamp ni saadi ganatri (`look.js`), etle graphics chip nu kaam andar 36% ane bahar 28% ochhu; e bachat thi phone par 3D 2x sharp (`index.js`: levels 2 / 1.7 / 1.4 / 1.15, ane bahu nabda chip par sharpness rakhi ne steady 30 frames/s). Nabda chip na simulated test: 1/6 takat par 1.4x 60 frames/s, 1/8 par 2x 30, 1/25 par 1.15x 30 (pehla 1/6 par 1.0-1.4x, 1/10 par 0.8x). Hero, phone: upar lakhan, vachche dukan/trailer ni khulli baari (`story.js` `openWindow()` mapi ne camera ne kahe chhe), niche ek card ma naam, rang ane badha button; kai dhankatu nathi. Nana phone par trailer ni screens ma khali jaruri bhaag, etle vanchay. Bija sudhara: 320-344px par menu ma "Book a demo" kapatu nathi; "pick a problem" 375x548 par puru dekhay; "Same day, two ways" table phone par ek niche ek; form ma Phone + Barbers sathe; plan, calculator, section vachche ni jagya tunki (page 390px par 9264 → ~7530px); slider, checkbox, links aangli mate mota; "Meet ChairThread" par lakhan pachhal andharu; aada (landscape) phone par button ek bija par nathi chadhta. Navi migration nathi. 42 tests; badha flows (computer, phone, keys, rotate, reduced motion, 3D vagar, loader) pass; 320x568 thi 1920x1080 joyu; 4x dhimo processor (Chrome) par aakhu trailer 60 frames/s, worst frame 17ms. Aagla code no backup: `~/Documents/barbershop_landing_backup_v17_2026-12-24`. Asli phone par check baki. Commit nathi karyu.
