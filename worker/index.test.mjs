import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import worker from './index.ts';
import {
	INQUIRY_AUDIENCES,
	INQUIRY_DESTINATIONS,
	INQUIRY_LIMITS,
	INQUIRY_SENDER,
	handleInquiry,
	isInquiryRateLimited,
	resolveAcceptLanguage
} from './index.ts';
import { INQUIRY_HONEYPOT_FIELD, INQUIRY_PATH } from '../src/lib/inquiry.ts';
import { en } from '../src/lib/i18n/en.ts';
import { ro } from '../src/lib/i18n/ro.ts';

const ORIGIN = 'https://lareonsense.com';
const NOW = 1_800_000_000_000;
const HUMAN_FILL_MS = INQUIRY_LIMITS.minFillMs + 500;

/**
 * @param {'allow' | 'block' | 'throw' | 'none'} rateLimit
 * @param {string[]} failSendFor destinations whose send throws
 * @param {boolean} failSendWithReplyTo every send that carries a Reply-To throws
 */
function createMockEnv({
	rateLimit = 'allow',
	failSendFor = [],
	failSendWithReplyTo = false
} = {}) {
	const sent = [];
	const sendAttempts = [];
	const limitedKeys = [];
	const calls = [];
	const env = {
		ASSETS: {
			async fetch(input) {
				calls.push(input);
				return new Response('asset-body', { status: 200 });
			}
		},
		SEND_EMAIL: {
			async send(message) {
				sendAttempts.push(message);
				if (failSendWithReplyTo && 'replyTo' in message) {
					throw new Error('Reply-To refused');
				}
				if (failSendFor.includes(message.to)) throw new Error('send failed');
				sent.push(message);
				return { messageId: `id-${sent.length}` };
			}
		}
	};
	if (rateLimit !== 'none') {
		env.INQUIRY_RATE_LIMIT = {
			async limit({ key }) {
				limitedKeys.push(key);
				if (rateLimit === 'throw') throw new Error('binding not entitled');
				return { success: rateLimit === 'allow' };
			}
		};
	}
	return { env, sent, sendAttempts, limitedKeys, calls };
}

function validPayload(overrides = {}) {
	return {
		name: 'Ana Popescu',
		contact: 'ana.popescu@example.com',
		audience: en.who.form.audienceOptions[0],
		message: 'Two rooms, please call me.',
		lang: 'en',
		fillMs: HUMAN_FILL_MS,
		[INQUIRY_HONEYPOT_FIELD]: '',
		...overrides
	};
}

function inquiryRequest(payload, { method = 'POST', headers = {}, raw } = {}) {
	const hasBody = method !== 'GET' && method !== 'HEAD';
	const body = raw ?? JSON.stringify(payload);
	// A browser sends Content-Length for a string body. A header set to undefined is removed,
	// the way a browser would simply not send it.
	const defined = Object.fromEntries(
		Object.entries({
			Origin: ORIGIN,
			'Content-Type': 'application/json',
			'CF-Connecting-IP': '203.0.113.10',
			...(hasBody ? { 'Content-Length': String(new TextEncoder().encode(body).byteLength) } : {}),
			...headers
		}).filter(([, value]) => value !== undefined)
	);
	return new Request(`${ORIGIN}${INQUIRY_PATH}`, {
		method,
		headers: defined,
		...(hasBody ? { body } : {})
	});
}

/** Run `fn` with console.error captured, so a log line can be asserted without noise. */
async function captureConsoleErrors(fn) {
	const lines = [];
	const original = console.error;
	console.error = (...args) => lines.push(args.map(String).join(' '));
	try {
		return { result: await fn(), lines };
	} finally {
		console.error = original;
	}
}

async function postInquiry(payload, options, envOptions) {
	const { env, sent, limitedKeys } = createMockEnv(envOptions);
	const res = await handleInquiry(inquiryRequest(payload, options), env, NOW);
	const body = await res.json();
	return { res, body, sent, limitedKeys };
}

describe('inquiry constants', () => {
	it('lists every Audience option of both languages, and nothing else', () => {
		assert.deepEqual(
			[...INQUIRY_AUDIENCES].sort(),
			[...en.who.form.audienceOptions, ...ro.who.form.audienceOptions].sort()
		);
	});

	it('publishes only the contact address and relays to the two locked destinations', () => {
		assert.equal(INQUIRY_SENDER, 'contact@lareonsense.com');
		assert.deepEqual(
			[...INQUIRY_DESTINATIONS],
			['razvan.bielz@gmail.com', 'daniela.bielz1990@gmail.com']
		);
		assert.equal(en.who.emailValue, INQUIRY_SENDER);
		assert.equal(ro.who.emailValue, INQUIRY_SENDER);
	});
});

