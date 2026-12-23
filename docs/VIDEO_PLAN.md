# Plan: journey ne video jevi banavvi

Status: **plan approve (2026-12-22). Tabakko 1b (hero + banne problem video) ban'yo chhe (2026-12-23), review baki.**

> **2026-12-23 no sudharo (text):** feedback hato ke problem samjati nathi. Etle niche section 3 ane 5 ni "thoda j words" vali rit badli chhe. Have dareak problem ek j dhanche: **problem nu naam → su thay chhe (2 vakya) → tamne su nuksan (lal card)**. Voice screen par na j words bole chhe, ane badhu scene ant sudhi rahe chhe. Khari script: `tools/audio/voice.mjs`.

## 1. Client ne su joie che

| Atyare | Navu |
|---|---|
| 24 point, 23 scroll | **7 scene, 6 scroll** |
| Dareak scroll e camera thodo khase | Ek scroll = ek aakho scene video jem jate chale |
| Text safed card ma | Card nahi. Text After Effects jem animate thay, voice sathe |
| Sound nathi | Voice-over + music + sound effects |
| Jordan shop ma besi ne book kare | Shop thi city upar zoom out, pachi Jordan na ghar ma, sofa par thi booking |
| 6 problems, 6 scroll | 2 scene, 2 scroll |

Rahese em nu em: 3D shop, manso, colors, shop nu naam nakhvanu box, product screens, admin panel, niche nu page (pricing, FAQ, demo form).

## 2. Aakhi story, 7 scene

| # | Scene | Lambai | Ema su thay |
|---|---|---|---|
| 0 | **Hero** | loop | Camera shop par aave, sign chalu thay, shop jivti dekhay |
| 1 | **Booking na problems** | ~27s | Phone, double booking, walk-in, bandh shop |
| 2 | **Paisa na problems** | ~21s | Slips, payday argument, pachi "simpler way" |
| 3 | **Customer** | ~34s | City, Jordan nu ghar, website, booking |
| 4 | **Front desk** | ~18s | Booking city par thi udi ne calendar ma aave, confirm |
| 5 | **Barber + checkout** | ~30s | App, next client, cut, bill, invoice |
| 6 | **Owner + ending** | ~26s | Aaj na paisa, permissions, raat ni shop, Book a demo |

Kul lagbhag 2.5 minute. Pan koi par jabardasti nathi: game tyare scroll kari ne aagal jai shakay.

**Story ne jodti ek vastu:** ek soneri dori (ChairThread nu "thread"). Problems ma guchvayeli ane tuteli, solution ma sidhi, ane Jordan ni booking e dori par city ma thi shop sudhi jay.

**Ek sudharo je hu suggest karu chhu:** Jordan booking **raatre 9 vage** kare, jyare shop bandh hoy. Atyare savare 10 vage kare che. Raatre karvathi "They want to book. You are closed" problem no javab scene ma j dekhai jay, ane city ni lights pan sundar lage. Screens par "Today, 2:30" ni jagya e "Tomorrow, 2:30" aavshe.

## 3. Tabakko 1 ni script (shot by shot)

Voice English ma, shant ane sidhi. Speed ~150 words per minute. Screen par voice na badha words nahi, khali mukhya words.

### Scene 0: Hero

| Time | Camera | Su thay | Text |
|---|---|---|---|
| 0–2.6s | Upar thi street par utare | Gaadi pasar thay, manso chale | Headline word by word, niche thi upar aave |
| 2.6–4s | Sign par dhire push-in | Sign flicker thai ne chalu | Soneri line sign thi naam na box sudhi dorai |
| 4s+ | Bahu dhimu drift | Pole fare, awning hale | Box ane button tayar |

- Mukhya button: **"Watch it with sound"**. Aa click thi scene 1 sound sathe chalu thay.
- Biju button: **"Book a demo"**.
- Hero ma voice nathi, etle page kholta j koi avaaj nathi aavto.

### Scene 1: Booking na problems (~27s)

