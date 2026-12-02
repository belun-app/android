# Competitors and feature backlog (December 2026)

What the most popular Android apps similar to Belun Tools offer, what their users complain about, and
the 25 features to build first. Prepared 2026-12-02 for Belun Tools v0.2 (`app.belun.tools`).

Legend: **[verified]** = read from a source on the date given; **[estimate]** = our judgement.
Install counts are Google Play's own counter as exposed in the store page data (more precise than the
"10M+" band shown in the UI), lifetime, en-US store, read 2026-12-02.

---

## 1. Method, sources, caveats

### 1.1 Method

1. **Candidates.** Google Play search (en, US), about 50 queries on 2026-12-02: "phone hardware test",
   "phone diagnostics", "device info", "speaker cleaner", "water eject", "dead pixel test",
   "vibration test", "sensor test", "battery health", "microphone test", "multi touch test",
   "all in one toolbox", "smart tools", "multi tools utility", "every tools", "developer tools
   offline", "json formatter", "base64", "hash generator", "regex tester", "jwt decoder", "network
   tools ping", "color picker", "qr code scanner/generator", "unit/currency converter", "percentage/
   age/date calculator", "spin the wheel", "dice roller", "random name picker", "tally counter",
   "stopwatch timer", "ruler", "bubble level", "protractor", "flashlight", "led flashlight strobe",
   "compass", "magnifier", "sound meter", "light meter lux", "metal detector", "metronome",
   "white noise", "text case converter", "text to speech", "text scanner ocr", "image compressor/
   resizer", "pdf merge", "image to pdf", "document scanner", "voice recorder", "ringtone maker",
   "morse code", "chess clock", "password generator", "nfc tools", "heart rate monitor camera",
   "phone cleaner booster", "antivirus". The first 5 to 15 results of each query were candidates.
2. **Store data** for 171 unique apps: installs, rating and rating count, the "Contains ads" flag,
   in-app purchase price range, last update, genre, full description, and the permission list from
   the store's "App permissions" dialog. Read from public Google Play pages on 2026-12-02
   **[verified]**. The top apps per group below are the ones with the most installs that fit the group.
3. **Reviews.** Up to ~150 "most relevant" and ~150 "newest" Play reviews per app for 43 key
   competitors (about 10,000 reviews), read 2026-12-02. Low reviews (1 to 2 stars, posted
   2025-01-01 or later, 1,205 reviews) were classified by keywords (ads, paywall, permissions or
   privacy, "does not work" or inaccurate, crashes, feature requests) **[verified counts; the
   keyword classification itself is approximate]**.
4. **Features** per app come from the store descriptions (what the developer claims), not from
   installing the apps.
5. **Our side**: `README.md` and `src/lib/catalog.ts` of this repo (13 tools in v0.2),
   `D:\work\belun.app\apps\web\src\data\categories.ts` (the website catalogue),
   `D:\work\belun-tool-engines\README.md` (255 modules; the app uses `@belun-app/tool-engines`
   0.2.0), and the v1 spec `D:\work\belun.app\docs\mobile\android-v1-spec.md` (planned phone checks).

### 1.2 Sources