describe('POST /api/inquiry hardening', () => {
	it('rejects methods other than POST', async () => {
		for (const method of ['GET', 'PUT', 'DELETE']) {
			const { res, body, sent } = await postInquiry(validPayload(), { method });
			assert.equal(res.status, 405, method);
			assert.equal(body.error, 'method-not-allowed');
			assert.equal(sent.length, 0);
		}
	});

	it('rejects a missing or foreign Origin', async () => {
		for (const origin of [null, 'https://evil.example', 'null']) {
			const { res, body, sent } = await postInquiry(validPayload(), {
				headers: origin === null ? { Origin: undefined } : { Origin: origin }
			});
			assert.equal(res.status, 403, String(origin));
			assert.equal(body.error, 'forbidden-origin');
			assert.equal(sent.length, 0);
		}
	});

	it('rejects non-JSON content types', async () => {
		for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data']) {
			const { res, body } = await postInquiry(validPayload(), {
				headers: { 'Content-Type': type }
			});
			assert.equal(res.status, 415, type);
			assert.equal(body.error, 'unsupported-media-type');
		}
	});

	it('rejects a body over the size cap, declared or actual', async () => {
		const oversized = await postInquiry(validPayload(), {
			headers: { 'Content-Length': String(INQUIRY_LIMITS.bodyBytes + 1) }
		});
		assert.equal(oversized.res.status, 413);
		assert.equal(oversized.body.error, 'body-too-large');

		// A header within the cap but an actual body over it: the second check is on the bytes read.
		const padding = 'x'.repeat(INQUIRY_LIMITS.bodyBytes);
		const actual = await postInquiry(null, { raw: JSON.stringify({ padding }) });
		assert.equal(actual.res.status, 413);
		assert.equal(actual.body.error, 'body-too-large');
		assert.equal(actual.sent.length, 0);
	});

	it('refuses a body without a usable Content-Length, before reading it', async () => {
		// This is what a Transfer-Encoding: chunked request looks like to the handler.
		for (const contentLength of [undefined, '', '  ', 'abc', '12.5', '-1', '1e3', '0x10']) {
			const { res, body, sent } = await postInquiry(validPayload(), {
				headers: { 'Content-Length': contentLength }
			});
			assert.equal(res.status, 413, String(contentLength));
			assert.equal(body.error, 'body-too-large');
			assert.equal(sent.length, 0);
		}
	});

	it('measures the body in bytes, not UTF-16 units', async () => {
		// 'ă' is one UTF-16 unit but two bytes in UTF-8: 9000 of them are 9000 units and 18000 bytes.
		const raw = JSON.stringify({ padding: 'ă'.repeat(9000) });
		assert.ok(raw.length < INQUIRY_LIMITS.bodyBytes);
		const { res, body } = await postInquiry(null, { raw });
		assert.equal(res.status, 413);
		assert.equal(body.error, 'body-too-large');

		// The same body, declared under the cap, is refused on what was read all the same.
		const declared = await postInquiry(null, { raw, headers: { 'Content-Length': '100' } });
		assert.equal(declared.res.status, 413);
	});

	it('accepts a multi-byte body whose byte size is within the cap', async () => {
		const message = 'ă'.repeat(3000);
		const { res, sent } = await postInquiry(validPayload({ message }));
		assert.equal(res.status, 200);
		assert.ok(sent[0].text.includes(message.slice(0, INQUIRY_LIMITS.message)));
	});

	it('rejects malformed JSON', async () => {
		for (const raw of ['{', '[]', 'null', '"text"', '[{"name":"x"}]']) {
			const { res, body } = await postInquiry(null, { raw });
			assert.equal(res.status, 400, raw);
			assert.equal(body.error, 'malformed-json');
		}
	});

	it('never caches and always answers JSON', async () => {
		const { res } = await postInquiry(validPayload());
		assert.equal(res.headers.get('Cache-Control'), 'no-store');
		assert.match(res.headers.get('Content-Type'), /^application\/json/);
	});
});

