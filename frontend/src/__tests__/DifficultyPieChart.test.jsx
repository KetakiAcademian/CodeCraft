import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { DifficultyPieChart } from '../components/DifficultyPieChart';

describe('DifficultyPieChart Component', () => {
  it('renders correctly with given solved question counts', () => {
    render(<DifficultyPieChart easy={12} medium={18} hard={0} />);

    // Check center total questions text
    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getByText('Questions')).toBeInTheDocument();

    // Check legend items for Easy, Medium, Hard
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('Easy')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Hard')).toBeInTheDocument();
  });

  it('handles default zero values gracefully', () => {
    render(<DifficultyPieChart />);

    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBeGreaterThan(0);
    expect(screen.getByText('Questions')).toBeInTheDocument();
  });
});
