# Play listing: English (en-US)

Play Console language: English (United States), en-US. The texts of version 0.2.0 (versionCode 2), checked against
the build and written for Play search (notes at the end of the file). Fields, limits and how to add a
language: [README.md](README.md); lengths: `npm run i18n:check`.

## App name

```text
Speaker Cleaner & Screen Test
```

## Short description

```text
Dead pixel test, speaker cleaner, vibration test, QR codes, passwords and more
```

## Full description

```text
Belun Tools is a free speaker cleaner, screen test and everyday toolbox in one app. Check the screen for dead pixels and burn-in, play a tone that can help push water out of the speaker, test the vibration motor, make a QR code or a strong password. No ads, no sign-up, open source.

Every tool works on your phone and opens straight away. There is nothing to buy or unlock, and no ad stands between you and the result.

Phone check

- Screen test (dead pixel test): the screen fills with black, white, red, green, blue and grey, so dead and stuck pixels stand out. A second mode shows an even grey and a slow gradient that reveal screen burn-in. The test finds defects; it does not repair them.
- Speaker cleaner: pulses of a low tone (165 Hz by default) or a tone that sweeps across a range you choose, for 30 seconds to 2 minutes. The moving membrane can help push water or dust out of the speaker grille; this kind of tone is often called a water eject sound. No sound can promise a dry speaker. A left and right channel check and a sweep up to 10 kHz help you hear a rattling or muffled speaker.
- Vibration test: single pulses, rhythms and haptic styles that show whether the vibration motor is steady, weak or rattling.

Everyday

- QR code generator: turn a link or any text into a QR code.
- Password generator: strong random passwords with a strength rating.

Text

- Word counter and character counter: words, characters, sentences, SMS parts and reading time.

Developer

- Hash generator: MD5, SHA-1, SHA-256 and SHA-512 of text, and the hash of a file compared with the checksum you expect.
- JSON formatter: format, minify and validate JSON, with the position of the error.
- Base64, URL encode and decode, Hex: in both directions.
- Unix timestamp converter: a timestamp to a date and back, in UTC and in your local time.
- UUID generator: version 4 UUIDs, up to 100 at once.
- JWT decoder: header, payload and expiry times. It does not verify the signature.

Converters

- Unit converter: length, weight, temperature and volume.

How it works

Most results appear as you type, and a tap copies them. Tools are grouped into categories, one search covers all of them, and the ones you use most can be kept as favourites on the home screen. Light and dark themes. The interface is in English and Russian.

Privacy and permissions

- Tools work on your phone: what you type and the files you open are processed there.
- No ads, no in-app purchases, no sign-up.
- No analytics and no crash-reporting code. Data safety: no data collected, no data shared.
- No unnecessary permissions. The app asks for a permission only when a tool needs it, at the moment you start that tool.
- This version does not request the internet permission; you can see that in the list of permissions on this page. Links open in your browser.
- If a later tool needs to send anything, it will say so on its screen first: what is sent, where and why.
- Settings and favourites are stored on your phone and are removed when you uninstall the app.

Open source

The code of the app is published under the MIT licence: https://github.com/belun-app/android
The engines that do the calculations are open too: https://github.com/belun-app/tool-engines

More tools are coming

Belun Tools is the app from belun.app, a family of free tools. New phone checks and tools arrive with updates. Tell us which one you miss: hello@belun.app

More tools in your browser: https://belun.app
Privacy policy: https://belun.app/privacy/android/
```

## Release notes

```text
First public version of Belun Tools, in open testing.

- Phone check: a screen test for dead pixels and burn-in, a speaker cleaner and a vibration test.
- Ten tools: QR codes, passwords, a word and character counter, units, hashes, JSON, Base64 with URL and Hex, Unix time, UUIDs and JWT.
- Home with your favourites, every tool by category, and search.
- Light and dark themes, English and Russian.

No ads, no sign-up, no analytics. Found a bug or miss a tool? Write to hello@belun.app
```

## Notes on the search-optimised texts (2026-12-02)

Not Play Console fields: the reasons for the texts above, plus proposals for the graphics and tags.

### Why these texts

- Source: `docs/research/competitors-2026-12.md` (en-US store). Installs go to single-purpose phone
  tools, and a toolbox is found through its individual tools (insight 1). Of what this build has,
  the demand is: speaker cleaner about 54M installs across four apps, dead pixel and screen test
  about 16M, QR 866M (scanners; this build only generates), unit converter 17.9M, password
  generator 0.9M, vibration test 0.16M, developer text utilities 0.1M. So the phone checks lead,
  and the developer tools are listed but do not lead (insight 4).