| Time | Camera | 3D ma su thay | Voice | Screen par text | Sound |
|---|---|---|---|---|---|
| 0–6s | Darvaja ma thi andar, pachi **phone par zadpi push-in** | Phone hale. Barber mathu fervi ne jove, haath kaam ma | "Ten in the morning. The phone rings, and your hands are busy." | **RING RING** phone sathe dhruje. Pachi "Your hands are busy." | Juno phone, clipper |
| 6–11s | **Cut.** Book par upar thi, dhire najik | Pen thi be naam lakhay | "So it goes in the book. Two names. One two-thirty." | **2:30** moto. "Jordan" ane "Marcus" banne baju thi aavi ne ena par athday | Pen, thud |
| 11–16s | **Cut.** Darvaja par, ankh ni height e | Walk-in andar chali ne aave, haath uncho kare | "Then the door opens. Any time today? So you guess." | "Any time today?" type thay, pachi **"…maybe?"** halki ne zuki jay | Door bell |
| 16–21.5s | **Cut.** Bahar raat, dhire pull-back | Lights ek pachi ek bandh, sign CLOSED thay, bahar koi phone sathe | "Eleven at night, someone needs a cut before Friday. You're closed." | **CLOSED** moto, darvaja par 3D ma. Mansa eni aagal thi pasar thay | Switch, raat no avaaj |
| 21.5–27s | Pull-back, street ma ekli shop | Chaar halki light shop pase thi duur jati rahe | "Four people wanted your chair today. How many did you keep?" | **4** counter thi bane, pachi "How many did you keep?" | Music thobhay |

### Scene 2: Paisa na problems (~21s)

| Time | Camera | 3D ma su thay | Voice | Screen par text | Sound |
|---|---|---|---|---|---|
| 0–6s | Counter par slips upar thi | Slips padti jay, calculator chale | "And then there's the money. Cash, slips, and a calculator." | **$35 + $28 + $18…** upar thi pade, total badlatu rahe, chhelle **= ?** | Calculator, kagal |
| 6–12s | **Cut.** Sam ane counter, dhire orbit | Sam phone batave, khabha uncha kare | "Then payday. You wrote down seven cuts. Your barber says nine." | **7** ane **9** screen ni be baju, ekbija ne dhakka mare | Be bhari beat |
| 12–16s | Slip par najik | Ek slip counter thi niche pade | "One lost slip, and nobody can prove it." | "One lost slip" slip sathe j niche pade | Kagal |
| 16–21s | Dori ni pachhal camera upar uthe | Guchvayeli soneri dori sidhi thai ne bari bahar nikle | "There's a simpler way to run your shop." | "There's a simpler way." dori par thi lakhay | Music warm thay |

Chhella shot ni dori j scene 3 ma city taraf lai jay.

## 4. Baaki scene (tabakko 2 ane 3, ahi khali rasto)

> Scene 3 no puro plan (navi script, shots, jokham): [VIDEO_PLAN_2.md](VIDEO_PLAN_2.md). Niche ni scene 3 ni voice line juni che.

- **Scene 3, customer:** Shop par thi camera uncho, chhaparu, street, aakhi city raatre. Ek j bari ma garam light, camera ema andar. Jordan sofa par. Phone uncho kare ane phone screen puri screen bane. Shop nu naam, skin fade, Sam, 2:30, **Booked**. Voice: "Nine at night. Your shop is closed. Across town, Jordan is on the couch." … "Booked. And your phone never rang."
- **Scene 4, front desk:** Booking prakash bani ne city par thi shop ma jay, sathe suraj uge. Savare calendar ma e j block. Ek tap, confirm.
- **Scene 5, barber + checkout:** Sam no phone, "Next up: Jordan", cut, Completed, bill pote gane, invoice nikle.
- **Scene 6, owner + ending:** Board par aaj na paisa, permission off karta menu item gayab, raat ni shop, "One booking. One day. Nothing missed.", Book a demo.

Dareak ni puri shot list tabakko 1 pass thaya pachi lakhvi, karan ke client na feedback thi style badlai shake.

## 5. Text animation na niyam

**8 prakar, aana sivay kai nahi,** etle aakhi site ek j haath ni lage:

