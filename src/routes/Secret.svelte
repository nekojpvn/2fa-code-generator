<script lang="ts">
	interface Props {
		value: string;
		reveal?: boolean;
	}

	let { value = $bindable(), reveal = false }: Props = $props();

	// Debounced input handler for better performance
	let inputTimeout: ReturnType<typeof setTimeout> | undefined;

	function updateValue(event: Event & { currentTarget: HTMLInputElement }) {
		const newValue = event.currentTarget.value;

		// Clear existing timeout
		if (inputTimeout) {
			clearTimeout(inputTimeout);
		}

		// Debounce the update to avoid excessive re-renders
		inputTimeout = setTimeout(() => {
			value = newValue;
		}, 100);
	}

	// Cleanup timeout when component unmounts
	$effect(() => {
		return () => {
			if (inputTimeout) {
				clearTimeout(inputTimeout);
			}
		};
	});
</script>

<label for="secret">Secret:</label>
<input
	id="secret"
	class="secret"
	type={reveal ? 'text' : 'password'}
	placeholder="Your 2FA secret"
	{value}
	oninput={updateValue}
	autocomplete="off"
	spellcheck="false"
	aria-describedby="secret-help"
/>
<div id="secret-help" class="help-text">
	Enter your 2FA secret (spaces and formatting will be automatically removed)
</div>
