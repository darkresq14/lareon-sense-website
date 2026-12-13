<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Language, LegalCopy, LegalDocument } from '#lib/i18n';
	import { legalDocIds } from '#lib/i18n';
	import LegalInline from './LegalInline.svelte';

	let { lang, legal, doc }: { lang: Language; legal: LegalCopy; doc: LegalDocument } = $props();
</script>

<article class="legal">
	<div class="container legal__inner">
		<div class="legal__topbar">
			<a class="legal__back" href={resolve('/[lang]', { lang }) + '/'}>
				<svg
					width="18"
					height="18"
					viewBox="0 0 20 20"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M12.5 15l-5-5 5-5" />
				</svg>
				<span>{legal.backToHome}</span>
			</a>

			<nav class="legal__tabs" aria-label={legal.navLabel}>
				{#each legalDocIds as id (id)}
					{@const item = legal.docs[id]}
					<a
						class="legal__tab"
						href={resolve('/[lang]/[doc]', { lang, doc: id }) + '/'}
						aria-current={id === doc.id ? 'page' : undefined}
					>
						{item.title}
					</a>
				{/each}
			</nav>
		</div>

		<header class="legal__header">
			<h1>{doc.title}</h1>
			<p class="legal__updated">
				{doc.updatedLabel}: <LegalInline text={doc.updatedValue} todoHint={legal.todoHint} />
			</p>
			{#if legal.translationNote}
				<p class="legal__lang-note">{legal.translationNote}</p>
			{/if}
		</header>

		{#if doc.pendingItems.length > 0 && doc.draftBadge && doc.draftTitle && doc.draftIntro}
			<aside class="legal__notice" aria-labelledby="legal-notice-title">
				<div class="legal__notice-head">
					<span class="mono legal__notice-badge">{doc.draftBadge}</span>
					<h2 id="legal-notice-title" class="legal__notice-title">{doc.draftTitle}</h2>
				</div>
				<p class="legal__notice-intro">{doc.draftIntro}</p>
				<ul class="legal__notice-list">
					{#each doc.pendingItems as item (item)}
						<li>
							<LegalInline text={item} todoHint={legal.todoHint} />
						</li>
					{/each}
				</ul>
			</aside>
		{/if}

		<div class="card legal__sheet">
			{#each doc.sections as section (section.id)}
				<section class="legal__section" id={section.id} aria-labelledby="sec-{section.id}">
					<h2 id="sec-{section.id}">{section.heading}</h2>

					{#each section.blocks as block, blockIndex (blockIndex)}
						{#if block.kind === 'paragraph'}
							<p class="legal__p">
								<LegalInline text={block.text} todoHint={legal.todoHint} />
							</p>
						{:else if block.kind === 'list'}
							<ul class="legal__list">
								{#each block.items as item, itemIndex (itemIndex)}
									<li>
										{#if item.lead}
											<strong>{item.lead}</strong>{' '}
										{/if}
										<LegalInline text={item.text} todoHint={legal.todoHint} />
									</li>
								{/each}
							</ul>
						{:else if block.kind === 'table'}
							<div class="legal__table-wrap" role="region" aria-label={section.heading}>
								<table class="legal__table">
									<thead>
										<tr>
											{#each block.headers as header (header)}
												<th scope="col">{header}</th>
											{/each}
										</tr>
									</thead>
									<tbody>
										{#each block.rows as row, rowIndex (rowIndex)}
											<tr>
												{#each row as cell, cellIndex (cellIndex)}
													<td>
														<LegalInline text={cell} todoHint={legal.todoHint} />
													</td>
												{/each}
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					{/each}
				</section>
			{/each}
		</div>
	</div>
</article>

<style>
	.legal {
		padding-block: var(--space-7) var(--space-9);
	}

	.legal__inner {
		display: grid;
		gap: var(--space-6);
	}

	.legal__topbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3) var(--space-5);
	}

	.legal__back {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--touch-target);
		font-weight: 500;
		font-size: var(--text-caption);
		color: var(--color-teal);
	}

	.legal__tabs {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.legal__tab {
		display: inline-flex;
		align-items: center;
		min-height: var(--touch-target);
		padding: 0 var(--space-4);
		border-radius: var(--radius-pill);
		border: var(--border);
		background: var(--color-alabaster);
		color: var(--color-charcoal);
		font-size: var(--text-caption);
		font-weight: 500;
		text-decoration: none;
	}

	.legal__tab:hover:not([aria-current='page']) {
		background: var(--color-sand);
		color: var(--color-teal);
	}

	.legal__tab[aria-current='page'] {
		background: var(--color-teal);
		border-color: var(--color-teal);
		color: var(--color-alabaster);
		font-weight: 700;
	}

	.legal__header {
		display: grid;
		gap: var(--space-3);
	}

	.legal__updated {
		font-size: var(--text-caption);
		color: var(--color-olive);
	}

	.legal__lang-note {
		max-width: 74ch;
		font-size: var(--text-caption);
		color: var(--color-olive);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-control);
		background: var(--color-sand);
		border: var(--border);
	}

	.legal__notice {
		display: grid;
		gap: var(--space-3);
		background: var(--tint-ochre-soft);
		border: 1.5px dashed var(--color-ochre);
		border-left: 4px solid var(--color-terracotta);
		border-radius: var(--radius-card);
		padding: var(--space-5);
	}

	.legal__notice-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	.legal__notice-badge {
		display: inline-flex;
		align-items: center;
		padding: 2px 12px;
		border-radius: var(--radius-pill);
		background: var(--tint-terracotta);
		color: var(--tint-terracotta-ink);
		font-weight: 700;
	}

	.legal__notice-title {
		font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
		line-height: 1.3;
		color: var(--color-charcoal);
	}

	.legal__notice-intro {
		max-width: 74ch;
		font-size: var(--text-caption);
		color: var(--color-charcoal);
	}

	.legal__notice-list {
		list-style: disc;
		padding-left: 1.35em;
		display: grid;
		gap: var(--space-2);
		max-width: 74ch;
		font-size: var(--text-caption);
		color: var(--color-charcoal);
	}

	.legal__sheet {
		padding: var(--space-6);
		display: grid;
		gap: var(--space-6);
	}

	.legal__section {
		display: grid;
		gap: var(--space-4);
	}

	.legal__section + .legal__section {
		padding-top: var(--space-6);
		border-top: var(--border);
	}

	.legal__section h2 {
		font-size: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
		line-height: 1.3;
	}

	.legal__p,
	.legal__list {
		max-width: 74ch;
	}

	.legal__list {
		list-style: disc;
		padding-left: 1.35em;
		display: grid;
		gap: var(--space-3);
	}

	.legal__table-wrap {
		max-width: 100%;
		overflow-x: auto;
		border: var(--border);
		border-radius: var(--radius-control);
		background: var(--color-cream);
	}

	.legal__table {
		width: 100%;
		min-width: 660px;
		border-collapse: collapse;
		font-size: var(--text-caption);
		text-align: left;
	}

	.legal__table th,
	.legal__table td {
		padding: var(--space-3) var(--space-4);
		border-bottom: var(--border);
		vertical-align: top;
	}

	.legal__table th + th,
	.legal__table td + td {
		border-left: var(--border);
	}

	.legal__table thead th {
		background: var(--color-sand);
		color: var(--color-teal);
		font-family: var(--font-display);
		font-weight: 700;
	}

	.legal__table tbody tr:last-child td {
		border-bottom: 0;
	}

	@media (min-width: 760px) {
		.legal {
			padding-block: var(--space-8) var(--space-10);
		}

		.legal__notice,
		.legal__sheet {
			padding: var(--space-7);
		}
	}
</style>
