# Navi story no plan: 3 part, dareak ma problem ane fix, ek j flow

Status (2026-12-25): **Part 1 pass. Part 2 (navi vaarta) ane Part 3 "Everybody asks you." banya: review baki.** Kul 1 min 44 s (40 + 35 + 29). Select section ane juni lambi story bandh (kadhi nathi). Baki: step 5, client ne batavvu.

Client nu kahevu: select karva nu section kadho, full story scroll thi sidhi chale. Problem tunko ane hook valo (8-10 second), pachhi eno fix, pachhi bijo problem ane eno fix. Fix lambo chale, pan interest rahevo joie.

## 1. Tunk ma

| | Aaje | Navu |
|---|---|---|
| Hero pachhi | 6 mathi ek select karo | Scroll karo, story sharu |
| Pehla fix sudhi rah | Full story ma ~72 second (6 problem pehla) | **10 second** |
| Kram | 6 problem, pachhi badha fix | Problem 1 → Fix 1 → Problem 2 → Fix 2 → Roj na sawaal → Badhu ek jagya e |
| Aakhi story | 2 min 43 s | **1 min 44 s** (Part 3 vagar 1 min 15 s) |
| Scroll | Hero → 6 video | Hero → **Part 1** → **Part 2** → **Part 3** → page |

Ek part ma problem ane fix jate chale (vachche scroll nahi). Ek scroll thi biji part.

## 2. Research thi shu shikhya ane kya vaparyu

