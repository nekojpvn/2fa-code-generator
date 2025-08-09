import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import page from './routes/+page.svelte';

describe('2FA Code Generator functionality', () => {
	it('should load application with empty secret input', async () => {
		render(page);
		expect(
			await screen.findByRole('heading', { name: '2FA Code Generator', level: 1 })
		).toBeInTheDocument();
		expect(await screen.findByLabelText('Secret:')).toHaveValue('');
	});

	it('should populate the secret input', async () => {
		render(page);
		const secretInput = await screen.findByLabelText('Secret:');
		const secretValue = 'JR7AX4O5BF5OOE44';
		await userEvent.type(secretInput, secretValue);
		expect(secretInput).toHaveValue(secretValue);
	});

	it('should display the generated code after entering a secret', async () => {
		render(page);
		const secretInput = await screen.findByLabelText('Secret:');
		const secretValue = 'JR7AX4O5BF5OOE44';
		await userEvent.type(secretInput, secretValue);

		// Wait for the code to be generated
		expect(await screen.findByText(/^\d{6}$/)).toBeInTheDocument();
	});

	it('should have a code button when secret is entered', async () => {
		render(page);
		const secretInput = await screen.findByLabelText('Secret:');
		const secretValue = 'PEAVA3WN4ZMBYQUS';
		await userEvent.type(secretInput, secretValue);

		// Wait for any code to be generated (even if it's "-" initially)
		const codeButton = await screen.findByRole('button', { name: /2FA Code:/ });
		expect(codeButton).toBeInTheDocument();
	});

	it('should reveal the secret when toggle is enabled', async () => {
		render(page);
		const secretInput = await screen.findByLabelText('Secret:');
		const revealToggle = await screen.findByLabelText('Reveal secret?');

		await userEvent.click(revealToggle);
		expect(secretInput).toHaveAttribute('type', 'text');

		await userEvent.click(revealToggle);
		expect(secretInput).toHaveAttribute('type', 'password');
	});
});
