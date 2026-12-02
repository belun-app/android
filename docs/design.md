# Belun Tools for Android: design

The app should feel like belun.app in the hand: the same calm black-and-white look, the same "b"
mark, the same names. This note says how it is built and why. Code: `src/styles.css` (tokens,
components, motion), `src/lib/icons.ts`, `src/screens/`; strings and languages in `src/i18n`
(`docs/i18n.md`). The changes of v0.2 (launch story, mascot, category tree, privacy wording)
are specified in `docs/spec-v0.2.md`. Where the two differ, this note wins: the owner's v0.2
test changed the navigation of the spec's section 4 (no category grid, Recent row or category
switches on Home; a Catalogue tab instead) and the "Why Belun" text of its section 3.4 (the
owner's words, without the logo paragraph and its mark), and the launch of its section 1 (the
story moved from the web layer into the native splash, see section 7).

## 1. Principles

1. **The site's look, not a new one.** Zinc neutrals, ink-coloured primary buttons and selected
   chips, 1 px borders, 12 px corners, system font, small uppercase section headings. The site
   has no brand colour: red there means an error, and it means the same here. The only colour
   besides errors is the amber favourite star.
2. **One thumb.** Everything that is tapped often sits in the lower half or spans the full
   width: bottom tabs, full-width cards, 48 px touch targets.
3. **Every tool that is not hidden is one tap from Home.** Home lists the favourites first,
   then every other tool; there is no Recent on Home (the recently opened tools are in Search).
   A hidden tool is two taps away in Catalogue, or a search away.
4. **Nothing to learn.** Android back works everywhere, a star means favourite, a switch means
   shown or hidden.
5. **Fast and quiet motion.** Up to 220 ms, transform and opacity only, off with reduced motion.
   Two deliberate exceptions, because each runs once and never stands between the user and a
   tool: the launch in the native splash (0.95 s, while the app starts) and the mascot's
   greeting on About.

## 2. Information architecture

```
Home (tab) ──┬─ Tool                 (favourites first, then every tool that is not hidden)
             └─ Customise            (from the empty Home or "Hidden tools: n")
Catalogue (tab) ── Category ── Tool
Search (tab) ── Tool, Category
Settings (tab) ── Customise, About
```

Home is the user's own list; browsing by category lives in the Catalogue tab (since the owner's
v0.2 test, which replaced Home's category grid). Two levels of browsing there: category, then
tool. Sub-sections are headings on the category screen, never a third screen. Categories carry
the site's names, in a fixed order (Phone check first, then the site's order); only those with
tools in the build are listed. The network is not a category: a tool that uses it carries an
"Online" badge.

| # | Category (EN / RU) | Icon | Tools in v0.2 |
| --- | --- | --- | --- |
| 1 | Phone check / Проверка телефона | `phoneCheck` | Screen test, Speaker cleaner, Vibration test |
| 2 | Text / Текст | `type` | Character and word counter |
| 3 | Developer / Разработчику | `code` | Hash generator, Encode and decode, UUID generator, JSON formatter, Unix timestamp, JWT decoder |
| 4 | Math / Математика | `calculator` | none yet |
| 5 | Image / Изображения | `image` | none yet |
| 6 | Utility / Утилиты | `toolbox` | Password generator, QR code generator |
| 7 | Converter / Конвертеры | `repeat` | Unit converter |
| 8 | File / Файлы | `file` | none yet |

Sub-sections are data (`Category.sections`, `Tool.section` in `src/lib/catalog.ts`): headings
from 9 tools in a category, sections with fewer than 3 tools fold into "Other". No category
reaches 9 tools yet, so no heading shows anywhere.

## 3. Navigation

**Bottom bar with four tabs: Home, Catalogue, Search, Settings** (Главная, Каталог, Поиск,
Настройки; icons `home`, `grid`, `search`, `settings`).

- Home is the user's tools; Catalogue is everything by category. Favourites are the first section
  of Home, not a tab of their own.
- Search is a tab: it is reachable from any tab with the thumb and opens with the keyboard
  already up.
- Tools, Customise Home and About are full-screen with a back arrow, without the bottom bar:
  the tool gets the whole screen and the keyboard does not fight the bar. Category screens keep
  the bottom bar with the Catalogue tab current.
- While the keyboard is open the bottom bar is hidden.

