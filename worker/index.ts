/*
 * Inquiry relay behind POST /api/inquiry.
 *
 * The site is static, so the contact form POSTs JSON to the Worker, which relays it
 * by email through the send_email binding. The Worker never takes the sender or the
 * recipients from the request, and never puts user input in a mail header except the
 * Reply-To, which is only set when the contact value is a validated email address.
 */
import { INQUIRY_HONEYPOT_FIELD, INQUIRY_PATH } from '../src/lib/inquiry.ts';

export interface SendEmailBinding {
	send(message: {
		to: string;
		from: string;
		subject: string;
		text: string;
		html: string;
		replyTo?: string;
	}): Promise<unknown>;
}

export interface RateLimitBinding {
	limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** A validated, normalised submission of the contact form. */
export interface Inquiry {
	name: string;
	/** Email address or phone number, exactly as the Sender typed it. */
	contact: string;
	/** One of INQUIRY_AUDIENCES. */
	audience: string;
	message: string;
	lang: 'ro' | 'en';
}

/** Every Audience option in both languages. Anything else is rejected. */
export const INQUIRY_AUDIENCES = [
	'For my parents at home',
	'For a senior care home (pilot program)',
	'Another question',
	'Pentru părinții mei acasă',
	'Pentru un cămin de seniori (program pilot)',
	'Altă întrebare'
] as const;

/** Locked sender address. Must stay in allowed_sender_addresses in wrangler.jsonc. */
export const INQUIRY_SENDER = 'contact@lareonsense.com';

/** Locked destinations, one email each. Must stay in allowed_destination_addresses in wrangler.jsonc. */
export const INQUIRY_DESTINATIONS = [
	'razvan.bielz@gmail.com',
	'daniela.bielz1990@gmail.com'
] as const;

export const INQUIRY_LIMITS = {
	/** Maximum request body size in bytes. */
	bodyBytes: 16 * 1024,
	name: 100,
	contact: 120,
	audience: 100,
	message: 2000,
	/** A form submitted faster than this was not filled in by a person. */
	minFillMs: 2000,
	/** A form started longer than this ago is stale or forged. */
	maxFillMs: 60 * 60 * 1000,
	/** Inquiries per IP address per window, in the binding and in the in-memory fallback alike. */
	rateCount: 5,
	rateWindowMs: 60 * 1000
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s().-]{6,}$/;
const CONTROL_CHARS_RE = /[\p{Cc}\p{Cf}]/gu;

export type InquiryRejection =
	| 'method-not-allowed'
	| 'forbidden-origin'
	| 'unsupported-media-type'
	| 'body-too-large'
	| 'malformed-json'
	| 'invalid-inquiry'
	| 'rejected-as-spam'
	| 'rate-limited';

const REJECTION_STATUS: Record<InquiryRejection, number> = {
	'method-not-allowed': 405,
	'forbidden-origin': 403,
	'unsupported-media-type': 415,
	'body-too-large': 413,
	'malformed-json': 400,
	'invalid-inquiry': 400,
	'rejected-as-spam': 400,
	'rate-limited': 429
};

export class InquiryRejected extends Error {
	readonly reason: InquiryRejection;

	constructor(reason: InquiryRejection) {
		super(reason);
		this.reason = reason;
	}
}

export function rejectionResponse(reason: InquiryRejection): Response {
	return new Response(JSON.stringify({ ok: false, error: reason }), {
		status: REJECTION_STATUS[reason],
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store'
		}
	});
}

export function acceptedResponse(): Response {
	return new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store'
		}
	});
}

/**
 * Parse and validate the JSON body of an inquiry. Throws InquiryRejected.
 * Every client rule is repeated here, because the client cannot be trusted.
 */
