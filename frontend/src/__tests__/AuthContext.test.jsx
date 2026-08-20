import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from '../context/AuthContext';
import * as services from '../services';

// Mock service API calls
vi.mock('../services', () => ({
  getMeApi: vi.fn(),
  loginApi: vi.fn(),
  registerApi: vi.fn(),
  getUserProgressApi: vi.fn(),
}));

function TestConsumer() {
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'Authenticated' : 'Logged Out'}</span>
      <span data-testid="user-name">{user ? user.name : 'No User'}</span>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('provides default logged out state when no token is saved', async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('Logged Out');
    expect(screen.getByTestId('user-name')).toHaveTextContent('No User');
  });

  it('logs out user and removes token from localStorage when logout is clicked', async () => {
    localStorage.setItem('token', 'fake-jwt-token');
    services.getMeApi.mockResolvedValueOnce({
      user: { id: '123', name: 'Alice', email: 'alice@example.com' },
    });
    services.getUserProgressApi.mockResolvedValueOnce({
      success: true,
      progress: { currentStreak: 3, longestStreak: 5 },
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // Wait for verifyExistingSession
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Alice');

    // Click logout
    act(() => {
      screen.getByText('Logout').click();
    });

    expect(screen.getByTestId('auth-status')).toHaveTextContent('Logged Out');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