**Back.** Screens are history entries (`src/lib/router.ts`); each remembers its depth. Home is
depth 0, the other tabs 1 (they replace each other), a category opened from Catalogue 2, a tool
from it 3; "More in <category>" from a tool pushes the category once more. So the order is
always `tool → category → Catalogue → Home → out of the app`, or `tool → Home`, or `tool → Search
→ Home`; a category opened from Search goes back to Search (`tool → category → Search → Home`).
A tab tapped from deeper than one step (Catalogue from inside a category) goes back to Home
first, so tabs never pile up. The Home tab returns to the first entry instead of adding
one, so back on Home closes the app and never loops. A screen opened by address with nothing
behind it goes back to Home. The Android back button and gesture are wired to the WebView
history in `MainActivity`. Coming back restores the scroll position, the search query and each
category's filter; a category opened anew (from Catalogue, Search or "More in") starts with an
empty filter.

Addresses: `#/`, `#/catalog`, `#/c/<category>[/<section>]`, `#/tool/<id>`, `#/search`,
`#/settings`, `#/customize`, `#/about`; an unknown category, section or tool shows Home.

A full-screen layer inside a tool (the screen test's colours) is one more history entry with the
same address (`openLayer` in the router): Back closes the layer and stays in the tool. A screen
that plays sound or vibration registers `onLeave`, which the router runs before the next screen
is drawn.

## 4. Screens

**Home.** Bar: the "b" mark, "Belun Tools" and, under it, the tagline in small grey type ("Free,
safe, open source" / «Бесплатно, безопасно, открытый код», one line at 360 dp: about 230 px of
the 288 px there at 13 px Roboto). Below, with
no other header: the favourites in the user's order, then every other tool that is not hidden,
in the order of the tools (below), both as tiles or as a list (Settings, "Tool cards"). With favourites the
two parts have small headings (Favourites, Other tools); without them Home is one plain list.
The last line says how many tools are hidden, if any, and leads to Customise.

**Catalogue.** Bar: "Catalogue". One row per category: icon, name, number of tools; a tap opens
the category.

**Category.** Bar: back and the category name. A filter field at the top: typing narrows the
list as you type (name, description and search words, the matching of Search). List rows (icon,
name, description, badge), always the list layout, hidden tools included with a "hidden" badge;
headings as in section 2 while the filter is empty. Nothing matches: the query and a hint.

**Search.** The field stays at the top. Empty: "Recent" (last six opened tools) and "All
tools" (in a bigger catalogue, the categories instead). Typing filters on every keystroke; a
category or a shown sub-section whose name matches comes first as a row that opens it, then
the tools with their category as the third line; the keyboard's Go opens the first tool.
Results include hidden tools with a "hidden" badge. Nothing found: a hint with example words.

Matching (`src/lib/search.ts`): every query word must match a word of the title, description
or search words of the tool (in the app language, and in English and Russian whatever the app
language is; the words are in `src/i18n`): exactly, as a prefix (`sha` → SHA-256), inside a
word, or with one typo (two for words of eight letters and more: `pasword`, `пороль`). A query typed in the wrong keyboard layout is retried in the
other one (`[ti` → `хеш`). Title matches rank above keyword matches; equally good matches follow
the order of the tools.

**Order of the tools** (`src/lib/catalog.ts`). Every tool has a `weight` (0 to 100), one place
for the default order of Home's other tools, of each category and of equal search matches. The
seed puts the phone checks first (someone who installed a phone app cares about tools for the
phone), then demand: belun.app's mobile impressions in Search Console and general Play demand
(the table and sources are in the comment above `TOOLS`; to be revisited with Play Console's
search terms). On the phone, the order learns from use, and nothing leaves the phone: each open
of a tool adds 1 to its count, which halves every 30 days (`usage` in prefs, a score and its
time per tool); the score is `weight + 40 × opens / (opens + 4)` (one recent open +8, four +20,
never more than +40). An open is a tool opened from somewhere; coming back to it with Back or
drawing it again after a reload (the language switch) does not count. The order uses the counts
as they were at the app's start, so nothing moves while the app is open; a return after 30
minutes or more in the background counts as a start (Home, if shown, is drawn again). Favourites
keep the user's order. Settings: "Order tools by my usage" (on by default; off, opens are not
counted and the weights alone order the tools; a tap anywhere on the row flips the switch) and
"Reset usage" (forgets the counts and the recently opened tools of Search; a second tap within
three seconds, like "Reset Home").

**Tool.** Bar: back, name, favourite star. Body, top to bottom: mode (segmented control when
there are two modes), input, options (chips), result (grey block or a card with its own Copy),
actions, the privacy line with a shield, "Same tool on belun.app", and "More in <category>"
(not when the tool is alone in its category). The tools' logic is as it was.