describe('POST /api/inquiry validation', () => {
	it('accepts a valid inquiry', async () => {
		const { res, body } = await postInquiry(validPayload());
		assert.equal(res.status, 200);
		assert.deepEqual(body, { ok: true });
	});

	const invalidCases = [
		['missing name', { name: '   ' }],
		['missing contact', { contact: '' }],
		['contact that is neither email nor phone', { contact: 'ana at example dot com' }],
		['email without a domain suffix', { contact: 'ana@mail' }],
		['phone that is too short', { contact: '+40 7' }],
		['contact with line breaks', { contact: 'ana@example.com\r\nBcc: x@y.zz' }],
		['email with a trailing dot', { contact: 'john@example.com.' }],
		['email with a leading dot', { contact: '.john@example.com' }],
		['email with consecutive dots', { contact: 'john..doe@example.com' }],
		['email wrapped in angle brackets', { contact: '<john@example.com>' }],
		['email with a second address', { contact: 'john@example.com;doe' }],
		['email with a quote', { contact: '"john"@example.com' }],
		['email with a comma', { contact: 'john,@example.com' }],
		['email with a hyphen at a label edge', { contact: 'john@-example.com' }],
		['email with a label ending in a hyphen', { contact: 'john@example-.com' }],
		['email with a dot before the @', { contact: 'john.@example.com' }],
		['email with a numeric-only TLD', { contact: 'john@example.123' }],
		['unknown audience', { audience: 'Free product please' }],
		['missing audience', { audience: '' }],
		['non-string name', { name: 42 }]
	];

	for (const [label, overrides] of invalidCases) {
		it(`rejects ${label}`, async () => {
			const { res, body, sent } = await postInquiry(validPayload(overrides));
			assert.equal(res.status, 400, label);
			assert.equal(body.error, 'invalid-inquiry', label);
			assert.equal(sent.length, 0, label);
		});
	}

	it('accepts ordinary email addresses and keeps them for Reply-To', async () => {
		for (const contact of [
			'ana.popescu@example.com',
			'john-doe+tag_1@sub.example.co.uk',
			'o.brien@example.ro'
		]) {
			const { res, sent } = await postInquiry(validPayload({ contact }));
			assert.equal(res.status, 200, contact);
			assert.equal(sent[0].replyTo, contact);
		}
	});

	it('accepts an apostrophe in the local part and uses the address for Reply-To', async () => {
		for (const contact of ["o'brien@example.com", "d'angelo.smith@example.ro"]) {
			const { res, sent } = await postInquiry(validPayload({ contact }));
			assert.equal(res.status, 200, contact);
			assert.equal(sent[0].replyTo, contact);
			assert.equal(sent[1].replyTo, contact);
		}
	});

	it('still rejects a double quote in either part of the address', async () => {
		for (const contact of ['"john"@example.com', 'jo"hn@example.com', 'o\'brien@exa"mple.com']) {
			const { res, body, sent } = await postInquiry(validPayload({ contact }));
			assert.equal(res.status, 400, contact);
			assert.equal(body.error, 'invalid-inquiry', contact);
			assert.equal(sent.length, 0, contact);
		}
	});

	it('accepts a phone number as contact and an empty message', async () => {
		const { res, sent } = await postInquiry(
			validPayload({ contact: '+40 740 123 456', message: '' })
		);
		assert.equal(res.status, 200);
		assert.equal(sent.length, 2);
	});

	it('truncates fields to their caps instead of rejecting them', async () => {
		const { res, sent } = await postInquiry(
			validPayload({ message: 'a'.repeat(INQUIRY_LIMITS.message + 500) })
		);
		assert.equal(res.status, 200);
		assert.ok(!sent[0].text.includes('a'.repeat(INQUIRY_LIMITS.message + 1)));
		assert.ok(sent[0].text.includes('a'.repeat(INQUIRY_LIMITS.message)));
	});
});

