import en from './locales/en/common.json';
import pt from './locales/pt-BR/common.json';
import es from './locales/es/common.json';
import zh from './locales/zh-CN/common.json';
import { Language } from './types';

const dictionary = { en, 'pt-BR': pt, es, 'zh-CN': zh };

export const t = (language: Language, path: string): string => {
  const keys = path.split('.');
  let current: unknown = dictionary[language];
  for (const key of keys) {
    if (typeof current !== 'object' || current === null || !(key in current)) {
      return path;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === 'string' ? current : path;
};
