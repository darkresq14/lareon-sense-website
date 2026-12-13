import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import worker, { resolveAcceptLanguage } from './index.ts';

function createMockEnv() {
	const calls = [];
	const env = {
		ASSETS: {
			async fetch(input) {
				calls.push(input);
				return new Response('asset-body', { status: 200 });
			}
		}
	};
	return { env, calls };
}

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
