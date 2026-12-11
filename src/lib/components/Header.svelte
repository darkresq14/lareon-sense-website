<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import { sectionIds } from '#lib/i18n';
	import type { Dictionary, Language, LegalDocId } from '#lib/i18n';
	import LanguageSwitch from './LanguageSwitch.svelte';

	let {
		lang,
		t,
		currentLegal,
		children
	}: { lang: Language; t: Dictionary; currentLegal?: LegalDocId; children: Snippet } = $props();

	const navItems = $derived([
		{ id: sectionIds.home, label: t.nav.home },
		{ id: sectionIds.care, label: t.nav.care },
		{ id: sectionIds.how, label: t.nav.how },
		{ id: sectionIds.who, label: t.nav.who }
	]);
	const talkHref = $derived(resolve('/[lang]', { lang }) + '/#' + sectionIds.contact);

	let menuOpen = $state(false);
	let menuButton: HTMLButtonElement | undefined = $state();

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	function onMenuKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
			menuButton?.focus();
		}
	}
</script>

<svelte:window onkeydown={onMenuKeydown} />

<a class="skip-link" href="#main">{t.skipLink}</a>

<header class="header">
	<div class="container header__row">
		<a class="brand" href={resolve('/[lang]', { lang }) + '/'}>
			<img src={asset('brand/lareon-sense-logo.svg')} width="36" height="36" alt="" />
			<span>Lareon Sense</span>
		</a>

		<nav class="nav" aria-label={t.nav.mainLabel}>
			<ul class="nav__list">
				{#each navItems as item (item.id)}
					<li>
						<a class="nav__link" href={resolve('/[lang]', { lang }) + '/#' + item.id}>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="header__actions">
			<LanguageSwitch {lang} label={t.meta.langSwitchLabel} {currentLegal} />
			<a class="button button--primary header__cta" href={talkHref}>{t.nav.talk}</a>
			<button
				type="button"
				class="menu-button"
				bind:this={menuButton}
				aria-expanded={menuOpen}
				aria-controls="site-menu"
				onclick={toggleMenu}
			>
				<span class="sr-only">{menuOpen ? t.nav.menuClose : t.nav.menuOpen}</span>
				<svg
					width="24"
					height="24"
					viewBox="0 0 24 24"
					aria-hidden="true"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
				>
					{#if menuOpen}
						<path d="M6 6l12 12M18 6L6 18" />
					{:else}
						<path d="M4 7h16M4 12h16M4 17h16" />
					{/if}
				</svg>
			</button>
		</div>
	</div>

	<div id="site-menu" class="menu" hidden={!menuOpen}>
		<nav aria-label={t.nav.mainLabel}>
			<ul>
				{#each navItems as item (item.id)}
					<li>
						<a href={resolve('/[lang]', { lang }) + '/#' + item.id} onclick={closeMenu}>
							{item.label}
						</a>
					</li>
				{/each}
				<li>
					<a class="button button--primary" href={talkHref} onclick={closeMenu}>{t.nav.talk}</a>
				</li>
			</ul>
		</nav>
	</div>
</header>

{@render children()}

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 50;
		background: var(--color-alabaster);
		border-bottom: var(--border);
	}

	.header__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		height: var(--header-height);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.125rem;
		color: var(--color-teal);
		text-decoration: none;
		min-width: 44px;
		min-height: var(--touch-target);
		white-space: nowrap;
		flex: none;
	}

	.brand img {
		flex: none;
	}

	.nav,
	.header__cta,
	.menu-button {
		display: none;
	}

	.header__actions {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		flex: none;
	}

	.menu {
		border-top: var(--border);
		background: var(--color-alabaster);
	}

	.menu ul {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-3) var(--gutter) var(--space-5);
	}

	.menu a:not(.button) {
		display: flex;
		align-items: center;
		min-height: var(--touch-target);
		padding: 0 var(--space-3);
		border-radius: var(--radius-control);
		color: var(--color-teal);
		font-family: var(--font-display);
		font-weight: 700;
		text-decoration: none;
	}

	.menu a:not(.button):hover {
		background: var(--color-sand);
	}

	.menu .button {
		margin-top: var(--space-3);
	}

	.menu-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--touch-target);
		height: var(--touch-target);
		border: var(--border);
		border-radius: var(--radius-control);
		background: var(--color-alabaster);
		color: var(--color-teal);
		cursor: pointer;
	}

	@media (min-width: 1120px) {
		.header__row {
			height: var(--header-height-desktop);
		}

		:root {
			scroll-padding-top: calc(var(--header-height-desktop) + 16px);
		}

		.nav {
			display: block;
		}

		.header__cta {
			display: inline-flex;
			white-space: nowrap;
			text-align: center;
		}

		.menu-button,
		.menu {
			display: none !important;
		}

		.nav__list {
			display: flex;
			gap: var(--space-2);
		}

		.nav__link {
			display: inline-flex;
			align-items: center;
			min-height: var(--touch-target);
			padding: 0 var(--space-3);
			border-radius: var(--radius-control);
			color: var(--color-charcoal);
			text-decoration: none;
			white-space: nowrap;
		}

		.nav__link:hover {
			background: var(--color-sand);
			color: var(--color-teal);
		}
	}

	@media (max-width: 1199px) {
		.header__cta {
			padding-inline: var(--space-4);
			white-space: nowrap;
		}

		.nav__link {
			padding: 0 var(--space-2);
			font-size: 1rem;
		}
	}

	@media (max-width: 359px) {
		.brand span {
			display: none;
		}
	}
</style>
