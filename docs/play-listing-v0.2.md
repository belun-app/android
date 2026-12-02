# Play listing for v0.2: texts to paste

From `docs/spec-v0.2.md` 5.4, checked against the v0.2 build (version 0.2.0, versionCode 2).
Counts are characters as Play counts them (each letter, space, punctuation mark and line
break is one), measured with a script; limits: name 30, short description 80, full description
4000.

Changes from the spec's draft, to match the build:

- Speaker cleaner: the build has three modes and selectable durations, not a fixed "165 Hz for
  30 seconds" tone. Pulse is 165 Hz by default with other frequencies to choose from, for 30 s,
  1 min or 2 min; Sweep glides across a chosen range (up to 10 kHz); Stereo plays the left and
  the right channel. The line now says that.
- "How it works": the UUID generator needs a tap on Generate, so "Results appear as you type"
  became "Most results appear as you type".
- Everything else matches: the three checks (`scr.*`, `vib.*` strings), the ten tools of
  `README.md`, the categories, search and favourites of section 4 (in this build), themes,
  languages, and the privacy lines (no ads, no purchases, no sign-up, no analytics or
  crash-reporting code, no INTERNET permission in the manifest).

Counts by script (Python `len` on the text between the fences; UTF-16 length is the same, as
there are no characters outside the Basic Multilingual Plane):

| Text | Total / limit | Latin letters | Cyrillic letters | Other (digits, spaces, punctuation, line breaks) |
| --- | --- | --- | --- | --- |
| Name EN | 26 / 30 | 20 | 0 | 6 |
| Name RU | 30 / 30 | 5 | 20 | 5 |
| Short EN | 73 / 80 | 55 | 0 | 18 |
| Short RU | 78 / 80 | 2 | 60 | 16 |
| Full EN | 2766 / 4000 | 2109 | 0 | 657 |
| Full RU | 2837 / 4000 | 185 | 2058 | 594 |

## App name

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

The launcher label and the in-app title are `Belun` (`strings.xml`, `capacitor.config.ts`,
`index.html`, `app.title`).

## Short description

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

## Full description

<!-- id:full_en -->
```text
Belun is the app from belun.app, a family of free tools. On the website the tools run in your browser. In the app they run on your phone, and the app adds what a browser does poorly: checks of the phone itself.

Phone checks

- Screen test: the screen fills with black, white, red, green, blue and grey in turn, so you can look for dead and stuck pixels. A second mode shows an even grey and a slowly moving gradient that reveal burn-in.
- Speaker cleaner: short bursts of a low tone, 165 Hz by default, for 30 seconds to 2 minutes, or a tone that glides across a range. The moving speaker membrane can help push water or dust out of the grille. A stereo check plays the left and the right channel separately, and the full sweep up to 10 kHz helps you hear a rattling or muffled speaker.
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

Most results appear as you type, and a tap copies them. Tools are grouped into categories, there is a search across all of them, and the ones you use most can be kept as favourites on the home screen. Light and dark themes. The interface is in English and Russian.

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
EN: 2766 / 4000

<!-- id:full_ru -->
```text
Belun — приложение от сайта belun.app, семейства бесплатных инструментов. На сайте инструменты работают в браузере. В приложении они работают на телефоне, и к ним добавлено то, что браузер делает плохо: проверка самого телефона.

Проверка телефона

- Проверка экрана: экран по очереди заливается чёрным, белым, красным, зелёным, синим и серым, чтобы найти битые и застрявшие пиксели. Второй режим показывает ровный серый и медленно движущийся градиент, на которых видно выгорание.
- Очистка динамика: короткие импульсы низкого тона, по умолчанию 165 Гц, от 30 секунд до 2 минут, или тон, который плавно скользит по выбранному диапазону. Колебания мембраны могут помочь вытолкнуть воду или пыль из решётки динамика. Стереопроверка отдельно включает левый и правый канал, а полная развёртка до 10 кГц помогает услышать дребезг или глухой звук.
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

Большинство результатов появляется по мере ввода и копируется одним нажатием. Инструменты разложены по категориям, есть поиск по всем сразу, а те, что нужны чаще, можно держать в избранном на главном экране. Светлая и тёмная темы. Интерфейс на русском и английском.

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
RU: 2837 / 4000

## Before pasting

- Data safety: unchanged, "No data collected", "No data shared". Expected manifest permissions:
  `VIBRATE` and the androidx dynamic-receiver signature permission only, no `INTERNET`.
- The privacy policy edits of spec 5.5 go to the site with this release.
