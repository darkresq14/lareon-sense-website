// Every page is prerendered to static HTML (adapter-static).
export const prerender = true;
// Cloudflare Workers Static Assets serves /ro/ from ro/index.html, so pages are written with a trailing slash.
export const trailingSlash = 'always';
