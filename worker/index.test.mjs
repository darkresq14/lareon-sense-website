import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import worker from './index.ts';
import {
	INQUIRY_AUDIENCES,
	INQUIRY_DESTINATIONS,
	INQUIRY_LIMITS,
	INQUIRY_SENDER,
	handleInquiry,
	isInquiryRateLimited
} from './index.ts';
import { INQUIRY_HONEYPOT_FIELD, INQUIRY_PATH } from '../src/lib/inquiry.ts';
import { en } from '../src/lib/i18n/en.ts';
import { ro } from '../src/lib/i18n/ro.ts';

const ORIGIN = 'https://lareonsense.com';
const NOW = 1_800_000_000_000;
const HUMAN_STARTED_AT = NOW - INQUIRY_LIMITS.minFillMs - 500;

function createMockEnv({ rateLimit = 'allow', failSendFor = [] } = {}) {
	const sent = [];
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
				return { success: rateLimit === 'allow' };
			}
		};
	}
	return { env, sent, limitedKeys, calls };
}

function validPayload(overrides = {}) {
	return {
		name: 'Ana Popescu',
		contact: 'ana.popescu@example.com',
		audience: en.who.form.audienceOptions[0],
		message: 'Two rooms, please call me.',
		lang: 'en',
		startedAt: HUMAN_STARTED_AT,
		[INQUIRY_HONEYPOT_FIELD]: '',
		...overrides
	};
}

function inquiryRequest(payload, { method = 'POST', headers = {}, raw } = {}) {
	// A header set to undefined is removed, the way a browser would simply not send it.
	const defined = Object.fromEntries(
		Object.entries({
			Origin: ORIGIN,
			'Content-Type': 'application/json',
			'CF-Connecting-IP': '203.0.113.10',
			...headers
		}).filter(([, value]) => value !== undefined)
	);
	const hasBody = method !== 'GET' && method !== 'HEAD';
	return new Request(`${ORIGIN}${INQUIRY_PATH}`, {
		method,
		headers: defined,
		...(hasBody ? { body: raw ?? JSON.stringify(payload) } : {})
	});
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

		const padding = 'x'.repeat(INQUIRY_LIMITS.bodyBytes);
		const actual = await postInquiry(null, { raw: JSON.stringify({ padding }) });
		assert.equal(actual.res.status, 413);
		assert.equal(actual.body.error, 'body-too-large');
		assert.equal(actual.sent.length, 0);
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
		for (const startedAt of [NOW, NOW - INQUIRY_LIMITS.minFillMs + 1, NOW + 5000]) {
			const { res, body, sent } = await postInquiry(validPayload({ startedAt }));
			assert.equal(res.status, 400, String(startedAt));
			assert.equal(body.error, 'rejected-as-spam');
			assert.equal(sent.length, 0);
		}
	});

	it('rejects a missing, non-numeric or stale start time', async () => {
		for (const startedAt of [undefined, '1800000000000', NOW - INQUIRY_LIMITS.maxFillMs - 1]) {
			const { res, body, sent } = await postInquiry(validPayload({ startedAt }));
			assert.equal(res.status, 400, String(startedAt));
			assert.equal(body.error, 'rejected-as-spam');
			assert.equal(sent.length, 0);
		}
	});

	it('accepts a submission at exactly the minimum fill time', async () => {
		const { res } = await postInquiry(validPayload({ startedAt: NOW - INQUIRY_LIMITS.minFillMs }));
		assert.equal(res.status, 200);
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
		const res = await worker.fetch(
			inquiryRequest(validPayload({ startedAt: Date.now() - INQUIRY_LIMITS.minFillMs - 500 })),
			env
		);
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
});
