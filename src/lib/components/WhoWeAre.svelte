<script lang="ts">
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import { tick } from 'svelte';
	import PhotoPlaceholder from './PhotoPlaceholder.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();

	// Contact details are not public yet: the placeholders below say so, in mono.
	const contactDetails = $derived([
		{ label: t.who.phoneLabel, value: '+40 ··· ··· ···', note: 'PLACEHOLDER' },
		{ label: t.who.emailLabel, value: 'contact@lareon-sense.example', note: 'PLACEHOLDER' }
	]);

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

<section class="section who" id={sectionIds.who} aria-labelledby="who-title">
	<div class="container">
		<h2 id="who-title">{t.who.title}</h2>
		<p class="section__intro">{t.who.intro}</p>

		<h3 class="who__sub">{t.who.foundersLabel}</h3>
		<ul class="founders">
			<li class="founder">
				<PhotoPlaceholder label={t.who.founderPhoto} ratio="4 / 5" compact />
				<p class="founder__name">
					{t.who.founderName}, <span class="founder__role">{t.who.founderRole}</span>
				</p>
			</li>
			<li class="founder">
				<PhotoPlaceholder label={t.who.founderPhoto} ratio="4 / 5" compact />
				<p class="founder__name">
					{t.who.founderName}, <span class="founder__role">{t.who.founderRole}</span>
				</p>
			</li>
		</ul>

		<p class="mono who__made">{t.who.madeIn}</p>
		<p class="who__das">{t.who.dasText}</p>

		<div class="contact" id={sectionIds.contact}>
			<div class="contact__aside">
				<h3 class="contact__title">{t.who.contactTitle}</h3>
				<p class="contact__intro">{t.who.contactIntro}</p>
				<dl class="contact__details">
					{#each contactDetails as item (item.label)}
						<div class="contact__item">
							<dt>{item.label}</dt>
							<dd>
								<span class="contact__value">{item.value}</span>
								<span class="mono">{item.note}</span>
							</dd>
						</div>
					{/each}
				</dl>
				<p class="contact__promise">
					<span class="contact__dot" aria-hidden="true"></span>{t.who.promise}
				</p>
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
								<option value=""></option>
								{#each t.who.form.audienceOptions as option (option)}
									<option value={option}>{option}</option>
								{/each}
							</select>
							{#if errors.audience}<p class="error" id="f-audience-error">{errors.audience}</p>{/if}
						</div>

						<div class="field">
							<label for="f-message">{t.who.form.message}</label>
							<textarea id="f-message" name="message" rows="4" bind:value={message}></textarea>
						</div>

						<button type="submit" class="button button--primary">{t.who.form.submit}</button>
					</form>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.who__sub {
		margin-top: var(--space-7);
		font-size: var(--text-caption);
		font-family: var(--font-mono);
		font-weight: 500;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-olive);
	}

	.founders {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: var(--space-4);
		margin-top: var(--space-4);
		max-width: 560px;
	}

	.founder__name {
		margin-top: var(--space-3);
		font-family: var(--font-display);
		font-weight: 700;
	}

	.founder__role {
		font-family: var(--font-body);
		font-weight: 400;
		color: var(--color-olive);
	}

	.who__made {
		margin-top: var(--space-7);
		color: var(--color-teal);
	}

	.who__das {
		margin-top: var(--space-2);
		max-width: 60ch;
		font-size: var(--text-caption);
		color: var(--color-olive);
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

	.contact__promise {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-control);
		font-weight: 500;
	}

	.contact__dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-moss);
		flex: none;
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

	@media (min-width: 900px) {
		.contact {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: var(--space-8);
		}

		.contact__form-wrap {
			padding: var(--space-7);
		}
	}
</style>