| Source | What | Date |
|---|---|---|
| Google Play store pages and permission dialogs, `play.google.com/store/apps/details?id=…` (en, US) | installs, rating, ads flag, IAP, last update, permissions, descriptions | 2026-12-02 |
| Google Play reviews (same apps) | complaints, review dates | 2026-12-02 |
| [AppGoblin: DevCheck](https://appgoblin.info/apps/flar2.devcheck) | cross-check: 13.1M, 4.6, no ads, IAP; SDK scan 2026-10-08 found only Google and Square dev SDKs | crawled 2026-12-01, read 2026-12-02 |
| v1 spec section 5 (AppGoblin, chrome-stats, F-Droid) | Phone Doctor Plus declares no ads but its APK contains the Google ad SDK, OneSignal and Firebase Analytics; DevBuddy has `AD_ID` | 2026-12-01 |
| [Play policy: Deceptive Behavior](https://support.google.com/googleplay/android-developer/answer/9888077?hl=en) | misleading claims, "functionalities that are not possible to implement", ads mimicking system warnings | read 2026-12-02 |
| [Play policy: Permissions and APIs that access sensitive information](https://support.google.com/googleplay/android-developer/answer/9888170?hl=en) | declarations for `QUERY_ALL_PACKAGES`, background location, Accessibility API, All files access, SMS/Call log, exact alarms, photo and video permissions | read 2026-12-02 |
| [Play policy: Health apps](https://support.google.com/googleplay/android-developer/answer/16679511?hl=en), [Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291) | health declaration for every app, "not a medical device" disclaimer, device-sensor health functions must state compatibility | read 2026-12-02 (search summary) |

Not usable on 2026-12-02: AppBrain (HTTP 403), the Exodus Privacy report page (spam content),
Reddit search (no relevant recent threads found). Hash Droid (`com.hobbyone.HashDroid`, F-Droid) and
the old "All-In-One Toolbox" (`imoblife.toolbox.full`) return 404 on Play.

### 1.3 Caveats

- **US English store only.** Russian-language demand (Play RU, RuStore) is not measured. Since half
  of Belun's UI and the site's traffic are Russian, check RU queries in Play Console after launch.
- **Installs are lifetime** and include old installs, promotions and preinstalls; they show demand
  for a category, not current market share. Google's own Calculator (3.7B) is a preinstall.
- **"Contains ads" is self-declared** by the developer (Phone Doctor Plus declares none, yet its APK
  contains an ad SDK). The **permission list** is the manifest as Play shows it ("full network access" =
  `INTERNET`); it does not say when an app uses a permission.
- **Feature counts** are from descriptions; a feature an app has but does not describe is missed.
- **Effort sizes, scores and risk notes are estimates.**
- Some apps have no "last updated" value in the page data; shown as n/a.

---

## 2. Groups

Permissions column: dangerous runtime groups (location, camera, mic, phone state, storage, contacts,
accounts, calendar), "overlay" (draw over other apps), "running apps" / "system state", and `INTERNET`.

### 2.1 Phone diagnostics and hardware info

| App (package) | Developer | Installs | Rating (count) | Ads; IAP | Last update | Notable permissions |
|---|---|---|---|---|---|---|
| CPU-Z (`com.cpuid.cpu_z`) | CPUID | 113.4M | 3.28 (377K) | ads; IAP $0.49 - $1.60 | 2026-08-01 | INTERNET |
| AIDA64 (`com.finalwire.aida64`) | FinalWire Ltd | 28.3M | 4.23 (75K) | ads; IAP $1.79 | 2026-11-02 | camera, storage, INTERNET |
| Device Info: System & CPU Info (`com.ytheekshana.deviceinfo`) | Yasiru Nayanajith | 14.2M | 4.78 (243K) | ads; IAP $2.49 - $99.99 | 2026-11-20 | location, mic, phone state, storage, overlay, INTERNET |
| DevCheck Device & System Info (`flar2.devcheck`) | flar2 | 13.2M | 4.6 (35K) | no ads; IAP $1.99 - $24.99 | 2026-12-02 | location, camera, mic, phone state, overlay, system state, INTERNET |
| CPU X - Device & System info (`com.abs.cpu_z_advance`) | Absut | 12.8M | 4.68 (268K) | ads; IAP $2.99 - $6.99 | 2026-08-27 | camera, INTERNET |
| Device Info HW (`ru.andr7e.deviceinfohw`) | Andrey Efremov | 8.4M | 4.4 (14K) | no ads; no IAP | 2026-08-31 | camera, INTERNET |
| TestM (`com.testm.app`) | TestM | 3.8M | 2.59 (24K) | no ads; no IAP | 2023-08-24 | location, camera, mic, call phone, storage, overlay, INTERNET |
| Test Your Android (`hibernate.v2.testyourandroid`) | Hibernate | 2.4M | 3.92 (12K) | ads; IAP $0.99 - $4.99 | 2026-11-14 | location, camera, mic, phone state, INTERNET |
| Phone Doctor Plus (`com.idea.PhoneDoctorPlus2`) | iDea Mobile Tech | 2.1M | 3.85 (6K) | "no ads" (ad SDK found, see 1.2); no IAP | 2026-10-06 | location, camera, mic, phone state, storage, running apps, INTERNET |
| Testy: Test your phone (`com.robertlevonyan.testy`) | One Music Player | 1.4M | 3.94 (3K) | ads; IAP $0.99 - $99.99 | 2025-06-22 | location, camera, mic, phone state, INTERNET |

Two kinds: **info apps** (CPU-Z, AIDA64, Device Info HW: specs and live monitors) and **test
apps** (TestM, Test Your Android, Testy, Phone Doctor Plus: guided hardware tests, often for buying
or selling a used phone). The leaders (DevCheck, Device Info, CPU X) do both. Every one of the ten
requests `INTERNET`; 6 of 10 request location.

Features of these 10 apps (from descriptions):

| Feature | Apps (of 10) |
|---|---|
| Device / system info (SoC, RAM, storage, Android, screen) | 10 |
| Battery info (level, temperature, voltage, current, health) | 9 |
| Sensor list and live values | 9 |
| Touch / multitouch test | 7 |
| Speaker and earpiece test | 6 |
| Flashlight test or tool | 6 |
| Camera specs (no capture) | 5 |
| Display colour / dead pixel test | 5 |
| Microphone test | 5 |
| Vibration test | 5 |
| Fingerprint / biometric test | 5 |
| Connectivity tests (Wi-Fi, Bluetooth, GPS, cellular) | 5 |
| Real-time CPU frequency / temperature monitor | 5 |
| Volume buttons test | 4 |
| Charging port / charger test | 4 |
| Proximity and light sensor test | 4 |
| Front / back camera capture test | 4 |
| Installed apps list or analyzer | 4 |
| Headset jack test | 3 |
| Report export or share (text, PDF, link) | 3 |
| Widgets / floating monitors | 3 |
| Extra tools (compass, level, ruler, QR, sound meter) | 3 |
| NFC info or test | 2 |
| Root / integrity check | 2 |
| Benchmarks (CPU, storage) | 2 |
| Trade-in price / IMEI check | 2 |
| Codec list | 2 |

### 2.2 Single-purpose phone checks: speaker, screen, battery, sensors, mic, vibration, NFC

| App (package) | Developer | Installs | Rating (count) | Ads; IAP | Last update | Notable permissions |
|---|---|---|---|---|---|---|
| Speaker Cleaner・Volume Booster (`ioapp.speaker.dustwater`) | Firehawk | 27.5M | 4.64 (226K) | ads; IAP $0.99 - $99.99 | 2026-11-30 | INTERNET |
| Speaker cleaner - Remove water (`com.boedec.hoel.speaker.cleaner.remove.water`) | Hoel Boedec | 20.4M | 4.66 (123K) | ads; IAP $2.00 - $5.00 | 2026-09-13 | INTERNET |
| Speaker Cleaner Volume Booster (`speakercleaner.watereject.dustremover`) | Sky Technology Labs | 3.3M | 4.77 (23K) | ads; IAP $4.99 - $59.99 | 2026-11-27 | mic, INTERNET |
| Speaker Cleaner: Water Eject (`com.clean.speaker.ejectwater`) | World Labs Global | 2.4M | 4.4 (18K) | ads; IAP $3.99 - $49.99 | 2026-11-11 | mic, INTERNET |
| Dead Pixels Test and Fix (`com.zoox.deadpixelfix`) | ZooxSoft | 9.0M | 3.8 (91K) | ads; no IAP | 2026-11-01 | INTERNET |
| Display Tester (`com.gombosdev.displaytester`) | Brain_trapp | 2.6M | 4.11 (8K) | ads; no IAP | 2026-11-15 | storage, INTERNET |
| Touch Screen Test (`com.microsys.TouchScreenTest`) | Microsys Com | 2.2M | 4.31 (5K) | no ads; no IAP | 2026-06-26 | INTERNET |
| MultiTouch Test (`com.easylabs.multitouch`) | Easy Labs | 1.6M | 4.45 (2K) | ads; no IAP | 2025-10-28 | INTERNET |
| Screen Check: Dead Pixels Test (`com.bean.android.screeninspector`) | OnTheBean | 881K | 4.38 (8K) | no ads; no IAP | 2026-08-08 | none |
| AccuBattery (`com.digibites.accubattery`) | Digibites | 41.5M | 4.67 (613K) | ads; IAP $1.19 - $24.99 | 2025-11-06 | overlay, system state, INTERNET |
| Ampere (`com.gombosdev.ampere`) | Brain_trapp | 33.2M | 4.54 (333K) | ads; IAP $1.99 | 2026-11-24 | INTERNET |
| Battery Guru: Battery Health (`com.paget96.batteryguru`) | Paget96 | 4.0M | 4.5 (36K) | ads; IAP $0.89 - $12.99 | 2026-11-21 | overlay, INTERNET |
| phyphox (`de.rwth_aachen.phyphox`) | RWTH Aachen University | 3.9M | 4.72 (9K) | no ads; no IAP | 2026-09-02 | location, camera, mic, storage, INTERNET |
| Sensor Test (`ru.andr7e.sensortest`) | Andrey Efremov | 2.4M | 4.29 (4K) | no ads; no IAP | 2026-08-31 | none |
| Physics Toolbox Sensor Suite (`com.chrystianvieyra.physicstoolboxsuite`) | Vieyra Software | 1.9M | 4.8 (27K) | no ads; IAP $5.99 | 2026-11-30 | location, camera, mic, INTERNET |
| Mic Test (`lauresprojects.com.mictest`) | Laureano | 2.1M | 4.34 (3K) | no ads; no IAP | 2026-05-20 | mic |
| Earphones Test+ (`lauresprojects.com.earphones`) | Laureano | 1.7M | 4.1 (4K) | no ads; no IAP | 2025-09-07 | none |
| Custom Vibrator / Haptic Test (`hannepps.tools.vibrationtest`) | Hannepps | 162K | 3.43 (392) | ads; IAP $0.99 | n/a | INTERNET |
| NFC Tools (`com.wakdev.wdnfc`) | wakdev | 16.3M | 4.26 (59K) | no ads; no IAP | 2026-10-05 | none (NFC is a normal permission) |

Demand by check (sum of the apps above, **[verified]** installs): speaker cleaner ~54M, battery ~79M,
NFC 16M, screen and touch ~16M, sensors ~8M, mic and earphones ~4M, vibration 0.16M. Vibration tests
alone have almost no demand; they matter only as part of a full check.

Merged features:

| Feature | Apps offering it |
|---|---|
| Speaker: auto clean (tone or sweep, ~50-60 s) | 4 of 4 speaker apps read |
| Speaker: manual frequency choice | 4 of 4 |
| Speaker: vibration mode while cleaning | 4 of 4 |
| Speaker: "dust" mode | 3 of 4 |
| Speaker: left / right / earpiece test after cleaning | 3 of 4 |
| Speaker: "volume booster" | 3 of 4 (claim risk, see section 7) |
| Speaker: decibel meter, cleaning reminders | 1 of 4 each |
| Screen: full-screen solid colours | 5 of 5 screen apps |
| Screen: multitouch (pointer count, traces) | 4 of 5 |
| Screen: touch grid / dead zones | 3 of 5 |
| Screen: auto-cycling colours with interval | 3 of 5 |
| Screen: display info (resolution, dpi, refresh) | 3 of 5 |
| Screen: gradients, banding, gamma, viewing angle | 2 of 5 |
| Screen: "fix" stuck pixels / "repair" burn-in by flashing | 2 of 5 (claim risk) |
| Screen: defect explanations (dead vs stuck vs burn-in) | 2 of 5 |
| Battery: live current (mA), voltage, temperature, charger comparison | 3 of 3 |
| Battery: estimated capacity / health % from own charges | 2 of 3 (needs background tracking) |
| Battery: charge alarm (e.g. 80 %), drain alerts, per-app usage | 2 of 3 (background service, usage access) |
| Sensors: list with green/red status, live graphs | 3 of 3 |
| Sensors: CSV export, acoustics (tone generator, spectrum), light, magnetometer | 2 of 3 |
| Mic: record, play back, level meter, choose source (raw vs voice call) | Mic Test |
| Earphones: 1 kHz reference, 10 Hz-20 kHz sweep, pink noise, L/R check, headset button test | Earphones Test+ |
| NFC: read tag (type, UID, memory, NDEF), write records, tasks | NFC Tools |

### 2.3 All-in-one toolboxes

| App (package) | Developer | Installs | Rating (count) | Ads; IAP | Last update | Notable permissions |
|---|---|---|---|---|---|---|
| All Tools: 70+ Utilities (`com.pradhyu.alltoolseveryutility`) | ATEU Softwares | 4.2M | 4.56 (29K) | ads; IAP $4.79 - $18.99 | 2026-11-27 | location, camera, mic, phone state, storage, overlay, INTERNET |
| Smart Tools - All In One (`com.pcmehanik.smarttoolbox`) | PC Mehanik | 3.5M | 4.47 (13K) | ads; IAP $2.99 | 2026-08-11 | location, camera, mic, storage, INTERNET |
| 3C All-in-One Toolbox (`ccc71.at.free`) | 3c | 1.8M | 4.3 (16K) | ads; IAP $0.49 - $16.99 | 2026-10-25 | location, camera, phone state, storage, contacts, accounts, overlay, running apps, INTERNET; 2 accessibility services |
| Smart Tools (`kr.aboy.tools`) | Smart Tools co. | 1.5M | 4.54 (67K) | no ads; paid once (per reviews) | 2026-08-10 | location, camera, mic, storage (no INTERNET) |
| Smart Tools - Multipurpose Kit (`com.droidfoundry.tools`) | DIGIT GROVE | 1.3M | 4.19 (14K) | ads; IAP $0.49 - $9.49, subscription | 2026-11-28 | location, camera, mic, INTERNET |
| Tooly Toolbox All Tools In One (`com.yousx.thetoolsapp`) | Futurecraft App Studio | 663K | 4.24 (6K) | ads; IAP $0.99 - $9.99 | 2026-11-20 | location, camera, storage, INTERNET |
| All In One Tools-Smart Toolbox (`com.smart.toolkit.all.in.one.barcode.scanner.qr.notes.toolbox`) | Digital Ware Zone | 568K | 4.38 (3K) | ads; IAP $9.99 | 2026-08-18 | location, camera, mic, storage, overlay, INTERNET |
| Smart Tools-All in one Tools (`com.smarttools.nktech`) | Nk Andro Technologies | 289K | 4.0 (1K) | ads; IAP $0.49 - $15.99 | 2026-04-21 | location, camera, mic, storage, INTERNET |
| OmniTools - All-in-One Toolkit (`com.snitl.omnitools`) | Snitl | 80K | 4.71 (1K) | no ads; IAP $0.99 - $4.99 | 2026-07-22 | location, camera, mic, storage, contacts, calendar, INTERNET |

Toolboxes are a small category next to single-purpose apps: the biggest has 4.2M installs while a
single flashlight has 120M. Smart Tools co. (`kr.sira.*`) shows the alternative: separate apps per
tool (ruler 4.1M, compass 35.0M, sound meter 20.6M, metal detector 25.8M, unit converter 17.9M), plus
the bundle. **Closest concept to Belun:** Smart Tools - Multipurpose Kit (102 tools in 9 groups, search,
favourites, recent, widgets, Quick Settings tiles, 57 languages, tools hidden when the phone lacks the
hardware), but with Google ads, a subscription, location and `INTERNET`. 3C is a system manager (root,
accessibility services, task killer), a different product.

Features of the 7 general toolboxes (All Tools, Smart Tools - All In One, Smart Tools, Multipurpose
Kit, Tooly, All In One Tools-Smart Toolbox, OmniTools):

| Feature | Apps (of 7) |
|---|---|
| Unit converter | 6 |
| Compass | 5 |
| Magnifier | 5 |
| Currency converter (online rates) | 5 |
| Calculator (basic / scientific / graphing) | 5 |
| Metal detector / magnetic field meter | 5 |
| QR scan or generate | 5 |
| Bubble level | 4 |
| Ruler | 4 |
| Protractor | 4 |
| Flashlight (with strobe / SOS) | 4 |
| Sound meter | 4 |
| Vibrometer | 4 |
| Speedometer / GPS / altimeter (location) | 4 |
| Colour picker / detector | 4 |
| Everyday calculators (percentage, age, date, loan, tip) | 4 |
| BMI, pedometer, period or heart rate (health) | 4 |
| Light meter (lux) | 3 |
| Stopwatch / timers / pomodoro | 3 |
| Random (dice, coin, wheel, numbers) | 3 |
| Metronome / tuner / piano | 3 |
| Tone generator / dog whistle | 3 |
| Text to speech / speech to text | 3 |
| OCR text scanner | 3 |
| Notes / checklist | 3 |
| Mirror | 3 |
| Internet speed test | 3 |
| Device / battery info | 3 |
| Counter | 2 |
| Text tools (counter, case, stylish text) | 2 |
| Developer tools (JSON, hash, Base64, number base) | 2 |
| Image tools (resize, compress, crop) | 2 |
| Morse code | 2 |
| Time zones / world clock | 2 |
| Translator | 2 |
| Document scanner / PDF | 1 |

None of the 17 multi-feature apps in 2.1 and 2.3 describes a speaker cleaner, although single-purpose
speaker cleaners have ~54M installs: Belun's speaker cleaner is rare in a bundle.

### 2.4 Developer utilities

| App (package) | Developer | Installs | Rating (count) | Ads; IAP | Last update | Notable permissions |
|---|---|---|---|---|---|---|
| Fing - Network Tools (`com.overlook.android.fing`) | Fing Limited | 79.8M | 4.52 (946K) | no ads; IAP $0.99 - $69.99 | 2026-11-18 | location, camera, phone state, storage, contacts, INTERNET |
| Termux (`com.termux`) | Fredrik Fornwall | 45.1M | 4.51 (171K) | no ads; no IAP | 2026-10-09 | mic, INTERNET |
| IP Tools: Network Utilities (`com.ddm.iptools`) | IP Tools | 25.3M | 4.63 (228K) | ads; IAP $1.99 - $289.99 | 2026-11-15 | location, INTERNET |
| Json Genie: JSON Viewer/Editor (`com.tuyware.jsongenie`) | Tuyware | 7.4M | 4.02 (19K) | ads; IAP $4.99 | 2026-11-29 | storage, INTERNET |
| PingTools Network Utilities (`ua.com.streamsoft.pingtools`) | Yaroslav Syrytsia | 7.2M | 4.63 (80K) | ads; no IAP | 2026-11-18 | location, phone state, overlay, INTERNET |
| Network Analyzer (`net.techet.netanalyzerlite.an`) | Jiri Techet | 5.9M | 4.74 (56K) | ads; no IAP | 2026-08-08 | location, phone state, INTERNET |
| Color Grab (`com.loomatix.colorgrab`) | Loomatix | 3.6M | 4.47 (16K) | ads; IAP $3.49 | 2021-02-09 | camera, storage, INTERNET |
| Dev Tools (Developer) (`cn.trinea.android.developertools`) | TimeShining | 2.8M | 4.52 (16K) | ads; IAP $3.99 | 2026-11-17 | location, phone state, storage, overlay, INTERNET |
| Color Picker: Find Name & Code (`gmikhail.colorpicker`) | Mikhail Gribanov | 1.9M | 4.22 (6K) | ads; IAP $4.99 | 2026-07-08 | camera, INTERNET |
| Developer Tools (`com.roysolberg.android.developertools`) | Roy Solberg | 1.8M | 4.18 (4K) | ads; no IAP | 2026-11-01 | location, INTERNET |
| Base64 Encoder Decoder (`com.utilitiesonline.base64`) | Softo Tech | 107K | 4.17 (413) | no ads; no IAP | 2026-09-23 | camera, storage, INTERNET |
| HashCalc: MD5, SHA, HMAC (`com.goyalsoftech.hashcalc`) | Goyal Softech | 70K | 4.35 (172) | no ads; no IAP | 2026-10-27 | storage (no INTERNET) |
| JSON Formatter (`com.blogspot.mravki.formatter`) | Mincho Kolev | 19K | 4.25 (56) | ads; no IAP | n/a | INTERNET |
| DevBuddy: Offline Dev Toolkit (`com.cosmovex.devbuddy`) | CosmoVex | 682 | n/a | ads; IAP $4.99 - $9.99 | n/a | INTERNET |
| JWT Decoder (`info.camposha.jwt_decoder`) | Clement Ochieng | 410 | n/a | no ads; no IAP | n/a | INTERNET |

Text-in/text-out developer utilities (hash, Base64, JWT, JSON formatting, regex, UUID) have almost no
standalone demand on Play: the best has 107K installs. Demand is in **network tools** (Fing, IP Tools,
PingTools, Network Analyzer: ~118M together), which all need `INTERNET` and location (Wi-Fi SSID and
scan results), and in **JSON files** (Json Genie opens files from storage, links and ZIPs). DevBuddy
(27 tools, "nothing leaves the device") is the only direct "offline dev toolkit" and has 682 installs
while requesting `INTERNET` and `AD_ID`.

Merged features (network apps = Fing, IP Tools, PingTools, Network Analyzer):

| Feature | Apps | Needs |
|---|---|---|
| Ping, traceroute, DNS lookup, port scan, LAN device scan | 4 of 4 network apps | INTERNET; LAN scan also nearby Wi-Fi / location |
| Wi-Fi analyzer (channels, signal) | 3 of 4 | location (`ACCESS_FINE_LOCATION`) |
| My public IP, Whois, IP calculator | 3, 2, 2 of 4 | INTERNET (IP calculator works offline) |
| Speed test | 2 of 4 | INTERNET |
| JSON view, validate, fix, tree/table, open files | Json Genie, DevBuddy, Tooly | storage via picker |
| Hash text and file, compare, HMAC, hash type detector | HashCalc, DevBuddy, Multipurpose Kit | none |
| Base64 / URL / HTML entities / binary | Base64 app, DevBuddy, Multipurpose Kit | none |
| JWT decode | JWT Decoder, DevBuddy | none |
| Colour from camera with names, HEX/RGB/HSL/CMYK/LAB, palettes | Color Grab, Color Picker | camera |
| Device dev info (build props, dp sizes, features), APK extract | Developer Tools, Dev Tools | `QUERY_ALL_PACKAGES` for app lists |

### 2.5 Everyday small utilities

| App (package) | Developer | Installs | Rating (count) | Ads; IAP | Last update | Notable permissions |
|---|---|---|---|---|---|---|
| **QR and barcodes** | | | | | | |
| QR & Barcode Scanner (`com.gamma.scan`) | Gamma Play | 865.9M | 4.8 (4.9M) | ads; no IAP | 2026-11-06 | camera, storage, INTERNET |
| QR & Barcode Scanner (`com.teacapps.barcodescanner`) | TeaCapps | 460.0M | 4.61 (3.8M) | ads; IAP $5.99 - $6.99 | 2026-03-26 | location, camera, storage, contacts, INTERNET |
| FreeScan QR Code Scanner (`app.qrcode`) | Easy to Use QR Code Scanner | 52.9M | 4.4 (329K) | ads; IAP $1.99 - $15.99 | 2026-11-17 | camera, storage, INTERNET |
| QR Code Generator: Fast & Easy (`com.appplanex.qrcodegeneratorscanner`) | AppPlanex | 197K | 4.9 (2K) | ads; IAP $1.99 - $49.99 | 2026-10-20 | camera, storage, contacts, INTERNET |
| **Converters and calculators** | | | | | | |
| Unit Converter (`kr.sira.unit`) | Smart Tools co. | 17.9M | 4.34 (222K) | ads; no IAP | 2026-11-05 | INTERNET |
| Unit Converter (`com.androidapps.unitconverter`) | DIGIT GROVE | 11.0M | 4.47 (190K) | ads; IAP $1.99 - $6.49 | 2026-10-03 | INTERNET |
| Xe Money Transfer & Currency (`com.xe.currency`) | XE.com | 26.5M | 4.56 (419K) | ads; no IAP | 2026-11-27 | location, camera, mic, storage, INTERNET |
| Easy Currency Converter (`com.easy.currency.extra.androary`) | ExtraAndroary | 19.6M | 4.75 (117K) | ads; IAP $3.89 | 2026-11-12 | INTERNET |
| ClevCalc - Calculator (`com.dencreak.dlcalculator`) | Cleveni | 194.3M | 4.64 (1.2M) | ads; IAP $2.99 - $24.99 | 2026-11-27 | INTERNET |
| Calculator Plus with History (`com.digitalchemy.calculator.freedecimal`) | Digitalchemy | 66.6M | 4.86 (920K) | ads; IAP $0.69 - $11.99 | 2026-11-13 | INTERNET |
| All-In-One Calculator (`all.in.one.calculator`) | allinonecalculator.com | 20.2M | 4.58 (171K) | ads; IAP $1.99 - $14.99 | 2026-08-11 | INTERNET |
| Age Calculator: Date of Birth (`com.happyverse.agecalculator`) | Happy-verse | 9.6M | 4.71 (178K) | ads; IAP $4.00 - $19.00 | 2025-12-23 | INTERNET |
| Percentage Calculator (`info.percentagecalculator`) | Omni Calculator | 4.5M | 3.88 (22K) | ads; IAP $0.99 - $1.99 | n/a | INTERNET |
| Date Calculator (`com.ng_labs.dateandtime`) | ng-labs | 1.4M | 4.6 (16K) | no ads; no IAP | 2026-09-03 | none |
| **Random and decisions** | | | | | | |
| Spin The Wheel - Random Picker (`com.spinthewheeldecider`) | noblepete | 42.8M | 4.82 (152K) | ads; IAP $6.49 | 2026-09-12 | INTERNET |
| Dice Roller! (`com.harryfo.dice`) | Harry Foster | 21.5M | 4.71 (53K) | ads; IAP $1.99 | 2026-11-02 | camera, storage, INTERNET |
| Spinning Wheel + Roulette (`com.komorebi.roulette`) | Komorebi | 14.3M | 4.67 (56K) | ads; IAP $1.99 - $23.99 | 2026-09-28 | INTERNET |
| Random Name Picker (`com.randomappsinc.studentpicker`) | RandomAppsInc | 1.1M | 4.73 (6K) | no ads; IAP $0.99 | 2025-04-19 | camera, mic, storage, INTERNET |
| **Time and counting** | | | | | | |
| Stopwatch Timer (`com.hybrid.stopwatch`) | Appozitive | 24.9M | 4.46 (249K) | ads; IAP $9.99 - $19.99 | 2026-11-27 | storage, overlay, INTERNET |
| Chess Clock (`com.chess.clock`) | Chess.com | 13.0M | 4.6 (25K) | no ads; no IAP | 2025-01-16 | none |
| Multi Timer: Timer + Stopwatch (`com.digitalchemy.timerplus`) | Digitalchemy | 4.4M | 4.7 (25K) | ads; IAP $0.69 - $14.99 | 2026-10-20 | storage, INTERNET |
| Tally Counter (`de.cliff.strichliste`) | Marcel Bochtler | 803K | 4.53 (8K) | ads; IAP $0.99 - $7.99 | 2026-11-29 | INTERNET |
| **Sensor and camera tools** | | | | | | |
| Flashlight (`com.splendapps.torch`) | Splend Apps | 120.0M | 4.77 (1.0M) | ads; IAP $0.99 | 2026-11-30 | camera, INTERNET |
| Flashlight (`com.peacock.flashlight`) | Lighthouse | 107.4M | 4.31 (313K) | ads; IAP $1.99 | 2025-01-16 | location, camera, INTERNET |
| Digital Compass (`com.vincentlee.compass`) | Axiomatic | 45.5M | 4.65 (639K) | ads; IAP $3.99 - $9.99 | 2026-07-28 | location, INTERNET |
| Smart Compass (`kr.sira.compass`) | Smart Tools co. | 35.0M | 4.29 (249K) | ads; no IAP | 2026-11-23 | location, camera, storage, INTERNET |
| Bubble level (`net.androgames.level`) | PixelProse | 40.4M | 4.32 (298K) | ads; IAP $2.99 - $19.99 | 2026-11-28 | location, camera, INTERNET |
| Bubble Level (`com.gamma.bubblelevel`) | Gamma Play | 19.0M | 4.69 (335K) | ads; no IAP | 2025-08-21 | INTERNET |
| Ruler (`org.nixgame.ruler`) | NixGame | 32.9M | 4.31 (116K) | ads; no IAP | 2026-10-26 | INTERNET |
| Smart Protractor (`kr.sira.protractor`) | Smart Tools co. | 5.2M | 4.03 (18K) | ads; no IAP | 2026-10-06 | camera, INTERNET |
| Metal Detector (`kr.sira.metal`) | Smart Tools co. | 25.8M | 4.04 (115K) | ads; no IAP | 2026-11-04 | INTERNET |
| Light Meter - Lux Meter (`com.lux.light.meter`) | Coolexp | 2.1M | 4.6 (18K) | ads; IAP $2.99 | 2026-10-21 | INTERNET |
| Magnifier + Flashlight (`com.app2u.magnifier`) | App2U | 21.7M | 4.84 (244K) | ads; IAP $1.99 | 2026-11-23 | camera, storage, INTERNET |
| Magnifier & Microscope [Cozy] (`com.hantor.CozyMag`) | HANTORM | 19.7M | 4.72 (127K) | ads; no IAP | 2026-09-07 | camera, storage, INTERNET |
| **Sound** | | | | | | |
| Sound Decibel Meter (`com.splendapps.decibel`) | Splend Apps | 26.4M | 4.68 (636K) | ads; IAP $0.99 | 2026-11-30 | mic, INTERNET |
| Sound Meter (`com.gamebasic.decibel`) | rootApps | 24.6M | 4.46 (187K) | ads; IAP $0.79 | 2026-08-27 | mic, storage, INTERNET |
| Sound Meter (`kr.sira.sound`) | Smart Tools co. | 20.6M | 4.42 (205K) | ads; no IAP | 2026-10-27 | mic, storage, INTERNET |
| Metronome Beats (`com.andymstone.metronome`) | Stonekick | 28.9M | 4.74 (183K) | ads; IAP $2.29 - $9.99 | 2026-11-25 | storage, INTERNET |
| White Noise Lite (`com.tmsoft.whitenoise.lite`) | TMSOFT | 6.4M | 4.54 (68K) | ads; no IAP | 2026-11-17 | location, mic, INTERNET |
| Easy Voice Recorder (`com.coffeebeanventures.easyvoicerecorder`) | Digipom | 100.3M | 4.69 (625K) | ads; IAP $1.49 - $4.99 | 2026-11-24 | mic, phone state, storage, INTERNET |
| MP3 Cutter and Ringtone Maker (`ringtone.maker.mp3.cutter.audio`) | InShot | 91.9M | 4.66 (731K) | ads; IAP $3.99 - $39.99 | 2026-11-27 | storage, contacts, INTERNET |
| **Text** | | | | | | |
| Text Scanner [OCR] (`com.peace.TextScanner`) | Peace | 11.2M | 4.2 (186K) | ads; IAP $1.49 - $119.99 | 2026-10-30 | camera, storage, INTERNET |
| Text to Speech (`com.alpaca.android.readout`) | Alpaca Works | 5.2M | 4.7 (84K) | ads; IAP $2.49 - $8.99 | 2026-11-05 | INTERNET |
| Morse Mania: Learn Morse Code (`net.countrymania.morse`) | Dong Digital | 2.1M | 4.85 (37K) | no ads; IAP $0.99 - $8.49 | 2025-08-31 | camera, INTERNET |
| Password Generator (`com.vecturagames.android.app.passwordgenerator`) | Vectura Games | 910K | 4.79 (4K) | no ads; no IAP | 2026-11-20 | none |
| ColorNote Notepad Notes (`com.socialnmobile.dictapps.notepad.color.note`) | Notes | 207.2M | 4.88 (4.0M) | no ads; IAP $1.99 - $15.99 | 2026-10-28 | storage, INTERNET |
| **Images and PDF** | | | | | | |
| CamScanner (`com.intsig.camscanner`) | INTSIG | 586.9M | 4.57 (5.1M) | ads; IAP $0.49 - $399.99 | 2026-12-01 | location, camera, storage, running apps, INTERNET |
| Adobe Scan (`com.adobe.scan.android`) | Adobe | 265.4M | 4.61 (3.0M) | no ads; IAP $1.99 - $69.99 | 2026-11-03 | camera, mic, storage, contacts, accounts, INTERNET |
| Image to PDF - PDF Maker (`imagetopdf.pdfconverter.jpgtopdf.pdfeditor`) | Simple Design | 101.7M | 4.86 (2.5M) | ads; IAP $1.99 | 2026-10-29 | camera, storage, INTERNET |
| Document Scanner - PDF Creator (`com.cv.docscanner`) | Lufick Technology | 100.6M | 4.74 (3.0M) | ads; IAP $1.49 - $199.00 | 2026-11-23 | camera, storage, INTERNET |
| Photo & Picture Resizer (`com.simplemobilephotoresizer`) | Farluner | 43.4M | 4.53 (271K) | ads; IAP $0.99 - $39.99 | 2026-11-19 | storage, INTERNET |
| iLovePDF (`com.ilovepdf.www`) | iLovePDF | 23.1M | 4.64 (362K) | no ads; IAP $5.99 - $46.99 | 2026-11-20 | camera, storage, INTERNET |
| PDF Merge: Scan, Sign & Edit (`com.benzveen.utility.pdftool`) | Benzveen | 5.3M | 3.93 (36K) | ads; IAP $5.99 | 2026-02-02 | camera, INTERNET |
| Compress Image - MB to KB (`com.psoffritti.compress.image`) | Double Ape | 4.1M | 4.63 (72K) | ads; IAP $5.99 - $42.99 | 2026-12-01 | storage, INTERNET |

Merged features of the leaders, per sub-group (from descriptions):

| Sub-group | Feature (leaders offering it) |
|---|---|
| QR | scan camera (all), scan from image (most), history (all), generate (all leaders), barcodes EAN/UPC/Code128 (all), Wi-Fi / contact / URL actions (all), product lookup online (Gamma, TeaCapps) |
| Converters | unit categories 20 to 70+ (both unit leaders), favourites and history, currency with daily online rates (all currency apps), offline last rates (Xe, Easy) |
| Calculators | history (Calculator Plus, ClevCalc), 30 to 100 sub-calculators: percentage, loan, discount, tip, age, date, unit price, fuel, BMI (ClevCalc, All-In-One) |
| Random | custom wheels with saved lists, weights, elimination mode (wheel apps), 1 to 10+ dice of many types (Dice Roller) |
| Time | multiple named timers, presets, laps, background alarm with notification (all), floating timer (Stopwatch Timer: overlay) |
| Sensor tools | calibration (level, ruler, compass), true north (compass + location), angle in degrees / % slope (level), camera-overlay protractor, magnetic field in µT (metal detector), magnifier with torch and freeze frame |
| Sound | dB with min/avg/max, history graph, reference examples (all sound meters), calibration offset (some), recording export |
| Text | TTS with voices, speed, pitch, export audio (TTS apps), OCR with copy and translate (Text Scanner) |
| Images / PDF | batch resize to KB target, keep EXIF option, image to PDF with page size and margins, merge / split / compress PDF, scanner edge detection and filters, OCR (scanners) |

---

## 3. Combined feature frequency and demand

"Bundles" = of the 17 multi-feature apps (10 diagnostics in 2.1, 7 toolboxes in 2.3). "Top single
app" = the most-installed single-purpose app for that feature found on 2026-12-02 **[verified]**.
"Low-review signal" = what 1-2 star reviews since 2025 say about that kind of app (section 8).

| Feature | Bundles (of 17) | Top single app (installs) | Low-review signal |
|---|---|---|---|
| QR / barcode scanner | 4 | Gamma Play 865.9M | ads, forced consent, paywall |
| Document scanner / image to PDF | 1 | CamScanner 586.9M; Image to PDF 101.7M | ads |
| Calculator family (percentage, age, date, loan) | 4 | ClevCalc 194.3M; All-In-One Calculator 20.2M; Age 9.6M | ads |
| Flashlight / SOS / strobe | 10 | Splend Flashlight 120.0M | ads |
| Device / system info | 12 | CPU-Z 113.4M | full-screen ads with sound (CPU-Z 60 of 90 low reviews) |
| Voice recorder | 0 | Easy Voice Recorder 100.3M | — |
| Audio cutter / ringtone | 0 | MP3 Cutter 91.9M | — |
| Network tools (ping, DNS, LAN) | 0 | Fing 79.8M | ads |
| Battery info / charge current | 11 | AccuBattery 41.5M; Ampere 33.2M | inaccurate readings on new phones |
| Compass | 8 | Digital Compass 45.5M | inaccurate (15 of 54 low reviews), consent wall |
| Image resize / compress | 2 | Photo & Picture Resizer 43.4M | ads, paywall (5-photo limit) |
| Spin the wheel / random | 3 | Spin The Wheel 42.8M; Dice 21.5M | few complaints |
| Bubble level | 6 | PixelProse 40.4M | ads |
| Ruler | 5 | NixGame Ruler 32.9M | ads |
| Metronome | 3 | Metronome Beats 28.9M | — |
| Currency converter | 5 | Xe 26.5M | stale rates |
| Sound meter (dB) | 5 | Splend Decibel 26.4M | ads (104 of 131 low reviews) |
| Metal detector / magnetometer | 5 | Smart Tools Metal Detector 25.8M | (not sampled) |
| Stopwatch / timers | 3 | Stopwatch Timer 24.9M | ads covering the start button, subscription |
| Magnifier | 5 | Magnifier + Flashlight 21.7M | ads |
| Unit converter | 6 | Smart Tools Unit 17.9M | 20-second start-up ads (39 of 50) |
| NFC reader | 3 | NFC Tools 16.3M | — |
| Speaker cleaner | 0 | Firehawk 27.5M (all ~54M) | ads, $14.99/week, "did nothing" |
| Chess clock | 0 | Chess.com 13.0M | — |
| OCR text scanner | 3 | Text Scanner 11.2M | — |
| Dead pixel / screen test | 6 | Dead Pixels Test and Fix 9.0M | ads interrupt long tests, "fix" made it worse |
| Json viewer | 2 (formatter) | Json Genie 7.4M | unclosable ads (26 of 66) |
| White noise | 0 | White Noise Lite 6.4M | — |
| Text to speech | 3 | NaturalReader 5.6M; Text to Speech 5.2M | few |
| Protractor | 4 | Smart Protractor 5.2M | — |
| Sensors (live values) | 12 | phyphox 3.9M | — |
| Colour picker | 4 | Color Grab 3.6M | — |
| Touch / multitouch test | 7 | Touch Screen Test 2.2M | exit gesture collides with the test |
| Mic test | 7 | Mic Test 2.1M | — |
| Light meter | 3 | Light Meter 2.1M | — |
| Morse code | 2 | Morse Mania 2.1M | — |
| Earphones / L-R / sweep | 0 | Earphones Test+ 1.7M | — |
| Tally counter | 2 | Tally Counter 0.8M | — |
| Password generator | 1 | Password Generator 0.9M | — |
| Developer text utilities (hash, Base64, JWT, regex) | 2 | Base64 Encoder Decoder 0.1M | ads |
| Vibration test | 5 | Haptic Test 0.16M | — |

Reading: the biggest standalone categories are QR scanning, scanning to PDF, calculators, flashlight,
device info, voice recording and audio cutting (each ≥ 90M for one app). Sensor tools (compass, level,
ruler, metal detector, sound meter, magnifier) are a solid middle at 20-45M per app. Developer text
utilities, the strongest part of Belun v0.2, have the least Play demand; on the site they bring the
search traffic (word counter, JSON formatter), so they stay, but they will not drive installs.

---

## 4. Gap analysis

Columns: **App** = in Belun v0.2; **Site** = belun.app page (slug); **Engine** = module in
`@belun-app/tool-engines` 0.2.0; **Needs** = new engine (new), Android API via the `BelunDevice`
plugin (native), permission, `INTERNET`.

| Feature | App | Site | Engine | Needs |
|---|---|---|---|---|
| Screen / dead pixel test | yes | `dead-pixel-test` | `system/dead-pixel-test` | — |
| Speaker cleaner, stereo, sweep | yes | `online-tone-generator` (tone) | `media/online-tone-generator` | — |
| Vibration test | yes | — | — | `VIBRATE` (normal) |
| Hash, password, Base64/URL/hex, UUID, JSON, QR generate, counter, timestamp, units, JWT | yes | yes | `dev/*`, `text/character-counter`, `utility/qr-code-generator`, `convert/unit-converter` | — |
| Device info / specs report | no | `what-is-my-screen-resolution` (partly) | `utility/screen-data` (partly) | native `getDeviceInfo`, camera list without permission |
| Battery info | no | — | — | native `BatteryManager`; no permission |
| Flashlight / SOS / strobe | no | — | `convert/morse-code-translator` (SOS timing) | native `setTorchMode` (no CAMERA permission per the v1 spec; verify on device) |
| Touch / multitouch test | no | — | new `system/touch-test` | WebView pointer events |
| Sensors check | no | — | new `system/sensor-check` | native `SensorManager` ≤ 200 Hz, no permission |
| Bubble level, inclinometer | no | — | new | sensors |
| Compass | no | — | new (heading; optional declination table) | sensors; location only for true north (skip) |
| Ruler, protractor | no | — | new (px to mm, calibration) | `xdpi`/`ydpi`; protractor tilt mode uses sensors |
| Magnetic field meter ("metal detector") | no | — | new (tiny) | sensors |
| Light meter (lux) | no | — | new (tiny) | sensors |
| Buttons test | no | `keyboard-tester` (desktop) | `system/keyboard-session` (pattern only) | native key events |
| Earpiece / L-R speaker check | partly (L/R) | — | `media/online-tone-generator` | `MODIFY_AUDIO_SETTINGS` (normal) |
| Mic test | no | `microphone-test` | `system/microphone-test`, `system/mic-check` | `RECORD_AUDIO` at use |
| Sound meter (dB) | no | — | `system/microphone-test` (RMS, dBFS) + new calibration | `RECORD_AUDIO` |
| Camera test / magnifier / mirror | no | `webcam-test` | `system/webcam-test` | `CAMERA` at use |
| QR / barcode scanner | no | — | `utility/barcode-decode` (linear only); **no QR decoder** | `CAMERA` at use; scan-from-image needs none |
| NFC tag reader | no | — | new | `NFC` (normal), `uses-feature required=false` |
| Fingerprint check | no | — | — | `USE_BIOMETRIC` (normal) |
| Random: wheel, dice, coin, number, names | no | `spin-the-wheel`, `dice-roller`, `coin-flip`, `random-number-generator`, `random-name-picker` | `utility/spin-the-wheel`, `wheel-*`, `dice-roller`, `coin-flip`, `random-number-generator`, `random-name-picker` | — |
| Stopwatch, countdown, pomodoro | no | `stopwatch-timer`, `pomodoro-timer` | `utility/stopwatch-timer`, `pomodoro-*` | background alarm: `POST_NOTIFICATIONS` + exact alarm or foreground service |
| Tally counter | no | — | — (trivial) | — |
| Chess clock | no | `chess-clock` | `utility/chess-clock` | — |
| Everyday calculators | no | `percentage-calculator`, `age-calculator`, `days-between-dates-calculator`, `tip-calculator`, `discount-calculator`, `loan-calculator`, `sales-tax-calculator`, `fraction-calculator`, `scientific-calculator`, `time-duration-calculator` | `math/*` (same names, `date-calculator`) | — |
| Health calculators (BMI, calories, ovulation, pregnancy, sleep) | no | yes | `math/*` | Health apps declaration and disclaimer |
| Currency converter | no | `currency-converter` | `convert/currency-converter` | `INTERNET` for rates |
| Time zone converter | no | `timezone-converter` | `utility/timezone-converter` | — |
| Morse code | no | `morse-code-translator` | `convert/morse-code-translator` | torch, tone, vibration outputs |
| Text to speech | no | `text-to-speech` | `utility/text-to-speech`, `text/speech-*` | native Android `TextToSpeech` (WebView has no reliable `speechSynthesis`) **[estimate]** |
| Speech to text | no | `speech-to-text` | `utility/speech-to-text` | `RECORD_AUDIO`; on-device recogniser only API 31+, else Google servers |
| Text tools (case, line breaks, find/replace, sort, diff, lorem) | partly (counter) | 20 text pages | `text/*` | — |
| Developer extras (regex, number base, colour, HTML entities, XML/SQL format, cron, chmod, subnet) | no | yes | `dev/*` | — |
| Colour picker from photo | no | `image-color-picker` | `image/image-color-picker`, `dev/color-converter` | photo picker (no permission) |
| Image resize / compress / convert / crop | no | `image-resizer`, `image-compressor`, `image-converter`, `image-cropper` | site-only (listed under "Not included") | port logic or add engines; photo picker |
| HEIC to JPG, EXIF remover, rotate, watermark, merge images | no | yes | `image/*` | photo picker, `ACTION_CREATE_DOCUMENT` |
| Image to PDF, PDF merge / split / rotate / reorder / page numbers / compress / sign | no | yes | `convert/image-to-pdf`, `file/pdf-merger`, `pdf/*` | SAF open / create document |
| Document scanner (edges, perspective) | no | — | — | camera, new edge detection; L |
| OCR | no | `image-to-text-ocr` (Tesseract, site-only) | — | large model; L |
| Voice recorder | no | `voice-recorder` | `media/voice-recorder` | `RECORD_AUDIO`; background = microphone foreground service |
| Audio trimmer | no | `audio-trimmer` | `media/audio-trimmer` | SAF; MP3 output needs an encoder |
| Metronome | no | `online-metronome` | `media/online-metronome` | — |
| Notes | no | `online-notepad` | site-only | — |
| Network tools (ping, DNS, my IP) | no | `dns-lookup`, `what-is-my-ip`, `ip-address-lookup` | `dev/ip-subnet-calculator` only | `INTERNET` (first online tools) |
| Wi-Fi analyzer, LAN scan, speed test | no | — | — | `INTERNET`, location / nearby Wi-Fi |
| Speedometer, altimeter, GPS | no | `my-location` | — | location |
| Pedometer, heart rate | no | — | — | activity recognition / camera + health policy |

What the gap says:

- **Engines already cover ~20 backlog items** (random, calculators, chess clock, stopwatch, Morse,
  TTS, colour picker, PDF and image tools, metronome, audio trimmer, voice recorder, text and dev
  extras): these are UI work in the app.
- **Most phone-specific demand needs native bridges that the v1 spec already plans**: sensors (level,
  compass, ruler tilt, light, magnetic field, sensors check), torch, battery, device info, camera,
  NFC. Building the sensor bridge once unlocks six tools.
- **One missing engine with big demand: QR decoding.** `utility/barcode-decode` reads linear codes only.
- **Image compress/resize/convert/crop are site-only**; porting them is small but needed for the
  image pack.

---

## 5. Prioritised backlog: top 25

**Score = Demand × Fit ÷ Effort** **[estimate]**.

- Demand (D), from the top single-purpose app for the feature: 6 = ≥ 100M, 5 = ≥ 20M, 4 = ≥ 5M,
  3 = ≥ 1M, 2 = ≥ 100K, 1 = less.
- Fit (F): 3 = works offline with no dangerous permission and no policy declaration; 2 = a runtime
  permission asked at use (camera, microphone) or a claim that must be worded carefully;
  1 = needs `INTERNET`, location, or a Play declaration.
- Effort (E): S = 1 (days, engine exists or trivial), M = 2 (a week or two, or a new native bridge),
  L = 4 (weeks, new heavy engine).
- Sensor tools assume the sensor bridge from the v1 spec (check 4) is built once; the first of them
  carries that cost.

| # | Feature | D | F | E | Score | Why | Permissions | Engine | Play policy notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Device info and specs report** (model, Android, patch, SoC, RAM, storage, screen, cameras, sensors list; share as text) | 6 | 3 | S | 18 | in 10 of 10 diagnostics apps; CPU-Z 113M; the header of the phone check (v1 spec) | none | `utility/screen-data` partly; native `getDeviceInfo` | do not show IMEI/serial (not available since Android 10 anyway) |
| 2 | **Flashlight**: torch, SOS, strobe with speed, screen light with colour | 6 | 3 | S | 18 | 120M + 107M single apps; in 10 of 17 bundles; ads are the top complaint | none (`setTorchMode`; verify that no CAMERA permission is needed) | `convert/morse-code-translator` for SOS | strobe: photosensitivity warning; no "brightest flashlight" claims |
| 3 | **Battery info**: level, status, source, health flag, temperature, voltage, live current, cycle count (Android 14+), charger/cable comparison while open | 5 | 3 | S | 15 | AccuBattery 41.5M, Ampere 33.2M; in 11 of 17 bundles | none | none (native `BatteryManager`) | call it "Battery info / check", never "saver", "doctor", "repair"; no background service; say readings depend on the phone |
| 4 | **Bubble level + inclinometer** (degrees and % slope, two axes, calibrate, hold) | 5 | 3 | S | 15 | 40.4M + 19.0M; in 6 of 17 bundles | none | new (tilt maths) | — |
| 5 | **Compass** (magnetic heading, accuracy status, figure-8 calibration prompt; optional manual declination) | 5 | 3 | S | 15 | 45.5M + 35.0M; in 8 bundles; "inaccurate" is the main complaint, so show sensor accuracy honestly | none (no location: magnetic north, said on screen) | new | label "magnetic north"; no "true north" without location |
| 6 | **Ruler + protractor** (on-screen ruler in mm/in with card calibration; screen protractor; tilt angle) | 5 | 3 | S | 15 | Ruler 32.9M, Protractor 5.2M; in 5 and 4 bundles; `xdpi` is often wrong (AIDA64 notes it), so calibration matters | none | new (px to mm) | — |
| 7 | **Random pack**: spin the wheel (saved lists, weights, remove winner), dice, coin, random number, name picker / team splitter | 5 | 3 | S | 15 | Wheel 42.8M, dice 21.5M, roulette 14.3M; engines and site pages exist | none | `utility/spin-the-wheel`, `wheel-*`, `dice-roller`, `coin-flip`, `random-number-generator`, `random-name-picker` | avoid gambling wording ("roulette", "bet") in the listing |
| 8 | **Stopwatch, countdown timer, tally counter** (laps, several timers while the app is open; counter with steps and vibration) | 5 | 3 | S | 15 | Stopwatch 24.9M; complaints: ads over the start button, subscriptions | none for in-app use; a background alarm later needs `POST_NOTIFICATIONS` and a foreground service or exact alarm | `utility/stopwatch-timer`, `pomodoro-*` | `USE_EXACT_ALARM` is only for apps whose core is alarms/timers: prefer a foreground timer notification later |
| 9 | **Everyday calculators pack**: percentage, age, date difference / add days, tip and split, discount, loan, sales tax, fraction, time duration | 5 | 3 | S | 15 | All-In-One Calculator 20.2M, Age 9.6M, Percentage 4.5M; in 4 bundles | none | `math/*` (all exist) | finance results are estimates; no lending offers |
| 10 | **Chess clock** (Fischer/Bronstein delay, presets) | 4 | 3 | S | 12 | Chess.com Chess Clock 13.0M; engine and site page exist | none | `utility/chess-clock` | — |
| 11 | **Text to speech** (paste text, system voices, speed, pitch; save as audio file) | 4 | 3 | S | 12 | 5.2M + 5.6M; site page exists | none (system TTS; voices download via system settings) | `utility/text-to-speech`, `text/speech-*` | — |
| 12 | **Magnetic field meter** (µT, total and axes, beep on rise: "finds iron and steel nearby") | 5 | 2 | S | 10 | Metal Detector 25.8M; in 5 of 7 toolboxes | none | new (tiny) | do not call it a gold / metal detector; say it reacts only to magnetic metals within a few cm |
| 13 | **Image to PDF + PDF pack** (images to PDF, merge, split, delete / reorder / rotate pages, page numbers, compress) | 6 | 3 | M | 9 | Image to PDF 101.7M, iLovePDF 23.1M; all engines exist; on-device is the differentiator vs upload services | none (system pickers, `ACTION_CREATE_DOCUMENT`) | `convert/image-to-pdf`, `file/pdf-merger`, `pdf/*` | do not request `READ_MEDIA_IMAGES` or All files access: pickers only |
| 14 | **Light meter** (lux, min/avg/max, typical-level hints) | 3 | 3 | S | 9 | 2.1M; in 3 toolboxes; uses the sensor bridge | none | new (tiny) | readings are approximate |
| 15 | **Colour picker from a photo** (tap or average; HEX, RGB, HSL, CMYK; palette) | 3 | 3 | S | 9 | Color Grab 3.6M, Color Picker 1.9M; engines and site page exist; camera mode later | none (photo picker) | `image/image-color-picker`, `dev/color-converter`, `dev/color-palette-generator` | — |
| 16 | **Morse code** (text ↔ Morse; send by torch, sound or vibration) | 3 | 3 | S | 9 | Morse Mania 2.1M; reuses torch, tone and vibration already in the app | none | `convert/morse-code-translator` | — |
| 17 | **Tone generator + headphone check** (1 Hz-20 kHz, L/R/both, sweep, pink noise) | 3 | 3 | S | 9 | Earphones Test+ 1.7M; in 3 toolboxes; most of it exists in the speaker cleaner | none | `media/online-tone-generator` | no "hearing test" / hearing-loss claims (health) |
| 18 | **Audio trimmer** (cut a clip, fade, export) | 6 | 3 | M | 9 | MP3 Cutter 91.9M, AudioLab 40.6M; engine and site page exist | none (SAF) | `media/audio-trimmer`, `media/voice-recorder` (WAV) | do not set ringtones directly (`WRITE_SETTINGS`); WAV-only output will draw complaints: add an AAC/M4A encoder via `MediaCodec` **[estimate]** |
| 19 | **Image pack**: resize, compress to a size, convert (incl. HEIC to JPG), crop, rotate, remove EXIF | 5 | 3 | M | 7.5 | Photo Resizer 43.4M; complaints: ads, 5-photo limits | none (photo picker) | `image/heic-to-jpg-converter`, `exif-metadata-remover`, `rotate-flip-image`; resize / compress / convert / crop are site-only: port | pickers only, no media permissions |
| 20 | **Metronome** (BPM, tap tempo, accents, subdivisions) | 5 | 3 | M | 7.5 | Metronome Beats 28.9M; engine and site page exist | none | `media/online-metronome` | foreground only (background playback needs a media foreground service) |
| 21 | **QR and barcode scanner** (camera, and from an image; shows content, never opens links by itself) | 6 | 2 | M | 6 | the biggest demand of all (865.9M); pairs with the existing QR generator; the v1 spec calls it a v1.1 candidate | `CAMERA` at use; none for scan-from-image | **missing QR decoder**: ZXing (Apache-2.0) natively or a JS decoder in the WebView; `utility/barcode-decode` for 1-D | show the URL before opening; no Google Play services / ML Kit SDK if we keep "no third-party SDK" |
| 22 | **NFC tag reader** (type, UID, technologies, memory, NDEF records; write later) | 4 | 3 | M | 6 | NFC Tools 16.3M with no dangerous permissions; also v1 spec check 10 | `NFC` (normal); `uses-feature required=false` | new (NDEF parsing) | — |
| 23 | **Voice recorder** (record, play, trim, share; recordings stay local) | 6 | 2 | M | 6 | Easy Voice Recorder 100.3M; engine and site page exist | `RECORD_AUDIO` at use; background recording needs a microphone foreground service | `media/voice-recorder` | never record calls; Data safety: audio stays on device |
| 24 | **Text tools pack**: case converter, remove line breaks / spaces, find and replace, sort lines, text diff, lorem ipsum, word frequency, AI-text cleaner | 2 | 3 | S | 6 | weak Play demand, but the site's top traffic is text tools; engines exist; cheap | none | `text/*` | — |
| 25 | **Developer pack 2**: regex tester, number base, colour converter, text ↔ binary/hex, HTML entities, XML/SQL formatter, cron, chmod, IP subnet, password strength | 2 | 3 | S | 6 | weak Play demand; engines and site pages exist; the "offline dev toolkit" niche (DevBuddy) is empty | none | `dev/*` | — |

Near misses (26-35, same formula): buttons test 6, QR/barcode generator extras (Wi-Fi QR,
vCard, EAN/Code128 via `utility/barcode-generator`) 6, time zone converter 6, sound meter 5,
magnifier 5, phone check "Check everything" + report 4.5, touch test 4.5, sensors check 4.5,
earpiece check 4.5, mic test 3, currency converter 2.5 (online), document scanner 3, OCR 2,
network tools 1.5 (online).

### 5.1 Notes on the ranking

- **The formula undervalues three items that should be pulled forward for strategic reasons**
  **[recommendation]**:
  1. **QR scanner (#21)**: highest demand of anything measured and Belun already generates QR codes;
     a scanner without ads, consent walls or "default launcher" requests (all in TeaCapps reviews) is
     a clear story.
  2. **"Check everything" phone check with a shareable report** (near miss): the reason to install a
     phone app instead of using the website, and the used-phone use case (TestM, Phone Doctor Plus,
     Test Your Android) whose leaders are stale (TestM last updated 2023-08-24, 2.59 stars). It
     becomes cheap once items 1, 3, 4/5 (sensors), touch and buttons exist.
  3. **Sound meter** (near miss): 3 apps with 20M+ each and the worst ad complaints in the sample
     (Splend: 104 of 131 recent low reviews are about ads); `system/microphone-test` already computes
     dBFS. Needs a calibration offset and an "estimate, not a certified meter" note.
- **Suggested release grouping** (dependencies first) **[estimate]**:
  - **v0.3 "phone"**: device info (1), battery (3), flashlight + SOS (2), sensor bridge with level (4),
    compass (5), light meter (14), magnetic field meter (12), ruler + protractor (6), touch test,
    buttons test. All without dangerous permissions; the Play permission list stays short.
  - **v0.4 "everyday"**: random pack (7), timers + counter (8), calculators (9), chess clock (10),
    Morse (16), tone generator (17), text-to-speech (11), colour picker (15), text and dev packs
    (24, 25). Mostly UI over existing engines.
  - **v0.5 "files"**: shared file plumbing (pickers, `ACTION_CREATE_DOCUMENT`, share sheet), then
    PDF pack (13), image pack (19), audio trimmer (18).
  - **v0.6 "camera and mic"**: QR scanner (21), magnifier, sound meter, mic test, voice recorder (23),
    camera test; each asks for its permission at the moment it is used.
  - **Later, as the first online tools** (spec v0.2 section 5.3 badge and notice): currency rates,
    DNS lookup, my IP.
- **Catalogue placement**: everything above fits the existing categories and sub-sections in
  `catalog.ts` (`phone/sensors`, `phone/camera`, `everyday/timers`, `everyday/random`,
  `everyday/sound`, `calc/*`, `image/*`, `files/*`). No new category is needed.

---

## 6. Ideas borrowed from competitors (cheap, on-principle)

| Idea | Seen in | Cost |
|---|---|---|
| Launcher shortcuts per tool (long-press the icon: Flashlight, Level, QR) | Smart Tools - All In One ("separate shortcuts for each tool") | S, no permission |
| Hide tools whose hardware the phone lacks (no flash, no barometer, no NFC) | Multipurpose Kit | S |
| Quick Settings tile for one or two tools (e.g. SOS light, level) | Multipurpose Kit | S-M, no permission |
| Calibration screens (level zero, ruler by a bank card, compass figure-8) | level, ruler, compass leaders | S per tool |
| Defect explanations next to tests (dead vs stuck pixel vs burn-in) | Screen Check, Dead Pixels Test and Fix | S (text) |
| Result status per check (OK / problem / no hardware / skipped) and one text report | TestM, Phone Doctor Plus, Device Info (text/PDF export) | already in the v1 spec |
| Exit a test with a button or the back gesture, never a double tap on the tested area | Touch Screen Test complaint | S |
| Long-running tests that keep the screen on and cannot be interrupted | Dead Pixels Test and Fix complaints (ads stop it) | S |

---

## 7. What not to build, and why

| Category | Examples on Play (installs) | Why not |
|---|---|---|
| RAM cleaners, "boosters", CPU coolers, task killers | CCleaner 163.7M, Avast Cleanup 95.5M, Cleaner - Clean Phone 21.9M | Android manages memory itself; killing other apps needs `QUERY_ALL_PACKAGES`, usage access or accessibility, and the claims ("speeds up", "cools") fall under Deceptive Behavior ("functionalities that are not possible to implement") |
| Battery savers, "battery doctor", "fast charge", "repair battery" | many; also the "health %" estimators that need a permanent background service | impossible or misleading claims; background services and usage access; our battery tool only reads and says so |
| Antivirus / "virus scanner" / "junk cleaner with antivirus" | Cleaner Antivirus VPN Cleaner 43.5M (with overlay) | Play's own example of a deceptive antivirus; needs broad package access; ads that "mimic system warnings" are banned and appear in our competitors' reviews ("your phone is full of viruses" ad in Unit Converter) |
| Volume booster beyond 100 % | bundled in 3 of 4 top speaker cleaners | risk of speaker damage; reviews say it does nothing; misleading claim |
| Dead pixel "fix", burn-in "repair" as a promise | Dead Pixels Test and Fix, Display Tester | reviews say "adds more dead pixels"; may only offer a colour-cycling "exerciser" with "results not guaranteed, cannot fix dead pixels" |
| Speaker "dust removal" or guaranteed water ejection | most speaker cleaners | keep v0.2 wording ("can help push water or dust out") |
| Heart rate by camera, blood pressure, SpO2, hearing tests, pedometers with health advice | Instant Heart Rate 31.3M (location, contacts, accounts) | Health apps policy: medical-function claims, device-sensor compatibility statements, disclaimer; pedometer needs `ACTIVITY_RECOGNITION` |
| Health calculators in the app (BMI, calories, ovulation, pregnancy) | in 4 of 7 toolboxes | possible later, but they trigger health declaration answers and disclaimers; not in the first 25 |
| Accessibility-service tools (auto-clicker, app killer, screen dimmer over apps) | 3C (2 accessibility services) | accessibility declaration; non-accessibility use is restricted; also "overlay" permission |
| Floating monitors, overlays, lock-screen widgets | DevCheck Pro, AccuBattery, Stopwatch Timer | `SYSTEM_ALERT_WINDOW` ("draw over other apps") |
| Installed-apps lists, APK extractors, app managers | Device Info, Developer Tools, Dev Tools | `QUERY_ALL_PACKAGES` needs a declaration and a core purpose |
| Wi-Fi analyzer, LAN scanner, Wi-Fi passwords, cell signal | Fing, IP Tools, Network Analyzer | `INTERNET` plus precise location / nearby Wi-Fi; Wi-Fi password viewing needs root |
| Speedometer, GPS tracker, altimeter, geofences | in 4 of 7 toolboxes | location; background location needs a declaration; maybe a foreground-only speedometer much later |
| IMEI checkers, "phone stolen?" lookups, trade-in prices | TestM, Phone Doctor Plus | IMEI is not readable since Android 10; online services; the v1 spec already shows "dial *#06#" |
| Call recorder, SMS tools | — | restricted SMS / call log permissions; Accessibility ban on call audio recording |
| Fake / joke "scanners" (x-ray, fingerprint lie detector, thermometer without a sensor, "gold detector") | common in toolboxes and pranks | impossible functionality |
| Translator, AI tools | Multipurpose Kit, Tooly | need large models or `INTERNET`; off-mission |
| Ads, analytics, consent SDKs, sign-in or e-mail verification | Phone Doctor Plus (e-mail code to start) | against Belun's principles and the top complaint in every group |

---

## 8. What users complain about, and Belun's answer

From 1,205 low reviews (1-2 stars, 2025-01-01 to 2026-12-01) of 43 competitors **[verified counts,
approximate keyword classification]**:

| Complaint | Share of low reviews | Worst examples (low reviews about it / all low reviews of the app) |
|---|---|---|
| Ads (full-screen, unskippable, at start, over buttons, during tests) | 42 % (503) | Splend Sound Decibel Meter 104/131, CPU-Z 60/90, Smart Tools Unit Converter 39/50, Testy 32/58, Stopwatch Timer 27/42, Json Genie 26/66, Calculator Plus 21/26 |
| "Does not work" / inaccurate | 16 % (191) | Dead Pixels Test and Fix 19/56, TeaCapps QR 17/45, Digital Compass 15/54, Sound Decibel Meter 15/131, Json Genie 13/66, Phone Doctor Plus 12/28 |
| Paywall, subscription, re-purchase | 11 % (137) | Testy 13/58, Speaker Cleaner Firehawk 12/33, Stopwatch Timer 12/42, Photo Resizer 11/42, TeaCapps QR 10/45, Gamma QR 10/46, CPU-Z 9/90, DevCheck 8/19, Smart Tools 7/12 |
| Crashes, bugs | 4 % (53) | spread out |
| Permissions, privacy, tracking (incl. consent walls) | 3 % (40) by keyword; more in context | consent walls with hundreds of "vendors" in CPU-Z, Tooly, Digital Compass, TeaCapps reviews |

Representative quotes (Play, 1-2 stars, 2025-2026):

- Speaker Cleaner (Firehawk, 2026-01-15): "14.99 per week for an app that plays loud sounds!! did not
  make a single bit of difference".
- Smart Tools Unit Converter (2026-07-29): "The full screen ads on startup force you to wait 20 seconds
  before using the app ... It's faster to use a web based converter".
- Unit Converter (2026-07-03): "full screen ads claiming that my phone is full of viruses".
- Dead Pixels Test and Fix (2026-07-22): "Now ads stop it from working effectively and stop the app".
- CPU-Z (2026-03-06): "an UNSKIPPABLE pop-up window asking me to consent to provide data to vendors".
- TeaCapps QR (2025-09-23): "force the user to pay to upgrade or to accept third party cookies";
  (2026-09-04) "ask for permission to be your phone's default launcher".
- Digital Compass (2026-07-15): "turned in a full circle and it stayed pointing roughly south ... it'd be
  nice if the app could tell you that".
- Touch Screen Test (2025-03-28): "the way to exit a test is a double touch and you will most definitely
  touch twice on the screen IF YOUR TESTING IF IT WORKS".
- Smart Tools (2025-05-28): "I bought this app years ago. Now when I launch it, it tells me to purchase
  it again".
- DevCheck (2026-11-09): "everything useful is behind a paywall".

Sample-wide facts **[verified]**: of the 119 sampled apps with ≥ 1M installs, 93 (78 %) declare ads,
and only 7 do not request `INTERNET` (Sensor Test, Mic Test, Earphones Test+, NFC Tools, Smart Tools,
Date Calculator, Chess Clock). Several apps claim "works offline" while requesting `INTERNET`,
location and ads (Tooly, All Tools).

How Belun answers:

| Complaint | Belun answer | Where to say it |
|---|---|---|
| Ads everywhere, ads interrupting tests | no ads, no ad SDK, nothing interrupts a test | listing short description; first screenshot |
| Consent walls, tracking | no ad or analytics SDK, so no consent dialog at all; Data safety: no data collected | listing, About |
| "Works offline" claims that cannot be checked | no `INTERNET` permission: visible in Play's permission list; online tools later get a badge and say what they send | listing (already the v1 spec's lead argument) |
| Permissions unrelated to the tool (location for a QR reader, contacts, launcher) | one permission per tool, asked when the tool starts, explained on screen | in-app copy (spec v0.2 5.2) |
| Paywalls, weekly subscriptions, re-purchase after a phone change | free, no purchases, nothing to restore | listing |
| Inaccurate readings without explanation | show sensor accuracy, offer calibration, say "estimate" and "magnetic north", say when the phone lacks the hardware | per-tool notes |
| Overclaiming (fix pixels, boost volume, eject all water) | modest claims, "can help", no repair promises | listing, tool texts |
| Bugs that stay for months | open-source engines with tests; same engines as the site | About, GitHub |
| Stale apps (TestM 2023, Color Grab 2021) | regular releases with the site | listing "what's new" |
| English-only or few languages | EN + RU now; toolbox leaders ship 9-57 languages, so more languages are table stakes for a 100-tool catalogue | roadmap |

---

## 9. Key insights

1. **Demand lives in single-purpose phone tools, not toolboxes.** The largest toolbox has 4.2M
   installs; a single flashlight has 120M, a QR scanner 866M. A toolbox wins installs through
   individual tools that rank in search, so Belun's listing and in-app catalogue should name the
   top tools (phone check, flashlight, level, compass, QR) explicitly.
2. **Ads are the dominant complaint** (42 % of recent low reviews; 78 % of 1M+ apps carry ads), with
   paywalls (11 %) and consent walls behind. "No ads, no account, no internet" is a real
   differentiator, and only 7 of 119 popular apps can claim "no `INTERNET`".
3. **The best near-term wins need no dangerous permission**: device info, battery, flashlight, level,
   compass, ruler, light and magnetic meters (one sensor bridge, already in the v1 spec), plus random,
   timers, calculators and chess clock (engines exist).
4. **Belun's developer utilities have little Play demand** (best standalone app: 107K); keep them for
   the site's users, but don't lead the listing with them.
5. **The biggest single gap is QR scanning**: highest demand measured, pairs with our generator, but
   needs a QR decoder (none in the engines) and the camera permission at use.
6. **Engines cover the file tools** (PDF pack, HEIC, EXIF, audio trimmer, voice recorder); the work
   is file plumbing through system pickers, which also keeps media permissions out of the manifest.
7. **The used-phone check niche is stale and poorly rated** (TestM 2.59 stars, last update 2023;
   Phone Doctor Plus needs an e-mail code to start): a free, offline "check everything" with a text
   report is a credible reason to install.
8. **Avoid the cleaner / booster / antivirus / health-claim space entirely.** It has huge install
   numbers but runs into Play's Deceptive Behavior, permission-declaration and health rules, and it
   contradicts Belun's principles.
