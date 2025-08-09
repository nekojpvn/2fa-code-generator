<script lang="ts">
	import { generateTOTP } from '../lib/totp';

	// The number of seconds a 2FA code will last before we must generate a new
	// code
	const TIME_STEP = 30;
	// The number of milliseconds to wait before re-rendering the countdown or
	// checking if the code is still valid
	const VERIFY_DELAY = 250; // Reduced from 500ms for smoother countdown
	// The number of milliseconds to display the "Copied!" message after copying the code to the clipboard
	const COPIED_TO_CLIPBOARD_DELAY = 750;

	interface Props {
		secret: string;
	}

	let { secret }: Props = $props();
	let code: string = $state('-');
	let timeRemaining: number | undefined = $state();
	let copiedToClipboard = $state(false);
	let lastGeneratedTime = $state(0);
	let normalizedSecret = $state('');

	// The event handler to copy the contents of the clicked element (i.e. the
	// 2FA code) to the clipboard
	async function copyCodeToClipboard(event: Event) {
		event.preventDefault();
		const element = event.currentTarget as HTMLElement;
		await navigator.clipboard.writeText(element.innerText);
		copiedToClipboard = true;
		setTimeout(() => {
			copiedToClipboard = false;
		}, COPIED_TO_CLIPBOARD_DELAY);
	}

	// Calculate the number of seconds remaining before the 2FA code expires
	function calculateTimeRemaining() {
		return TIME_STEP - ((Date.now() / 1000) % TIME_STEP);
	}

	// Get the current time step for TOTP generation
	function getCurrentTimeStep() {
		return Math.floor(Date.now() / 1000 / TIME_STEP);
	}

	// Normalize the supplied TOTP secret by removing any whitespace; the TOTP
	// generatation library was throwing an error any time the secret contained
	// whitespace, so by stripping all whitespace from the secret as a
	// preliminary step, we effectively prevent that error from ever occurring
	function normalizeSecret(secret: string) {
		return String(secret).replace(/\s+/g, '');
	}

	// Generate the 2FA code corresponding to the given TOTP secret and the
	// current time; also recompute the number of seconds remaining before the
	// code expires
	async function generateCode(secret: string) {
		if (!secret) {
			code = '-';
			timeRemaining = undefined;
			return;
		}

		const currentTimeStep = getCurrentTimeStep();
		
		// Only regenerate code if we're in a new time step to avoid unnecessary calculations
		if (currentTimeStep !== lastGeneratedTime || normalizedSecret !== normalizeSecret(secret)) {
			normalizedSecret = normalizeSecret(secret);
			try {
				code = await generateTOTP(normalizedSecret, TIME_STEP, 6);
				lastGeneratedTime = currentTimeStep;
			} catch (error) {
				code = 'ERROR';
				console.warn('Failed to generate TOTP code:', error);
			}
		}
		
		timeRemaining = calculateTimeRemaining();
	}

	// Update countdown without regenerating code
	function updateCountdown() {
		if (secret) {
			timeRemaining = calculateTimeRemaining();
		}
	}

	let timer: ReturnType<typeof setInterval>;

	// Re-render the countdown on a regular interval, but only regenerate code when necessary
	$effect(() => {
		if (secret) {
			generateCode(secret); // Initial generation
			
			timer = setInterval(async () => {
				const currentTimeStep = getCurrentTimeStep();
				if (currentTimeStep !== lastGeneratedTime) {
					// Time step changed, regenerate code
					await generateCode(secret);
				} else {
					// Just update countdown
					updateCountdown();
				}
			}, VERIFY_DELAY);
		} else {
			clearInterval(timer);
			code = '-';
			timeRemaining = undefined;
		}
		
		return () => {
			// Cancel the internal timer when the component is unmounted
			clearInterval(timer);
		};
	});

	// Immediately regenerate code whenever secret changes
	$effect(() => {
		if (secret !== normalizedSecret) {
			generateCode(secret);
		}
	});
</script>

<div class="code-container" class:visible={Boolean(secret)}>
	<button
		type="button"
		aria-label={`2FA Code: ${code}. Click to copy to clipboard.`}
		aria-describedby="copy-message countdown-info"
		class="code"
		class:copied={copiedToClipboard}
		onclick={copyCodeToClipboard}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				copyCodeToClipboard(e);
			}
		}}
		tabindex="0"
		disabled={!secret || code === 'ERROR'}
	>
		{code}
	</button>
	<div 
		id="copy-message" 
		class="copy-to-clipboard-message"
		role="status"
		aria-live="polite"
		aria-atomic="true"
	>
		{#if copiedToClipboard}
			Copied!
		{:else}
			Click to copy
		{/if}
	</div>
	<div 
		id="countdown-info"
		class="code-countdown" 
		class:visible={timeRemaining !== undefined}
		role="timer"
		aria-label={`Code expires in ${Math.ceil(timeRemaining || 0)} seconds`}
	>
		<div class="code-countdown-bar-wrapper" aria-hidden="true">
			{#if timeRemaining}
				<div
					class="code-countdown-bar"
					style:--percent-time-remaining={Math.ceil(timeRemaining || 0) / TIME_STEP}
				></div>
			{:else}
				<div class="code-countdown-bar"></div>
			{/if}
		</div>
		<div 
			class="code-countdown-count"
			aria-label={`${Math.ceil(timeRemaining || 0)} seconds remaining`}
		>
			{Math.ceil(timeRemaining || 0)}
		</div>
	</div>
</div>
