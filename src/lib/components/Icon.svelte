<script lang="ts">
	import type { AssetPath } from '$app/types';
	import { asset, resolve } from '$app/paths';
	// Brand badge icon from the brand book (static/brand). Decorative by default.
	let {
		name,
		size = 48,
		class: klass = ''
	}: { name: string; size?: number; class?: string } = $props();
</script>

<img
	class={klass}
	src={asset(`brand/icon-${name}.svg` as AssetPath)}
	width={size}
	height={size}
	alt=""
	aria-hidden="true"
	loading="lazy"
/>