describe('POST /api/inquiry spam traps', () => {
	it('rejects a filled honeypot', async () => {
		const { res, body, sent, limitedKeys } = await postInquiry(
			validPayload({ [INQUIRY_HONEYPOT_FIELD]: 'http://spam.example' })
		);
		assert.equal(res.status, 400);
		assert.equal(body.error, 'rejected-as-spam');
		assert.equal(sent.length, 0);
		assert.equal(limitedKeys.length, 0, 'spam must not spend the rate limit allowance');
	});

	it('rejects a submission that arrived too fast to be human', async () => {
		for (const fillMs of [0, INQUIRY_LIMITS.minFillMs - 1]) {
			const { res, body, sent } = await postInquiry(validPayload({ fillMs }));
			assert.equal(res.status, 400, String(fillMs));
			assert.equal(body.error, 'rejected-as-spam');
			assert.equal(sent.length, 0);
		}
	});

	it('rejects a missing, non-number, non-integer or negative fill time', async () => {
		for (const fillMs of [undefined, null, '2500', INQUIRY_LIMITS.minFillMs + 0.5, -1, -5000]) {
			const { res, body, sent } = await postInquiry(validPayload({ fillMs }));
			assert.equal(res.status, 400, String(fillMs));
			assert.equal(body.error, 'rejected-as-spam');
			assert.equal(sent.length, 0);
		}
	});

	it('refuses a payload that still sends an absolute start time instead of a duration', async () => {
		const { fillMs, ...payload } = validPayload();
		const { res, body, sent } = await postInquiry({ ...payload, startedAt: HUMAN_FILL_MS });
		assert.equal(res.status, 400);
		assert.equal(body.error, 'rejected-as-spam');
		assert.equal(sent.length, 0);
	});

	it('accepts a submission at exactly the minimum fill time', async () => {
		const { res } = await postInquiry(validPayload({ fillMs: INQUIRY_LIMITS.minFillMs }));
		assert.equal(res.status, 200);
	});

	it('accepts any fill time above the minimum, with no upper bound', async () => {
		const threeDays = 3 * 24 * 60 * 60 * 1000;
		for (const fillMs of [
			INQUIRY_LIMITS.minFillMs + 1,
			60 * 60 * 1000,
			threeDays,
			threeDays * 365
		]) {
			const { res, sent } = await postInquiry(validPayload({ fillMs }));
			assert.equal(res.status, 200, String(fillMs));
			assert.equal(sent.length, 2, String(fillMs));
		}
		assert.equal('maxFillMs' in INQUIRY_LIMITS, false, 'no maximum is declared');
	});

	it('does not compare any client clock with the Worker clock', async () => {
		// The same fillMs is accepted whatever the Worker's clock says.
		for (const now of [0, NOW, NOW * 10]) {
			const { env } = createMockEnv();
			const res = await handleInquiry(inquiryRequest(validPayload()), env, now);
			assert.equal(res.status, 200, String(now));
		}
	});
});

describe('POST /api/inquiry rate limit', () => {
	it('keys the rate limit binding on the client IP and returns 429 when it refuses', async () => {
		const { res, body, sent, limitedKeys } = await postInquiry(
			validPayload(),
			{},
			{ rateLimit: 'block' }
		);
		assert.equal(res.status, 429);
		assert.equal(body.error, 'rate-limited');
		assert.deepEqual(limitedKeys, ['203.0.113.10']);
		assert.equal(sent.length, 0);
	});

	it('relays when the rate limit binding allows the request', async () => {
		const { res, sent, limitedKeys } = await postInquiry(validPayload());
		assert.equal(res.status, 200);
		assert.deepEqual(limitedKeys, ['203.0.113.10']);
		assert.equal(sent.length, 2);
	});

	it('counts every valid inquiry, rejected or not, against the same IP', async () => {
		const { env, limitedKeys } = createMockEnv({ rateLimit: 'block' });
		for (let i = 0; i < 3; i++) {
			await handleInquiry(inquiryRequest(validPayload()), env, NOW);
		}
		assert.equal(limitedKeys.length, 3);
	});

	it('falls back to an in-memory counter when the binding is missing', async () => {
		const { res: allowed } = await postInquiry(validPayload(), {}, { rateLimit: 'none' });
		assert.equal(allowed.status, 200);

		const { env } = createMockEnv({ rateLimit: 'none' });
		// The allowed call above was the first hit; four more reach the limit, and the next is refused.
		for (let i = 1; i < INQUIRY_LIMITS.rateCount; i++) {
			const res = await handleInquiry(inquiryRequest(validPayload()), env, NOW + i);
			assert.equal(res.status, 200, `request ${i}`);
		}
		const blocked = await handleInquiry(inquiryRequest(validPayload()), env, NOW + 10);
		assert.equal(blocked.status, 429);
		const otherIp = await handleInquiry(
			inquiryRequest(validPayload(), { headers: { 'CF-Connecting-IP': '198.51.100.7' } }),
			env,
			NOW + 11
		);
		assert.equal(otherIp.status, 200, 'the counter is per IP');

		const later = await handleInquiry(
			inquiryRequest(validPayload()),
			env,
			NOW + INQUIRY_LIMITS.rateWindowMs + 100
		);
		assert.equal(later.status, 200, 'the window expires');
	});

	it('falls back to the in-memory counter and logs when the binding rejects', async () => {
		// A fresh IP, so the counter shared with the other in-memory test is not involved.
		const headers = { 'CF-Connecting-IP': '192.0.2.99' };
		const first = await captureConsoleErrors(() =>
			postInquiry(validPayload(), { headers }, { rateLimit: 'throw' })
		);
		assert.equal(first.result.res.status, 200, 'the inquiry is relayed');
		assert.equal(first.result.sent.length, 2);
		assert.equal(first.result.limitedKeys.length, 1, 'the binding was consulted');
		assert.equal(first.lines.length, 1);
		assert.match(first.lines[0], /Rate limit binding failed.*in-memory counter/);
		assert.match(first.lines[0], /binding not entitled/);

		// The fallback counter is enforced: the limit is reached and the next is refused.
		const { env, sent } = createMockEnv({ rateLimit: 'throw' });
		for (let i = 1; i < INQUIRY_LIMITS.rateCount; i++) {
			const res = await handleInquiry(inquiryRequest(validPayload(), { headers }), env, NOW + i);
			assert.equal(res.status, 200, `request ${i}`);
		}
		const blocked = await handleInquiry(inquiryRequest(validPayload(), { headers }), env, NOW + 10);
		assert.equal(blocked.status, 429);
		assert.equal(
			sent.length,
			2 * (INQUIRY_LIMITS.rateCount - 1),
			'one relayed email pair per allowed request'
		);
	});

	it('consults the binding on every request and falls back each time it rejects', async () => {
		const { env, sent, limitedKeys } = createMockEnv({ rateLimit: 'throw' });
		for (let i = 0; i < 3; i++) {
			const res = await handleInquiry(
				inquiryRequest(validPayload(), { headers: { 'CF-Connecting-IP': '198.51.100.99' } }),
				env,
				NOW + i
			);
			assert.equal(res.status, 200, `request ${i}`);
		}
		assert.equal(sent.length, 6);
		assert.equal(limitedKeys.length, 3);
	});

	it('treats a request without an IP header as one shared key', async () => {
		const { limitedKeys } = await postInquiry(validPayload(), {
			headers: { 'CF-Connecting-IP': undefined }
		});
		assert.deepEqual(limitedKeys, ['unknown']);
	});
});