| Naam | Kevu dekhay | Kya vaparvu |
|---|---|---|
| Rise | Word niche thi mask ma thi upar aave | Samanya line |
| Slam | Moto aave, thodo vadhare, pachi settle | 2:30, 7, 9 |
| Shake | Avaaj sathe dhruje | RING RING |
| Type | Akshar akshar | Koi bole ke lakhe |
| Collide | Be word athday | Jordan / Marcus |
| Count | Number fare | Paisa, 4 |
| Fall | Vastu sathe pade | Lost slip |
| Draw | Soneri dori thi lakhay | Solution ni vaat |

1. Ek samay e **ek j vichar**, vadhu ma vadhu 5–6 words.
2. Text voice na e word sathe j aave, pehla nahi.
3. Aave dhime (0.5–0.7s), jay zadpi (0.25s).
4. Text scene ni vastu sathe **chonteli** rahe: camera khase to text pan khase.
5. 3 jagya e text sachi 3D ma: **2:30, CLOSED, 4**. Manso eni aagal thi pasar thai shake.
6. Card nathi, etle vanchay evu rakhva mate shot ma pehla thi khali jagya, ane text pachhal halko andharo.
7. Phone par text upar na bhag ma, vastu niche.

## 6. Camera na niyam

- Atyare camera be point vachche sidho khase che. Navu: dareak shot nu potanu **start, end, lens, speed**.
- **Cut** vaparvi. Badhu ek j camera move ma hoy to video nahi, tour lage.
- Push-in = "aa mahatv nu che". Pull-back = "ekla" athva "moti vaat". Orbit = jhagdo.
- Ek shot 3–6 second. Ek scene ma vadhu ma vadhu ek zadpi move.
- Phone (ubhi screen) mate dareak shot nu alag framing, khali crop nahi.

## 7. Audio

**Browser no niyam. Me Chrome ma jate test karyo:**

| User su kare | Sound chali shake? |
|---|---|
| Mouse wheel / trackpad scroll | **Na** |
| Phone par swipe | Ha |
| Arrow key | Ha |
| Click ke tap | Ha |

Etle:
- Hero nu **"Watch it with sound"** button j sound kholvano mukhya rasto che.
- Je seedhu scroll kare ene video **sound vagar** chale, ane ek chokkhu "Sound on" button dekhay. Dabave to voice barabar e j second thi jodai.
- Pucha vagar sound kyarey nahi: loko dukan ma ke public ma hoy. Pasandgi yaad rahe.
- Tab badle ke page niche jay to sound dhimo thai ne bandh.

**Tran layer:** voice (ek line = ek file), music (problems mate tense, solution mate warm; voice vakhte aapmele dhimu), effects (phone, door bell, pen, clipper).

**Kya thi lavvu:**

| Vastu | Suggestion | License / kharch |
|---|---|---|
| Voice, sample mate | **Kokoro** AI voice, aa Mac par j chale | Free, Apache license, commercial chale |
| Voice, final | Kokoro game to e j. Nahi to **ElevenLabs Starter** (~$5–6/month) ke asli voice artist | ElevenLabs no **free plan commercial ma nathi chalto** |
| Music | Pixabay ke Mixkit ma thi 2 track | Free commercial use; download vakhte e track nu license save karvu |
| Effects | Freesound (khali CC0) ke Mixkit | Free |

Higgsfield account ma 0 credits che, etle ena par adhar nathi rakhyo.

**Weight:** badhi voice + music lagbhag 2 MB thi ochhu rakhvanu lakshya. Sound on kare tyare j download thay, etle page kholvani speed par asar nahi.

## 8. Scroll ane controls

> **2026-12-23 no sudharo (website jevu lagvu joie):** niche na juna niyam ni jagya e: video ni andar 1 scroll = **agal ni problem** (chhella pachhi agla scene par). Upar scroll = pachhli problem, **puri dekhay, farithi vage nahi**. Upar (phone ma niche) naam vala tabs, Pause/Replay ane Sound. Dar problem niche "tamari shop ma aavu thay chhe?" Yes/No (jawab demo form ma lakhai jay) ane "See the fix" (fix vali screen par lai jay, "Back" sathe).
>
> **2026-12-23 no navo niyam (ochhu scroll):** upar no "1 scroll = agli problem" niyam have nathi. **1 scroll = aakhi agli video**; video na bhag jate agal vadhe, tab thi game te bhag par javay. Yes/No ane "See the fix" dar problem par nathi: video na ant ma checklist chhe. Videos ni kul lambai ~2 min 45s (dar problem 2 vakya ma).

