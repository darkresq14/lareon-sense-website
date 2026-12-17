<script lang="ts">
	import type { AssetPath } from '$app/types';
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import { INQUIRY_HONEYPOT_FIELD, INQUIRY_PATH } from '../inquiry';
	import { tick } from 'svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();

	let name = $state('');
	let contact = $state('');
	let audience = $state('');
	let message = $state('');
	let honeypot = $state('');
	let errors = $state<{ name?: string; contact?: string; audience?: string }>({});
	let status = $state<'idle' | 'sending' | 'sent' | 'failed'>('idle');
	let form: HTMLFormElement | undefined = $state();
	let panel: HTMLDivElement | undefined = $state();
	let submitButton: HTMLButtonElement | undefined = $state();

	/**
	 * When the visitor first touched the form, as a plain variable on purpose: nothing on the page
	 * depends on it, so it does not need to be reactive. Null until that first interaction. The
	 * Worker rejects `fillMs` below a minimum, so it is measured from this moment and not from page
	 * load, which would lock out anyone who keeps the tab open for a while before writing.
	 */
	let startedAt: number | null = null;

	const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
	const phonePattern = /^\+?[\d\s().-]{6,}$/;

	// The option labels are the submitted values and each language has its own, so a choice made in
	// one language is not a valid value in the other. Same for the error texts. The component instance
	// survives a language switch (same route, new data), so clear both whenever `lang` changes.
	$effect(() => {
		lang;
		audience = '';
		errors = {};
	});

	function markStarted() {
		if (startedAt === null) startedAt = Date.now();
	}

	function validate() {
		const next: typeof errors = {};
		if (!name.trim()) next.name = t.who.form.errors.name;
		const value = contact.trim();
		if (!value || (!emailPattern.test(value) && !phonePattern.test(value))) {
			next.contact = t.who.form.errors.contact;
		}
		if (!t.who.form.audienceOptions.includes(audience)) next.audience = t.who.form.errors.audience;
		return next;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (status === 'sending') return;
		errors = validate();
		const keys = Object.keys(errors);
		if (keys.length > 0) {
			const first = form?.querySelector<HTMLElement>(`[name="${keys[0]}"]`);
			first?.focus();
			return;
		}

		const fillMs = startedAt === null ? 0 : Math.max(0, Math.round(Date.now() - startedAt));
		status = 'sending';
		try {
			const response = await fetch(INQUIRY_PATH, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name,
					contact,
					audience,
					message,
					lang,
					fillMs,
					[INQUIRY_HONEYPOT_FIELD]: honeypot
				}),
				credentials: 'same-origin'
			});
			status = response.ok ? 'sent' : 'failed';
		} catch {
			status = 'failed';
		}
		void tick().then(() => panel?.focus());
	}

	/** Sent only after a failed send, so the person can retry with everything still filled in. */
	function retry() {
		status = 'idle';
		errors = {};
		// The Worker requires a minimum fill time; backdate the start so an immediate retry is accepted.
		startedAt = Date.now() - 2000;
		// The button that had focus is unmounted with the failure panel, so move focus into the form.
		void tick().then(() => submitButton?.focus());
	}

	function reset() {
		name = '';
		contact = '';
		audience = '';
		message = '';
		honeypot = '';
		errors = {};
		status = 'idle';
		startedAt = null;
	}

	function clearError(field: 'name' | 'contact' | 'audience') {
		if (errors[field]) errors = { ...errors, [field]: undefined };
	}
</script>