describe('POST /api/inquiry relay', () => {
	it('sends one email to each destination with the locked sender', async () => {
		const { res, sent } = await postInquiry(validPayload());
		assert.equal(res.status, 200);
		assert.equal(sent.length, 2);
		assert.deepEqual(
			sent.map((m) => [m.to, m.from]),
			[
				['razvan.bielz@gmail.com', 'contact@lareonsense.com'],
				['daniela.bielz1990@gmail.com', 'contact@lareonsense.com']
			]
		);
	});

	it('puts the Audience label in the subject and the Sender details in the body', async () => {
		const { sent } = await postInquiry(
			validPayload({
				name: 'Ana Popescu',
				contact: 'ana.popescu@example.com',
				audience: ro.who.form.audienceOptions[1],
				message: 'Două camere.',
				lang: 'ro'
			})
		);
		assert.equal(
			sent[0].subject,
			'New inquiry from lareonsense.com: Pentru un cămin de seniori (program pilot)'
		);
		assert.match(sent[0].text, /Sender: Ana Popescu/);
		assert.match(sent[0].text, /Contact: ana\.popescu@example\.com/);
		assert.match(sent[0].text, /Audience: Pentru un cămin de seniori \(program pilot\)/);
		assert.match(sent[0].text, /Page language: ro/);
		assert.match(sent[0].text, /Message:\r\nDouă camere\./);
		assert.match(sent[0].html, /Ana Popescu/);
	});

	it('sets Reply-To only when the contact value is an email', async () => {
		const email = await postInquiry(validPayload({ contact: 'ana.popescu@example.com' }));
		assert.equal(email.sent[0].replyTo, 'ana.popescu@example.com');
		assert.equal(email.sent[1].replyTo, 'ana.popescu@example.com');

		const phone = await postInquiry(validPayload({ contact: '+40 740 123 456' }));
		assert.equal('replyTo' in phone.sent[0], false);
		assert.equal('replyTo' in phone.sent[1], false);
	});

	it('sets Reply-To only to an address the Worker validated itself', async () => {
		for (const contact of ['john@example.com.', '<john@example.com>']) {
			const { res, sent } = await postInquiry(validPayload({ contact }));
			assert.equal(res.status, 400, contact);
			assert.equal(sent.length, 0, 'a refused address never reaches the binding');
		}
	});

	it('retries a refused Reply-To once, without it, and still relays', async () => {
		const { env, sent, sendAttempts } = createMockEnv({ failSendWithReplyTo: true });
		const { result: res, lines } = await captureConsoleErrors(() =>
			handleInquiry(inquiryRequest(validPayload()), env, NOW)
		);
		assert.equal(res.status, 200);
		assert.deepEqual(await res.json(), { ok: true });
		assert.deepEqual(
			sent.map((m) => [m.to, 'replyTo' in m]),
			[
				['razvan.bielz@gmail.com', false],
				['daniela.bielz1990@gmail.com', false]
			]
		);
		assert.equal(
			sendAttempts.length,
			4,
			'one attempt with Reply-To and one without, per destination'
		);
		assert.ok(
			sent[0].text.includes('Contact: ana.popescu@example.com'),
			'the address stays in the body'
		);
		assert.equal(lines.length, 2);
		assert.ok(!lines.some((line) => line.includes('ana.popescu')), 'the address is not logged');
	});

	it('gives up with 502 when the retry without Reply-To fails as well', async () => {
		const { env, sent, sendAttempts } = createMockEnv({
			failSendWithReplyTo: true,
			failSendFor: ['daniela.bielz1990@gmail.com']
		});
		const res = await captureConsoleErrors(() =>
			handleInquiry(inquiryRequest(validPayload()), env, NOW)
		);
		assert.equal(res.result.status, 502);
		// Three attempts: #1 with Reply-To (refused), #1 without (sent), #2 with Reply-To (refused);
		// the second destination's retry without Reply-To fails too, so it is not retried further.
		assert.deepEqual(
			sendAttempts.map((m) => [m.to, 'replyTo' in m]),
			[
				['razvan.bielz@gmail.com', true],
				['daniela.bielz1990@gmail.com', true],
				['razvan.bielz@gmail.com', false],
				['daniela.bielz1990@gmail.com', false]
			]
		);
		assert.deepEqual(
			sent.map((m) => m.to),
			['razvan.bielz@gmail.com']
		);
		assert.equal(res.lines.filter((line) => /retrying without/.test(line)).length, 2);
	});

	it('never retries for a phone contact, since it carries no Reply-To', async () => {
		const { env, sent, sendAttempts } = createMockEnv({ failSendWithReplyTo: true });
		const res = await handleInquiry(
			inquiryRequest(validPayload({ contact: '+40 740 123 456' })),
			env,
			NOW
		);
		assert.equal(res.status, 200);
		assert.equal(sendAttempts.length, 2);
		assert.equal(sent.length, 2);
	});

	it('never puts free text in a header', async () => {
		const { res, sent } = await postInquiry(
			validPayload({ name: 'Ana\r\nBcc: spam@example.com', message: '<script>x</script>' })
		);
		assert.equal(res.status, 200);
		for (const mail of sent) {
			assert.equal(
				mail.subject,
				`New inquiry from lareonsense.com: ${en.who.form.audienceOptions[0]}`
			);
			assert.equal(mail.replyTo, 'ana.popescu@example.com');
			assert.ok(!/[\r\n]/.test(mail.subject));
		}
		assert.ok(!sent[0].text.includes('\r\nBcc'));
		assert.ok(sent[0].html.includes('&lt;script&gt;'));
	});

	it('keeps the line breaks of the message in both mail parts, and escapes the HTML', async () => {
		const { res, sent } = await postInquiry(
			validPayload({
				name: 'Ana \r\n Popescu',
				message: 'Line one.\r\nLine two.\n\nLine three.\u0000\u0007<b>&"x"</b>\n  indented  line  '
			})
		);
		assert.equal(res.status, 200);
		const expected = 'Line one.\nLine two.\n\nLine three.<b>&"x"</b>\nindented line';
		for (const mail of sent) {
			// Plain text: the same breaks, as CRLF like the rest of the part, and no stray control characters.
			assert.ok(mail.text.includes(`Message:\r\n${expected.replaceAll('\n', '\r\n')}\r\n\r\n--`));
			assert.doesNotMatch(mail.text, /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/);
			// HTML: the breaks survive inside <pre>, and the markup is escaped.
			assert.ok(
				mail.html.includes(
					`<pre style="white-space:pre-wrap;font-family:inherit">${expected
						.replaceAll('&', '&amp;')
						.replaceAll('<', '&lt;')
						.replaceAll('>', '&gt;')
						.replaceAll('"', '&quot;')}</pre>`
				),
				mail.html
			);
			assert.ok(!mail.html.includes('<b>'));
			// The one-line rule holds for the other fields.
			assert.match(mail.text, /Sender: Ana Popescu\r\n/);
			assert.ok(!mail.html.includes('Ana<br') && mail.html.includes('<dd>Ana Popescu</dd>'));
		}
	});

	it('collapses three or more line breaks in the message to two', async () => {
		const { sent } = await postInquiry(validPayload({ message: 'a\n\n\n\n\nb' }));
		assert.match(sent[0].text, /a\r\n\r\nb/);
		assert.ok(sent[0].html.includes('>a\n\nb</pre>'));
	});

	it('keeps the sender name out of the From header', async () => {
		const { sent } = await postInquiry(validPayload());
		for (const mail of sent) assert.equal(mail.from, INQUIRY_SENDER);
	});

	it('returns 502 and reports a failed relay', async () => {
		const { res, body } = await postInquiry(
			validPayload(),
			{},
			{ failSendFor: ['razvan.bielz@gmail.com'] }
		);
		assert.equal(res.status, 502);
		assert.deepEqual(body, { ok: false, error: 'relay-failed' });
	});

	it('reports a failure of the second destination', async () => {
		const { res, sent } = await postInquiry(
			validPayload(),
			{},
			{ failSendFor: ['daniela.bielz1990@gmail.com'] }
		);
		assert.equal(res.status, 502);
		// Only the first email went out; a retry sends again, and a duplicate is harmless.
		assert.deepEqual(
			sent.map((m) => m.to),
			['razvan.bielz@gmail.com']
		);
	});

	it('reports a failed relay when the binding is missing, instead of dropping the inquiry', async () => {
		const env = {
			ASSETS: {
				async fetch() {
					return new Response();
				}
			}
		};
		const res = await handleInquiry(
			inquiryRequest(validPayload(), { headers: { 'CF-Connecting-IP': '192.0.2.44' } }),
			env,
			NOW
		);
		assert.equal(res.status, 502);
	});
});

