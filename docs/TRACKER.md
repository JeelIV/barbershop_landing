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
