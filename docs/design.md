# Belun for Android: design

The app should feel like belun.app in the hand: the same calm black-and-white look, the same "b"
mark, the same names. This note says how it is built and why. Code: `src/styles.css` (tokens,
components, motion), `src/lib/icons.ts`, `src/screens/`. The changes of v0.2 (launch story,
mascot, category tree, privacy wording) are specified in `docs/spec-v0.2.md`.

## 1. Principles

1. **The site's look, not a new one.** Zinc neutrals, ink-coloured primary buttons and selected
   chips, 1 px borders, 12 px corners, system font, small uppercase section headings. The site
   has no brand colour: red there means an error, and it means the same here. The only colour
   besides errors is the amber favourite star.
2. **One thumb.** Everything that is tapped often sits in the lower half or spans the full
   width: bottom tabs, full-width cards, 48 px touch targets.
3. **A favourite or recent tool is one tap from Home; any other tool is two taps or a search
   away.**
4. **Nothing to learn.** Android back works everywhere, a star means favourite, a switch means
   shown or hidden.
5. **Fast and quiet motion.** Up to 220 ms, transform and opacity only, off with reduced motion.
   Two deliberate exceptions, because each runs once and never stands between the user and a
   tool: the launch story (1.4 s, once per cold start) and the mascot's greeting on About.

## 2. Information architecture

```
Home (tab) ──┬─ Category ── Tool
             ├─ Tool                 (favourite, recent, one-tool category)
             ├─ All tools ── Tool    (only when the catalogue is bigger than 16 tools)
             └─ Customise
Search (tab) ── Tool
Settings (tab) ── Customise, About
```

Two levels of browsing: category, then tool. Sub-sections are headings on the category screen,
never a third screen. Eight categories in a fixed default order (the user can reorder or hide
them in Customise); a category with no tools in the build does not exist in the interface. The
network is not a category: a tool that uses it carries an "Online" badge.

| # | Category (EN / RU) | Icon | Tools in v0.2 |
| --- | --- | --- | --- |
| 1 | Phone check / Проверка телефона | `phoneCheck` | Screen test, Speaker cleaner, Vibration test |
| 2 | Calculators / Калькуляторы | `calculator` | none yet |
| 3 | Converters / Конвертеры | `repeat` | Unit converter |
| 4 | Text / Текст | `type` | Character and word counter |
| 5 | Images / Изображения | `image` | none yet |
| 6 | PDF & files / PDF и файлы | `file` | none yet |
| 7 | Everyday / На каждый день | `toolbox` | Password generator, QR code generator |
| 8 | Developer / Разработчику | `code` | Hash generator, Encode and decode, UUID generator, JSON formatter, Unix timestamp, JWT decoder |

Sub-sections are data (`Category.sections`, `Tool.section` in `src/lib/catalog.ts`): headings
from 9 visible tools in a category, sections with fewer than 3 tools fold into "Other", jump
chips from 25 tools. No category reaches 9 tools yet, so no heading shows anywhere.

## 3. Navigation

**Bottom bar with three tabs: Home, Search, Settings.**

- Three, not four. Favourites are the first section of Home: a separate tab would be empty on
  day one and would repeat Home once it is filled (there are thirteen tools).
- Search is a tab, not only a field: it is reachable from any tab with the thumb and opens with
  the keyboard already up. Home also has a search bar at the top that leads to the same tab.
- Tools, Customise Home and About are full-screen with a back arrow, without the bottom bar:
  the tool gets the whole screen and the keyboard does not fight the bar. Category screens and
  All tools keep the bottom bar with the Home tab current: they are part of browsing Home.
- While the keyboard is open the bottom bar is hidden.

**Back.** Screens are history entries (`src/lib/router.ts`); each remembers its depth. Home is
depth 0, a category 1, a tool opened from it 2; "More in <category>" from a tool pushes the
category once more, and back returns to the tool. Other tabs sit one step above Home and
replace each other, so the order is always `tool → category → Home → out of the app` or `tool
→ Search → Home`; Search or Settings tapped from deeper than one step goes back to Home first.
The Home tab returns to the first entry instead of adding one, so back on Home closes the app
and never loops. A tool opened by address with nothing behind it goes back to Home. The
Android back button and gesture are wired to the WebView history in `MainActivity`. Coming
back restores the scroll position (Home, categories, All tools) and the search query.

Addresses: `#/`, `#/c/<category>[/<section>]`, `#/all`, `#/tool/<id>`, `#/search`,
`#/settings`, `#/customize`, `#/about`; an unknown category, section or tool shows Home.

