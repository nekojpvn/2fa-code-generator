<script lang="ts">
	import { TOTP } from 'totp-generator';

	// Constants
	const TIME_STEP = 30;
	const VERIFY_DELAY = 1000; // Increased from 500ms to reduce unnecessary updates
	const COPIED_TO_CLIPBOARD_DELAY = 750;

	interface Props {
		secret: string;
	}

	let { secret }: Props = $props();
	let code: string = $state('-');
	let timeRemaining: number = $state(0);
	let copiedToClipboard = $state(false);
	let error: string | null = $state(null);

	// Memoized secret normalization to avoid repeated processing
	let normalizedSecret = $derived(secret ? secret.replace(/\s+/g, '') : '');

	// Calculate time remaining more efficiently
	function calculateTimeRemaining(): number {
		return Math.max(0, TIME_STEP - (Math.floor(Date.now() / 1000) % TIME_STEP));
	}

	// Generate code with error handling
	function generateCode(): void {
		if (!normalizedSecret) {
			code = '-';
			timeRemaining = 0;
			error = null;
			return;
		}

		try {
			code = TOTP.generate(normalizedSecret).otp;
			timeRemaining = calculateTimeRemaining();
			error = null;
		} catch (err) {
			error = 'Invalid secret format';
			code = '-';
			timeRemaining = 0;
		}
	}

	// Optimized copy function with better error handling
	async function copyCodeToClipboard(event: Event): Promise<void> {
		event.preventDefault();

		if (code === '-' || error) return;

		try {
			const element = event.currentTarget as HTMLElement;
			await navigator.clipboard.writeText(element.innerText);
			copiedToClipboard = true;

			// Use a more efficient timeout cleanup
			setTimeout(() => {
				copiedToClipboard = false;
			}, COPIED_TO_CLIPBOARD_DELAY);
		} catch (err) {
			console.error('Failed to copy to clipboard:', err);
		}
	}

	let timer: ReturnType<typeof setInterval> | undefined;

	// Optimized effect for timer management
	$effect(() => {
		if (!normalizedSecret) {
			if (timer) {
				clearInterval(timer);
				timer = undefined;
			}
			code = '-';
			timeRemaining = 0;
			return;
		}

		// Generate initial code
		generateCode();

		// Set up timer only if we have a valid secret
		if (!timer) {
			timer = setInterval(() => {
				generateCode();
			}, VERIFY_DELAY);
		}

		// Cleanup function
		return () => {
			if (timer) {
				clearInterval(timer);
				timer = undefined;
			}
		};
	});
</script>

<div class="code-container" class:visible={Boolean(normalizedSecret)}>
	{#if error}
		<div class="error-message" role="alert">
			{error}
		</div>
	{:else}
		<button
			type="button"
			aria-label="Copy 2FA code to clipboard"
			class="code"
			class:copied={copiedToClipboard}
			class:disabled={code === '-'}
			onclick={copyCodeToClipboard}
			tabindex={code === '-' ? -1 : 0}
			disabled={code === '-'}
		>
			{code}
		</button>
		<div class="copy-to-clipboard-message">
			{#if copiedToClipboard}
				Copied!
			{:else if code !== '-'}
				Click to copy
			{:else}
				Enter a secret to generate code
			{/if}
		</div>
		{#if timeRemaining > 0}
			<div class="code-countdown" class:visible={timeRemaining > 0}>
				<div class="code-countdown-bar-wrapper">
					<div
						class="code-countdown-bar"
						style:--percent-time-remaining={timeRemaining / TIME_STEP}
					></div>
				</div>
				<div class="code-countdown-count">{timeRemaining}</div>
			</div>
		{/if}
	{/if}
</div>