- 1 scroll, swipe ke arrow = agla scene. Video chaltu hoy to pan **turant** aagal jay.
- Upar scroll = pachhla scene, sharu thi.
- Video puru thay: chhella frame par atke, halki movement chalu, "Replay" ane "Scroll" no ishaaro. **Loop nahi**, karan ke voice fari fari vaage to kantalo aave.
- Upar na bar ma 6 bhag, je Instagram story jem bharay. Click thi seedhu e scene.
- Pause, Sound ane Replay button. 5 second thi lambi moving vastu mate pause aapvu accessibility no niyam pan che (WCAG 2.2.2).
- Video puru thaya pachi product screen potana hathe click kari shakay (te ha padi che).

## 9. Technical design

**Mukhya vichar: ek j ghadiyal.** Camera, manso, text, screens ane sound badhu "scene ni atyare kai second che" par thi chale. Aanathi pause, replay, skip ane testing (koi pan second no screenshot) aapmele barabar chale.

```
sound chalu  -> time = audio ni ghadiyal
sound bandh  -> time = browser ni ghadiyal

dareak frame:
  t = clock.time()
  timeline.time(t)     // camera, manso, text, screens
  world.draw()         // 3D
  jo t >= ant          // hold + Replay
```

Scene nana **beat** ma vahechayelo (phone, book, walk-in…). Dareak beat no potano samay, camera, voice line, text ane sound:

```
{ key: 'ring', length: 6,
  shots: [{ from, to, lens, ease, phone: { from, to } }],
  voice: [{ at: 0.6, file: 'ring.m4a' }],
  text:  [{ at: 0.2, move: 'shake', words: 'RING RING', stick: 'deskPhone' }],
  act:   [{ at: 0.2, who: 'phone', do: 'ring' }, { at: 1.4, who: 'barber', do: 'lookAtPhone' }],
  sound: [{ at: 0.2, file: 'phone.m4a' }] }
```

Fayda: admin panel ma thi koi problem hide karo to e beat nikli jay ane baaki video barabar chale. "Four people" vali line tyare j vage jyare chare problem chalu hoy.

| File | Su thase |
|---|---|
| `resources/js/film/clock.js` | **Navi.** Ek ghadiyal: play, pause, seek |
| `resources/js/film/director.js` | **Navi.** Scene chalave, hold, replay, skip |
| `resources/js/film/text.js` | **Navi.** 8 text animation |
| `resources/js/film/sound.js` | **Navi.** Voice, music, effects |
| `resources/js/film/scenes/*.js` | **Navi.** Dareak scene ni shot list |
| `resources/js/world/actors.js` | **Navi.** Manso na expression ane actions |
| `resources/js/world/city.js`, `home.js` | **Navi.** City ane Jordan nu ghar (tabakko 2) |
| `world/journey.js` | Point ni jagya e shots |
| `story.js` | Card ane line nikle, director aave |
| `screens.js` | Timer ni jagya e scene na time par thi |
| `steps.js` | Lagbhag em j: 24 ni jagya e 7 |
| `stop.blade.php`, `app.css` | Card nikle, text layer aave |

**Library:** GSAP + SplitText + CustomEase, kul ~36 KB gzip. Badha plugin have free che ane aa prakar ni site mate license chale che. Three.js ane Lenis che e j.

**Admin panel:** screen par nu text admin ma thi badli shakase. Pan voice recorded che, etle text badle to voice juni j rahese. Admin ma e line pase aa note lakhvi.

## 10. Speed (lag na thay e mate)

| Vaat | Niyam |
|---|---|
| Ek samay e ek j jagya draw | Shop dekhay tyare city ane ghar bandh, ane ultu |
| City | Badhi buildings ek ke be draw call ma (InstancedMesh), duur nu fog ma |
| Cut pehla | Agla scene na shaders ane sound pehla thi tayar, etle cut par atke nahi |
| Phone | Bhare effects nahi (atyare che em j), ochhi buildings |
| Slow device | Pehla sharpness, pachi effects, pachi shadows ghate (atyare che em) |
| Frame atke to | Animation time par thi chale che, etle voice sathe sync tutshe nahi |

