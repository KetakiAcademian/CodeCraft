import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Input } from '../components/Input';

describe('Input Component', () => {
  it('renders input label and placeholder correctly', () => {
    render(<Input label="Email Address" placeholder="enter your email" />);
    expect(screen.getByText('Email Address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('enter your email')).toBeInTheDocument();
  });

  it('handles user typing and triggers onChange handler', () => {
    const handleChange = vi.fn();
    render(<Input label="Username" onChange={handleChange} />);
    const inputEl = screen.getByRole('textbox');
    fireEvent.change(inputEl, { target: { value: 'john_doe' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('renders error message when error prop is provided', () => {
    render(<Input label="Password" error="Password is required" />);
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });
});