describe('resolveAcceptLanguage', () => {
	it('matches Romanian primary subtags case-insensitively', () => {
		assert.equal(resolveAcceptLanguage('ro'), 'ro');
		assert.equal(resolveAcceptLanguage('ro-RO'), 'ro');
		assert.equal(resolveAcceptLanguage('RO-md'), 'ro');
	});

	it('matches English primary subtags', () => {
		assert.equal(resolveAcceptLanguage('en'), 'en');
		assert.equal(resolveAcceptLanguage('en-US'), 'en');
		assert.equal(resolveAcceptLanguage('en-GB, en;q=0.9'), 'en');
	});

	it('respects q-weight ordering between en and ro', () => {
		assert.equal(resolveAcceptLanguage('en-US, en;q=0.9, ro;q=0.8'), 'en');
		assert.equal(resolveAcceptLanguage('en-US;q=0.5, ro-RO;q=0.9'), 'ro');
		assert.equal(resolveAcceptLanguage('de-DE, ro;q=0.4, en;q=0.6'), 'en');
		assert.equal(resolveAcceptLanguage('de-DE, en;q=0.4, ro;q=0.6'), 'ro');
		assert.equal(resolveAcceptLanguage('de-DE, ro;q=0.3'), 'ro');
	});

	it('preserves header order on equal q-weights', () => {
		assert.equal(resolveAcceptLanguage('ro-RO, en-US'), 'ro');
		assert.equal(resolveAcceptLanguage('en-US, ro-RO'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=0.8, en;q=0.8'), 'ro');
		assert.equal(resolveAcceptLanguage('en;q=0.8, ro;q=0.8'), 'en');
	});

	it('ignores q=0 entries', () => {
		assert.equal(resolveAcceptLanguage('ro;q=0'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=0.000, en;q=0.5'), 'en');
		assert.equal(resolveAcceptLanguage('en;q=0, ro;q=0.5'), 'ro');
		assert.equal(resolveAcceptLanguage('ro-RO;q=0, en-US;q=0'), 'en');
	});

	it('defaults to en for other languages and missing, empty, or malformed headers', () => {
		assert.equal(resolveAcceptLanguage('de-DE'), 'en');
		assert.equal(resolveAcceptLanguage('de-DE, fr;q=0.9'), 'en');
		assert.equal(resolveAcceptLanguage('*'), 'en');
		assert.equal(resolveAcceptLanguage(null), 'en');
		assert.equal(resolveAcceptLanguage(undefined), 'en');
		assert.equal(resolveAcceptLanguage(''), 'en');
		assert.equal(resolveAcceptLanguage('   '), 'en');
		assert.equal(resolveAcceptLanguage(';;;,,,'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=abc'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=2'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=-0.5'), 'en');
		assert.equal(resolveAcceptLanguage('ro-;q=0.9'), 'en');
		assert.equal(resolveAcceptLanguage('ro;q=abc, ro-RO;q=0.7'), 'ro');
	});
});

describe('worker fetch handler', () => {
	it('routes POST /api/inquiry to the inquiry handler and not to ASSETS', async () => {
		const calls = [];
		const { env, sent } = createMockEnv();
		env.ASSETS = {
			async fetch(input) {
				calls.push(input);
				return new Response('asset-body', { status: 200 });
			}
		};
		const res = await worker.fetch(inquiryRequest(validPayload()), env);
		assert.equal(res.status, 200);
		assert.equal(calls.length, 0);
		assert.equal(sent.length, 2);
	});

	it('lets other /api paths pass through to ASSETS.fetch', async () => {
		const calls = [];
		const { env, sent } = createMockEnv();
		env.ASSETS = {
			async fetch(input) {
				calls.push(input);
				return new Response('asset-body', { status: 404 });
			}
		};
		const res = await worker.fetch(new Request(`${ORIGIN}/api/other`, { method: 'POST' }), env);
		assert.equal(res.status, 404);
		assert.equal(calls.length, 1);
		assert.equal(sent.length, 0);
	});

	it('routes every method on /api/inquiry to the inquiry handler', async () => {
		const { env } = createMockEnv();
		const res = await worker.fetch(new Request(`${ORIGIN}${INQUIRY_PATH}`), env);
		assert.equal(res.status, 405);
	});

	it('redirects GET / to /ro/ when Accept-Language prefers Romanian', async () => {
		const { env, calls } = createMockEnv();
		const res = await worker.fetch(
			new Request('https://lareonsense.com/', {
				headers: { 'Accept-Language': 'ro-RO, ro;q=0.9, en;q=0.8' }
			}),
			env
		);

		assert.equal(res.status, 302);
		assert.equal(res.headers.get('Location'), '/ro/');
		assert.equal(res.headers.get('Vary'), 'Accept-Language');
		assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
		assert.equal(res.headers.get('Set-Cookie'), null);
		assert.equal(calls.length, 0);
	});

	it('redirects GET / to /en/ by default when Accept-Language is missing or non-ro', async () => {
		const { env, calls } = createMockEnv();
		const res = await worker.fetch(new Request('https://lareonsense.com/'), env);

		assert.equal(res.status, 302);
		assert.equal(res.headers.get('Location'), '/en/');
		assert.equal(res.headers.get('Vary'), 'Accept-Language');
		assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
		assert.equal(calls.length, 0);
	});

	it('preserves query string parameters on redirect', async () => {
		const { env } = createMockEnv();
		const res = await worker.fetch(
			new Request('https://lareonsense.com/?utm_source=newsletter&utm_medium=email', {
				headers: { 'Accept-Language': 'ro' }
			}),
			env
		);

		assert.equal(res.status, 302);
		assert.equal(res.headers.get('Location'), '/ro/?utm_source=newsletter&utm_medium=email');
		assert.equal(res.headers.get('Vary'), 'Accept-Language');
		assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
	});

	it('redirects HEAD / with empty body and matching headers', async () => {
		const { env, calls } = createMockEnv();
		const res = await worker.fetch(
			new Request('https://lareonsense.com/?ref=test', {
				method: 'HEAD',
				headers: { 'Accept-Language': 'en-US, ro;q=0.5' }
			}),
			env
		);

		assert.equal(res.status, 302);
		assert.equal(res.headers.get('Location'), '/en/?ref=test');
		assert.equal(res.headers.get('Vary'), 'Accept-Language');
		assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
		assert.equal(await res.text(), '');
		assert.equal(calls.length, 0);
	});

	it('passes non-root paths through to ASSETS.fetch', async () => {
		const { env, calls } = createMockEnv();
		const req = new Request('https://lareonsense.com/ro/', {
			headers: { 'Accept-Language': 'en-US' }
		});
		const res = await worker.fetch(req, env);

		assert.equal(res.status, 200);
		assert.equal(await res.text(), 'asset-body');
		assert.equal(calls.length, 1);
		assert.equal(calls[0], req);
	});

	it('passes non-GET/HEAD requests on / through to ASSETS.fetch', async () => {
		const { env, calls } = createMockEnv();
		const req = new Request('https://lareonsense.com/', {
			method: 'POST',
			headers: { 'Accept-Language': 'ro' }
		});
		const res = await worker.fetch(req, env);

		assert.equal(res.status, 200);
		assert.equal(calls.length, 1);
		assert.equal(calls[0], req);
	});

	it('lets unknown paths fall through to ASSETS.fetch for static 404 handling', async () => {
		for (const path of ['/missing-page', '/ro/missing-page', '/en/missing-page']) {
			const { env, calls, sent } = createMockEnv();
			env.ASSETS = {
				async fetch(input) {
					calls.push(input);
					return new Response('not-found-html', { status: 404 });
				}
			};
			const req = new Request(`${ORIGIN}${path}`);
			const res = await worker.fetch(req, env);

			assert.equal(res.status, 404, path);
			assert.equal(await res.text(), 'not-found-html', path);
			assert.equal(calls.length, 1, path);
			assert.equal(calls[0], req, path);
			assert.equal(sent.length, 0, path);
		}
	});
});

describe('wrangler.jsonc assets configuration', () => {
	it('configures 404-page not_found_handling for static assets', () => {
		const raw = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
		const stripped = raw.replace(/^\s*\/\/.*$/gm, '');
		const config = JSON.parse(stripped);

		assert.equal(config.assets?.not_found_handling, '404-page');
		assert.deepEqual(config.assets?.run_worker_first, ['/', '/api/inquiry']);
	});
});
