import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { en } from '../src/lib/i18n/en.ts';
import { ro } from '../src/lib/i18n/ro.ts';

const ROOT = resolve(import.meta.dirname, '..');
const SITE_ORIGIN = 'https://lareonsense.com';
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const EXPECTED_WIDTH = 1200;
const EXPECTED_HEIGHT = 630;

/**
 * Parse PNG IHDR width and height from the first 24 bytes of a PNG file.
 * @param {Buffer} buffer
 */
function readPngDimensions(buffer) {
	assert.ok(buffer.length >= 24, 'PNG file must be at least 24 bytes');
	assert.ok(
		buffer.subarray(0, 8).equals(PNG_SIGNATURE),
		'file must start with valid PNG signature'
	);
	assert.equal(buffer.subarray(12, 16).toString('ascii'), 'IHDR', 'first PNG chunk must be IHDR');
	return {
		width: buffer.readUInt32BE(16),
		height: buffer.readUInt32BE(20)
	};
}

/**
 * Escape special regex characters in a literal string.
 * @param {string} value
 */
function escapeRegExp(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

describe('social preview PNG assets', () => {
	for (const lang of ['en', 'ro']) {
		it(`provides static/og/og-${lang}.png with exact 1200x630 PNG dimensions`, () => {
			const filePath = resolve(ROOT, 'static', 'og', `og-${lang}.png`);
			assert.ok(existsSync(filePath), `expected ${filePath} to exist`);
			const dims = readPngDimensions(readFileSync(filePath));
			assert.deepEqual(dims, { width: EXPECTED_WIDTH, height: EXPECTED_HEIGHT });
		});
	}
});

describe('social preview i18n metadata', () => {
	it('defines localized, non-empty ogImageAlt strings for EN and RO without em-dashes', () => {
		assert.equal(typeof en.meta.ogImageAlt, 'string');
		assert.equal(typeof ro.meta.ogImageAlt, 'string');
		assert.ok(en.meta.ogImageAlt.trim().length > 20, 'en.meta.ogImageAlt should be descriptive');
		assert.ok(ro.meta.ogImageAlt.trim().length > 20, 'ro.meta.ogImageAlt should be descriptive');
		assert.notEqual(en.meta.ogImageAlt, ro.meta.ogImageAlt);
		assert.ok(!en.meta.ogImageAlt.includes('—'), 'en.meta.ogImageAlt must not contain em-dashes');
		assert.ok(!ro.meta.ogImageAlt.includes('—'), 'ro.meta.ogImageAlt must not contain em-dashes');
	});
});

describe('route social preview metadata', () => {
	const routeFiles = ['src/routes/[lang]/+page.svelte', 'src/routes/[lang]/[doc]/+page.svelte'];

	for (const relPath of routeFiles) {
		it(`declares complete OG and Twitter image metadata in ${relPath}`, () => {
			const source = readFileSync(resolve(ROOT, relPath), 'utf8');
			assert.match(source, /og\/og-\$\{lang\}\.png/);
			assert.match(source, /property="og:image"/);
			assert.match(source, /property="og:image:type"\s+content="image\/png"/);
			assert.match(source, /property="og:image:width"\s+content="1200"/);
			assert.match(source, /property="og:image:height"\s+content="630"/);
			assert.match(source, /property="og:image:alt"\s+content=\{t\.meta\.ogImageAlt\}/);
			assert.match(source, /property="og:locale:alternate"/);
			assert.match(source, /name="twitter:card"\s+content="summary_large_image"/);
			assert.match(source, /name="twitter:image"/);
			assert.match(source, /name="twitter:image:alt"\s+content=\{t\.meta\.ogImageAlt\}/);
		});
	}

	const buildDir = resolve(ROOT, 'build');
	if (existsSync(resolve(buildDir, 'en', 'index.html'))) {
		const pages = [
			{ lang: 'en', altLocale: 'ro_RO', rel: 'en/index.html', altText: en.meta.ogImageAlt },
			{ lang: 'ro', altLocale: 'en_US', rel: 'ro/index.html', altText: ro.meta.ogImageAlt },
			{ lang: 'en', altLocale: 'ro_RO', rel: 'en/privacy/index.html', altText: en.meta.ogImageAlt },
			{ lang: 'ro', altLocale: 'en_US', rel: 'ro/privacy/index.html', altText: ro.meta.ogImageAlt },
			{ lang: 'en', altLocale: 'ro_RO', rel: 'en/terms/index.html', altText: en.meta.ogImageAlt },
			{ lang: 'ro', altLocale: 'en_US', rel: 'ro/terms/index.html', altText: ro.meta.ogImageAlt },
			{ lang: 'en', altLocale: 'ro_RO', rel: 'en/cookies/index.html', altText: en.meta.ogImageAlt },
			{ lang: 'ro', altLocale: 'en_US', rel: 'ro/cookies/index.html', altText: ro.meta.ogImageAlt }
		];

		for (const page of pages) {
			it(`emits exact social preview meta tags in built ${page.rel}`, () => {
				const html = readFileSync(resolve(buildDir, page.rel), 'utf8');
				const expectedUrl = `${SITE_ORIGIN}/og/og-${page.lang}.png`;
				assert.match(
					html,
					new RegExp(`<meta\\s+property="og:image"\\s+content="${escapeRegExp(expectedUrl)}"`)
				);
				assert.match(html, /<meta\s+property="og:image:type"\s+content="image\/png"/);
				assert.match(html, /<meta\s+property="og:image:width"\s+content="1200"/);
				assert.match(html, /<meta\s+property="og:image:height"\s+content="630"/);
				assert.match(
					html,
					new RegExp(`<meta\\s+property="og:image:alt"\\s+content="${escapeRegExp(page.altText)}"`)
				);
				assert.match(
					html,
					new RegExp(`<meta\\s+property="og:locale:alternate"\\s+content="${page.altLocale}"`)
				);
				assert.match(html, /<meta\s+name="twitter:card"\s+content="summary_large_image"/);
				assert.match(
					html,
					new RegExp(`<meta\\s+name="twitter:image"\\s+content="${escapeRegExp(expectedUrl)}"`)
				);
				assert.match(
					html,
					new RegExp(`<meta\\s+name="twitter:image:alt"\\s+content="${escapeRegExp(page.altText)}"`)
				);
			});
		}
	}
});
