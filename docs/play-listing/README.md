# Play listing

The texts for the Google Play store listing, one file per Play Console language, named by its
code there: `en-US.md` (the default language of the listing), `ru-RU.md`. Each file has the same
four fields, each as the fenced `text` block under its heading; paste the text between the
fences as it is.

| Heading | Play Console field | Limit |
| --- | --- | --- |
| `## App name` | App name | 30 |
| `## Short description` | Short description | 80 |
| `## Full description` | Full description | 4000 |
| `## Release notes` | Release notes ("What's new"), per release | 500 |

Lengths are counted as Play counts them: every letter, digit, space, punctuation mark and line
break is one character. `npm run i18n:check` prints the length of every field of every file and
fails when one is over its limit.

## Names

- Store title (since 0.2.0): "Speaker Cleaner & Screen Test" in English, «Очистка динамика и тест
  экрана» in Russian: the two phone checks people search for most. The brand stays in the first
  words of the full description and in the launcher label.
- The short description lists tools only. Play flags "No ads" or "free" there as price or
  promotional wording (seen 2026-12-02), so keep those for the full description.
- The launcher label and the in-app title are "Belun Tools" in every language
  (`android/app/src/main/res/values/strings.xml`, `capacitor.config.ts`, `index.html`, the
  `app.title` string of `src/i18n`).

## Adding a language

1. Copy `en-US.md` to the Play Console code of the language (`de-DE.md`, `es-419.md`, ...).
2. Translate the four fields; keep the headings and the fences, so the check can find them.
   Product names, URLs and the e-mail address stay as they are; links to belun.app point to
   the site's page in that language if there is one, otherwise to the English page.
3. If the app itself is not translated into the language yet, the full description must say
   which languages the interface has ("The interface is in English and Russian").
4. Run `npm run i18n:check` and fix any field over its limit.
5. In Play Console: add the language under Store presence > Store listings, paste the fields;
   graphics can stay the default language's.

The app's own strings are a separate step: see `docs/i18n.md`.

## Notes on the 0.2.0 texts

Checked against the build (version 0.2.0, versionCode 2), from `docs/spec-v0.2.md` 5.4, with
these changes from the spec's draft:

- Speaker cleaner: the build has three modes and selectable durations, not a fixed "165 Hz for
  30 seconds" tone. Pulse is 165 Hz by default with other frequencies to choose from, for 30 s,
  1 min or 2 min; Sweep glides across a chosen range (up to 10 kHz); Stereo plays the left and
  the right channel. The line says that.
- "How it works": the UUID generator needs a tap on Generate, so "Results appear as you type"
  became "Most results appear as you type".
- Everything else matches: the three checks (`scr.*`, `vib.*` strings), the ten tools of
  `README.md`, the categories, search and favourites (`docs/design.md`), themes, languages, and
  the privacy lines (no ads, no purchases, no sign-up, no analytics or crash-reporting code, no
  INTERNET permission in the manifest).
- Release notes: this is the first release on Play.

## Before pasting

- Data safety: unchanged, "No data collected", "No data shared". Expected manifest permissions:
  `VIBRATE` and the androidx dynamic-receiver signature permission only, no `INTERNET`.
- The privacy policy edits of spec 5.5 go to the site with this release.