**Phone checks.** Same frame. Buttons that start something sit in equal grids (`.btn-grid`, two
to four per row); a running sound or rhythm has one Stop and a status line (`aria-live`). Vibration
test: single pulses, rhythms made of short pulses, the haptic styles, any length up to 5 s.
Speaker cleaner: three modes in a segmented control (clean 165 Hz, left / right, sweep), a large
readout of what is playing and a progress bar; it stops on leaving the tool or the app. Screen
test: two modes (dead pixels, burn-in) and Start, which covers everything with colour (the system
bars hidden); a hint shows for 2 s on the first colour, then there is no interface at all; a tap
gives the next colour, Back closes it.

**Customise Home.** Two blocks: Favourites (up and down arrows and a star to remove; the only
place tools are ordered; empty: "Open a tool and tap the star.") and Tools grouped by category
under headings that open and close (closed by default from 17 tools): icon, name, a favourite
star and a "show on Home" switch. Rules: a favourite is always shown (making a hidden tool a
favourite shows it; hiding a favourite removes the star); a hidden tool stays in Catalogue and
Search. Categories are not customised. Moving a row animates the swap. "Reset Home" (everything
shown, no favourites) needs a second tap within three seconds. Everything is saved at once in
`localStorage` (`belun.prefs.v1`: `pinned`, `hidden`, `recent`, `usage`, `byUsage`, `theme`,
`lang`, `layout`); unknown fields are ignored, missing ones take their defaults (`usage` and
`byUsage` came in v0.3: no counts yet, ordering by usage on). The v0.1 field `order` sorted the favourites once; the first v0.2
fields `hiddenCats` and `catOrder` are dropped, the tools of a hidden category becoming hidden
tools once.

**Settings.** Home screen (Customise Home, card layout, "Order tools by my usage" switch, "Reset
usage"), Appearance (theme: System, Light,
Dark; language: System, English, Русский), App (About, Report a problem).

**About.** Belun, the mascot, waves once at the top (a tap replays it), then the name and
version; the lead (Belun Tools is the app from belun.app, one family of free tools); four facts
(works on your phone; no ads and no sign-up; open source; no unnecessary permissions); links:
belun.app, privacy policy, app source code, tool engines, hello@belun.app; "Why Belun" («Почему
Белун»): two short paragraphs in the owner's words (the kind old man of the folk tales; tools
that do their job and ask nothing), no logo explanation. This version has no INTERNET permission; links open in the browser or the mail app.
The wording rules of `docs/spec-v0.2.md` 3.2 and 5.1 apply to every text: "sign-up", never
"account"; "open source", never "the same code as the website"; no "offline" or "no internet"
as a promise.

## 5. Components

| Component | Notes |
| --- | --- |
| App bar | 56 px, sticky, bottom border; 19 px bold title on tabs, 17 px with a back arrow inside; on Home the title has the 13 px muted tagline under it |
| Bottom bar | 64 px + bottom inset; icon in a pill that fills when the tab is current, 12 px label |
| Tool card | 1 px border, 12 px radius, 12 px padding, 40 px icon tile; grid 104 px tall, list row 64 px |
| Chip | 40 px pill (48 px touch area); selected: ink background |
| Segmented control | grey track, selected segment raised; for two or three exclusive options |
| Switch | 46 × 28 px track in a 56 × 48 px target |
| Button | 48 px; primary (ink), secondary (border), small ghost (in result cards), icon-only |
| Field | 1 px border, 12 px radius, 16 px text; monospace for codes, placeholder in the UI font |
| Result | grey block for the main value; bordered card with label and Copy for named values |
| Settings group | bordered card with rows separated by lines |
| Toast | ink pill at the bottom, 1.8 s; favourite added or removed, Home reset |
| Category row | a list row (Catalogue, Search): tile, name, number of tools, chevron |
| Filter field | the search field's look, at the top of a category |
| Badge "Online" | 22 px pill, 1 px `--line-strong` border, `globe` 14 px and the word, 12 px, `--fg-2`; never red or amber |

Touch targets are at least 48 px, focus is a 2 px ink outline, text contrast is AA in both
themes, every icon-only control has a label, live results are announced (`aria-live`).

## 6. Icons

Drawn for the app in `src/lib/icons.ts`: 24 × 24 grid, 1.75 px stroke, round caps and joins.

- Interface: `back`, `chevron`, `up`, `down`, `search`, `star`, `home`, `settings`, `sliders`,
  `copy`, `check`, `close`, `share` (reserved for Share), `external`, `info`, `shield`,
  `sun`, `moon`, `phone`, `grid`, `list`, `mail`, `code`, `globe`, `refresh`, `swap`,
  `reset`, `file`, `clock`, `play`, `stop`, `expand`.
- Tools: `hash` (Hash generator), `key` (Password generator), `transfer` (Encode and decode),
  `tag` (UUID generator), `braces` (JSON formatter), `qr` (QR code generator), `lines`
  (Character and word counter), `clock` (Unix timestamp), `ruler` (Unit converter), `ticket`
  (JWT decoder), `vibration` (Vibration test), `speaker` (Speaker cleaner), `screenTest` (Screen
  test).
