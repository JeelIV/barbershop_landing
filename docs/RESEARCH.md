# Research notes (2026-12-21)

[PLAN.md](PLAN.md) na decisions aa facts par thi che. Mota bhag na sources vendor blogs che, etle number ne "andaj" ganvo.

**Je na thai shakyu:** Reddit access blocked hatu, TikTok/Instagram posts direct na vanchi shakay, ane Squire ni site e page fetch refuse karyu (403). "Social" research review sites ane blogs par thi che. Niche na Awwwards winners search ma malya che, me khole ne nathi joya.

## 1. Market

| Fact | Number | Source |
|---|---|---|
| US barber shop businesses (2026) | ~158,000 | [IBISWorld](https://www.ibisworld.com/industry-statistics/number-of-businesses/barber-shops-united-states/) |
| Employees vala shops | ghana ochha (~8,800, secondary Census-based figure) | secondary |

Etle moto bhag solo ke nani shops no che. Price ane copy e dhyan ma rakhvu.

## 2. Competitors na bhav (USD / month)

| Product | Price | Extra | Confidence |
|---|---|---|---|
| Booksy | $34.99 + $20 per extra user | Boost: new client ni first visit na 30%, max $100 | Official page vanchyu: [biz.booksy.com](https://biz.booksy.com/en-us/pricing) |
| Squire | $30 / $50 / $150 / $250 | | Secondary |
| Fresha | ~$19.95 (independent), $14.95 per staff | marketplace new client par 20% | Secondary |
| Vagaro | ~$24 to $30 + $10 per calendar | | Sources ma farak |

Secondary sources: [hackceleration](https://hackceleration.com/labs/use-case/barbershop-software), [GlossGenius](https://glossgenius.com/blog/barber-software), [dupple](https://dupple.com/learn/best-salon-booking-software).

**Custom website agencies (website only, app vagar):**

| Offer | Price | Source |
|---|---|---|
| Managed site | $400 setup + $60/mo | [Tended Sites](https://tendedsites.com/barber-websites) |
| Site + hosting | from $1,000 + $99/mo | [Distill Works](https://distillworks.com/industries/barbers) |
| Single / multi page | $2,000 + $150/mo, $3,500 + $300/mo | [Barbershop Website Design](https://barbershopwebsitedesign.com/pricing) |
| Custom | $2,500 + $399/mo | [Louisville Web Guy](https://louisvillewebguy.com/industries/salons-spas/barber-websites/) |

## 3. Barbershop owners ni takleef

- Marketplace fees ane attribution: je client pehla thi potano hato ke Google thi aavyo, teno pan charge ([Booksy Trustpilot reviews](https://www.trustpilot.com/review/booksy.com), [SerpSquad](https://serpsquad.com/question/is-booksy-worth-it-barbers/)).
- Marketplace ma tamaro client aaspaas na bija barbers ne pan joi shake. "Client list kono?" e moto mudo.
- Weak support.
- No-shows, khali slots, walk-in + appointment mix ([Squire article](https://getsquire.com/business-edge/barbershop-software-for-your-shop), [Razored](https://razoredtech.com/resources/best-barbershop-software/)).
- Commission ane payout nu hisab manually karvu pade.

**Aapna mate angle:** "tamaru potanu" (site, brand, client list, marketplace fee nahi). "Sauthi sastu" angle nani shop mate sacho nathi (PLAN.md section 8).

## 4. Landing page design

- 2026 ma common pattern: hero ma interactive product demo, scroll storytelling, bento feature grid, moto typography ([SaaSFrame](https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples)). Aa opinion che, measured conversion data nathi.
- Navu product hoy tyare honest proof: banavti reviews ke numbers nahi; founder contact, live demo, clear terms.
- US ma FTC no fake reviews/testimonials par rule che (16 CFR Part 465, 2024). Aa legal salah nathi.

**Visual references (Mobbin):**
- [Beside hero](https://mobbin.com/sites/sections/94d39c3f-025a-4d4e-894b-de12954f2ee8?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): visitor potanu business name type kare. Aapna hero no idea ahi thi.
- [Fresha hero](https://mobbin.com/sites/sections/2c510be9-3ea2-47ac-8fb3-18088cc142c4?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): calendar + phone ek sathe.
- [Monologue tabs](https://mobbin.com/sites/sections/95d0bacc-a156-4b2e-bec3-e274f2196379?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): tabs thi product demo.
- [Framer multi-device](https://mobbin.com/sites/sections/9caf7169-91a3-419e-a787-6f61843eeda0?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): ek product, ghana screen sizes.
- [Shopify Supply](https://mobbin.com/sites/sections/09182990-8de0-47ae-b4ce-4b6bc70862a9?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): 3D jevu product object.

**Award sites (khole ne jovana baki):** [premotio](https://www.awwwards.com/sites/premotio), [Awwwards scrolling](https://www.awwwards.com/websites/scrolling/).

## 5. Motion ane performance

- GSAP badha plugins sathe free ([Webflow](https://webflow.com/blog/gsap-becomes-free), [license](https://gsap.com/community/standard-license/)). Launch pehla license text ek var vanchvu.
- CSS scroll-driven animations have badha major browsers ma hovanu report che ([InfoQ, Firefox 159](https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/)). Juna phones mate fallback joiye.
- "Good" Core Web Vitals: LCP 2.5s, INP 200ms, CLS 0.1 thi ochhu.

## 6. Design skills (internet par na)

Aa files vanchi ne rules lidha che. **Kai install nathi karyu.**

| Skill | Su lidhu | License |
|---|---|---|
| [Anthropic frontend-design](https://github.com/anthropics/skills) | ek yaadgar element, subject mathi palette/type, template look taalvo, darek section par fade-up nahi | LICENSE.txt ma (me nathi vanchyu) |
| [GreenSock GSAP skills](https://github.com/greensock/gsap-skills) | khali transform/opacity, ochha pin, `quickTo`, offscreen pause | MIT |
| [Vercel web interface guidelines](https://github.com/vercel-labs/web-interface-guidelines) | QA checklist: focus, reduced motion, image sizes, fonts | page par license na dekhayu |

Tara machine par pehla thi `product-motion-design` skill che; motion plan vakhte vaparish.

## 7. Tech versions

Laravel 13 ne PHP 8.3+ joiye; Filament 5 Laravel 13 support kare che ([compatibility guide](https://filafly.com/guides/filament-version-compatibility)). Local par PHP 8.5, Node 26, Composer 2.11, Blender che. `ffmpeg` nathi.

## 8. App Store niyam

[Apple guideline 4.2.6](https://developer.apple.com/app-store/review/guidelines/) (summary, live page par confirm karvu): template thi banavela apps content owner e potana account thi submit karva pade, nahi to reject. Bijo rasto: ek j app jema ghani shops hoy.

## 9. Nam

"Chair..." vala products ghana che ([getchair.co.uk](https://getchair.co.uk/), [usechair.app](https://usechair.app/), [chairful.net](https://chairful.net/)). **ChairThread** nam nu koi product search ma na malyu, ane `chairthread.com` whois ma registered nathi dekhatu (2026-12-21). Trademark (USPTO) check **nathi** karyu.

## 10. Code ma je malyu (read-only tapas)

| Finding | Where |
|---|---|
| Follow-up email `everyMinute()` par schedule; "sent" flag ke status filter nathi | `rosen_barber/app/Console/Kernel.php`, `SendServiceFollowupEmails.php` |
| `/mail`, `/cache-clear`, `/storage-link` routes login vagar khulla | `rosen_barber/routes/web.php` |
| Confirmation email na fallback subject ma juni shop nu nam | `rosen_barber/app/Mail/WelcomeMail.php` |
| Admin UI ma "GST" (US ma "Sales tax" joiye) | `resources/views/admin/gst/` |
| Online payment, SMS, push, multi-shop na malya | composer + code search |
| App khali staff/admin mate; shop nam server thi; crest/logo app ma bundled | `barbershop_app_lab/lib/brand.dart` |
