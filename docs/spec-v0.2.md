# Belun for Android: design spec v0.2

Scope: five changes asked for by the owner. This is a spec for the implementer; it changes no
code. It builds on `docs/design.md` (tokens, components, motion rules stay as they are unless a
section below says otherwise) and lists at the end what in `design.md` becomes outdated.

1. Launch animation: the sack falls, becomes the "b", the name appears.
2. About: the mascot Belun waves.
3. About: new copy and a "Why Belun" section.
4. Navigation: a category tree instead of chips, built for 100+ tools.
5. Privacy and permissions wording that survives online tools; Play listing texts for v0.2.

Decisions in one place:

| Topic | Decision |
| --- | --- |
| Name in the app bar, launcher label | `Belun` (was `Belun Tools`) |
| Play name | `Belun: Tools & Phone Check` (26/30), RU `Belun: утилиты и тест телефона` (30/30) |
| Launch | 1.4 s from the first web frame, skippable by a tap, once per cold start, Home only |
| Native splash | the first frame of the story (staff and raised sack), not the finished logo |
| Mascot | 144 px, top of About, one greeting per visit, tap replays, still with reduced motion |
| Home | search, favourites, recent, a grid of categories; no chips |
| Categories | 8: Phone check, Calculators, Converters, Text, Images, PDF & files, Everyday, Developer |
| Depth | Home → Category → Tool. Sub-sections are headings inside a category, never a third level |
| Network | not a category. A tool that uses the network carries an "Online" badge and a notice |
| Promise | works on your phone by default; a tool that sends anything says so; no unnecessary permissions; no ads, no sign-up |

---

## 1. Launch animation

### 1.1 What the user sees

The app icon is tapped. The screen shows the dark rounded tile with the staff and the sack
hanging beside it. The sack falls, leans on the staff and becomes the "b". The word "Belun"
comes up under it. The tile and the word then travel to the top-left corner and become the app
bar of Home, while Home's content rises into place. There is no moment with a finished, static
logo before the motion starts.

### 1.2 Timeline

Time 0 is the first frame painted by the web layer (the native splash is removed at the same
frame, see 1.3). The story is the existing SMIL timeline of `src/lib/brand.ts`, played at
`dur="1.1s"` instead of `1.3s` (every `animate` shares one `dur`, so one number scales it).

| Time, ms | What happens |
| --- | --- |
| before 0 | Native splash: background `--bg`, the mark's frame 0 (staff, raised sack), 120 dp, centred |
| 0 | Web overlay with the same picture is on screen; native splash is removed without animation. Home is already rendered under the overlay |
| 0–300 | The staff straightens, the sack's knot tucks in |
| 190–510 | The sack falls |
| 510–730 | It lands and squashes; it leans on the staff until 850 |
| 890–1100 | The bowl of the "b" opens. The mark is now the logo |
| 700–950 | The word "Belun" fades in and rises 8 px, 20 px under the tile (28 px, weight 800, letter-spacing −0.02em, colour `--fg`) |
| 1100–1400 | Handover: the tile and the word move and scale to the places of the mark (30 px) and the title (19 px) in Home's app bar; the overlay background fades to 0 in the first 200 ms; Home's cards play their usual stagger starting at 1100 |
| 1400 | The overlay is removed from the DOM. The bar shows its own still mark and title |

Total 1.4 s, inside the 1.6 s budget. Easing for the handover: the app's
`cubic-bezier(0.2, 0.7, 0.2, 1)`. Only `transform` and `opacity` are animated outside the SVG.

This is one of two deliberate exceptions to the "up to 220 ms" rule of `design.md` (the other is
the mascot). It is allowed because it runs once and never stands between the user and a tool.

### 1.3 Handover from the native splash without a flash

Android can show only a still picture before the WebView draws. The trick is that this picture
is the first frame of the story, in the same place, at the same size, on the same background, so
the swap from native to web cannot be seen.

Native side:

- Use the `androidx.core:core-splashscreen` API that is already a dependency. Replace the
  legacy `android:background="@drawable/splash"` in `AppTheme.NoActionBarLaunch` with
  `windowSplashScreenBackground`, `windowSplashScreenAnimatedIcon` and `postSplashScreenTheme`.
  Delete the `splash.png` set in `drawable-*`.
