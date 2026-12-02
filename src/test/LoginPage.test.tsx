import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { LoginPage } from '@/pages/Login/LoginPage';
import { AuthProvider } from '@/context/AuthContext';
import { authService } from '@/services/authService';

vi.mock('@/services/authService', () => ({
  authService: {
    getCurrentUser: vi.fn().mockRejectedValue({ status: 401 }),
    login: vi.fn(),
    googleLogin: vi.fn(),
    getGoogleClientId: vi.fn().mockResolvedValue(''),
    logout: vi.fn(),
  },
}));

vi.mock('@/services/apiClient', () => ({
  apiClient: {
    getCsrfToken: vi.fn().mockResolvedValue('mock-csrf-token'),
  },
}));

const renderLoginPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('LoginPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form elements', async () => {
    renderLoginPage();

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username, email, or id/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /forgot password\?/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign up here/i })).toBeInTheDocument();
  });

  it('shows validation error when submitting empty form', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const submitBtn = await screen.findByRole('button', { name: /^sign in$/i });
    await user.click(submitBtn);

    expect(await screen.findByText(/username is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('calls login API with credentials on valid submission', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockResolvedValue({
      id: 1,
      username: 'alice',
      email: 'alice@example.com',
      role: 'CUSTOMER',
    });

    renderLoginPage();

    await user.type(await screen.findByLabelText(/username, email, or id/i), 'alice');
    await user.type(screen.getByLabelText(/^password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        username: 'alice',
        password: 'password123',
      });
    });
  });

  it('displays server error when backend rejects credentials', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockRejectedValue({
      status: 401,
      message: 'Invalid username or password',
    });

    renderLoginPage();

    await user.type(await screen.findByLabelText(/username, email, or id/i), 'alice');
    await user.type(screen.getByLabelText(/^password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText(/invalid username or password/i)).toBeInTheDocument();
  });
});