<section class="section section--sand who" id={sectionIds.who} aria-labelledby="who-title">
	<div class="container">
		<h2 id="who-title">{t.who.title}</h2>

		<div class="who__top">
			<div class="who__lead">
				<p class="who__headline">{t.who.headline}</p>
				<span class="who__rule" aria-hidden="true"></span>
				<ul class="who__stats">
					{#each t.who.stats as stat (stat.value)}
						<li class="card stat-tile">
							<span class="stat-tile__value">{stat.value}</span>
							<span class="stat-tile__label">{stat.label}</span>
						</li>
					{/each}
				</ul>
			</div>

			<div class="card mission-card">
				<h3 class="mono mission-card__eyebrow">{t.who.missionTitle}</h3>
				<p class="mission-card__lead">{t.who.missionLead}</p>
				<ul class="mission-pillars">
					{#each t.who.missionPillars as pillar, index (pillar.title)}
						<li class="mission-pillar">
							<div class="mission-pillar__head">
								<span
									class="pillar-dot"
									class:pillar-dot--teal={index === 0}
									class:pillar-dot--ochre={index === 1}
									aria-hidden="true"
								></span>
								<h4>{pillar.title}</h4>
							</div>
							<p>{pillar.text}</p>
						</li>
					{/each}
				</ul>
			</div>
		</div>

		<h3 class="who__sub">{t.who.foundersLabel}</h3>

		<figure class="founder-quote">
			<div class="founder-quote__body">
				<svg
					class="founder-quote__mark"
					viewBox="0 0 36 28"
					width="32"
					height="25"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M14.4 2.4C8.2 5.6 4.4 10.7 4.4 16.6c0 4.6 3.1 8.2 7.2 8.2 3.6 0 6.4-2.7 6.4-6.3 0-3.4-2.6-6-5.9-6-0.7 0-1.4 0.1-2 0.3 0.7-3.4 2.8-6.4 6.2-8.4L14.4 2.4Zm17.6 0C25.8 5.6 22 10.7 22 16.6c0 4.6 3.1 8.2 7.2 8.2 3.6 0 6.4-2.7 6.4-6.3 0-3.4-2.6-6-5.9-6-0.7 0-1.4 0.1-2 0.3 0.7-3.4 2.8-6.4 6.2-8.4L32 2.4Z"
						fill="var(--color-ochre)"
					/>
				</svg>
				<blockquote class="founder-quote__text">
					{#each t.who.paragraphs as paragraph (paragraph)}
						<p>{paragraph}</p>
					{/each}
				</blockquote>
				<svg
					class="founder-quote__mark founder-quote__mark--close"
					viewBox="0 0 36 28"
					width="32"
					height="25"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M14.4 2.4C8.2 5.6 4.4 10.7 4.4 16.6c0 4.6 3.1 8.2 7.2 8.2 3.6 0 6.4-2.7 6.4-6.3 0-3.4-2.6-6-5.9-6-0.7 0-1.4 0.1-2 0.3 0.7-3.4 2.8-6.4 6.2-8.4L14.4 2.4Zm17.6 0C25.8 5.6 22 10.7 22 16.6c0 4.6 3.1 8.2 7.2 8.2 3.6 0 6.4-2.7 6.4-6.3 0-3.4-2.6-6-5.9-6-0.7 0-1.4 0.1-2 0.3 0.7-3.4 2.8-6.4 6.2-8.4L32 2.4Z"
						fill="var(--color-ochre)"
					/>
				</svg>
			</div>
			<figcaption class="founder-quote__footer">
				<span class="mono founder-quote__sig">{t.who.quoteSignature}</span>
				<span class="mono founder-quote__made">{t.who.madeIn}</span>
			</figcaption>
		</figure>

		<ul class="founders">
			{#each t.who.founders as founder (founder.name)}
				<li class="card card--lift founder">
					<div class="founder__photo">
						<img
							src={asset(founder.image as AssetPath)}
							alt={founder.photoAlt}
							width="640"
							height="800"
							loading="lazy"
							decoding="async"
						/>
					</div>
					<div class="founder__body">
						<h4 class="founder__name">{founder.name}</h4>
						<p class="mono founder__role">{founder.role}</p>
						<p class="mono founder__highlight">{founder.highlight}</p>
						<p class="founder__bio">{founder.bio}</p>
					</div>
				</li>
			{/each}
		</ul>

		<h3 class="who__sub">{t.who.valuesTitle}</h3>
		<ul class="values">
			{#each t.who.values as item (item.title)}
				<li class="card value-card">
					<div class="value-card__head">
						<span class="value-dot value-dot--{item.tone}" aria-hidden="true"></span>
						<h4>{item.title}</h4>
					</div>
					<p>{item.text}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="section contact-section" id={sectionIds.contact} aria-labelledby="contact-title">
	<div class="container">
		<div class="contact">
			<div class="contact__aside">
				<h2 class="contact__title" id="contact-title">{t.who.contactTitle}</h2>
				<p class="contact__intro">{t.who.contactIntro}</p>
				<dl class="contact__details">
					<div class="contact__item">
						<dt>{t.who.phoneLabel}</dt>
						<dd>
							<a class="contact__value" href="tel:{t.who.phoneValue.replace(/\s+/g, '')}">
								{t.who.phoneValue}
							</a>
						</dd>
					</div>
					<div class="contact__item">
						<dt>{t.who.whatsappLabel}</dt>
						<dd>
							<a
								class="contact__value"
								href={t.who.whatsappHref}
								target="_blank"
								rel="noopener noreferrer"
							>
								{t.who.whatsappAction}
							</a>
						</dd>
					</div>
					<div class="contact__item">
						<dt>{t.who.emailLabel}</dt>
						<dd>
							<a class="contact__value" href="mailto:{t.who.emailValue}">{t.who.emailValue}</a>
						</dd>
					</div>
				</dl>
			</div>

			<div class="contact__form-wrap">
				{#if status === 'sent'}
					<div class="confirmation" role="status" tabindex="-1" bind:this={panel}>
						<h3 class="confirmation__title">{t.who.form.confirmationTitle}</h3>
						<p>{t.who.form.confirmationText}</p>
						<button type="button" class="button button--secondary" onclick={reset}>
							{t.who.form.again}
						</button>
					</div>
				{:else if status === 'failed'}
					<div class="confirmation" role="alert" tabindex="-1" bind:this={panel}>
						<h3 class="confirmation__title">{t.who.form.failedTitle}</h3>
						<p>{t.who.form.failedText}</p>
						<button type="button" class="button button--secondary" onclick={retry}>
							{t.who.form.retry}
						</button>
					</div>
				{:else}
					<form
						bind:this={form}
						novalidate
						onsubmit={submit}
						onfocusin={markStarted}
						oninput={markStarted}
					>
						{#if Object.keys(errors).length > 0}
							<p class="error-summary" role="alert">{t.who.form.errorSummary}</p>
						{/if}

						<!-- Honeypot: hidden from people, tab order and screen readers. A bot that fills it is rejected. -->
						<div class="hp-field" aria-hidden="true">
							<label for="f-website">{t.who.form.websiteLabel}</label>
							<input
								id="f-website"
								name={INQUIRY_HONEYPOT_FIELD}
								type="text"
								tabindex="-1"
								autocomplete="off"
								bind:value={honeypot}
							/>
						</div>

						<div class="field">
							<label for="f-name">{t.who.form.name}</label>
							<input
								id="f-name"
								name="name"
								type="text"
								autocomplete="name"
								placeholder={t.who.form.namePlaceholder}
								required
								bind:value={name}
								oninput={() => clearError('name')}
								aria-invalid={errors.name ? 'true' : undefined}
								aria-describedby={errors.name ? 'f-name-error' : undefined}
							/>
							{#if errors.name}<p class="error" id="f-name-error">{errors.name}</p>{/if}
						</div>

						<div class="field">
							<label for="f-contact">{t.who.form.contact}</label>
							<input
								id="f-contact"
								name="contact"
								type="text"
								placeholder={t.who.form.contactPlaceholder}
								required
								bind:value={contact}
								oninput={() => clearError('contact')}
								aria-invalid={errors.contact ? 'true' : undefined}
								aria-describedby={errors.contact ? 'f-contact-error' : undefined}
							/>
							{#if errors.contact}<p class="error" id="f-contact-error">{errors.contact}</p>{/if}
						</div>

						<div class="field">
							<label for="f-audience">{t.who.form.audience}</label>
							<select
								id="f-audience"
								name="audience"
								required
								bind:value={audience}
								onchange={() => clearError('audience')}
								aria-invalid={errors.audience ? 'true' : undefined}
								aria-describedby={errors.audience ? 'f-audience-error' : undefined}
							>
								<option value="">{t.who.form.audiencePlaceholder}</option>
								{#each t.who.form.audienceOptions as option (option)}
									<option value={option}>{option}</option>
								{/each}
							</select>
							{#if errors.audience}<p class="error" id="f-audience-error">{errors.audience}</p>{/if}
						</div>

						<div class="field">
							<label for="f-message">{t.who.form.message}</label>
							<textarea
								id="f-message"
								name="message"
								rows="4"
								placeholder={t.who.form.messagePlaceholder}
								bind:value={message}></textarea>
						</div>

						<button
							type="submit"
							class="button button--primary"
							disabled={status === 'sending'}
							bind:this={submitButton}
						>
							{status === 'sending' ? t.who.form.sending : t.who.form.submit}
						</button>
						<p class="form-privacy">
							{t.who.form.privacyNoticeLead}<a
								href={resolve('/[lang]/[doc]', { lang, doc: 'privacy' }) + '/'}
							>
								{t.who.form.privacyLinkLabel}
							</a>.
						</p>
					</form>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.who__top {
		display: grid;
		gap: var(--space-6);
		margin-top: var(--space-5);
		align-items: start;
	}

	.who__lead {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	.who__headline {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(1.375rem, 1.15rem + 1.1vw, 1.875rem);
		line-height: 1.25;
		color: var(--color-charcoal);
		max-width: 28ch;
	}

	.who__rule {
		display: block;
		width: 48px;
		height: 4px;
		border-radius: var(--radius-pill);
		background: var(--color-ochre);
	}

	.who__stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-3);
	}

	.stat-tile {
		display: grid;
		gap: 4px;
		padding: var(--space-4);
		box-shadow: 0 6px 18px rgba(27, 36, 34, 0.04);
	}

	.stat-tile__value {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.375rem;
		line-height: 1.2;
		color: var(--color-teal);
	}

	.stat-tile__label {
		font-size: 0.875rem;
		line-height: 1.35;
		color: var(--color-olive);
	}

	.mission-card {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-6);
		box-shadow: 0 10px 26px rgba(27, 36, 34, 0.05);
	}

	.mission-card__eyebrow {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		line-height: 1.5;
		color: var(--color-teal);
	}

	.mission-card__lead {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		line-height: 1.38;
		color: var(--color-charcoal);
	}

	.mission-pillars {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-2);
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.mission-pillar {
		display: grid;
		gap: 6px;
	}

	.mission-pillar + .mission-pillar {
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.mission-pillar__head {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.pillar-dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		flex: none;
	}

	.pillar-dot--teal {
		background: var(--color-teal);
	}

	.pillar-dot--ochre {
		background: var(--color-ochre);
	}

	.mission-pillar h4 {
		font-size: 1rem;
		line-height: 1.3;
		color: var(--color-teal);
	}

	.mission-pillar p {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-olive);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.who__sub {
		margin-top: var(--space-8);
		font-size: var(--text-caption);
		font-family: var(--font-mono);
		font-weight: 500;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-teal);
	}

	.founder-quote {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-4);
		padding: var(--space-6);
		background: var(--color-cream);
		border: 1px solid var(--color-ochre);
		border-radius: var(--radius-card);
		box-shadow: 0 10px 26px rgba(27, 36, 34, 0.05);
	}

	.founder-quote__mark {
		flex: none;
	}

	.founder-quote__mark--close {
		transform: rotate(180deg);
		justify-self: end;
	}

	.founder-quote__body {
		display: grid;
		gap: var(--space-3);
	}

	.founder-quote__text {
		margin: 0;
		display: grid;
		gap: var(--space-3);
		font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.1875rem);
		line-height: 1.65;
		color: var(--color-charcoal);
		max-width: 55ch;
	}

	.founder-quote__text p {
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.founder-quote__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.founder-quote__sig {
		color: var(--color-charcoal);
	}

	.founder-quote__made {
		color: var(--color-teal);
	}

	.founders {
		display: grid;
		gap: var(--space-5);
		margin-top: var(--space-5);
	}

	.founder {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-6);
		align-items: start;
		box-shadow: 0 10px 24px rgba(27, 36, 34, 0.05);
	}

	.founder__photo {
		width: 100%;
		max-width: 220px;
		aspect-ratio: 4 / 5;
		border-radius: 14px;
		overflow: hidden;
		border: var(--border);
		background: var(--color-sand);
		box-shadow: 0 10px 24px rgba(27, 36, 34, 0.1);
	}

	.founder__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center top;
		display: block;
	}

	.founder__body {
		display: grid;
		gap: var(--space-2);
		align-content: start;
	}

	.founder__name {
		font-size: 1.375rem;
		line-height: 1.25;
	}

	.founder__role {
		color: var(--color-teal);
	}

	.founder__highlight {
		display: inline-block;
		width: fit-content;
		padding: 4px 10px;
		border-radius: var(--radius-pill);
		background: var(--color-sand);
		border: var(--border);
		font-size: 0.8125rem;
		color: var(--color-charcoal);
		margin-block: 2px;
	}

	.founder__bio {
		color: var(--color-olive);
		font-size: var(--text-caption);
		margin-top: var(--space-1);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.values {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-4);
	}

	.value-card {
		display: grid;
		gap: var(--space-2);
		align-content: start;
		padding: var(--space-5);
		box-shadow: 0 6px 18px rgba(27, 36, 34, 0.04);
	}

	.value-card__head {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.value-card__head h4 {
		font-size: 1.125rem;
		line-height: 1.35;
	}

	.value-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex: none;
	}

	.value-dot--teal {
		background: var(--color-teal);
	}

	.value-dot--moss {
		background: var(--color-moss);
	}

	.value-dot--ochre {
		background: var(--color-ochre);
	}

	.value-card p {
		padding-left: 22px;
		color: var(--color-olive);
		font-size: var(--text-caption);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.contact-section {
		scroll-margin-top: var(--space-5);
	}

	.contact {
		display: grid;
		gap: var(--space-6);
	}

	.contact__aside {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	.contact__title {
		font-size: var(--text-h2);
	}

	.contact__intro {
		color: var(--color-olive);
		font-size: var(--text-caption);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.contact__details {
		display: grid;
		gap: var(--space-3);
	}

	.contact__item {
		display: grid;
		gap: 2px;
	}

	.contact__item dt {
		font-size: var(--text-caption);
		color: var(--color-olive);
	}

	.contact__item dd {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-3);
	}

	.contact__value {
		font-weight: 700;
	}

	a.contact__value {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	.contact__form-wrap {
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-card);
		padding: var(--space-6);
		box-shadow: 0 10px 26px rgba(27, 36, 34, 0.05);
	}

	/* Honeypot: out of the flow and out of view, never with display:none, which some bots skip. */
	.hp-field {
		position: absolute;
		left: -10000px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}

	form {
		display: grid;
		gap: var(--space-5);
	}

	.field {
		display: grid;
		gap: var(--space-2);
	}

	.field label {
		font-weight: 500;
	}

	.field input,
	.field select,
	.field textarea {
		width: 100%;
		min-height: var(--touch-target);
		padding: var(--space-3) var(--space-4);
		font: inherit;
		color: var(--color-charcoal);
		background: var(--color-cream);
		border: var(--border);
		border-radius: var(--radius-control);
	}

	.field input::placeholder,
	.field textarea::placeholder {
		color: var(--color-olive);
		opacity: 0.85;
	}

	.field textarea {
		min-height: 120px;
		resize: vertical;
	}

	.field input[aria-invalid='true'],
	.field select[aria-invalid='true'] {
		border-color: var(--color-terracotta);
	}

	.error {
		color: var(--color-terracotta);
		font-size: var(--text-caption);
		font-weight: 500;
	}

	.error-summary {
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--color-terracotta);
		border-radius: var(--radius-control);
		color: var(--color-terracotta);
		font-weight: 500;
	}

	form .button {
		justify-self: start;
	}

	.form-privacy {
		font-size: var(--text-caption);
		color: var(--color-olive);
	}

	.confirmation {
		display: grid;
		scroll-margin-top: var(--space-6);
		gap: var(--space-4);
		justify-items: start;
	}

	.confirmation__title {
		font-size: var(--text-h3);
	}

	.confirmation p {
		color: var(--color-olive);
	}

	@media (min-width: 640px) {
		.mission-pillars {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5);
		}

		.mission-pillar + .mission-pillar {
			padding-top: 0;
			border-top: 0;
			padding-left: var(--space-5);
			border-left: var(--border);
		}

		.founder-quote {
			padding: var(--space-7);
		}

		.founder-quote__body {
			grid-template-columns: auto minmax(0, 55ch) auto;
			gap: var(--space-4);
			align-items: start;
		}

		.founder-quote__mark--close {
			align-self: end;
		}
	}

	@media (min-width: 760px) {
		.values {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 900px) {
		.who__top {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: var(--space-7);
		}

		.founders {
			grid-template-columns: repeat(2, 1fr);
			gap: var(--space-6);
		}

		.founder {
			grid-template-columns: 184px 1fr;
			gap: var(--space-5);
		}

		.contact {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: var(--space-8);
		}

		.contact__form-wrap {
			padding: var(--space-7);
		}
	}
</style>