export function parseInquiry(
	raw: string,
	now: number = Date.now()
): { inquiry: Inquiry; replyTo: string | null } {
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		throw new InquiryRejected('malformed-json');
	}
	if (typeof data !== 'object' || data === null || Array.isArray(data)) {
		throw new InquiryRejected('malformed-json');
	}
	const record = data as Record<string, unknown>;

	// Spam traps come first, so a bot never learns whether its payload would have been valid.
	const honeypot = record[INQUIRY_HONEYPOT_FIELD];
	if (typeof honeypot === 'string' ? honeypot.trim() !== '' : honeypot !== undefined) {
		throw new InquiryRejected('rejected-as-spam');
	}
	const startedAt = record.startedAt;
	if (
		typeof startedAt !== 'number' ||
		!Number.isInteger(startedAt) ||
		now - startedAt < INQUIRY_LIMITS.minFillMs ||
		now - startedAt > INQUIRY_LIMITS.maxFillMs
	) {
		throw new InquiryRejected('rejected-as-spam');
	}

	// Drop control characters (a line break would alter the email layout), collapse whitespace, cap length.
	const field = (key: string, max: number): string => {
		const value = record[key];
		if (typeof value !== 'string') return '';
		return value.replace(CONTROL_CHARS_RE, '').replace(/\s+/g, ' ').trim().slice(0, max);
	};

	const name = field('name', INQUIRY_LIMITS.name);
	const contact = field('contact', INQUIRY_LIMITS.contact);
	const audience = field('audience', INQUIRY_LIMITS.audience);
	const message = field('message', INQUIRY_LIMITS.message);
	const lang = record.lang === 'ro' || record.lang === 'en' ? record.lang : 'en';

	const isEmail = EMAIL_RE.test(contact);
	if (!name || !contact || !(isEmail || PHONE_RE.test(contact))) {
		throw new InquiryRejected('invalid-inquiry');
	}
	if (!(INQUIRY_AUDIENCES as readonly string[]).includes(audience)) {
		throw new InquiryRejected('invalid-inquiry');
	}

	return {
		inquiry: { name, contact, audience, message, lang },
		// Only a validated email address ever reaches a header.
		replyTo: isEmail ? contact : null
	};
}

/** The Audience label is the only variable, and it can only be a value from the allowlist. */
export function inquirySubject(inquiry: Inquiry): string {
	return `New inquiry from lareonsense.com: ${inquiry.audience}`;
}

export function inquiryText(inquiry: Inquiry): string {
	return [
		`Sender: ${inquiry.name}`,
		`Contact: ${inquiry.contact}`,
		`Audience: ${inquiry.audience}`,
		`Page language: ${inquiry.lang}`,
		'',
		'Message:',
		inquiry.message === '' ? '(empty)' : inquiry.message,
		'',
		'--',
		'Sent by the contact form on lareonsense.com. Reply to the Sender using the contact value above.'
	].join('\r\n');
}

export function inquiryHtml(inquiry: Inquiry): string {
	const escape = (value: string) =>
		value
			.replaceAll('&', '&amp;')
			.replaceAll('<', '&lt;')
			.replaceAll('>', '&gt;')
			.replaceAll('"', '&quot;');
	const row = (label: string, value: string) =>
		`<dt><strong>${label}</strong></dt><dd>${escape(value)}</dd>`;
	return [
		'<h1>New inquiry from lareonsense.com</h1>',
		'<dl>',
		row('Sender', inquiry.name),
		row('Contact', inquiry.contact),
		row('Audience', inquiry.audience),
		row('Page language', inquiry.lang),
		'</dl>',
		'<h2>Message</h2>',
		`<pre style="white-space:pre-wrap;font-family:inherit">${inquiry.message === '' ? '(empty)' : escape(inquiry.message)}</pre>`,
		'<hr>',
		'<p style="color:#666;font-size:12px">Sent by the contact form on lareonsense.com. Reply to the Sender using the contact value above.</p>'
	].join('\r\n');
}

/** Relay one Inquiry to both destinations, one email each. Never takes the recipient from the request. */
export async function relayInquiry(
	email: SendEmailBinding,
	inquiry: Inquiry,
	replyTo: string | null
): Promise<void> {
	// Both emails are attempted, so one failing destination never hides the Inquiry from the other co-founder.
	const results = await Promise.allSettled(
		INQUIRY_DESTINATIONS.map((to) =>
			email.send({
				to,
				from: INQUIRY_SENDER,
				subject: inquirySubject(inquiry),
				text: inquiryText(inquiry),
				html: inquiryHtml(inquiry),
				...(replyTo === null ? {} : { replyTo })
			})
		)
	);
	const failed = results.filter((result) => result.status === 'rejected');
	if (failed.length > 0) {
		throw new Error(`${failed.length} of ${INQUIRY_DESTINATIONS.length} relay emails failed`, {
			cause: failed[0]?.reason
		});
	}
}

