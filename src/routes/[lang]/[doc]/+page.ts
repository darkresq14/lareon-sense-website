import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import {
	dictionaries,
	isLanguage,
	isLegalDocId,
	languages,
	legalCopy,
	legalDocIds
} from '#lib/i18n';

export const entries: EntryGenerator = () =>
	languages.flatMap((lang) => legalDocIds.map((doc) => ({ lang, doc })));

export const load: PageLoad = ({ params }) => {
	if (!isLanguage(params.lang) || !isLegalDocId(params.doc)) {
		error(404, 'Not found');
	}
	const legal = legalCopy[params.lang];
	return {
		lang: params.lang,
		docId: params.doc,
		t: dictionaries[params.lang],
		legal,
		doc: legal.docs[params.doc]
	};
};
