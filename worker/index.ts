export type SupportedLanguage = 'ro' | 'en';

export interface AssetFetcher {
	fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
	ASSETS: AssetFetcher;
}

interface LanguageCandidate {
	lang: SupportedLanguage;
	q: number;
	index: number;
}

const LANGUAGE_TAG_RE = /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i;
const Q_VALUE_RE = /^(?:1(?:\.0*)?|0(?:\.\d*)?)$/;

function parseQValue(raw: string): number | null {
	if (!Q_VALUE_RE.test(raw)) return null;
	const value = Number(raw);
	return Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
}

/**
 * Resolve the target language from an HTTP Accept-Language header.
 * Returns 'ro' when Romanian ranks higher than English (or only Romanian is accepted);
 * otherwise defaults to 'en'.
 */
export function resolveAcceptLanguage(header: string | null | undefined): SupportedLanguage {
	if (!header) return 'en';

	const candidates: LanguageCandidate[] = [];
	const entries = header.split(',');

	for (let index = 0; index < entries.length; index++) {
		const entry = entries[index]?.trim();
		if (!entry) continue;

		const [rawTag, ...rawParams] = entry.split(';');
		const tag = rawTag?.trim();
		if (!tag || !LANGUAGE_TAG_RE.test(tag)) continue;

		const primary = tag.split('-')[0]?.toLowerCase();
		if (primary !== 'ro' && primary !== 'en') continue;

		let q = 1;
		let invalid = false;

		for (const rawParam of rawParams) {
			const param = rawParam.trim();
			if (!param) continue;

			const eqIndex = param.indexOf('=');
			if (eqIndex === -1) continue;

			const key = param.slice(0, eqIndex).trim().toLowerCase();
			if (key !== 'q') continue;

			const parsed = parseQValue(param.slice(eqIndex + 1).trim());
			if (parsed === null) {
				invalid = true;
				break;
			}
			q = parsed;
		}

		if (invalid || q === 0) continue;

		candidates.push({ lang: primary, q, index });
	}

	if (candidates.length === 0) return 'en';

	candidates.sort((a, b) => b.q - a.q || a.index - b.index);
	return candidates[0].lang;
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
			const lang = resolveAcceptLanguage(request.headers.get('Accept-Language'));
			return new Response(null, {
				status: 302,
				headers: {
					Location: `/${lang}/${url.search}`,
					Vary: 'Accept-Language',
					'Cache-Control': 'private, no-store'
				}
			});
		}

		return env.ASSETS.fetch(request);
	}
};
