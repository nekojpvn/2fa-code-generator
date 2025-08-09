<script lang="ts">
	
	interface Props {
		value: string;
		// Whether or not the actual secret is shown within the input
		reveal?: boolean;
		// Input element binding for focus management
		inputElement?: HTMLInputElement;
	}

	let { value = $bindable(), reveal = false, inputElement = $bindable() }: Props = $props();

	// Debounce timer for input updates
	let debounceTimer: ReturnType<typeof setTimeout>;
	
	// Svelte prohibits us from binding to the input's `value` attribute
	// directly because the input type is not static (see
	// <https://stackoverflow.com/a/57393751/560642>); to fix this, we can
	// simply listen for the input's `input` event and update the variable
	// accordingly
	function updateValue(event: Event & { currentTarget: HTMLInputElement }) {
		const newValue = event.currentTarget.value;
		
		// Clear previous timeout to prevent rapid updates
		clearTimeout(debounceTimer);
		
		// Debounce the update for better performance
		debounceTimer = setTimeout(() => {
			value = newValue;
		}, 100);
	}
	
	// Cleanup on component unmount
	$effect(() => {
		return () => {
			clearTimeout(debounceTimer);
		};
	});
</script>

<label for="secret">Secret:</label>
<input
	bind:this={inputElement}
	id="secret"
	class="secret"
	type={reveal ? 'text' : 'password'}
	placeholder="Your 2FA secret"
	{value}
	oninput={updateValue}
	autocomplete="off"
	autocapitalize="off"
	spellcheck="false"
	aria-label="Enter your 2FA secret key"
	aria-describedby="secret-help"
	required
/>
<div id="secret-help" class="sr-only">
	Enter your Two-Factor Authentication secret key to generate a code
</div>

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}
	
	label {
		display: block;
		margin-bottom: 4px;
		font-weight: 500;
	}
	
	input {
		width: 100%;
		font-family: monospace;
		letter-spacing: 1px;
	}
	
	input:focus {
		outline: 2px solid var(--color-blue, #007bff);
		outline-offset: 2px;
	}
</style>
