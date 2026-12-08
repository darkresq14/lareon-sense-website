import type { Handle } from '@sveltejs/kit/hooks';
import { isLanguage } from '#lib/i18n';

/**
 * Sets `<html lang>` per page at prerender time. The app.html template says
 * "en"; every page under /[lang] gets its own language here.
 */
export const handle: Handle = async ({ event, resolve }) => {
	const lang = isLanguage(event.params.lang) ? event.params.lang : 'en';

	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html.includes('<html') ? html.replace('<html lang="en">', `<html lang="${lang}">`) : undefined
	});
};
