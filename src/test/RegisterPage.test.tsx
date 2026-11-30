import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { RegisterPage } from '@/pages/Register/RegisterPage';
import { AuthProvider } from '@/context/AuthContext';
import { authService } from '@/services/authService';

vi.mock('@/services/authService', () => ({
  authService: {
    getCurrentUser: vi.fn().mockRejectedValue({ status: 401 }),
    register: vi.fn(),
  },
}));

vi.mock('@/services/apiClient', () => ({
  apiClient: {
    getCsrfToken: vi.fn().mockResolvedValue('mock-csrf-token'),
  },
}));

const renderRegisterPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <RegisterPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('RegisterPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders registration inputs and submit button', async () => {
    renderRegisterPage();

    expect(await screen.findByRole('heading', { name: /welcome to siya vastra/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account|sign up/i })).toBeInTheDocument();
  });

  it('validates invalid fields before calling register API', async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await user.type(await screen.findByLabelText(/email address/i), 'invalid-email');
    await user.type(screen.getByLabelText(/^password/i), '123');
    await user.click(screen.getByRole('button', { name: /create account|sign up/i }));

    expect(await screen.findByText(/username is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/at least 6 characters/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('submits normalized registration payload to register API', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.register).mockResolvedValue({
      id: 2,
      username: 'meera',
      email: 'meera@example.com',
      role: 'CUSTOMER',
    });

    renderRegisterPage();

    await user.type(await screen.findByLabelText(/^username/i), 'meera');
    await user.type(screen.getByLabelText(/email address/i), 'Meera@Example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Silk@2026');
    await user.click(screen.getByRole('button', { name: /create account|sign up/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        username: 'meera',
        email: 'meera@example.com',
        password: 'Silk@2026',
      });
    });
  });

  it('displays backend error message on registration conflict', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.register).mockRejectedValue({
      status: 409,
      message: 'Email address is already registered',
    });

    renderRegisterPage();

    await user.type(await screen.findByLabelText(/^username/i), 'alice');
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Secret@123');
    await user.click(screen.getByRole('button', { name: /create account|sign up/i }));

    expect(await screen.findByText(/already registered/i)).toBeInTheDocument();
  });
});
