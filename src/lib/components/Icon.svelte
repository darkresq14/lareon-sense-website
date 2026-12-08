<script lang="ts">
	// Brand badge icon from the brand book (static/brand). Decorative by default.
	let {
		name,
		size = 48,
		class: klass = ''
	}: { name: string; size?: number; class?: string } = $props();
</script>

<img
	class={klass}
	src="/brand/icon-{name}.svg"
	width={size}
	height={size}
	alt=""
	aria-hidden="true"
	loading="lazy"
/>