A full-screen layer inside a tool (the screen test's colours) is one more history entry with the
same address (`openLayer` in the router): Back closes the layer and stays in the tool. A screen
that plays sound or vibration registers `onLeave`, which the router runs before the next screen
is drawn.

## 4. Screens

**Home.** Bar: the "b" mark and "Belun". Below: the tagline, a search bar (opens the Search
tab), Favourites (compact cards in two columns, in the user's order), Recent (a sideways row of
the last tools that are not favourites; hidden while the catalogue has 16 visible tools or
fewer), Categories with "Customise" on the right (Phone check as a wide card while it leads,
the rest in two columns with a count; a one-tool category shows the tool's name and opens it),
then All tools: every visible tool that is not a favourite in the layout chosen in Settings,
or, in a bigger catalogue, one row to the All tools screen (A to Z, with the category on each
row). The last line says how many tools are hidden, if any.

**Category.** Bar: back and the category name. List rows (icon, name, description, badge),
always the list layout; headings and jump chips as in section 2; "Hidden here: n" at the end;
"Everything here is hidden" with a way to Customise when nothing is visible.

**Search.** The field stays at the top. Empty: "Recent" (last six opened tools) and "All
tools" (in a bigger catalogue, the categories instead). Typing filters on every keystroke; a
category or a shown sub-section whose name matches comes first as a row that opens it, then
the tools with their category as the third line; the keyboard's Go opens the first tool.
Results include hidden tools with a "hidden" badge. Nothing found: a hint with example words.

Matching (`src/lib/search.ts`): every query word must match a word of the title, description
(English and Russian are both searched in either app language) or the tool's keywords: exactly,
as a prefix (`sha` → SHA-256), inside a word, or with one typo (two for words of eight letters
and more: `pasword`, `пороль`). A query typed in the wrong keyboard layout is retried in the
other one (`[ti` → `хеш`). Title matches rank above keyword matches.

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

**Customise Home.** Three blocks: Favourites (up and down arrows and a star to remove; the
only place tools are ordered; empty: "Open a tool and tap the star."), Categories (a switch
"show on Home" and arrows) and Tools grouped by category under headings that open and close
(closed by default from 17 tools): icon, name, a favourite star and a "show" switch. Rules: a
favourite is always shown (making a hidden tool a favourite shows it; hiding a favourite
removes the star); a hidden category hides its tools from Home, but they stay in Search and can
be favourites. Moving a row animates the swap. "Reset Home" (category order, everything shown,
no favourites) needs a second tap within three seconds. Everything is saved at once in
`localStorage` (`belun.prefs.v1`: `pinned`, `hidden`, `hiddenCats`, `catOrder`, `recent`,
`theme`, `lang`, `layout`); the v0.1 field `order` sorted the favourites once and was dropped.

**Settings.** Home screen (Customise Home, card layout), Appearance (theme: System, Light,
Dark; language: System, English, Русский), App (About, Report a problem).

**About.** Belun, the mascot, waves once at the top (a tap replays it), then the name and
version; the lead (Belun is the app from belun.app, one family of free tools); four facts
(works on your phone; no ads and no sign-up; open source; no unnecessary permissions); links:
belun.app, privacy policy, app source code, tool engines, hello@belun.app; "Why Belun" with the
brand mark. This version has no INTERNET permission; links open in the browser or the mail app.
The wording rules of `docs/spec-v0.2.md` 3.2 and 5.1 apply to every text: "sign-up", never
"account"; "open source", never "the same code as the website"; no "offline" or "no internet"
as a promise.

## 5. Components

| Component | Notes |
| --- | --- |
| App bar | 56 px, sticky, bottom border; 19 px bold title on tabs, 17 px with a back arrow inside |
| Bottom bar | 64 px + bottom inset; icon in a pill that fills when the tab is current, 12 px label |
| Tool card | 1 px border, 12 px radius, 40 px icon tile; grid 118 px tall, list row 72 px |
| Chip | 40 px pill (48 px touch area); selected: ink background |
| Segmented control | grey track, selected segment raised; for two or three exclusive options |
| Switch | 46 × 28 px track in a 56 × 48 px target |
| Button | 48 px; primary (ink), secondary (border), small ghost (in result cards), icon-only |
| Field | 1 px border, 12 px radius, 16 px text; monospace for codes, placeholder in the UI font |
| Result | grey block for the main value; bordered card with label and Copy for named values |
| Settings group | bordered card with rows separated by lines |
| Toast | ink pill at the bottom, 1.8 s; favourite added or removed, Home reset |
| Category card | 1 px border, 12 px radius, 88 px tall, 12 px padding; tile 40 px; name 15 px / 600; second line 13 px muted, up to two lines; press 0.97 |
| Wide category card | full width, 72 px, tile left, two text lines, chevron right |
| Compact tool card | 56 px, tile 32 px, name 14 px / 600 on up to two lines (favourites, recent) |
| Row link | 56 px bordered row: label, count in muted, chevron |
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
| Launch, entering a category | cards rise 10 px one after another (on a cold start from the handover at 1100 ms) | 220 ms, 22 ms apart |
| Press | card 0.97, chip 0.95, icon button 0.88 | 120 ms |
| Copy | icon becomes a tick with a pop, label "Copied" for 1.5 s, the copied card blinks, a light haptic tap | 320 ms, blink 450 ms |
| Favourite | the star fills and pops; toast | 320 ms |
| Switch | the thumb slides | 180 ms |
| Reorder | the two cards slide to their new places | 200 ms |
| Launch story | the sack falls and becomes the "b", "Belun" comes up, both move into Home's bar; once per cold start, Home only, a tap skips it (`src/lib/launch.ts`) | 1.1 s story, 1.4 s in all |
| Brand mark | the still "b" in Home's bar; "Why Belun" plays the story when it is fully on screen; a tap replays it | 1.3 s |
| Mascot | one greeting per visit of About (wave, two taps of the staff), a tap replays it, stops on leaving | 3.8 s |

**Reduced motion** (`prefers-reduced-motion: reduce`): screens change at once, no stagger, no
pops, no reorder slide; no launch overlay; the mark is the still "b"; Belun stands at rest;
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
