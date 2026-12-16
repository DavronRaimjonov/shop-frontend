'use client';

import type { Lang } from '@zavoddan/utils';
import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { ru } from './messages/ru';
import { uz, type Messages } from './messages/uz';
import { lookup, translate, type MessageKey, type Params } from './translate';

export const LANGS: readonly Lang[] = ['uz', 'ru'];
export const DEFAULT_LANG: Lang = 'uz';
const STORAGE_KEY = 'lang';
const MESSAGES: Record<Lang, Messages> = { uz, ru };

const isLang = (value: unknown): value is Lang => value === 'uz' || value === 'ru';

/*
 * Til — React'dan tashqaridagi kichik ombor (localStorage). useSyncExternalStore hydration paytida
 * server qiymatini (uz) ishlatadi, keyin brauzerdagini — shuning uchun keyinroq oqib keladigan
 * (Suspense) qismlar ham server HTML'i bilan mos tushadi.
 */
const listeners = new Set<() => void>();

const langStore = {
  get: (): Lang => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isLang(saved) ? saved : DEFAULT_LANG;
  },
  getServer: (): Lang => DEFAULT_LANG,
  set: (next: Lang) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    listeners.forEach((l) => l());
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  },
};

export interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  messages: Messages;
  t: (key: MessageKey, params?: Params) => string;
  /** Matn ichiga React elementlarini qo‘yish: rich('auth.codeSentTo', { phone: <strong>…</strong> }). */
  rich: (key: MessageKey, nodes: Record<string, ReactNode>) => ReactNode;
}

function renderRich(template: string, nodes: Record<string, ReactNode>): ReactNode {
  return template.split(/(\{\w+\})/g).map((part, i) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    return <Fragment key={i}>{name && name in nodes ? nodes[name] : part}</Fragment>;
  });
}

const VALUES: Record<Lang, I18nValue> = Object.fromEntries(
  LANGS.map((lang) => {
    const messages = MESSAGES[lang];
    const value: I18nValue = {
      lang,
      setLang: langStore.set,
      messages,
      t: (key, params) => translate(messages, key, params),
      rich: (key, nodes) => renderRich(lookup(messages, key) ?? key, nodes),
    };
    return [lang, value];
  }),
) as Record<Lang, I18nValue>;

export function useI18n(): I18nValue {
  const lang = useSyncExternalStore(langStore.subscribe, langStore.get, langStore.getServer);
  return VALUES[lang];
}

/** <html lang> ni joriy tilga moslaydi. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return children;
}
