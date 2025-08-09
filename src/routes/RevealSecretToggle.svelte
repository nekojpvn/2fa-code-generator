<script lang="ts">
	
	interface Props {
		// Whether the secret is currently revealed
		enabled: boolean;
	}

	let { enabled = $bindable() }: Props = $props();
</script>

<label for="reveal" class="reveal-label">
	<input 
		type="checkbox" 
		id="reveal" 
		bind:checked={enabled}
		aria-describedby="reveal-description"
		role="switch"
		aria-checked={enabled}
	/>
	<span>Reveal secret?</span>
</label>
<div id="reveal-description" class="sr-only">
	Toggle to {enabled ? 'hide' : 'show'} your 2FA secret in plain text
</div>

<style>
	.reveal-label {
		display: flex;
		align-items: center;
		gap: 8px;
		cursor: pointer;
		user-select: none;
	}
	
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
	
	input[type="checkbox"] {
		cursor: pointer;
		accent-color: var(--color-blue, #007bff);
	}
	
	input[type="checkbox"]:focus {
		outline: 2px solid var(--color-blue, #007bff);
		outline-offset: 2px;
	}
</style>
