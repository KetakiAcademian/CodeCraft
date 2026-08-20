import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Badge } from '../components/Badge';

describe('Badge Component', () => {
  it('renders badge text correctly', () => {
    render(<Badge>Easy</Badge>);
    expect(screen.getByText('Easy')).toBeInTheDocument();
  });

  it('applies correct styling for Easy difficulty badge', () => {
    render(<Badge variant="easy">Easy</Badge>);
    const badgeText = screen.getByText('Easy');
    expect(badgeText.parentElement.className).toContain('emerald');
  });

  it('applies correct styling for Hard difficulty badge', () => {
    render(<Badge variant="hard">Hard</Badge>);
    const badgeText = screen.getByText('Hard');
    expect(badgeText.parentElement.className).toContain('rose');
  });
});
