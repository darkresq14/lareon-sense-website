import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { dictionaries, isLanguage, languages } from '#lib/i18n';

export const entries: EntryGenerator = () => languages.map((lang) => ({ lang }));

export const load: PageLoad = ({ params }) => {
	if (!isLanguage(params.lang)) error(404, 'Not found');
	return { lang: params.lang, t: dictionaries[params.lang] };
};
