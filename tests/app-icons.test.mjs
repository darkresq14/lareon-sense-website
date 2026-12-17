import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = resolve(import.meta.dirname, '..');
const STATIC_DIR = join(ROOT, 'static');
const APP_HTML_PATH = join(ROOT, 'src', 'app.html');
const MANIFEST_PATH = join(STATIC_DIR, 'site.webmanifest');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Extract `<link ...>` tags and their attributes from an HTML string.
 * @param {string} html
 * @returns {Array<Record<string, string>>}
 */
function extractLinkTags(html) {
	const tags = [];
	for (const match of html.matchAll(/<link\b([^>]*?)\/?>/gi)) {
		const attrs = {};
		for (const attr of match[1].matchAll(/([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g)) {
			attrs[attr[1].toLowerCase()] = attr[2];
		}
		tags.push(attrs);
	}
	return tags;
}

/**
 * Resolve a `%sveltekit.assets%/...` or `/...` asset URL to a path inside `static/`.
 * @param {string} assetHref
 * @returns {string}
 */
function resolveStaticAsset(assetHref) {
	const stripped = assetHref.replace(/^%sveltekit\.assets%/, '');
	assert.ok(stripped.startsWith('/'), `expected root-relative asset path, got: ${assetHref}`);
	return join(STATIC_DIR, stripped.slice(1));
}

/**
 * Parse a PNG file's IHDR dimensions.
 * @param {Buffer} buf
 * @returns {{ width: number, height: number }}
 */
function readPngDimensions(buf) {
	assert.ok(buf.length >= 24, 'PNG buffer must be at least 24 bytes');
	assert.deepEqual(buf.subarray(0, 8), PNG_SIGNATURE, 'invalid PNG signature');
	assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', 'first PNG chunk must be IHDR');
	return {
		width: buf.readUInt32BE(16),
		height: buf.readUInt32BE(20)
	};
}

/**
 * Parse an ICO file's directory entries and validate image payloads.
 * @param {Buffer} buf
 * @returns {Array<{ width: number, height: number }>}
 */
function readIcoEntries(buf) {
	assert.ok(buf.length >= 6, 'ICO buffer must be at least 6 bytes');
	assert.equal(buf.readUInt16LE(0), 0, 'ICO reserved field must be 0');
	assert.equal(buf.readUInt16LE(2), 1, 'ICO type must be 1 (icon)');
	const count = buf.readUInt16LE(4);
	assert.ok(count >= 1, 'ICO must contain at least one image');
	assert.ok(buf.length >= 6 + count * 16, 'ICO directory is truncated');

	const entries = [];
	for (let i = 0; i < count; i++) {
		const base = 6 + i * 16;
		const width = buf[base] === 0 ? 256 : buf[base];
		const height = buf[base + 1] === 0 ? 256 : buf[base + 1];
		const bytesInRes = buf.readUInt32LE(base + 8);
		const imageOffset = buf.readUInt32LE(base + 12);

		assert.ok(bytesInRes > 0, `ICO entry ${i} has empty payload`);
		assert.ok(imageOffset + bytesInRes <= buf.length, `ICO entry ${i} payload exceeds file length`);

		const payload = buf.subarray(imageOffset, imageOffset + bytesInRes);
		const isPng = payload.length >= 8 && payload.subarray(0, 8).equals(PNG_SIGNATURE);
		const isDib = payload.length >= 40 && payload.readUInt32LE(0) === 40;
		assert.ok(isPng || isDib, `ICO entry ${i} must contain a PNG or BMP/DIB image`);

		if (isPng) {
			const dims = readPngDimensions(payload);
			assert.equal(dims.width, width, `ICO entry ${i} PNG width mismatch`);
			assert.equal(dims.height, height, `ICO entry ${i} PNG height mismatch`);
		}

		entries.push({ width, height });
	}
	return entries;
}

describe('app icons and web manifest in src/app.html', () => {
	const html = readFileSync(APP_HTML_PATH, 'utf8');
	const links = extractLinkTags(html).filter((tag) =>
		['icon', 'apple-touch-icon', 'manifest'].includes(tag.rel)
	);

	it('wires the SVG favicon, ICO favicon, Apple touch icon, and web manifest', () => {
		assert.ok(
			links.some(
				(l) =>
					l.rel === 'icon' &&
					l.type === 'image/svg+xml' &&
					l.href === '%sveltekit.assets%/brand/lareon-sense-logo.svg'
			),
			'missing SVG favicon link'
		);
		assert.ok(
			links.some(
				(l) =>
					l.rel === 'icon' && l.href === '%sveltekit.assets%/favicon.ico' && l.sizes === '32x32'
			),
			'missing 32x32 favicon.ico link'
		);
		assert.ok(
			links.some(
				(l) => l.rel === 'apple-touch-icon' && l.href === '%sveltekit.assets%/apple-touch-icon.png'
			),
			'missing apple-touch-icon link'
		);
		assert.ok(
			links.some((l) => l.rel === 'manifest' && l.href === '%sveltekit.assets%/site.webmanifest'),
			'missing site.webmanifest link'
		);
	});

	it('references only icon and manifest files that exist under static/', () => {
		assert.ok(links.length >= 4, 'expected at least 4 icon/manifest link tags');
		for (const link of links) {
			assert.ok(link.href, `link rel="${link.rel}" must have an href`);
			const filePath = resolveStaticAsset(link.href);
			assert.ok(existsSync(filePath), `referenced static asset is missing: ${link.href}`);
		}
	});
});

describe('static/site.webmanifest', () => {
	it('is valid JSON with expected app metadata and icon declarations', () => {
		assert.ok(existsSync(MANIFEST_PATH), 'static/site.webmanifest must exist');
		const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));

		assert.equal(manifest.name, 'Lareon Sense');
		assert.equal(manifest.short_name, 'Lareon Sense');
		assert.equal(manifest.start_url, '/');
		assert.ok(
			['browser', 'standalone'].includes(manifest.display),
			`unexpected display mode: ${manifest.display}`
		);
		assert.equal(manifest.theme_color, '#F6F1E7');
		assert.equal(manifest.background_color, '#F6F1E7');

		assert.ok(Array.isArray(manifest.icons), 'manifest.icons must be an array');
		const expectedIcons = [
			{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
			{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
			{
				src: '/icons/icon-512-maskable.png',
				sizes: '512x512',
				type: 'image/png',
				purpose: 'maskable'
			}
		];
		for (const expected of expectedIcons) {
			const match = manifest.icons.find((icon) => icon.src === expected.src);
			assert.ok(match, `missing manifest icon entry for ${expected.src}`);
			assert.equal(match.sizes, expected.sizes);
			assert.equal(match.type, expected.type);
			if (expected.purpose) {
				assert.equal(match.purpose, expected.purpose);
			}
		}
	});

	it('points only to existing PNG icons whose dimensions match declared sizes', () => {
		const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
		for (const icon of manifest.icons) {
			const filePath = resolveStaticAsset(icon.src);
			assert.ok(existsSync(filePath), `manifest icon file missing: ${icon.src}`);
			const [expectedW, expectedH] = icon.sizes.split('x').map(Number);
			const dims = readPngDimensions(readFileSync(filePath));
			assert.equal(dims.width, expectedW, `${icon.src} width mismatch`);
			assert.equal(dims.height, expectedH, `${icon.src} height mismatch`);
		}
	});
});

describe('static raster icon binaries', () => {
	it('provides a valid 180x180 PNG for static/apple-touch-icon.png', () => {
		const appleTouchPath = join(STATIC_DIR, 'apple-touch-icon.png');
		assert.ok(existsSync(appleTouchPath), 'static/apple-touch-icon.png must exist');
		const dims = readPngDimensions(readFileSync(appleTouchPath));
		assert.deepEqual(dims, { width: 180, height: 180 });
	});

	it('provides a valid multi-size ICO for static/favicon.ico containing 16x16 and 32x32', () => {
		const faviconPath = join(STATIC_DIR, 'favicon.ico');
		assert.ok(existsSync(faviconPath), 'static/favicon.ico must exist');
		const entries = readIcoEntries(readFileSync(faviconPath));
		const sizes = entries.map((e) => `${e.width}x${e.height}`);
		assert.ok(
			sizes.includes('32x32'),
			`favicon.ico must include 32x32, found: ${sizes.join(', ')}`
		);
		assert.ok(
			sizes.includes('16x16'),
			`favicon.ico must include 16x16, found: ${sizes.join(', ')}`
		);
	});
});