| Shikhyu | Kyathi | Story ma kya |
|---|---|---|
| Pehli 6 second sauthi mahatva ni. Suspense thi shuru karo to watch time +16% (TikTok no potano study, ads mate) | [TikTok Creative Codes](https://ads.tiktok.com/business/library/TikTok_CreativeCodes_May2023.pdf) | Banne part sauthi moti khot thi j shuru thay chhe, karan pachhi khule chhe |
| Saval ubho karo ane javab baki rakho, etle manas atke | [Social Media Examiner](https://www.socialmediaexaminer.com/youtube-shorts-hooks-and-curiosity-loops-that-explode-your-views/) | "Not from you." → kem? "Your best barber just quit." → kem? |
| Dareak scene "etle" ke "pan" thi jodo, "ane pachhi" thi nahi | [No Film School, South Park no rule](https://nofilmschool.com/2015/04/tony-zhou-storytelling-video-essay-f-fake-therefore-but-and-then) | Marcus e call karyo, **pan** javab nahi, **etle** dukan e aave, **pan** bharayeli, **etle** raate try kare, **pan** bandh, **etle** bija pase jay |
| Hook ma je vachan aapo e ant ma puru karo | [Buffer](https://buffer.com/resources/good-hooks/) | Dareak fix na chhella shabdo hook no j javab chhe |
| Ek vastu ne be scene ma e j jagya e rakho to jodayelu lage | [StudioBinder, match cut](https://www.studiobinder.com/blog/match-cuts-creative-transitions-examples/) | Marcus ane phone screen par e j jagya e, pachhal badlay: kaam → bus → ghar. Jameen par ni slip → app ni line |
| 1 minute thi nani video pan loko aashre 52% j juve; mukhya vaat pehla adadha ma | [Wistia, 1.3 crore video](https://wistia.com/blog/optimal-video-length) | Darek part ma mukhya vaat pehla, ane juni story thi adadhi lambai |

| Grahak cut na lidhe ochha, **time levani takleef** na lidhe vadhu atke chhe: 80% regular barbershop grahak e kyarek booking j chhodi didhu, karan ke aghru hatu (2025, US) | [Zenoti](https://www.zenoti.com/thecheckin/barbershop/barbershop-software-trends) (booking software vechnar; search result mujab, page kholi ne nathi vanchyu; website par aa aankdo nahi mukvo) | "It was never your cut. It was the booking." |
| Missed call par fakt ~15% loko voicemail muke chhe (badha nana dhandha, fakt barber nahi) | [Quo](https://www.quo.com/blog/why-callers-dont-leave-voicemail/) (phone service vechnar; search result mujab) | "And you never knew." |
| Fade jeva tunka cut dar 2-3 athvadiye | [Wahl](https://wahlusa.com/expert-advice/haircutting/how-often-do-men-get-haircuts) ane biji barber sites, search result mujab | $600 no hisab |

Dhyan: aa aankda ads ane video platform na chhe, aapdi website na nathi. Aapdu sachu result analytics thi j khabar padse. Barber na skit TikTok par chale chhe (ek "2 best clients" valo ~15 lakh like, search result mujab), pan "double booking" par koi chokkas viral video na malyo.

**Pehli vaarta ("Two clients. One chair.") kem na chali:**

- Dard grahak nu hatu (be jan no jhagdo), **malik nu nahi**.
- Ek j samay be jan ne aapvo e "mari j bhul" lage. Malik kahe: mare aevu nathi thatu.
- 10 second ma 4 problem, 6 jagya ane rewind. Kai pan feel thava no samay j na malyo.
- $105 nani rakam lage, ane kale bhulai jay.

**Navi vaarta no niyam:** ek manso, ek khot, ane malik no sachu dar: *saru manso chup-chaap jatu rahe chhe.*

## 3. Part 1: "Not from you." (tamaro juno grahak bija pase)

Website par banelu chhe: `resources/js/film/scenes/clients.js`, saame ni dukan ane Marcus `resources/js/world/rival.js`.

### Problem, 10 second

| Second | Screen par su dekhay | Voice ane lakhan (English) |
|---|---|---|
| 0-2.2 | Marcus khurshi ma, navo cut, arisa ma khush. Barber cape utare chhe. Badhu saru lage chhe | **"Your best client just got a haircut."** |
| 2.2-3.5 | Camera pachhal jay ane kaach ni bahar nikle: **aa to saame ni dukan chhe.** Road ni pele paar tamari dukan, light chalu, tamari khurshi khali. Music atke | **"Not from you."** |
| 3.5-5.4 | Marcus no call. Tamari dukan ma phone vage, tamara haath kaam ma | **"Marcus called, no answer."** |
| 5.4-6.8 | Marcus darvaja par. Badhi khurshi bharayeli. Marcus pachhu vale | **"Came in, shop full."** |
| 6.8-8.3 | Raat, CLOSED board, Marcus kaach ni bahar ubha | **"Tried at night, closed."** |
| 8.3-10 | Aaj. Tame safai karo chho. Pachhal kaach ma Marcus navo cut lai ne nikli jay chhe. **Tame joyu j nathi.** Music bandh | **"And you never knew."** ane motu **-$600 a year** |

$600 no hisab, nana akshar ma: *One client, $35 every 3 weeks.* (varas ma ~17 cut = $595).

**Aa kem lage chhe:** darek barber e aa joyu chhe: potano grahak, bija no cut. Marcus e **tran vaar** try karyu, etle Marcus no vaank nathi. Ane "never knew" no matlab: aa tamari sathe pan thatu hashe, ane tamne khabar nathi.

### Fix, 30 second (banyo)

User no sudharo (2026-12-24): Marcus dukan bahar ubho rahi ne book na kare. Kaam par, bus ma ke ghare, game tyare book kare.

| # | Screen par | Voice | Nishan |
|---|---|---|---|
| 1 | Raat, CLOSED darvajo ane Marcus. Photo grey thay, upar **"Without ChairThread"**, music bandh | **"Your shop closes."** | |
| 2 | "ChairThread" shabd par: tak!, soneri dori screen par thi pasar thay, rang pachho aave, navu music, upar **"With ChairThread"** | **"ChairThread doesn’t."** | |
| 2b | Marcus kaam par, phone haath ma. "Your website: open 24/7" | **"Marcus books on your website."** | ✓ No answer |
| 3 | E j jagya, lunch break, 1:10 PM | **"At work."** | |
| 4 | Marcus bus ma, 6:30 PM. E j jagya, e j phone | **"On the bus."** | |
| 5 | Marcus ghare sofa par, 11:58 PM. Phone moto thai ne tamari website bane | **"At midnight."** | ✓ Closed |
| 6 | Bharayela time khari pade, khali time j rahe | **"Only free times show. So no double booking."** | |
| 7 | Soneri dori ghar ni bari mathi raat na city upar thi shop sudhi jay, booking calendar ma bese | **"It lands on your calendar."** | |
| 8 | Koi walk-in aave. Calendar ma khali jagya chamke, ek tap | **"A walk-in? You see who is free. One tap, and it’s booked."** | ✓ Shop full |
| 9 | **Pehla second no j camera angle:** Marcus khurshi ma, navo cut. Camera pachhal jay: **aa tamari dukan chhe** | **"Your best client just got a haircut. From you."** | -$600 bhusay |

## 4. Part 2: "Your best barber just quit." (paisa no jhagdo)

Sambhlo: `docs/story/part2-navi.wav`

Pehlu version (bag bharvu, "The pay was wrong again.") convincing na lagyu: badhu kehvama aavtu hatu, malik ni bhul kyay dekhati nahoti. Have ek nani vaat (ek slip, $35) thi motu nuksan, ane **"You didn’t notice. Alex did."**

### Problem, 10 second

| Second | Screen par su dekhay | Voice ane lakhan (English) |
|---|---|---|
| 0-1.95 | Alex dukan ni chavi tamari saame dhare chhe, tag par ALEX. "quit" par chavi counter par pade, tak! | **"Your best barber just quit."** |
| 1.95-3.5 | Jameen par ek kagal ni slip: CUT 9, $35. Biju kai nahi | **"Over one haircut."** |
| 3.5-6.3 | Payday: counter par CUT 1 thi 8, navmi jagya khali ("9?") | **"Nine cuts done. You paid for eight."** |
| 6.3-8.6 | Counter ni be baju: Alex paisa gane, tame biji baju juo chho. Pachhi Alex tamari saame juve | **"You didn’t notice. Alex did."** |
| 8.6-10 | Voice ane music bandh. Alex bag lai ne saame ni dukan ma, sathe tamara be grahak | **-$35** badlai ne **-$1,400 a week** |

$1,400 no hisab: *8 cuts a day × 5 days × $35*. Example.

### Fix, 30 second, ant sathe (banyo)

Sharuat Part 1 jevi j, etle jonar olkhe: grey photo, "Without ChairThread", pachhi product na naam par soneri dori ane rang.

| # | Screen par | Voice | Nishan |
|---|---|---|---|
| 1 | CUT 9 ni slip nu grey photo. "ChairThread" par rang aave: Alex, Ray, ane slip ni jagya e phone | **"Paper forgets. ChairThread doesn’t."** | |
| 2 | Barber app: Ray nu appointment, Complete dabay | **"Cut finished? One tap."** | ✓ Lost slip |
| 3 | Service + product + tip + tax jate umeray, "by Alex" chamke | **"The bill adds itself up, with Alex’s name on it."** | |
| 4 | E j counter: "Alex’s app: 9 cuts", "Your report: 9 cuts" | **"Payday. Alex sees nine. You see nine."** | ✓ Wrong pay |
| 5 | Customers ni yaadi: naam, phone, status (asli product na j column) | **"Every client is on your list."** | ✓ Clients gone |
| 6 | Computer ane phone par aaj na paisa | **"And you see today’s money, on your computer or your phone."** | |
| 7 | Alex Ray na vaal kape chhe | **"Your best barber is still here."** | -$1,400 kapay ne pade |

Raat ni dukan ane "Book a demo" vali chhelli line have Part 3 na ant ma chhe.

"With ChairThread" nu soneri nishan aakha fix ma chalu rahe chhe (upar na bar ma; phone par niche).

## 4b. Part 3: "Everybody asks you." (roj na nana sawaal)

User no idea: "aame aatluj nahi, roj ubhi thati ghani problem fix kariye chhiye." Select section ni jagya e.

Vichar: owner pote camera chhe. Loko **tamari saame joi ne** puchhe chhe, ane tame haju vaal kapo chho. Feature ni yaadi nahi, ek j dard: badhu tamne j puchhay chhe.

### Problem, 9.4 second

| Second | Screen par | Avaaz |
|---|---|---|
| 0-3 | Marcus tamari khurshi ma, Alex kaam par. Be lila nishan: Losing clients, Losing your barber | **"Two problems down. Your day has more."** |
| 3.2-4.6 | Riley tamari saame | Riley: **"Can I have Friday off?"** |
| 4.7-5.7 | Alex tamari saame | Alex: **"What’s my share?"** |
| 5.8-7 | Grahak tamari saame | Grahak: **"Can I get a receipt?"** |
| 7.3-9.4 | Dur thi: tame vachche, chare baju loko, 8 sawaal | **"Everybody asks you."** |

### Fix, 19.4 second, ant sathe

| Screen par | Avaaz |
|---|---|
| E j bhid nu grey photo. Product na naam par rang, ane badha potana kaam par | **"You can’t be everywhere. ChairThread can."** |
| Calendar, Friday: Riley "Day off. Nobody can book Riley" | **"It’s on the calendar."** ✓ |
| Barber app, Staff Report: $126.00 + $1.80 + $38.20 = $166.00 | **"It’s in the app."** ✓ |
| Invoice, Email → Sent | **"It’s in your email."** ✓ |
| Baki na sawaal ek pachhi ek lila, pachhi shanti: tame ane Marcus | **"And you? You just cut hair."** |
| Raat ni dukan, "Book a demo" | **"Bookings. Barbers. Bills. All in one place."** |

Kem 3 j sawaal bolay chhe: tran dava sauthi vadhu manave chhe, char ke vadhu shanka ubhi kare ([Psychology Today](https://psychologytoday.com/us/blog/difference-opinion/202011/be-persuasive-make-just-three-claims)); zadpi montage ne ek j matlab ane shant ant joie ([Pro Moviemaker](https://online.bright-publishing.com/view/634663445/42/)). Baki na 5 sawaal fakt dekhay chhe.

Sachai: aakho divas raja booking roke chhe; app no Staff Report commission ane tip sacho umere chhe (website no report nahi, etle e nathi batavyo); invoice email thay chhe. Paisa example chhe ("sample data" lakhelu chhe).

## 5. Interest pakdi rakhva na niyam

1. **Hook no javab ant ma, e j angle thi.** "Not from you." → "From you." · "just quit" → "still here".
2. **Lal nishan ek pachhi ek lila thay.** Jonar badha lila thay tya sudhi rah juve.
3. **E j manso, e j jagya.** Problem vali grahak fix ma pachhi aave chhe.
4. **Ek scene, ek vaat.** Ek vaar ma screen par vadhu ma vadhu ek nanu vakya.
5. **Pause nahi, utaval pan nahi.** Avaaz ni speed aaj jevi j. Khali 1.5 second ni shanti, chhelli khot dekhadva.
6. **Avaaz vagar pan samjay.** Badhu lakhan screen par, karan ke website par avaaz pehla bandh hoy chhe.
7. **Fix ma "Try it: tap the screen" rahese.** Jonar pote dabavi shake.

## 6. Timing check karyo

Banne problem na vakya aapda j narrator thi, aaj ni j speed (0.9) par record karya:

| Bhaag | Bolvanu puru thay | Aakho bhaag |
|---|---|---|
| Problem 1 | 9.9 s | 10 s |
| Fix 1 | 27.4 s | 29.7 s |
| Problem 2 | 8.6 s | 10 s |
| Fix 2 | 24.3 s | 25 s |
| Problem 3 | 8.7 s | 9.4 s |
| Fix 3 + ant | 17.7 s | 19.4 s |

 Machine ne banne file sambhlavi: badha shabdo sacha lakhya. Voice music thi 9-18 dB upar chhe.

## 7. Page par bija ferfar

- "Which of these happens in your shop?" ane 6 nani video dekhati bandh, juni lambi story pan. Files ane lakhan tem na tem: Admin > Page sections ma pachhi chalu thai shake.
- Hero nu "See how it works" button ane swipe sidha Part 1 par.
- Hero nu 22 s nu trailer em nu em.
- Menu ma "Problems" ni jagya e **How it works** (Part 1 sharu). Video upar no jump bar nathi: tran j part chhe.
- "What your shop gets" na 4 product button story na sacha bhaag par jay chhe: website ane desk Part 1 ma, app ane reports Part 2 ma, ane e j kshan thi chale.
- "Permissions" ane "Change your shop yourself" na be scene story mathi nikle chhe: e banne problem no javab nathi. "And that’s not all" ma e vaat rahese.
- Dareak bhaag na ant na "aa tamari shop ma thay chhe?" valu tick mark pan nikle chhe (flow tute chhe).
- 3D vagar ane motion bandh hoy tya pan e j 2 problem, 2 fix na kram ma card.
- Admin mathi badhu navu lakhan badli shakase, pehla jem.
- "Same day, two ways" table, pricing, form: badlashe nahi.

## 8. Sachai check (product code joi ne)

- Dareak barber na ketla cut thaya: staff report ma count chhe. "Alex sees nine. You see nine." sachu chhe.
- Customers page par Name, Phone, Status j chhe; "ketla paisa kharchya" e ganatri product ma khoti chhe, etle batavi nathi.
- Online ma khali time j dekhay ane booking vakhte fari check thay chhe.
- Walk-in calendar ni khali jagya par tap thi umeray chhe.
- **Client ne batavta pehla:** staff report ma commission ni **rakam** kyarek ochhi dekhay chhe (juni bhul, PRODUCT-FLOWS.md section 10). Cut no count barabar chhe. Etle story ma commission ni rakam nathi batavta.
- $35, $600 ane $1,400 example chhe, koi asli shop na aankda nahi. Screen par hisab sathe lakhelu rahese.
- "Missed call par jate SMS jay" ke "Marcus ne yaad karave" evu kyay nathi kahevanu: product ma e nathi.

## 9. Kaam no kram

| Step | Su | Pachhi |
|---|---|---|
| 1 | **Problem 1 fari thi (navi vaarta, 10 s)**: banyu. Pehla no code: backup v19 | **Tu joi ne kahe: dard lage chhe?** |
| 2 | **Fix 1 (31 s, alag alag jagya thi booking)**: banyu. Pehla no code: backup v20; darvaja par ubha Marcus valo 28 s fix: backup v21 | **Tu joi ne kahe: aa joi ne software joie em lage chhe?** |
| 3 | **Problem 2 (10 s), Fix 2 ane ant (30 s)**: banyu. Pehla no code: backup v22 | **Tu aakhi story jo: hero thi scroll kar, ek ek scroll** |
| 3b | **Part 2 navi vaarta + banne fix ni navi sharuat**: banyu. Pehla no code: backup v23 | **Tu jo: have dard lage chhe? Fix kyare sharu thay e feel thay chhe?** |
| 4 | **Part 3 + select section bandh, menu, links, admin, 3D vagar nu page**: banyu. Pehla no code: backup v24 | **Tu jo: roj na sawaal potana lage chhe?** |
| 5 | Phone, computer, lag, avaaz, badha tests | Client ne batavvu |

Step 1 pehla, karan ke hook game to j baki nu e rite banavvu saru.

## 10. Jokham

| Su bagdi shake | Su karishu |
|---|---|
| "Aa bija ni dukan chhe" e na samjay | Kaach par bija nu board, bija rang ni divaal, ane road ni pele paar tamari dukan nu board saaf dekhay. Pehla e j photo check karishu |
| 10 s ma vadhu pade | 6 mathi 3 drashya (phone, bharayeli dukan, raat) pehla thi banela chhe ane ek j line na chhe. Vadhu lage to "Came in" kadhiye |
| Ek sathe vadhu manso thi lag | Dareak step pachhi dhima phone jevo test; aaje 60 frames/s chhe, e j rakhvu |
