<script lang="ts">
	import { tokenizeLegalText } from '#lib/i18n';

	let { text, todoHint }: { text: string; todoHint: string } = $props();

	const segments = $derived(tokenizeLegalText(text));
</script>

{#each segments as seg, index (index)}
	{#if seg.kind === 'todo'}
		<mark class="legal-todo" title={todoHint}>{seg.value}</mark>
	{:else if seg.kind === 'email'}
		<a href="mailto:{seg.value}">{seg.value}</a>
	{:else if seg.kind === 'url'}
		<a href={seg.href} target="_blank" rel="noopener noreferrer">{seg.value}</a>
	{:else}
		{seg.value}
	{/if}
{/each}

<style>
	.legal-todo {
		background: var(--tint-ochre);
		color: var(--tint-terracotta-ink);
		border: 1.5px dashed var(--color-terracotta);
		border-radius: 6px;
		padding: 1px 6px;
		font-family: var(--font-mono);
		font-size: 0.875em;
		font-weight: 600;
		line-height: 1.4;
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
	}
</style>
