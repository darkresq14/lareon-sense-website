<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language, LegalDocId } from '#lib/i18n';
	import LanguageSwitch from './LanguageSwitch.svelte';
	import { sectionIds } from '#lib/i18n';

	let { lang, t, currentLegal }: { lang: Language; t: Dictionary; currentLegal?: LegalDocId } =
		$props();

	const navLinks = $derived([
		{ id: sectionIds.home, label: t.nav.home },
		{ id: sectionIds.care, label: t.nav.care },
		{ id: sectionIds.how, label: t.nav.how },
		{ id: sectionIds.who, label: t.nav.who }
	]);
</script>

<footer class="footer">
	<div class="container">
		<div class="footer__grid">
			<div class="footer__brand">
				<a class="footer__wordmark" href={resolve('/[lang]', { lang }) + '/'}>
					<img src={asset('brand/lareon-sense-logo.svg')} width="36" height="36" alt="" />
					<span>Lareon Sense</span>
				</a>
				<p>{t.footer.tagline}</p>
				<p class="footer__company">{t.footer.companyLine}</p>
			</div>

			<nav class="footer__col" aria-label={t.footer.navTitle}>
				<h2 class="mono footer__title">{t.footer.navTitle}</h2>
				<ul>
					{#each navLinks as item (item.id)}
						<li>
							<a href={resolve('/[lang]', { lang }) + '/#' + item.id}>{item.label}</a>
						</li>
					{/each}
				</ul>
			</nav>

			<div class="footer__col">
				<h2 class="mono footer__title">{t.footer.legalTitle}</h2>
				<ul>
					{#each t.footer.legalItems as item (item.doc)}
						<li class="footer__legal">
							<a
								href={resolve('/[lang]/[doc]', { lang, doc: item.doc }) + '/'}
								aria-current={item.doc === currentLegal ? 'page' : undefined}
							>
								{item.label}
							</a>
							{#if item.status}
								<span class="mono footer__draft">{item.status}</span>
							{/if}
						</li>
					{/each}
				</ul>
			</div>

			<div class="footer__col">
				<h2 class="mono footer__title">{t.footer.langTitle}</h2>
				<LanguageSwitch {lang} label={t.footer.langTitle} variant="footer" {currentLegal} />
			</div>
		</div>

		<div class="footer__bottom">
			<p class="footer__disclaimer">{t.footer.disclaimer}</p>
			<p class="footer__copyright">{t.footer.copyright}</p>
		</div>
	</div>
</footer>

<style>
	.footer {
		background: var(--color-sand);
		border-top: var(--border);
		padding-block: var(--space-8) var(--space-6);
	}

	.footer__grid {
		display: grid;
		gap: var(--space-6);
	}

	.footer__brand {
		display: grid;
		gap: var(--space-2);
		align-content: start;
	}

	.footer__wordmark {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		font-family: var(--font-display);
		font-weight: 700;
		color: var(--color-teal);
		text-decoration: none;
		min-height: var(--touch-target);
	}

	.footer__brand p {
		font-size: var(--text-caption);
		color: var(--color-charcoal);
		max-width: 44ch;
	}

	.footer__brand p:not(.footer__company) {
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.footer__company {
		color: var(--color-olive) !important;
	}

	.footer__col {
		display: grid;
		gap: var(--space-2);
		align-content: start;
		min-width: 0;
	}

	.footer__title {
		margin-bottom: var(--space-1);
	}

	.footer__col ul {
		display: grid;
		gap: var(--space-1);
	}

	.footer__col a {
		display: inline-flex;
		align-items: center;
		min-height: var(--touch-target);
		font-size: var(--text-caption);
	}

	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--touch-target);
		font-size: var(--text-caption);
	}

	.footer__legal a[aria-current='page'] {
		font-weight: 700;
		text-decoration: none;
	}

	.footer__draft {
		font-size: var(--text-mono);
		padding: 2px 10px;
		border: 1px solid var(--color-ochre);
		border-radius: var(--radius-pill);
		background: var(--tint-ochre-soft);
		color: var(--color-charcoal);
	}

	.footer__bottom {
		display: grid;
		gap: var(--space-2);
		margin-top: var(--space-8);
		padding-top: var(--space-5);
		border-top: var(--border);
	}

	.footer__disclaimer {
		max-width: 72ch;
		font-size: var(--text-caption);
		color: var(--color-olive);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.footer__copyright {
		font-size: var(--text-caption);
		color: var(--color-olive);
	}

	@media (min-width: 640px) {
		.footer__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-6);
		}
	}

	@media (min-width: 1024px) {
		.footer__grid {
			grid-template-columns: minmax(0, 5fr) repeat(3, minmax(0, 2fr));
			gap: var(--space-6);
		}
	}

	@media (min-width: 1200px) {
		.footer__grid {
			gap: var(--space-7);
		}
	}
</style>
