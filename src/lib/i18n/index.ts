import { en } from './en';
import { ro } from './ro';
import type { Dictionary, Language } from './types';

export { isLanguage, languages, languageNames, sectionIds } from './types';

export const dictionaries: Record<Language, Dictionary> = { ro, en };

export type { Dictionary, Language, WellnessProfile } from './types';
