<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { dictionaries, languageNames, languages } from '#lib/i18n';

	let { status = 404 }: { status?: number } = $props();

	const isNotFound = $derived(status === 404);
	const roTitle = $derived(
		isNotFound ? dictionaries.ro.notFound.title : dictionaries.ro.notFound.errorTitle
	);
	const enTitle = $derived(
		isNotFound ? dictionaries.en.notFound.title : dictionaries.en.notFound.errorTitle
	);
	const roText = $derived(
		isNotFound ? dictionaries.ro.notFound.description : dictionaries.ro.notFound.errorDescription
	);
	const enText = $derived(
		isNotFound ? dictionaries.en.notFound.description : dictionaries.en.notFound.errorDescription
	);
</script>

<main class="gate">
	<div class="card gate__card">
		<div class="gate__brand">
			<img src={asset('brand/lareon-sense-logo.svg')} width="40" height="40" alt="" />
			<span>Lareon Sense</span>
		</div>

		<p class="mono gate__badge">{status}</p>

		<h1 class="gate__title">
			<span lang="ro">{roTitle}</span>
			<span class="gate__title-sub" lang="en">{enTitle}</span>
		</h1>

		<div class="gate__copy">
			<p lang="ro">{roText}</p>
			<p lang="en">{enText}</p>
		</div>

		<ul class="gate__links">
			{#each languages as lang (lang)}
				<li>
					<a
						class="button button--secondary"
						href={resolve('/[lang]', { lang }) + '/'}
						hreflang={lang}
						{lang}
					>
						{languageNames[lang]}
					</a>
				</li>
			{/each}
		</ul>
	</div>
</main>

<style>
	.gate {
		min-height: 100vh;
		display: grid;
		place-content: center;
		padding: var(--space-5);
	}

	.gate__card {
		display: grid;
		justify-items: center;
		gap: var(--space-4);
		max-width: 600px;
		padding: var(--space-6);
		text-align: center;
	}

	.gate__brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		color: var(--color-teal);
	}

	.gate__badge {
		display: inline-flex;
		align-items: center;
		padding: 4px 12px;
		border: 1px solid var(--color-ochre);
		border-radius: var(--radius-pill);
		background: var(--tint-ochre-soft);
		color: var(--color-charcoal);
	}

	.gate__title {
		display: grid;
		gap: var(--space-2);
		font-size: var(--text-h2);
		line-height: var(--leading-h2);
	}

	.gate__title-sub {
		font-size: var(--text-h3);
		line-height: var(--leading-h3);
		color: var(--color-olive);
	}

	.gate__copy {
		display: grid;
		gap: var(--space-3);
		max-width: 48ch;
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.gate__links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
		margin-top: var(--space-2);
	}

	@media (min-width: 760px) {
		.gate__card {
			padding: var(--space-8);
		}
	}
</style>
