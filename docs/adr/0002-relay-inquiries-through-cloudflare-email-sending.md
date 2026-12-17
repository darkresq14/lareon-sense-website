# 0002. Relay inquiries through Cloudflare Email Sending

- **Status**: accepted
- **Date**: 2026-12-16

## Context

The contact form must deliver an Inquiry (see `GLOSSARY.md`) to the two co-founders by email. The site already runs on Cloudflare Workers, and the `lareonsense.com` zone is enabled for Cloudflare Email Sending with its DNS records in place (MX, SPF, DKIM on `cf-bounce`, DMARC `p=reject`). Cloudflare is already the host and the inbound email router for the domain.

The alternatives were an email SaaS such as Brevo (an EU provider), or a third-party form service.

## Decision

Inquiries are relayed by the Worker through the Cloudflare `send_email` binding, declared in `wrangler.jsonc`:

- `allowed_sender_addresses` is `contact@lareonsense.com`.
- `allowed_destination_addresses` is exactly the two co-founders' mailboxes.
- The Worker sends one email per Inquiry to each destination. It never takes a recipient or the sender from the request.
- `From` is always `contact@lareonsense.com`. The subject is a fixed template that includes only the Audience label. `Reply-To` is the Sender's address only when the contact value is a strictly validated email (no edge or consecutive dots, no `<>;,"`), because a refused address fails the send on every retry. If the send is refused anyway, the Worker retries once without `Reply-To`, so the Inquiry still arrives.
- The time trap is a client-measured duration, `fillMs`, not a start time: a submission that took under 2 seconds is refused, and there is no maximum. No client clock is compared with the Worker's clock, so a device whose clock is off is never refused.

## Consequences

- No second provider, no extra account, API key or monthly fee, and no form-service branding or redirect.
- One processor, Cloudflare, already named in the privacy policy. The privacy copy is updated to say that submissions are relayed by Cloudflare to the co-founders' mailboxes and that nothing is stored on the site.
- The sender and the destinations are locked in configuration, so changing them is a reviewed commit and a deploy.
- The binding is deliberately narrow: plain send, no templates, no batch, no delivery or open statistics. If we later need delivery reports, templates or bulk sending, that is the point to revisit this decision.
- An EU-headquartered provider (Brevo) was considered and declined, because it would add a provider and a transfer assessment for a handful of messages a month, while the data would still end in the same two mailboxes.
- Nothing is stored on the site: an Inquiry exists only as an email. There is no auto-reply to the Sender and no database.
- Cloudflare does not document whether the companion `ratelimit` binding is available on the Workers Free plan, so the Worker also keeps an in-memory per-isolate rate limit as a fallback. The fallback is used both when the binding is missing and when its call rejects (plan not entitled, service error): the Worker logs the failure and counts the request in memory, so a broken binding never costs an Inquiry. This is to be confirmed after the first deploy.
