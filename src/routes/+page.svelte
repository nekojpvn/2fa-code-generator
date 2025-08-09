<script lang="ts">
	import '../styles/index.scss';
	import Code from './Code.svelte';
	import Field from './Field.svelte';
	import RevealSecretToggle from './RevealSecretToggle.svelte';
	import Secret from './Secret.svelte';

	// Manage application state at the page level
	let secret = $state('');
	let isSecretRevealed = $state(false);
	
	// Focus management
	let secretInput = $state<HTMLInputElement>();
	
	// Auto-focus the secret input on page load
	$effect(() => {
		if (secretInput) {
			secretInput.focus();
		}
	});
</script>

<svelte:head>
	<title>2FA Code Generator | Caleb Evans</title>
	<meta name="apple-mobile-web-app-title" content="2FA Code Gen" />
	<meta
		name="description"
		content="Have a handwritten 2FA secret and need to generate a 2FA code from it? This is a secure place to do just that!"
	/>
</svelte:head>

<main class="app">
	<header>
		<h1>2FA Code Generator</h1>
		<a class="author-link" href="https://calebevans.me/" aria-label="Visit Caleb Evans' website">
			<span class="by">by</span> Caleb Evans
		</a>
	</header>

	<section aria-labelledby="description-heading">
		<h2 id="description-heading" class="sr-only">About this tool</h2>
		<p>
			Have a handwritten 2FA secret and need to generate a 2FA code from it? This is a secure
			place to do just that!
		</p>
	</section>

	<section aria-labelledby="generator-heading">
		<h2 id="generator-heading" class="sr-only">2FA Code Generator</h2>
		<form aria-label="Generate 2FA code from secret">
			<Field id="secret">
				<Secret bind:value={secret} reveal={isSecretRevealed} bind:inputElement={secretInput} />
			</Field>
			<Field id="reveal">
				<RevealSecretToggle bind:enabled={isSecretRevealed} />
			</Field>
			<Field id="code">
				<Code {secret} />
			</Field>
		</form>
	</section>

	<footer>
		<p class="disclaimer">
			<strong>Disclaimer:</strong> Nothing you type here is sent or stored anywhere. The entire
			project is open-source, and you can
			<a href="https://github.com/caleb531/2fa-code-generator" target="_blank" rel="noopener"
				>browse the source code on GitHub</a
			>
			if you'd like to see how it works.
		</p>
	</footer>
</main>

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
	
	header {
		position: relative;
		text-align: center;
	}
	
	section + section {
		margin-top: 2rem;
	}
	
	footer {
		margin-top: 3rem;
	}
</style>
