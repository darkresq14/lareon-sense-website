/*
 * Shared by the contact form (src/lib/components/WhoWeAre.svelte) and the Worker
 * (worker/index.ts), so both sides agree on the endpoint and the honeypot field name.
 */

/** Path of the Inquiry endpoint, served by the Worker ahead of the static assets. */
export const INQUIRY_PATH = '/api/inquiry';

/** Name of the honeypot input. It is hidden from people; a bot that fills it is rejected. */
export const INQUIRY_HONEYPOT_FIELD = 'website';
