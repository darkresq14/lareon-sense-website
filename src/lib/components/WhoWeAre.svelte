<script lang="ts">
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import { tick } from 'svelte';
	import PhotoPlaceholder from './PhotoPlaceholder.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();

	let name = $state('');
	let contact = $state('');
	let audience = $state('');
	let message = $state('');
	let errors = $state<{ name?: string; contact?: string; audience?: string }>({});
	let submitted = $state(false);
	let form: HTMLFormElement | undefined = $state();
	let panel: HTMLDivElement | undefined = $state();

	const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
	const phonePattern = /^\+?[\d\s().-]{6,}$/;

	function validate() {
		const next: typeof errors = {};
		if (!name.trim()) next.name = t.who.form.errors.name;
		const value = contact.trim();
		if (!value || (!emailPattern.test(value) && !phonePattern.test(value))) {
			next.contact = t.who.form.errors.contact;
		}
		if (!audience) next.audience = t.who.form.errors.audience;
		return next;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		errors = validate();
		const keys = Object.keys(errors);
		if (keys.length > 0) {
			const first = form?.querySelector<HTMLElement>(`[name="${keys[0]}"]`);
			first?.focus();
			return;
		}
		// Nothing is sent anywhere in this first version of the site.
		submitted = true;
		void tick().then(() => panel?.focus());
	}

	function reset() {
		name = '';
		contact = '';
		audience = '';
		message = '';
		errors = {};
		submitted = false;
	}

	function clearError(field: 'name' | 'contact' | 'audience') {
		if (errors[field]) errors = { ...errors, [field]: undefined };
	}
</script>

<section class="section section--sand who" id={sectionIds.who} aria-labelledby="who-title">
	<div class="container">
		<h2 id="who-title">{t.who.title}</h2>
		<p class="who__headline">{t.who.headline}</p>

		<div class="who__story">
			{#each t.who.paragraphs as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
		</div>

		<h3 class="who__sub">{t.who.principlesTitle}</h3>
		<ul class="principles">
			{#each t.who.principles as item (item.title)}
				<li class="card principle">
					<h4>{item.title}</h4>
					<p>{item.text}</p>
				</li>
			{/each}
		</ul>

		<h3 class="who__sub">{t.who.foundersLabel}</h3>
		<ul class="founders">
			{#each t.who.founders as founder (founder.name)}
				<li class="card founder">
					<div class="founder__photo">
						<PhotoPlaceholder label={founder.photoLabel} ratio="4 / 5" compact />
					</div>
					<div class="founder__body">
						<h4 class="founder__name">{founder.name}</h4>
						<p class="mono founder__role">{founder.role}</p>
						<p class="founder__bio">{founder.bio}</p>
					</div>
				</li>
			{/each}
		</ul>

		<p class="mono who__made">{t.who.madeIn}</p>

		<div class="contact" id={sectionIds.contact}>
			<div class="contact__aside">
				<h3 class="contact__title">{t.who.contactTitle}</h3>
				<p class="contact__intro">{t.who.contactIntro}</p>
				<dl class="contact__details">
					<div class="contact__item">
						<dt>{t.who.phoneLabel}</dt>
						<dd>
							<span class="contact__value">{t.who.phoneValue}</span>
							<span class="mono">{t.who.phoneNote}</span>
						</dd>
					</div>
					<div class="contact__item">
						<dt>{t.who.emailLabel}</dt>
						<dd>
							<a class="contact__value" href="mailto:{t.who.emailValue}">{t.who.emailValue}</a>
						</dd>
					</div>
					<div class="contact__item">
						<dt>{t.who.hoursLabel}</dt>
						<dd>
							<span class="contact__value">{t.who.hoursValue}</span>
						</dd>
					</div>
				</dl>
			</div>

			<div class="contact__form-wrap">
				{#if submitted}
					<div class="confirmation" role="status" tabindex="-1" bind:this={panel}>
						<h3 class="confirmation__title">{t.who.form.confirmationTitle}</h3>
						<p>{t.who.form.confirmationText}</p>
						<button type="button" class="button button--secondary" onclick={reset}>
							{t.who.form.again}
						</button>
					</div>
				{:else}
					<p class="mono draft-note">{t.who.draftNote}</p>
					<form bind:this={form} novalidate onsubmit={submit}>
						{#if Object.keys(errors).length > 0}
							<p class="error-summary" role="alert">{t.who.form.errorSummary}</p>
						{/if}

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
								inputmode="email"
								autocomplete="off"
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

						<button type="submit" class="button button--primary">{t.who.form.submit}</button>
					</form>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.who__headline {
		margin-top: var(--space-4);
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.375rem;
		line-height: 1.3;
		color: var(--color-charcoal);
		max-width: 54ch;
	}

	.who__story {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-4);
		max-width: 68ch;
		color: var(--color-olive);
	}

	.who__sub {
		margin-top: var(--space-7);
		font-size: var(--text-caption);
		font-family: var(--font-mono);
		font-weight: 500;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-teal);
	}

	.principles {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-4);
	}

	.principle {
		display: grid;
		gap: var(--space-2);
		align-content: start;
		padding: var(--space-5);
	}

	.principle h4 {
		font-size: 1.125rem;
		line-height: 1.35;
	}

	.principle p {
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.founders {
		display: grid;
		gap: var(--space-5);
		margin-top: var(--space-4);
	}

	.founder {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-5);
		align-items: start;
	}

	.founder__photo {
		width: 100%;
		max-width: 160px;
	}

	.founder__body {
		display: grid;
		gap: var(--space-2);
	}

	.founder__name {
		font-size: 1.25rem;
		line-height: 1.3;
	}

	.founder__role {
		color: var(--color-teal);
	}

	.founder__bio {
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.who__made {
		margin-top: var(--space-6);
		color: var(--color-teal);
	}

	.contact {
		display: grid;
		gap: var(--space-6);
		margin-top: var(--space-8);
		padding-top: var(--space-7);
		border-top: var(--border);
		scroll-margin-top: var(--space-5);
	}

	.contact__aside {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	.contact__title {
		font-size: var(--text-h3);
	}

	.contact__intro {
		color: var(--color-olive);
		font-size: var(--text-caption);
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

	.contact__form-wrap {
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-card);
		padding: var(--space-6);
	}

	.draft-note {
		margin-bottom: var(--space-5);
		padding: var(--space-2) var(--space-3);
		background: var(--color-sand);
		border-radius: var(--radius-control);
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

	@media (min-width: 760px) {
		.principles {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	@media (min-width: 900px) {
		.founders {
			grid-template-columns: repeat(2, 1fr);
			gap: var(--space-6);
		}

		.founder {
			grid-template-columns: 140px 1fr;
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
