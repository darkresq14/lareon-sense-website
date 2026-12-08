<script lang="ts">
	// Stands in for a photograph until real photos exist. Sand box, 1px divider
	// border, a small radar motif and a mono label that says what goes there.
	let {
		label,
		ratio = '4 / 3',
		compact = false
	}: { label: string; ratio?: string; compact?: boolean } = $props();
</script>

<div class="photo" style="aspect-ratio: {ratio}" role="img" aria-label={label}>
	{#if !compact}
		<svg class="photo__rings" viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">
			<circle cx="40" cy="40" r="34" fill="none" stroke="#DED4C2" stroke-width="1.5" />
			<circle cx="40" cy="40" r="22" fill="none" stroke="#DED4C2" stroke-width="1.5" />
			<circle cx="40" cy="40" r="10" fill="none" stroke="#4E8A88" stroke-width="2" />
			<circle cx="40" cy="40" r="3" fill="#D39B38" />
			<path d="M40 40 L62 18" stroke="#4E8A88" stroke-width="2" stroke-linecap="round" />
		</svg>
	{/if}
	<span class="photo__label">
		{#each label.split(' · ') as part, i (part + i)}{#if i > 0}<span
					class="photo__sep"
					aria-hidden="true"
				>
					·
				</span>{/if}<span class="photo__part">{part}</span>{/each}
	</span>
</div>

<style>
	.photo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		width: 100%;
		height: 100%;
		background: var(--color-sand);
		border: var(--border);
		border-radius: var(--radius-card);
		padding: var(--space-4);
		text-align: center;
	}

	.photo__rings {
		flex: none;
	}

	.photo__label {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		line-height: 1.5;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-olive);
		max-width: 44ch;
	}
</style>
