# Design V2: "A day inside your barbershop" (PROPOSAL, approval baki)

2026-12-21. Feedback: hero ane page sadha lage che; Awwwards jevu, jivant, ane top thi end sudhi ek journey joiye.

## V1 kem sadho lage che (screenshots thi)
- Hero t0 ane +1.5s na frame ekdam sarkha: koi ambient motion nathi.
- Safed flat background, dabe text / jamne mockup: saadha software template jevo lay.
- Darek section alag box. Journey (time line, ticket) etli nani ke dekhati nathi.
- Karan: speed budget (168 KB) ne pela rakhyu, etle 3D / scene na lidha.

## Research: Chrome ma kholi scroll karya (desktop 1440x900)
14 kholya, 10 barabar joi shakaya. Size lagbhag (ek load + scroll).

| Site | Shu shikhva jevu | Size |
|---|---|---|
| https://100yearsmonet.com | Darvaja thi andar, saal no counter, gallery ma chalvu, "Skip" button | ~15 MB |
| https://air.inc | Akha page par ek j aakash, vadal tarta rahe, motta kinetic words. Software product | ~24 MB |
| https://www.igloo.inc | Ek 3D duniya, camera sathe safar, ring mathi bija scene ma | ~9 MB |
| https://flyloiter.com | Plane ni bari = jivant hero. Ghanu halku | ~0.5 MB |
| https://lusion.co | 3D objects mouse thi hale, scroll sathe lines sections jode | ~11 MB |
| https://www.huxleysaga.com | Cinematic full screen chapters | ~18 MB |
| https://www.casamomo.at | Hero ma room no video, garam light | ~3.6 MB |
| https://www.crispmtl.com | Barbershop: motu photo + motu type, motion ochhu | ~10 MB |
| https://www.vizcom.com | Software product, 3D/interactive blocks | ~22 MB |
| https://launch.joinautopilot.com | 3D card carousel hero | ~11 MB |

## Saamanya pattern
1. Hero ek jagya (scene) che, layout nahi.
2. Ek j duniya akhu page; background kapatu nathi.
3. Kai karo nahi to pan kaik hale; mouse par jawab aape.
4. Section badlav = pasar thavu (darvajo, zoom, portal).
5. Kya pahonchya te dekhay (saal, chapter, samay).
6. Motu type scene no bhag.

## Concept
Jovavala ni potani shop. Scroll = divas. Camera shop ma chale.

| Samay | Scene | Jivant vastu | Product |
|---|---|---|---|
| 9:00 AM | Street, shop front, sign par emnu nam | Barber pole fare, tadko, loko no padchhayo, booking notification | Hero: nam lakho to sign chalu thay |
| darvajo khule | | | |
| 10:00 AM | Waiting bench | Client no phone upar aave | Website booking |
| 11:30 AM | Front desk, screen ma zoom | Calendar blocks | Admin calendar |
| 1:00 PM | Barber chair | Chair fare, phone station par | Staff app, lights off = akho room andharo |
| 3:00 PM | Counter | Printer receipt kadhe | Checkout |
| 6:00 PM | Wall | Aankda sali uthe | Reports + permissions |
| 9:00 PM | Bahar, raat | Neon sign ma emnu nam | Price, demo: "Put your name on the sign" |

Price ane demo sudhi sidhu javano rasto (nav + Skip) rehse.

## Kevi rite
| Rasto | Faydo | Nuksan |
|---|---|---|
| A. Three.js real-time, Blender model (salah) | Jivant, nam/color sidhu badlay, divas-raat live | JS vadhe; juna phone mate fallback joiye; art quality sauthi motu jokham |
| B. Blender pre-rendered frames scroll par | Cinematic light, koi GPU load nahi | Download bhare; nam/color upar chipkavva pade; interaction ochhu |
| C. 2.5D illustration (SVG/CSS) | Sauthi halku | "Wow" ochho |

Look: stylized miniature (photoreal nahi), baked light.

Speed: V1 nu budget (JS 120 KB, first load 600 KB) A ma nahi sachvay. Navu lakshya (andaaj, prototype par mapvu): pehla still image turant, 3D pachi load, kul 3 MB ni andar, reduced motion / nabla phone par still renders.

## Aagal
1. Prototype: fakt hero scene (+ darvajo), alag `/v2` URL par; V1 jem che tem rahe.
2. Mac ane phone par joine approve / badlav.
3. Approve pachi baki scenes. Product demos (booking, calendar, app, checkout), admin, lead form V1 mathi j vapravana.