- The title carries the two strongest terms the build delivers in full. The short description adds
  the next ones ("dead pixel test", QR, passwords) and the answer to the main complaint, ads (42 %
  of low reviews); paywalls, sign-up and permissions are answered in the full description.
- The full description names every one of the 13 tools once, under the app's categories, in the
  words people type: screen test, dead pixel test, burn-in, speaker cleaner, water eject, vibration
  test, QR code generator, password generator, word counter, character counter, hash generator MD5
  SHA-256, JSON formatter, Base64, URL encode, Unix timestamp, UUID, JWT decoder, unit converter.
  Each term sits in a sentence that says what the tool does; there is no list of keywords.
- Claims are hedged where competitors overclaim and get "did nothing" reviews: the speaker tone
  "can help push water or dust out", "No sound can promise a dry speaker", the screen test "finds
  defects; it does not repair them". No "fix", "boost", "repair" or "clean your phone".
- Internet: stated as a fact about this version only ("This version does not request the internet
  permission"), as the privacy policy does; no "offline" or "no internet" promise
  (`docs/design.md`, wording rules). The sentence must be removed or changed in the release that
  adds `INTERNET`.

### App name: three options

The launcher label and the in-app title stay "Belun Tools" whatever the store title is.

1. `Speaker Cleaner & Screen Test` (29), recommended. Both terms are tools the build delivers in
   full (three speaker modes; dead pixel and burn-in modes), so a person who installs from that
   search gets what the title says. Cost: no brand in the title. The brand is still in the icon,
   the developer name, the first words of the description and the launcher label.
2. `Speaker Cleaner & Phone Test` (28). "Phone test" is the wider niche (the diagnostics apps of
   research 2.1), but the people who search it expect a guided check of ten or more parts (touch,
   battery, sensors, microphone, cameras); the build has three. Switch to this title when the
   touch, battery and sensor checks are in; before that it invites "only three tests" reviews.
3. `Belun: Speaker Cleaner & Tools` (30). Keeps the brand and the strongest term and matches the
   launcher label best; gives up "screen test" in the title (it stays in both descriptions).

Not proposed: "Phone Check & Tools: Belun" (26) is honest, but "phone check" and "tools" are weak
queries and nobody searches the brand yet.

### Play metadata policy (read 2026-12-02)

Source: https://support.google.com/googleplay/android-developer/answer/9898842 (the address
play.google.com/about/storelisting-promotional/metadata/ redirects to it).

- Title, icon, developer name: at most 30 characters; no emojis, emoticons or repeated special
  characters; no ALL CAPS unless it is the brand; no text about store performance or ranking
  ("#1", "Best of Play"), price or promotion, or Google Play programmes ("New"). So no "free", no
  "best" and no "no ads" in the title; "free" and "no ads" are in the descriptions only.
- Descriptions: clear and well written; no repetitive or unrelated keywords; no blocks or lists of
  words; no unattributed or anonymous user testimonials; no deceptive claims ("best game ever");
  no comparison with other apps or brands; excessive length, detail or repetition can be a
  violation. The texts have no competitor names, no testimonials, no rankings, no emojis, no caps.
- Screenshots must show the app's real screens.
- The page says nothing about calls to action; the texts have none ("install now") anyway.

### Screenshot captions (proposal)

In the order of the screenshots, the screen to show in brackets. Usable as alt text too.

1. Speaker cleaner: a tone that can help push out water (Speaker cleaner, a tone playing)
2. Dead pixel test: fill the screen with colour (Screen test, the mode choice or a colour)
3. Screen test for burn-in (the burn-in mode)
4. Vibration test: pulses and rhythms (Vibration test)
5. QR code generator (QR code generator with a code)
6. Password generator with a strength rating (Password generator)
7. Word counter, unit converter, hashes, JSON (Catalogue or Search)
8. No ads. No sign-up. Open source. (Home with favourites, or About)

### Category and tags (proposal)

- Category: Tools.
- Tags are chosen in Play Console from Google's own list, which was not available to check here.
  Pick the nearest to: tools or utilities, diagnostics or phone testing, productivity. Do not pick
  anything about cleaners, boosters, antivirus or battery savers (research insight 8).

### To recheck

- `README.md` of this folder still names the old store titles under "Names".
- After the first weeks, compare with the real search terms in Play Console and adjust the title
  and the first paragraph.