- `windowSplashScreenBackground`: `#ffffff`, and `#09090b` in `values-night` (the app's `--bg`).
- `windowSplashScreenAnimatedIcon`: a new `VectorDrawable` `splash_mark.xml`, viewport
  288 × 288 dp, with the mark's tile drawn 120 × 120 dp in the centre (corner radius 22% as in
  the icon). No icon background. 120 dp keeps the whole tile inside the 192 dp circle that
  Android 12+ masks the splash icon to. Tile colour `#18181b`, shapes `#ffffff`; in
  `drawable-night` tile `#f4f4f5`, shapes `#18181b` (the app's `--ink` / `--ink-fg`).
- The drawing is frame 0 of the story: the first entry of every `values` list in `MARK`
  (`src/lib/brand.ts`). Three shapes on the 512 grid:
  - staff: `M117 91C118 76 132 65 147 66C162 67 174 81 172 96C165 182 165 318 172 398C173 413 161 427 146 428C131 429 117 418 116 402C109 322 109 178 117 91Z`
  - knot: `M207 120L203 89L166 121L166 150L174 155Z`, filled and with a 10-unit round-join stroke of the same colour
  - sack, translated by (300, 348): `M-82 -216C-58 -190 -32 -192 2 -192C58 -192 98 -146 98 -92C98 -36 62 0 14 0C4 0 -6 0 -16 0C-66 0 -98 -30 -98 -76C-98 -116 -94 -156 -116 -182C-105 -193 -93 -205 -82 -216Z`
- `MainActivity`: call `SplashScreen.installSplashScreen(this)` before `super.onCreate`, then
  - `setKeepOnScreenCondition`: keep the splash while the web layer has not reported "first
    frame painted" and less than 2000 ms have passed since `onCreate`. The 2000 ms cap means a
    broken web layer can never leave the user on the splash;
  - `setOnExitAnimationListener(view -> view.remove())`: no system fade or icon slide.
- Set the window background and the WebView background (`webView.setBackgroundColor`) to the
  same `--bg` colour for the current night mode, so that if the cap fires the user sees a plain
  background, not white.
- The "first frame painted" signal is one call from JS to native. A local Capacitor plugin with
  one method (`BelunShell.ready()`) is enough; `@capacitor/splash-screen` with
  `launchAutoHide: false` and `hide({ fadeOutDuration: 0 })` is acceptable if the 2000 ms cap is
  kept on the native side.

Web side:

- The overlay's first state lives in `index.html`, not in the bundle, so it is painted with the
  first frame: a fixed, full-window `div#launch` with the background and a static SVG of frame 0
  (the same three shapes, no `animate` elements), 120 CSS px, centred in the window. Its CSS is
  an inline `<style>` (the CSP already allows inline styles). Generate the SVG from `MARK` at
  build time (a small Vite `transformIndexHtml` step) so there is one source for the drawing.
- Colours of the overlay follow `prefers-color-scheme` only, never the `data-theme` forced in
  Settings, because the native splash follows the system. If the user forced the other theme,
  the difference is resolved by the 200 ms background fade at the handover.
- `main.ts`, as early as possible: render Home under the overlay, then on the second
  `requestAnimationFrame` (a frame is on screen) do three things in the same task: replace the
  static SVG with `brandMark(120, true, "belunLaunchHit", 1.1)`, call
  `svg.setCurrentTime(0)`, call the native `ready()`. `brandMark` gets a fourth parameter, the
  duration in seconds (default 1.3, About keeps it).
- The mark's centre must be the window's centre, including the areas under the status and
  navigation bars: the overlay is `position: fixed; inset: 0` and must not add safe-area
  padding. On old WebViews where Capacitor pads the window instead of going edge to edge, shift
  the mark by half the difference of the top and bottom padding. Check both cases on a device.

To verify on devices before release (Android 8, 11, 12, 14+; light and dark; gesture and
3-button navigation): the tile does not jump or change size at the swap; no white or black
frame; the launcher-icon-to-splash animation of Android 12+ looks acceptable with a splash
picture that differs from the launcher icon. On Android 11 and older the compat library may size
the icon differently; if the tile jumps there, cross-fade native to web over 120 ms on those
versions instead of cutting.

### 1.4 Rules

- **Once per cold start.** Guard with a `sessionStorage` flag (`belun.launched`): it lives as
  long as the WebView, so the language switch (`location.reload()`) and returning from the
  background do not replay the story, and a new process does.
- **Home only.** A cold start that lands on any other route (a restored tool, a future deep link
  or launcher shortcut) skips the story: the overlay is removed at time 0 and the screen appears
  at once. Someone opening a tool directly has a job to do.
- **Never blocking.** Home is rendered and laid out under the overlay from time 0. A
  `pointerdown` anywhere on the overlay skips to the end: the overlay fades out in 120 ms, the
  bar shows the still "b" and the title. The system back button is not intercepted.
- **Reduced motion** (`prefers-reduced-motion: reduce`, which the WebView also reports when
  Android's "Remove animations" is on): no overlay at all. The native splash gives way directly
  to Home with the still "b" and the title in the bar.
- **Home's own mark** no longer plays the story on first show (`greeted` in
  `src/screens/home.ts` goes away). It is the still "b"; a tap replays the story in place, as
  now.
- **Failure.** If the animated SVG throws or SMIL is unavailable, remove the overlay at once.
  Nothing in the app depends on the story having played.

---

## 2. About: Belun waves

### 2.1 Placement and size

Belun replaces the brand mark in the hero of About. Top to bottom, centred:

```
        ┌────────────┐
        │            │
        │   Belun    │   144 × 144 px tile, corner radius 22 %
        │  (figure)  │
        │            │
        └────────────┘
            Belun            24 px, weight 800
         Version 0.2.0       14 px, --muted
```

- Port `BelunFigure.astro` to `src/lib/figure.ts` the way `BrandMark.astro` was ported to
  `brand.ts`: the same `FIGURE` string, an inline SVG, `viewBox="0 0 512 512"`.
- The tile is `#09090b` with white shapes in both themes. Belun dresses in white, so the tile is
  not inverted in the dark theme; there it gets a 1 px ring in `--line-strong`.
- One instance per screen (the arm clip path has a fixed id).
- The brand mark does not disappear from About: it moves to the "Why Belun" section at the end
  (section 3.4), where the text explains it.

### 2.2 Motion

The site's figure loops for ever in a popover that is open for a few seconds. On a screen the
user may read for a minute, an endless loop is noise, so the app plays one greeting per visit.

- The figure's timeline is 5 s: rest, raise the arm and wave (1.5–3.9 s), tap the staff twice
  (4.15–4.85 s), rest. He breathes throughout.
- **On opening About:** start the timeline at 1.2 s (`svg.setCurrentTime(1.2)`), so the arm
  starts to rise 300 ms after the screen has slid in. Play to the end of the cycle (3.8 s), then
  `setCurrentTime(0)` and `pauseAnimations()`. The end pose and the rest pose are the same
  frame, so the stop is not visible.
- **Tap on the figure:** play the greeting again from 1.4 s. Taps while it is playing are
  ignored. No haptic, no sound.
- **Leaving the screen** (`onLeave`) and the app going to the background (`visibilitychange`):
  pause and clear the timer.
- **Reduced motion:** paused at 0 from the start (Belun at rest, hand on the sack). A tap does
  nothing.

### 2.3 Accessibility

The figure is a `<button>` with no visible chrome, a 2 px ink focus outline, and the label
`about.figure`: "Belun waves hello. Tap to see it again." / «Белун машет рукой. Нажмите, чтобы
повторить.» With reduced motion it is not a button: a plain decorative image, `aria-hidden`.

---

## 3. About: copy

### 3.1 Structure

1. Hero: Belun, name, version (section 2).
2. Lead: what the app is and how it relates to the site.
3. Four facts (the privacy block of the app).
4. Links: site, privacy policy, two source repositories, email.
5. "Why Belun": the last section, with the brand mark.
6. Footer line.

The row "Next: more phone checks" is removed. A promise about future versions ages badly and the
store listing is the place for what is new.

### 3.2 Strings

Keys are those of `src/lib/ui.ts`; new keys are marked.

| Key | EN | RU |
| --- | --- | --- |
| `app.title` | Belun | Belun |
| `about.lead` | Belun is the app from belun.app. It is one family of free tools: on the website they run in your browser, here they run right on your phone. | Belun — приложение от сайта belun.app. Это одно семейство бесплатных инструментов: на сайте они работают в браузере, здесь — прямо на телефоне. |
| `about.localTitle` (replaces `about.offlineTitle`) | Works on your phone | Работает на телефоне |
| `about.localText` (replaces `about.offlineText`) | What you type and the files you open are processed here. A tool that sends anything says so on its screen. | То, что вы вводите, и файлы, которые открываете, обрабатываются здесь. Если инструмент что-то отправляет, это написано на его экране. |
| `about.freeTitle` | No ads and no sign-up | Без рекламы и регистрации |
| `about.freeText` | Free, with no purchases and no analytics. | Бесплатно, без покупок и аналитики. |
| `about.openTitle` (replaces `about.enginesTitle`) | Open source | Открытый код |
| `about.openText` (replaces `about.enginesText`) | The app and the engines that do the calculations are published under the MIT licence. The links are below. | Приложение и движки, которые выполняют расчёты, опубликованы под лицензией MIT. Ссылки ниже. |
| `about.permTitle` (new, replaces `about.nextTitle`) | No unnecessary permissions | Без лишних разрешений |
| `about.permText` (new, replaces `about.nextText`) | The app asks for a permission only when a tool needs it, at the moment you start that tool. | Разрешение запрашивается, только когда оно нужно инструменту, в момент его запуска. |
| `about.siteDesc` | The same tools in your browser | Те же инструменты в браузере |
| `about.source` | App source code | Исходный код приложения |
| `about.engines` (new) | Tool engines | Движки инструментов |
| `about.whyTitle` (new) | Why Belun | Почему Belun |
| `about.whyText` (new) | Belun comes from Belarusian folklore: a white-bearded old man who walks with a staff and a sack and gives people what they need, for free. These tools are made the same way. | Белун — персонаж белорусского фольклора: седобородый старик, который ходит с посохом и мешком и бесплатно даёт людям то, что им нужно. Эти инструменты сделаны так же. |
| `about.whyMark` (new) | The logo is drawn from his two things: the staff is the stem of the letter "b" and the sack is its bowl. | Из этих двух вещей нарисован логотип: посох — палочка буквы «b», а мешок — её круглая часть. |

Icons of the four facts, in order: `phone`, `shield`, `code`, `key`.

Wording rules that apply to every text of the app from now on:

- "sign-up" / «регистрация», never "account" / «аккаунт».
- Never "the same code as the website". The claim is "open source", with links.
- Never "no internet", "offline app", "cannot go online" as a promise (section 5).

### 3.3 Links

| Row | Title | Second line | Target |
| --- | --- | --- | --- |
| `globe` | belun.app | `about.siteDesc` | `https://belun.app/` (`/ru/` in Russian) |
| `shield` | `about.privacy` | belun.app/privacy/android | the policy in the app language |
| `code` | `about.source` | github.com/belun-app/android | the repository |
| `braces` | `about.engines` | github.com/belun-app/tool-engines | the repository |
| `mail` | hello@belun.app | `about.emailDesc` | `mailto:` |

When the first online tool ships, add a sixth row: "Server source code" / «Исходный код
сервера», github.com/belun-app/api.

### 3.4 "Why Belun"

After the links and their note, before the footer:

```
WHY BELUN                                   section heading, as elsewhere

Belun comes from Belarusian folklore: a white-bearded old man who walks
with a staff and a sack and gives people what they need, for free. These
tools are made the same way.

┌──────┐  The logo is drawn from his two things: the staff is the stem
│  b   │  of the letter "b" and the sack is its bowl.
└──────┘
```

- Body text 15 px, `--fg-2`, left aligned, as the lead.
- The brand mark is 56 px, to the left of `about.whyMark`, top aligned. It plays the story
  (1.3 s) once when it scrolls fully into view (`IntersectionObserver`, threshold 1) and again
  on a tap. With reduced motion it is the still "b".
- No link to Wikipedia or the site here; the section is three sentences and ends the screen.

---

## 4. Navigation: the category tree

### 4.1 Model

```
Home (tab) ──┬─ Category ── Tool
             ├─ Tool                 (favourite, recent, one-tool category)
             ├─ All tools ── Tool
             └─ Customise
Search (tab) ── Tool
Settings (tab) ── Customise, About
```

- Two levels of browsing: category, then tool. Sub-sections are headings on the category screen.
  There is never a third screen between Home and a tool.
- Any tool is reachable in two taps from Home (category, tool) plus a scroll, in one tap if it
  is a favourite or recent, or by typing two or three letters in Search.
- Category chips on Home are removed.

`design.md` principle 3 becomes: "A favourite or recent tool is one tap from Home; any other
tool is two taps or a search away."

### 4.2 Top-level categories

Eight, fixed. A tool belongs to exactly one. The default order puts what is specific to a phone
first and the specialist section last.

| # | id | EN | RU | Icon | Site sections it takes from | Now | At 100+ (estimate) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `phone` | Phone check | Проверка телефона | `phoneCheck` | system, plus checks only the app has | 3 | 12 |
| 2 | `calc` | Calculators | Калькуляторы | `calculator` (new) | math | 0 | 22 |
| 3 | `convert` | Converters | Конвертеры | `repeat` | convert (units, currency, numbers), timezone | 1 | 10 |
| 4 | `text` | Text | Текст | `type` | text | 1 | 18 |
| 5 | `image` | Images | Изображения | `image` (new) | image | 0 | 12 |
| 6 | `files` | PDF & files | PDF и файлы | `file` | pdf, file | 0 | 14 |
| 7 | `everyday` | Everyday | На каждый день | `toolbox` | utility, media | 2 | 20 |
| 8 | `dev` | Developer | Разработчику | `code` | dev, seo | 6 | 30 |

The site has eleven sections and about 170 tools per language today (text 21, dev 36, math 28,
image 14, utility 25, convert 13, file 4, pdf 12, seo 6, system 5, media 6). Why the app differs:

- **PDF & files** merges two site sections: on a phone both start with "pick a file".
- **Developer** takes SEO as a sub-section; six tools do not earn a place on Home.
- **Everyday** replaces "Utility", a name that says nothing, and takes the site's small Media
  section (metronome, tone generator, voice recorder) as its "Sound" sub-section.
- **Phone check** replaces "System" and comes first: it is what the app has and a browser
  lacks, and it is in the app's name.
- **A tool goes where its input lives.** JSON to CSV is a Developer tool, Image to PDF is in PDF
  & files, SVG to PNG is in Images. Converters keeps conversions of values: units, currency,
  time zones, number bases, Roman numerals, numbers to words.
- **The network is not a category.** Tools are grouped by the job they do. A tool that needs
  the network is marked on its card and on its screen (section 5.3).

Placement of today's 13 tools:

| Category | Tools |
| --- | --- |
| Phone check | Screen test, Speaker cleaner, Vibration test |
| Developer | Hash generator, Encode and decode, UUID generator, JSON formatter, Unix timestamp, JWT decoder |
| Everyday | Password generator, QR code generator |
| Text | Character and word counter |
| Converters | Unit converter |

The category ids `utility` → `everyday` change in `CategoryId`; the others keep their ids.
The site's health calculators (BMI, body fat, calories, ovulation, due date, sleep) are not
ported into Calculators until the owner changes the Play "Health apps" declaration
(`play-listing.md` 4.12).

### 4.3 Sub-sections

Rules:

1. A category with 8 visible tools or fewer is a flat list in the curated order. No headings.
2. From 9 visible tools the category screen shows its sub-sections as small uppercase headings
   (the existing `sectionHead`) on one scrolling screen.
3. A sub-section has 3 to 10 tools. Fewer than 3 visible: its tools move to the last section,
   "Other" / «Другое», which has no lower limit and is not shown when empty.
4. At most 6 sub-sections per category.
5. From 25 visible tools the category screen gets a row of jump chips under the bar, one per
   sub-section. A chip scrolls to its heading; it does not filter. This is the only place
   chips remain, and there are never more than six.
6. Sub-sections are data: `Category.sections: { id, label }[]` and `Tool.section`. Order inside
   a section is curated (most used first), not alphabetical and not user-editable.

Sub-sections to define now, so that new tools have a place:

| Category | Sub-sections (EN / RU) |
| --- | --- |
| Phone check | Screen and buttons / Экран и кнопки · Sound and vibration / Звук и вибрация · Sensors and battery / Датчики и батарея · Camera and connections / Камера и связь |
| Calculators | Everyday / На каждый день · Money / Деньги · Dates and time / Даты и время · Study / Учёба · Geometry and home / Геометрия и дом |
| Converters | flat for now |
| Text | Count and check / Подсчёт и проверка · Clean and change / Очистка и правка · Generate / Генераторы |
| Images | Edit / Правка · Convert and compress / Конвертация и сжатие · Create / Создание |
| PDF & files | Convert / Конвертация · Pages / Страницы · Sign and mark / Подпись и пометки · Files / Файлы |
| Everyday | Passwords and codes / Пароли и коды · Timers / Таймеры · Random / Случай · Sound / Звук · Notes and typing / Заметки и ввод |
| Developer | Encode and decode / Кодирование · Format and validate / Формат и проверка · Hashes and IDs / Хеши и идентификаторы · CSS and colour / CSS и цвет · Network / Сеть · Web and SEO / Веб и SEO |

Today no category reaches 9 tools, so no heading is shown anywhere yet. Assign `section` to the
13 existing tools anyway (Hash and UUID: Hashes and IDs; Encode, JWT, timestamp: Encode and
decode; JSON: Format and validate; Password, QR: Passwords and codes; Screen test: Screen and
buttons; Speaker cleaner, Vibration test: Sound and vibration).

### 4.4 Home

Top to bottom:

1. App bar: mark, "Belun".
2. Tagline (section 5.2).
3. Search pill. Opens the Search tab, as now.
4. **Favourites**, if any: compact cards in two columns (icon tile 32 px, name on up to two
   lines, 56 px tall). All favourites are shown, in the user's order.
5. **Recent**, if there are recent tools that are not favourites: one row that scrolls
   sideways, up to 6 of the same compact cards, 160 px wide each. Hidden while the catalogue is
   small (see below).
6. **Categories**: section heading with the "Customise" button on the right, then the grid.
   - Phone check is a full-width card, 72 px: icon tile, name, second line with the names of
     its first three tools, chevron.
   - The other categories are cards in two columns, 88 px: icon tile 40 px, name (15 px,
     weight 600), second line with the count ("6 tools") in `--muted`.
   - Only categories with at least one visible tool are shown. No "coming soon" cards.
   - A category with exactly one visible tool still has a card, but its second line is the
     tool's name instead of a count, and a tap opens that tool directly. Back returns to Home.
7. **All tools**:
   - small catalogue (16 visible tools or fewer): the heading "All tools" and every visible
     tool that is not a favourite, in the layout chosen in Settings (grid or list). Every tool
     stays one tap from Home, as in v0.1;
   - larger catalogue: one row, "All tools" with the count and a chevron. It opens the All
     tools screen: every visible tool, A to Z, list layout, with the category name on each row.
8. Foot line "Hidden tools: n", if any, leading to Customise.

Counts use plural forms through `Intl.PluralRules`: EN "1 tool", "6 tools"; RU «1 инструмент»,
«3 инструмента», «6 инструментов». New keys `count.tools.one|few|many|other`.

Home today (13 tools, no favourites yet):

```
┌────────────────────────────────────┐
│ [b] Belun                          │
├────────────────────────────────────┤
│ Free tools, right on your phone.   │
│ ┌────────────────────────────────┐ │
│ │ (o) Search tools               │ │
│ └────────────────────────────────┘ │
│                                    │
│ CATEGORIES             ≡ Customise │
│ ┌────────────────────────────────┐ │
│ │ [▯] Phone check              › │ │
│ │     Screen, speaker, vibration │ │
│ └────────────────────────────────┘ │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [</>]        │ │ [▤]          │  │
│ │ Developer    │ │ Everyday     │  │
│ │ 6 tools      │ │ 2 tools      │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [T]          │ │ [⇄]          │  │
│ │ Text         │ │ Converters   │  │
│ │ Character    │ │ Unit         │  │
│ │ and word c…  │ │ converter    │  │
│ └──────────────┘ └──────────────┘  │
│                                    │
│ ALL TOOLS                          │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [#] Hash     │ │ [⚷] Password │  │
│ │ generator    │ │ generator    │  │
│ └──────────────┘ └──────────────┘  │
│   ... 11 more cards ...            │
├────────────────────────────────────┤
│   Home       Search      Settings  │
└────────────────────────────────────┘
```

Home at 100+ tools:

```
┌────────────────────────────────────┐
│ [b] Belun                          │
├────────────────────────────────────┤
│ Free tools, right on your phone.   │
│ ┌────────────────────────────────┐ │
│ │ (o) Search tools               │ │
│ └────────────────────────────────┘ │
│ FAVOURITES                         │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [#] Hash gen.│ │ [▦] QR code  │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐                   │
│ │ [%] Percent… │                   │
│ └──────────────┘                   │
│ RECENT                             │
│ ┌────────────┐ ┌────────────┐ ┌─── │
│ │ [▯] Screen │ │ [⇄] Units  │ │ [  │  → scrolls sideways
│ └────────────┘ └────────────┘ └─── │
│ CATEGORIES             ≡ Customise │
│ ┌────────────────────────────────┐ │
│ │ [▯] Phone check              › │ │
│ │     Screen, touch, speakers    │ │
│ └────────────────────────────────┘ │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [±] Calcu-   │ │ [⇄] Conver-  │  │
│ │ lators       │ │ ters         │  │
│ │ 22 tools     │ │ 10 tools     │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [T] Text     │ │ [▨] Images   │  │
│ │ 18 tools     │ │ 12 tools     │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ [▤] PDF &    │ │ [▣] Everyday │  │
│ │ files        │ │ 20 tools     │  │
│ │ 14 tools     │ │              │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐                   │
│ │ [</>] Deve-  │                   │
│ │ loper        │                   │
│ │ 30 tools     │                   │
│ └──────────────┘                   │
│ ┌────────────────────────────────┐ │
│ │ All tools                138 › │ │
│ └────────────────────────────────┘ │
│ Hidden tools: 4                    │
├────────────────────────────────────┤
│   Home       Search      Settings  │
└────────────────────────────────────┘
```

The full category grid is one wide card and four rows: about 480 px. With the bar, the tagline
and the search pill it fits a 640 px tall screen when there are no favourites, and needs one
short scroll when there are.

### 4.5 Category screen

- App bar: back arrow, category name. No star, no other action.
- The bottom bar stays visible, with the Home tab current: the category is part of browsing,
  and Search stays under the thumb.
- Body: optional jump chips (rule 5), then the tools as list rows (icon tile, name, one-line
  description, optional badge), 72 px each, grouped under sub-section headings when rule 2
  applies. Always the list layout: on a screen where the user is choosing among tools they may
  not know, the description matters more than density. The grid or list setting applies to
  "All tools" on Home only.
- Phone check, in a later version, gets its "Check everything" card above the list.
- Hidden tools are not listed. If the category has hidden tools, the last line is "Hidden
  here: n" leading to Customise.
- Rows play the usual stagger on entry (first 10 rows).

```
┌────────────────────────────────────┐
│ ←  Developer                       │
├────────────────────────────────────┤
│ (Encode) (Format) (Hashes) (CSS) › │  jump chips, from 25 tools
│                                    │
│ ENCODE AND DECODE                  │  headings, from 9 tools
│ ┌────────────────────────────────┐ │
│ │ [⇄] Encode and decode          │ │
│ │     Base64, URL encoding, hex  │ │
│ ├────────────────────────────────┤ │
│ │ [▭] JWT decoder                │ │
│ │     Header, payload and expiry │ │
│ └────────────────────────────────┘ │
│ FORMAT AND VALIDATE                │
│ ┌────────────────────────────────┐ │
│ │ [{}] JSON formatter            │ │
│ │     Format, minify, validate   │ │
│ └────────────────────────────────┘ │
│ NETWORK                            │
│ ┌────────────────────────────────┐ │
│ │ [◍] DNS lookup        (Online) │ │
│ │     Records of a domain        │ │
│ └────────────────────────────────┘ │
│ Hidden here: 2                     │
├────────────────────────────────────┤
│   Home       Search      Settings  │
└────────────────────────────────────┘
```

Today the Developer screen is the same without the chips and the headings: six rows.

### 4.6 Tool screen

Unchanged at the top (back, name, star) and in the body. The end of every tool becomes:

1. the privacy line (local) or, for an online tool, nothing here: its notice sits above the
   action button (section 5.3);
2. "Same tool on belun.app";
3. new: "More in Developer" (`tool.more`, "More in {category}" / «Ещё в разделе „{category}“»),
   a row with the category icon and a chevron that opens the category. It is how someone who
   arrived from Search or a favourite discovers the neighbours. Not shown when the category has
   one visible tool.

```
┌────────────────────────────────────┐
│ ←  Hash generator               ☆  │
├────────────────────────────────────┤
│ [ Text ][ File ]                   │  mode
│ ┌────────────────────────────────┐ │
│ │ Text to hash                   │ │  input
│ └────────────────────────────────┘ │
│ (MD5) (SHA-1) (SHA-256) (SHA-512)  │  options
│ ┌────────────────────────────────┐ │
│ │ SHA-256                 [Copy] │ │  result
│ │ 2cf24dba5fb0a30e26e83b2ac5b9…  │ │
│ └────────────────────────────────┘ │
│                                    │
│ (shield) Works on this phone.      │
│          Nothing is sent anywhere. │
│ Same tool on belun.app           ↗ │
│ [</>] More in Developer          › │
└────────────────────────────────────┘
```

### 4.7 Search and the tree

- Empty field: "Recent" (up to 6), then, in a small catalogue, "All tools" as now; in a larger
  one, the categories as list rows (icon, name, count), because a list of 138 tools under a
  search field helps nobody.
- Typing: tools as now, with the category name as the row's third line. Categories and
  sub-sections are matched too: a category or sub-section whose name matches the query is shown
  as a row above the tools ("PDF & files, 14 tools"), and opens the category (scrolled to the
  sub-section).
- Hidden tools keep their "hidden" badge in results; online tools show "Online".
- Go on the keyboard opens the first tool result, as now.

### 4.8 Favourites, recent, Customise

- **Favourite:** the star in the tool's bar, or Customise. A favourite appears in Favourites on
  Home and also stays in its category.
- **Recent:** the last 6 opened tools, as now. On Home the row leaves out favourites (they are
  already above). Search shows all 6.
- **Hidden tool:** gone from Home, its category, All tools and the counts. Still found by
  Search (with the badge) and listed in Customise. Hiding a favourite removes the star; making
  a hidden tool a favourite shows it (both as now).
- **Hidden category:** new. One switch hides a whole category from Home, for the person who
  will never open Developer. Its tools remain in Search and can still be favourites.

Customise Home is rebuilt as three blocks on one screen:

1. **Favourites:** the favourites with up and down arrows and a "remove" star. This is the only
   place tools are reordered. Empty state: "Open a tool and tap the star."
2. **Categories:** the eight categories, each with a "show on Home" switch and up and down
   arrows.
3. **Tools:** grouped by category under collapsible headings (collapsed by default from 17
   tools, all open below that). Each tool: icon, name, a "show" switch and a favourite toggle.
   No arrows: 100 tools are not ordered by hand.

"Reset Home" restores the category order, shows everything and clears favourites (two taps, as
now).

Preferences (`belun.prefs.v1` keeps its key; fields are added):

| Field | Meaning | Migration |
| --- | --- | --- |
| `pinned` | favourites, in display order | sort the existing `pinned` by the old `order` once |
| `hidden` | hidden tool ids | unchanged |
| `hiddenCats` | hidden category ids | new, empty |
| `catOrder` | category ids in the user's order | new, empty means the default |
| `order` | no longer used | dropped after the migration |
| `recent`, `theme`, `lang`, `layout` | unchanged | |

### 4.9 Empty and thin states

| Case | Behaviour |
| --- | --- |
| Category with no tools in the build | does not exist in the UI |
| Category whose tools are all hidden, or hidden itself | no card on Home; counted in "Hidden tools: n" |
| Category with one visible tool | card with the tool's name; a tap opens the tool |
| Everything hidden | the existing "Home is empty" state with the Customise button |
| No favourites | no Favourites section (no placeholder) |
| No recent | no Recent row |
| Category opened by address with nothing visible | the screen with "Everything here is hidden" / «Здесь всё скрыто» and a button to Customise |

### 4.10 Addresses and back

| Address | Screen |
| --- | --- |
| `#/` | Home |
| `#/c/<category>` | Category |
| `#/c/<category>/<section>` | Category, scrolled to the sub-section |
| `#/all` | All tools |
| `#/tool/<id>` | Tool (unchanged) |
| `#/search`, `#/settings`, `#/customize`, `#/about` | unchanged |

- Unknown category, section or tool id: Home (as an unknown tool id does now).
- These addresses are internal in v0.2. They are the contract for later launcher shortcuts
  ("Phone check", "Search") and for links from belun.app; no intent filter is added now.
- Back: `Tool → Category → Home → out of the app`; `Tool → Search → Home`; `Tool → Home` for a
  favourite, a recent tool or a one-tool category. Depth works as in `router.ts`: Home 0,
  Category 1, Tool 2.
- A tool opened by address on a cold start has nothing behind it: back goes Home (already how
  `back()` works), not to its category.
- Tapping a bottom tab from a category: Home returns to the first entry; Search or Settings
  replaces the category entry, so back from there leads Home. This keeps the rule of
  `design.md`: tabs sit one step above Home and never pile up.
- "More in Developer" from a tool pushes the category (depth 3); back returns to the tool.
- Scroll position is restored on back for Home, categories and All tools (the existing
  `scrolls` map, keyed by address).

### 4.11 New components and icons

| Component | Spec |
| --- | --- |
| Category card | 1 px border, 12 px radius, 88 px tall, 12 px padding; tile 40 px; name 15 px / 600; second line 13 px `--muted`, up to two lines; press 0.97 |
| Featured category card | full width, 72 px, tile left, two text lines, chevron right |
| Compact tool card | 56 px, tile 32 px, name 14 px / 600 on up to two lines |
| Row link | 56 px bordered row: label, count in `--muted`, chevron |
| Badge "Online" | 22 px pill, 1 px border `--line-strong`, `globe` 14 px and the word, 12 px text, `--fg-2`; never red or amber: it is information, not a warning |

New icons in `src/lib/icons.ts`, same grid and stroke: `calculator`, `image`.

---

## 5. Privacy and permissions wording

### 5.1 Positioning

The old promise was a fact about the manifest: "no internet permission". It is true for v0.2 and
will stop being true with the first tool that converts a file on the server or fetches exchange
rates. A promise that has to be withdrawn costs more than it earned, so the app stops making it
now, while it is still true.

What the app promises instead, in this order, everywhere:

1. **It works on your phone.** By default a tool processes what you type and the files you open
   on the phone.
2. **A tool that sends anything says so on its screen**, before it sends: what, where, why and
   what is kept. The website does the same with its page "What is sent to the server".
3. **No unnecessary permissions.** A permission is requested only when a tool needs it, at the
   moment the user starts that tool.
4. **No ads and no sign-up.** Free, no purchases, no analytics.
5. **Open source.** The app, the engines and, later, the server.

And the frame around them: Belun is the app from belun.app. One family of free tools; on the
web they run in your browser, in the app on your phone.

What may still be said about the network: the plain fact, in the privacy policy, for the version
it describes. Not in the name, the tagline, the short description, the screenshots or About.

Promise 4 is the one to watch: once the app can reach the network, ads become technically
possible. "No ads" then holds only because the owner keeps it.

### 5.2 In-app copy

| Key | EN | RU |
| --- | --- | --- |
| `app.tagline` | Free tools, right on your phone. | Бесплатные инструменты прямо на телефоне. |
| `local` (unchanged) | Works on this phone. Nothing is sent anywhere. | Работает на телефоне, данные никуда не отправляются. |

The About privacy block is the four facts of section 3.2 plus the privacy policy link. The
per-tool notes that already exist (`hash.note`, `jwt.note`, `spk.note` and the like) are true
statements about one tool and stay.

Comments and docs that state the old promise as a design rule (`README.md` lines 5 and 32,
`widgets.ts` on `externalLink`, `design.md` section 4 "About") are reworded to the fact: "this
version has no INTERNET permission; links open in the browser".

### 5.3 Online tools: badge and notice (for later, defined now)

A tool is online if any of its functions makes a network request. It gets `network: true` in the
catalogue and must supply four strings: what is sent, where, why, what is kept.

**Badge** on every card and row of the tool, and in search results:

| Key | EN | RU |
| --- | --- | --- |
| `net.badge` | Online | Онлайн |
| `net.badgeLabel` (screen readers) | Needs the network | Нужна сеть |

**Notice** on the tool's screen, directly above the button that sends, always visible, not a
dialog and not a one-time hint. It replaces the local privacy line for that tool. A bordered
block with the `globe` icon:

| Key | EN | RU |
| --- | --- | --- |
| `net.title` | This tool uses the network | Этот инструмент работает через сеть |
| `net.upload` (a file or text is sent) | {what} is sent to the belun.app server {why}. {kept} | {what} отправляется на сервер belun.app, {why}. {kept} |
| `net.fetch` (only public data is downloaded) | The tool downloads {what} from {where}. Nothing you type is sent. | Инструмент загружает {what} с {where}. То, что вы вводите, не отправляется. |
| `net.more` | What is sent to the server | Что отправляется на сервер |
| `net.offline` | No connection. This tool needs the network; the others work without it. | Нет соединения. Этому инструменту нужна сеть, остальные работают без неё. |

Example for a future PDF to Word on the server: "Your PDF is sent to the belun.app server to be
converted. The server deletes it within an hour." / «Ваш PDF отправляется на сервер belun.app,
чтобы его сконвертировать. Сервер удаляет файл в течение часа.» The retention sentence must
match what `belun-app/api` does at that time.

`net.more` opens `https://belun.app/privacy/server/` (`/ru/` in Russian) in the browser.

The button that sends names the act: "Upload and convert" / «Загрузить и конвертировать», never
just "Convert". Nothing is sent before that tap. A tool that has a local mode and an online mode
shows the notice only in the online mode and keeps the badge.

### 5.4 Play listing for v0.2

Counts are characters as Play counts them; they were measured with a script, not by eye.

**App name** (limit 30). The checks ship in v0.2, so the name the owner chose applies:

<!-- id:name_en -->
```text
Belun: Tools & Phone Check
```
EN: 26 / 30

<!-- id:name_ru -->
```text
Belun: утилиты и тест телефона
```
RU: 30 / 30

Launcher label and in-app title: `Belun` (`strings.xml` `app_name` and `title_activity_main`,
`capacitor.config.ts` `appName`, `index.html` `<title>`, `app.title`).

**Short description** (limit 80):

<!-- id:short_en -->
```text
Screen test, speaker cleaner, QR, passwords and more. No ads, no sign-up.
```
EN: 73 / 80

<!-- id:short_ru -->
```text
Тест экрана, очистка динамика, QR, пароли и другое. Без рекламы и регистрации.
```
RU: 78 / 80

**Full description** (limit 4000):

<!-- id:full_en -->
```text
Belun is the app from belun.app, a family of free tools. On the website the tools run in your browser. In the app they run on your phone, and the app adds what a browser does poorly: checks of the phone itself.

Phone checks

- Screen test: the screen fills with black, white, red, green, blue and grey in turn, so you can look for dead and stuck pixels. A second mode shows an even grey and a slowly moving gradient that reveal burn-in.
- Speaker cleaner: a low 165 Hz tone in short bursts for 30 seconds. The moving speaker membrane can help push water or dust out of the grille. The same screen plays the left and the right channel separately and runs a frequency sweep, so you can hear a rattling or muffled speaker.
- Vibration test: single pulses and rhythms that show whether the vibration motor is steady, weak or rattling.

Tools

- Hash generator: MD5, SHA-1, SHA-256 and SHA-512 of text, and the hash of a file checked against the checksum you expect.
- Password generator with a strength rating.
- Encoder and decoder: Base64, URL encoding and Hex, in both directions.
- UUID generator: up to 100 version 4 UUIDs at once.
- JSON formatter: format, minify and validate JSON, with the position of the error.
- QR code generator: turn text or a link into a QR code.
- Character and word counter, with SMS parts and reading time.
- Unix timestamp converter: a timestamp to a date and back, in UTC and in your local time.
- Unit converter: length, weight, temperature and volume.
- JWT decoder: header, payload and expiry times. It does not verify the signature.

How it works

Results appear as you type, and a tap copies them. Tools are grouped into categories, there is a search across all of them, and the ones you use most can be kept as favourites on the home screen. Light and dark themes. The interface is in English and Russian.

Privacy

- Tools work on your phone: what you type and the files you open are processed there.
- A tool that needs to send anything says so on its screen before it does: what is sent, where and why.
- No ads and no in-app purchases.
- No sign-up.
- No analytics and no crash-reporting code.
- No unnecessary permissions. The app asks for a permission only when a tool needs it, at the moment you start that tool.
- Settings and favourites are stored on your phone and are removed when you uninstall the app.

Open source

The code of the app is published under the MIT licence: https://github.com/belun-app/android
The engines that do the calculations are open too: https://github.com/belun-app/tool-engines

More tools in your browser: https://belun.app
Privacy policy: https://belun.app/privacy/android/
Questions and bug reports: hello@belun.app
```
EN: 2694 / 4000

<!-- id:full_ru -->
```text
Belun — приложение от сайта belun.app, семейства бесплатных инструментов. На сайте инструменты работают в браузере. В приложении они работают на телефоне, и к ним добавлено то, что браузер делает плохо: проверка самого телефона.

Проверка телефона

- Проверка экрана: экран по очереди заливается чёрным, белым, красным, зелёным, синим и серым, чтобы найти битые и застрявшие пиксели. Второй режим показывает ровный серый и медленно движущийся градиент, на которых видно выгорание.
- Очистка динамика: низкий тон 165 Гц короткими импульсами в течение 30 секунд. Колебания мембраны помогают вытолкнуть воду или пыль из решётки динамика. На том же экране можно отдельно включить левый и правый канал и запустить развёртку частот, чтобы услышать дребезг или глухой звук.
- Проверка вибрации: одиночные импульсы и ритмы, по которым понятно, ровно ли работает вибромотор, не ослаб ли он и не дребезжит ли.

Инструменты

- Генератор хешей: MD5, SHA-1, SHA-256 и SHA-512 для текста, а также хеш файла со сверкой с ожидаемой контрольной суммой.
- Генератор паролей с оценкой надёжности.
- Кодирование и декодирование: Base64, URL и Hex в обе стороны.
- Генератор UUID: до 100 UUID версии 4 за раз.
- JSON: форматирование, сжатие и проверка с указанием места ошибки.
- Генератор QR-кодов: текст или ссылка превращаются в QR-код.
- Счётчик символов и слов, с частями SMS и временем чтения.
- Unix-время: метка времени в дату и обратно, в UTC и по местному времени.
- Конвертер единиц: длина, вес, температура и объём.
- Декодер JWT: заголовок, содержимое и сроки действия. Подпись не проверяется.

Как это работает

Результат появляется по мере ввода и копируется одним нажатием. Инструменты разложены по категориям, есть поиск по всем сразу, а те, что нужны чаще, можно держать в избранном на главном экране. Светлая и тёмная темы. Интерфейс на русском и английском.

Конфиденциальность

- Инструменты работают на телефоне: то, что вы вводите, и файлы, которые открываете, обрабатываются на нём.
- Если инструменту нужно что-то отправить, он пишет об этом на своём экране заранее: что отправляется, куда и зачем.
- Нет рекламы и встроенных покупок.
- Нет регистрации.
- Нет аналитики и кода для отчётов о сбоях.
- Нет лишних разрешений. Разрешение запрашивается, только когда оно нужно инструменту, в момент его запуска.
- Настройки и избранное хранятся на телефоне и удаляются вместе с приложением.

Открытый код

Код приложения опубликован под лицензией MIT: https://github.com/belun-app/android
Движки, которые выполняют расчёты, тоже открыты: https://github.com/belun-app/tool-engines

Больше инструментов в браузере: https://belun.app/ru/
Политика конфиденциальности: https://belun.app/ru/privacy/android/
Вопросы и сообщения об ошибках: hello@belun.app
```
RU: 2748 / 4000

Before pasting, compare each tool line with the build being submitted. The lines were written
from `README.md` and the strings of the three checks in `src/lib/ui.ts`; the categories line
assumes section 4 is in that build (otherwise replace "Tools are grouped into categories, there
is a search" with "There is a search").

Play metadata rules that these texts respect: "free" once, in a sentence; no claims of ranking;
the speaker cleaner says "can help", not "removes".

### 5.5 Privacy policy now (v0.2)

v0.2 still has no `INTERNET` permission, so the policy at `/privacy/android/` stays true. Two
edits are recommended so the policy stops leading with the manifest:

- Page description and "In short" open with the lasting promise and give the permission as a
  fact about the current version. Suggested "In short":
  - EN: "The app works on your phone: what you type, open, record or measure in it is processed
    there. A tool that needs to send anything says so on its screen first. The current version
    has no such tools and no permission to use the internet. The app contains no ads, no
    analytics, no crash-reporting code and no third-party tracking code, and there is no
    sign-up."
  - RU: «Приложение работает на телефоне: то, что вы в нём вводите, открываете, записываете или
    измеряете, обрабатывается на нём. Если инструменту нужно что-то отправить, он заранее пишет
    об этом на своём экране. В текущей версии таких инструментов нет, как нет и разрешения на
    доступ в интернет. В приложении нет рекламы, аналитики, кода для отчётов о сбоях и
    стороннего кода отслеживания, регистрация не нужна.»
- "Phone checks, camera and microphone": say that vibration, speaker and screen checks are in
  the app from v0.2 and need no runtime permission. The speaker cleaner plays sound and records
  nothing.

Data safety for v0.2: unchanged, "No data collected", "No data shared". Expected manifest:
`VIBRATE` and the androidx signature permission only.

### 5.6 What changes when the first online tool ships

Do these in one release, the policy first.

| Where | Change |
| --- | --- |
| Manifest | `INTERNET` is added (remove the `tools:node="remove"` line). Add `ACCESS_NETWORK_STATE` only if the offline message needs it. The CI permission list is extended by exactly these |
| Network scope | CSP `connect-src` gets `https://api.belun.app` and nothing else; a network security config forbids cleartext. A test fails the build if any other host is requested |
| App | the tool gets `network: true`, the badge and the notice (5.3); About gets the "Server source code" link; `README.md` drops "works offline" as a blanket statement |
| Privacy policy `/privacy/android/` | rewritten before the release: "In short" loses the sentence about the internet permission; a new section "Tools that use the network" lists each tool with what is sent, where, why and what is kept, and links to `/privacy/server/`; "What leaves your phone" names those tools; Cloudflare is named as the processor in front of the API, as on the site; the date changes |
| Site page `/privacy/server/` | add the app's tools, or state that the list covers the app as well |
| Play listing | the description's privacy block gets a list "Tools that use the network" with one line each. The Play page will show "full network access" under permissions; the description should already explain it |
| Data safety form | "Does your app collect or share any of the required user data types?" becomes **Yes** if any tool sends user content to the server. Declare the type that matches what is sent ("Files and docs" for documents, "Photos" for images, the user-generated content type for text), as collected, not shared, purpose "App functionality", optional (the user chooses to use the tool), encrypted in transit: yes. Cloudflare and the hosting provider act for the developer, which the form does not treat as sharing. State the deletion period. A tool that only downloads public data (exchange rates) sends no user data and does not change the form. Check the current wording of Google's help page on ephemeral processing and on user-initiated transfers before answering; this paragraph is the expected reading, not a verified one |
| Financial features, Health | a currency converter and the health calculators change other declarations (`play-listing.md` 4.11, 4.12); review them with the tool that triggers them |
| F-Droid / IzzyOnDroid | an app that talks to a server is acceptable when the server is free software (`belun-app/api` is public); expect the listing to note the network use |

What does not change: the name, the tagline, the short description, the four facts on About.
That is the test this section was written to pass.

---

## 6. What becomes outdated in `docs/design.md`

| Section | Change |
| --- | --- |
| Title and 4 "Home" | "Belun Tools" → "Belun" |
| 1, principle 3 | new wording (4.1) |
| 1, principle 5 | add: the launch story and the mascot's greeting are the two exceptions |
| 2 Information architecture | the tree of 4.1 and the eight categories of 4.2 replace the diagram and the table |
| 3 Navigation | category screens keep the bottom bar; back order of 4.10 |
| 4 Home, Search, Tool, Customise, About | replaced by 4.4, 4.7, 4.6, 4.8 and sections 2–3 |
| 5 Components | add the rows of 4.11 |
| 6 Icons | add `calculator`, `image` |
| 7 Motion | "Launch, category chip" row: the stagger now starts at the handover (1100 ms) on a cold start and on entering a category. "Brand mark" row: launch overlay 1.1 s once per cold start; "Why Belun" 1.3 s when scrolled into view; a tap replays. New row: mascot, one 3.8 s greeting per visit, a tap replays |

## 7. Build order

Each step ships on its own.

1. Copy only: section 3.2 strings, tagline, name `Belun`, README and comments (5.2). No
   layout change. Play texts of 5.4 go with this build if the checks are in it.
2. About: the mascot and "Why Belun" (sections 2, 3.4).
3. Launch animation (section 1). Needs device testing on several Android versions.
4. Category tree: catalogue fields (`section`, `network`, new ids), Home, Category, All tools,
   routes, Search changes, then Customise and the preferences migration (section 4).
5. Policy edits of 5.5 on the site, with step 1.
