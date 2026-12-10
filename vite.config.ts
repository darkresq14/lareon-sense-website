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
			// Served as a GitHub Pages project site at /lareon-sense-website/, so every
			// internal link and asset URL carries that prefix (links go through `resolve` and `asset`
			// from $app/paths). For a user/org root site or a custom domain: set `base` to '' here
			// and the links follow automatically.
			// Pages live at /ro/ and /en/ (trailingSlash in +layout.ts): ro/index.html, as GitHub Pages needs.
			paths: { base: '/lareon-sense-website', relative: false },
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