- Categories: `phoneCheck`, `calculator`, `repeat`, `type`, `image`, `file`, `toolbox`, `code`.

## 7. Motion

Easing for everything that moves: `cubic-bezier(0.2, 0.7, 0.2, 1)`. Only `transform` and
`opacity` are animated.

| What | How | Time |
| --- | --- | --- |
| Open a screen | fade in, slide 24 px from the right | 200 ms |
| Go back | fade in, slide 24 px from the left | 200 ms |
| Switch a tab | fade in, rise 8 px; the tab's pill grows from the centre | 160 ms, pill 200 ms |
| Entering Catalogue or a category, Home's first show | cards rise 10 px one after another | 220 ms, 22 ms apart |
| Press | card 0.97, chip 0.95, icon button 0.88 | 120 ms |
| Copy | icon becomes a tick with a pop, label "Copied" for 1.5 s, the copied card blinks, a light haptic tap | 320 ms, blink 450 ms |
| Favourite | the star fills and pops; toast | 320 ms |
| Switch | the thumb slides | 180 ms |
| Reorder | the two cards slide to their new places | 200 ms |
| Launch | the native splash icon, all of it: the sack falls, leans on the staff and becomes the "b" (the mark's SMIL keyframes, played faster), then the "b" shrinks and moves left into the first letter of the wordmark "belun Tools" while "elun Tools" (Roboto Bold outlines) slides in 20 dp from the right and fades in. An AnimatedVectorDrawable (`res/drawable-v31/splash_mark.xml`, generated by `scripts/gen-splash.py`, which also checks that every frame stays inside the 192 dp safe circle), played by the system while the WebView starts; Android 8 to 11 show the finished wordmark still. The splash stays until Home is drawn (at most 3 s) and the animation is over, holds the wordmark, then fades out, background and icon together. A tap on the splash skips the rest of the animation and the hold | story 0 to 700 ms, "b" 580 to 860 ms, words 680 to 950 ms; hold 200 ms; fade 200 ms |
| Launch intro | as the splash fades: Home's title and tagline fade in (rise 4 px), the first cards rise; once per cold start, Home only, nothing after a reload; a tap ends it at once (`src/lib/intro.ts`) | title 240 ms, cards 200 ms 10 ms apart, 290 ms in all |
| Brand mark | the still "b" in Home's bar; a tap replays the story | 1.3 s |
| Mascot | one greeting per visit of About (wave, two taps of the staff), a tap replays it, stops on leaving | 3.8 s |

**Reduced motion** (`prefers-reduced-motion: reduce`): screens change at once, no stagger, no
pops, no reorder slide; no launch intro (the splash's animation is the system's: with
Android's animations off it shows the finished wordmark at once, and the splash goes without the
hold as soon as Home is drawn); the mark is the still "b"; Belun stands at rest;
the burn-in gradient stands still. Nothing depends on an animation to be
understood.

## 8. Tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#ffffff` | `#09090b` | page, bars |
| `--surface` | `#ffffff` | `#18181b` | cards, fields |
| `--fill` | `#f4f4f5` | `#27272a` | icon tiles, result blocks, current tab |
| `--line` | `#e4e4e7` | `#27272a` | borders |
| `--line-strong` | `#a1a1aa` | `#52525b` | pressed and dashed borders |
| `--fg` | `#18181b` | `#f4f4f5` | text |
| `--fg-2` | `#3f3f46` | `#d4d4d8` | labels, unselected chips |
| `--muted` | `#71717a` | `#a1a1aa` | descriptions, notes |
| `--ink` / `--ink-fg` | `#18181b` / `#ffffff` | `#f4f4f5` / `#18181b` | primary buttons, selected chips, the mark |
| `--ok` | `#15803d` | `#4ade80` | match, copied |
| `--bad` | `#dc2626` | `#f87171` | errors |
| `--fair` | `#b45309` | `#fbbf24` | medium password strength |
| `--star` | `#d97706` | `#fbbf24` | favourite |

The theme follows the phone; Settings can force light or dark (`data-theme` on `<html>`), and
the status and navigation bar icons switch with it. Radius 12 px (10 px for tiles and small
buttons, full for chips). Fonts: `system-ui` (Roboto on Android) and the system monospace; no
font files. Sizes: 24 / 19 / 17 (titles), 15–16 (body), 13–14 (secondary), 12 (uppercase
section headings and tab labels).

Edge to edge: bars add `env(safe-area-inset-*)`, so nothing sits under the status bar or the
gesture bar; on older WebViews Capacitor pads the window instead and the insets are zero.
