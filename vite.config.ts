import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Static output: every route is prerendered, nothing runs on a server.
			// Served at the root of https://lareonsense.com via Cloudflare Workers Static Assets
			// (links go through `resolve` and `asset` from $app/paths).
			// Pages live at /ro/ and /en/ (trailingSlash in +layout.ts): ro/index.html, en/index.html.
			paths: { base: '', relative: false },
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				precompress: false,
				strict: true
			})
		})
	]
});