/* In-memory rate limit. Per isolate, so best effort; used only when the binding is not attached. */
const memoryHits = new Map<string, number[]>();

export async function isInquiryRateLimited(
	rateLimit: RateLimitBinding | undefined,
	ip: string,
	now: number = Date.now()
): Promise<boolean> {
	if (rateLimit) {
		const { success } = await rateLimit.limit({ key: ip });
		return !success;
	}
	const { rateWindowMs, rateCount } = INQUIRY_LIMITS;
	const hits = (memoryHits.get(ip) ?? []).filter((time) => now - time < rateWindowMs);
	if (hits.length >= rateCount) return true;
	hits.push(now);
	memoryHits.set(ip, hits);
	if (memoryHits.size > 10_000) {
		for (const [key, times] of memoryHits) {
			if (times.every((time) => now - time >= rateWindowMs)) memoryHits.delete(key);
		}
	}
	return false;
}

function hasSameOrigin(request: Request, url: URL): boolean {
	return request.headers.get('Origin') === url.origin;
}

/** The bindings the inquiry route needs. */
export interface InquiryEnv {
	/** send_email binding, locked to INQUIRY_SENDER and INQUIRY_DESTINATIONS in wrangler.jsonc. */
	SEND_EMAIL: SendEmailBinding;
	/** Ratelimit binding keyed by IP address. Optional, so a missing binding falls back to the in-memory counter. */
	INQUIRY_RATE_LIMIT?: RateLimitBinding;
}

/** Handle POST /api/inquiry. */
export async function handleInquiry(
	request: Request,
	env: InquiryEnv,
	now: number = Date.now()
): Promise<Response> {
	if (request.method !== 'POST') return rejectionResponse('method-not-allowed');
	if (!hasSameOrigin(request, new URL(request.url))) return rejectionResponse('forbidden-origin');
	const contentType = request.headers.get('Content-Type') ?? '';
	if (!contentType.toLowerCase().startsWith('application/json')) {
		return rejectionResponse('unsupported-media-type');
	}
	if (Number(request.headers.get('Content-Length')) > INQUIRY_LIMITS.bodyBytes) {
		return rejectionResponse('body-too-large');
	}

	const raw = await request.text();
	if (raw.length > INQUIRY_LIMITS.bodyBytes) return rejectionResponse('body-too-large');

	let inquiry: Inquiry;
	let replyTo: string | null;
	try {
		({ inquiry, replyTo } = parseInquiry(raw, now));
	} catch (error) {
		if (!(error instanceof InquiryRejected)) throw error;
		return rejectionResponse(error.reason);
	}

	// Spam rejections come first so they do not spend the rate limit allowance.
	const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
	if (await isInquiryRateLimited(env.INQUIRY_RATE_LIMIT, ip, now)) {
		return rejectionResponse('rate-limited');
	}

	try {
		await relayInquiry(env.SEND_EMAIL, inquiry, replyTo);
	} catch (error) {
		console.error('Inquiry relay failed', error);
		return new Response(JSON.stringify({ ok: false, error: 'relay-failed' }), {
			status: 502,
			headers: {
				'Content-Type': 'application/json; charset=utf-8',
				'Cache-Control': 'no-store'
			}
		});
	}
	return acceptedResponse();
}

/* Accept-Language redirect for the static site. */
export type SupportedLanguage = 'ro' | 'en';

export interface AssetFetcher {
	fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
	ASSETS: AssetFetcher;
	/** send_email binding, locked to the sender and destinations declared in wrangler.jsonc. */
	SEND_EMAIL: SendEmailBinding;
	/** Ratelimit binding keyed by IP address. Optional, so a missing binding falls back to the in-memory counter. */
	INQUIRY_RATE_LIMIT?: RateLimitBinding;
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
		if (url.pathname === INQUIRY_PATH) {
			return handleInquiry(request, env);
		}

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
