// Tiny DOM helper and EN/RU strings. The app follows the phone's language.

type Attrs = Record<string, string>;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

const STRINGS = {
  en: {
    "app.title": "Belun Tools",
    "app.tagline": "Offline tools. No ads, no account.",
    "section.utilities": "Utilities",
    "section.checks": "Phone checks",
    "soon": "Coming soon",
    back: "Back",
    copy: "Copy",
    copied: "Copied",
    "hash.title": "Hash generator",
    "hash.desc": "MD5, SHA-1, SHA-256, SHA-512 of any text",
    "hash.input": "Text",
    "hash.placeholder": "Type or paste text",
    "hash.algo": "Function",
    "hash.empty": "The hash appears here",
    "hash.note": "Hashed on this phone. The text is not sent anywhere.",
  },
  ru: {
    "app.title": "Belun Tools",
    "app.tagline": "Инструменты без интернета, рекламы и аккаунта.",
    "section.utilities": "Утилиты",
    "section.checks": "Проверка телефона",
    "soon": "Скоро",
    back: "Назад",
    copy: "Копировать",
    copied: "Скопировано",
    "hash.title": "Генератор хешей",
    "hash.desc": "MD5, SHA-1, SHA-256, SHA-512 для любого текста",
    "hash.input": "Текст",
    "hash.placeholder": "Введите или вставьте текст",
    "hash.algo": "Функция",
    "hash.empty": "Здесь появится хеш",
    "hash.note": "Хеш считается на телефоне, текст никуда не отправляется.",
  },
} as const;

type Key = keyof (typeof STRINGS)["en"];

export const lang: keyof typeof STRINGS = navigator.language.toLowerCase().startsWith("ru")
  ? "ru"
  : "en";

export function t(key: Key): string {
  return STRINGS[lang][key];
}
