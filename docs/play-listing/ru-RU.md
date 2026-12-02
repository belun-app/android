# Play listing: Russian (ru-RU)

Play Console language: Russian, ru-RU. The texts of version 0.2.0 (versionCode 2), checked against
the build and written for Play search (notes at the end of the file). Fields, limits and how to add a
language: [README.md](README.md); lengths: `npm run i18n:check`.

## App name

```text
Очистка динамика и тест экрана
```

## Short description

```text
Очистка динамика, битые пиксели, QR-код, пароли. Без рекламы и регистрации.
```

## Full description

```text
Belun Tools — бесплатные инструменты для телефона в одном приложении: очистка динамика, тест экрана на битые пиксели, тест вибрации, генератор QR-кода и генератор паролей. Без рекламы, без регистрации, с открытым кодом.

Всё работает на телефоне и открывается сразу. Ничего не нужно покупать или разблокировать, и между вами и результатом нет рекламы.

Проверка телефона

- Проверка экрана (тест на битые пиксели): экран по очереди заливается чёрным, белым, красным, зелёным, синим и серым, и битые и застрявшие пиксели становятся заметны. Второй режим показывает ровный серый и медленный градиент, на которых видно выгорание экрана. Тест находит дефекты, но не исправляет их.
- Очистка динамика: импульсы низкого тона (по умолчанию 165 Гц) или тон, который плавно проходит выбранный диапазон, от 30 секунд до 2 минут. Колебания мембраны могут помочь вытолкнуть воду или пыль из решётки динамика; такой тон часто называют звуком для удаления воды. Гарантировать сухой динамик не может ни один звук. Проверка левого и правого канала и развёртка до 10 кГц помогают услышать дребезг или глухой звук.
- Тест вибрации: одиночные импульсы, ритмы и виды тактильного отклика, по которым понятно, ровно ли работает вибромотор, не ослаб ли он и не дребезжит ли.

На каждый день

- Генератор QR-кода: QR-код из ссылки или любого текста.
- Генератор паролей: надёжные случайные пароли с оценкой стойкости.

Текст

- Счётчик символов и слов: символы, слова, предложения, части SMS и время чтения.

Разработчику

- Генератор хешей: MD5, SHA-1, SHA-256 и SHA-512 для текста, а также хеш файла и сверка с ожидаемой контрольной суммой.
- Форматирование JSON: отформатировать, сжать и проверить JSON, с указанием места ошибки.
- Base64, URL-кодирование и Hex: кодирование и декодирование в обе стороны.
- Unix-время: метка времени (timestamp) в дату и обратно, в UTC и по местному времени.
- Генератор UUID: UUID версии 4, до 100 штук за раз.
- JWT-декодер: заголовок, содержимое и срок действия токена. Подпись не проверяется.

Конвертеры

- Конвертер единиц: длина, вес, температура и объём.

Как это устроено

Большинство результатов появляется по мере ввода и копируется одним нажатием. Инструменты разложены по разделам, есть общий поиск, а те, что нужны чаще, можно держать в избранном на главном экране. Светлая и тёмная темы. Интерфейс на русском и английском.

Конфиденциальность и разрешения

- Инструменты работают на телефоне: то, что вы вводите, и файлы, которые открываете, обрабатываются на нём.
- Нет рекламы, встроенных покупок и регистрации.
- Нет аналитики и кода для отчётов о сбоях. Безопасность данных: данные не собираются и не передаются.
- Нет лишних разрешений. Разрешение запрашивается, только когда оно нужно инструменту, в момент его запуска.
- Эта версия не запрашивает разрешение на доступ к интернету: это видно в списке разрешений на этой странице. Ссылки открываются в браузере.
- Если будущему инструменту понадобится что-то отправить, он заранее напишет на своём экране, что отправляется, куда и зачем.
- Настройки и избранное хранятся на телефоне и удаляются вместе с приложением.

Открытый код

Код приложения опубликован под лицензией MIT: https://github.com/belun-app/android
Движки, которые выполняют расчёты, тоже открыты: https://github.com/belun-app/tool-engines

Скоро новые инструменты

Belun Tools — приложение от сайта belun.app, семейства бесплатных инструментов. Новые проверки телефона и инструменты появляются с обновлениями. Напишите, какого не хватает вам: hello@belun.app

Больше инструментов в браузере: https://belun.app/ru/
Политика конфиденциальности: https://belun.app/ru/privacy/android/
```