Lakshya: simulated 4x dhimu phone par atyare jevu, median 17ms.

## 11. Badha mate chale

- **Motion ochhu rakhvani setting:** video ni jagya e dareak beat nu ek sthir chitra ane text, scroll thi.
- **3D na chale to:** text ane product screens dekhay.
- **Sound vagar:** story text ane chitra thi j samjay. Aa dareak scene ni pariksha che.
- **Google ane screen reader:** aakhu text page ma HTML tarike rahe.

## 12. Tabakka

| Tabakko | Su male | Tare su karvanu |
|---|---|---|
| **1a** | Scene 1 no **pehlo beat (phone, 6s)** puro: camera, acting, text, voice, sound | Jo ane kahe: style barabar che? |
| **1b** | Hero + scene 1 + scene 2 puru, desktop ane phone | Client ne batav |
| **2** | Scene 3: city, ghar, booking | Client ne batav |
| **3** | Scene 4, 5, 6 | Client ne batav |
| **4** | Final voice, music mix, asli phone par test, juno code saaf | Final ok |

1a nano rakhyo che karan ke style ahi j nakki thay. Khoti nikle to 6 second badalvi pade, 2.5 minute nahi.

Tabakko chalu hoy tyare baaki na juna point em j chalta rahese, etle site kyarey tuteli nahi dekhay. Client ne batavva mate v4 backup pan che.

**Dareak tabakke check:** har second na screenshot (desktop + phone), voice/text sync, scroll-swipe-key, pause/replay/skip, sound on/off, slow device, 27 tests.

## 13. Jokham

| Jokham | Su karishu |
|---|---|
| Manso najik thi dhingla jeva lage | Close-up vastu par (phone, book, slip), manso medium shot ma. Ankh, mathu ane haath ni acting umervi |
| AI voice nakli lage | Pehla sample sambhalvi, pachi j aagal |
| iPhone silent switch par sound bandh | Safari ni audio setting thi upay che; asli iPhone par test jaruri |
| User badhu skip kari de | Dareak scene no mukhya vichar pehli 2–3 second ma |
| Card vagar text na vanchay | Shot ma khali jagya + pachhal halko andharo; dareak frame check |

## 14. Research na sources

- Browser sound niyam: [HTML spec](https://html.spec.whatwg.org/multipage/interaction.html), [Chrome autoplay](https://developer.chrome.com/blog/autoplay), ane Chrome ma aapdo test
- GSAP: [license](https://gsap.com/community/standard-license/), [3.13 ma badhu free](https://gsap.com/blog/3-13/), [3D camera sathe GSAP](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/)
- Audio thi animation chalavvi: [GSAP forum](https://gsap.com/community/forums/topic/17699-sync-timeline-progression-slider-with-audio-seeking/)
- Camera bhasha: [StudioBinder](https://www.studiobinder.com/videos/camera-movement-techniques/), [No Film School](https://nofilmschool.com/camera-movement-guide)
- Voice ni speed: [Typecast](https://typecast.ai/learn/explainer-video-script-template-voiceover-timing/)
- Voice license: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), [ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)
- Music: [Pixabay](https://pixabay.com/service/license/), [Mixkit](https://mixkit.co/terms/)
- iPhone silent switch: [WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322)
- Pause ane sound control: [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide), [WCAG 1.4.2](https://www.w3.org/WAI/WCAG21/Understanding/audio-control.html)

## 15. Nakki thayu (2026-12-22)

1. Voice pehla free AI (Kokoro) thi. Na game to ElevenLabs ke asli artist.
2. Jordan raatre 9 vage ghare thi book kare (tabakko 2 ma).
3. Calculator journey ma thi niche na page ma (tabakko 1b ma).

**2026-12-23 (client):** Scene 6 ma paisa wall na board par nahi, owner login ma batavvana: computer (admin panel) ane mobile app. Board par have services price list chhe.
