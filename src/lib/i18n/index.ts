import { en } from './en';
import { ro } from './ro';
import type { Dictionary, Language } from './types';

export { isLanguage, languages, languageNames, sectionIds } from './types';
export { legalCopy, legalDocIds, isLegalDocId, tokenizeLegalText } from './legal';

export const dictionaries: Record<Language, Dictionary> = { ro, en };

export type { Dictionary, Language, LegalDocId, WellnessProfile } from './types';
export type { LegalBlock, LegalCopy, LegalDocument, LegalInlineToken, LegalSection } from './legal';