## Release notes

```text
Первая публичная версия Belun Tools, открытое тестирование.

- Проверка телефона: тест экрана на битые пиксели и выгорание, очистка динамика и тест вибрации.
- Десять инструментов: QR-коды, пароли, счётчик символов и слов, единицы, хеши, JSON, Base64 с URL и Hex, Unix-время, UUID и JWT.
- Главная с избранным, все инструменты по разделам и поиск.
- Светлая и тёмная темы, русский и английский.

Без рекламы, регистрации и аналитики. Нашли ошибку или не хватает инструмента? Напишите: hello@belun.app
```

## Notes on the search-optimised texts (2026-12-02)

Not Play Console fields: the reasons for the texts above, plus proposals for the graphics and tags.
The general reasoning and the policy summary are in `en-US.md`; this section has what differs for
Russian.

### Why these texts

- Russian demand is not measured: the research covers the en-US store only (its caveat 1.3). The
  order of the tools follows the English data (speaker cleaner, then dead pixel and screen test,
  then QR and passwords; developer tools listed but not leading). The Russian terms are the
  common wordings, not measured ones, so check them against Play Console's search terms first.
- Terms used, each in a sentence about its tool: «очистка динамика», «звук для удаления воды»,
  «тест экрана», «проверка экрана», «битые пиксели», «выгорание экрана», «тест вибрации»,
  «генератор QR-кода», «генератор паролей», «счётчик символов и слов», «конвертер единиц»,
  «генератор хешей» (MD5, SHA-256), «форматирование JSON», Base64, «URL-кодирование»,
  «Unix-время» (timestamp), «генератор UUID», «JWT-декодер».
- The listing says «тест экрана» and «тест вибрации» next to the in-app names «Проверка экрана»
  and «Проверка вибрации»: both wordings are in use, and the screen-test line gives both.
- Claims are hedged as in English: «могут помочь вытолкнуть воду или пыль», «Гарантировать сухой
  динамик не может ни один звук», «Тест находит дефекты, но не исправляет их». No «починить»,
  «усилить», «ускорить».
- Internet: a fact about this version only («Эта версия не запрашивает разрешение на доступ к
  интернету»); remove or change it in the release that adds `INTERNET`.
- The section «На каждый день» is the app's category «Утилиты» (QR, passwords), named as the
  owner asked ("Everyday").

### App name: three options

The launcher label and the in-app title stay "Belun Tools".

1. `Очистка динамика и тест экрана` (30), recommended. The same pair as the English title, both
   delivered in full by the build. Cost: no brand in the title (it is in the icon, the developer
   name, the first words of the description and the launcher label).
2. `Чистка динамика, тест телефона` (30). Wider («тест телефона»), but people who search it expect
   a full check (touch, battery, sensors, microphone, cameras) and the build has three checks;
   use it when those checks are in. «Чистка» only because «Очистка динамика, тест телефона» is 31
   characters.
3. `Belun: тест телефона и утилиты` (30), the title before this change. Keeps the brand, but has
   no speaker or screen term and leads with a name nobody searches yet.

### Screenshot captions (proposal)

In the order of the screenshots; the screens are the ones listed in `en-US.md`. Usable as alt
text too.

1. Очистка динамика: тон, который может помочь вытолкнуть воду
2. Тест на битые пиксели: заливка экрана цветом
3. Проверка экрана на выгорание
4. Тест вибрации: импульсы и ритмы
5. Генератор QR-кода
6. Генератор паролей с оценкой стойкости
7. Счётчик символов, конвертер единиц, хеши, JSON
8. Без рекламы. Без регистрации. Открытый код.

### Category and tags (proposal)

Tags are set once for the app, not per language: see `en-US.md`.
