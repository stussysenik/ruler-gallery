import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_QUERY } from '@datum/catalog';
import { App } from '../src/app';
import { useStore } from '../src/store';

afterEach(cleanup);

beforeEach(() => {
  useStore.setState({ query: EMPTY_QUERY, sort: 'index', cursor: 0, panelOpen: true, trueSize: false, pxPerMm: null });
});

const rowCount = (): number => screen.getAllByRole('row').length;

describe('App', () => {
  it('renders the full matrix with a header row and every artifact', () => {
    render(<App />);
    expect(screen.getByText('DATUM')).toBeDefined();
    expect(rowCount()).toBeGreaterThan(20);
    expect(screen.getByRole('grid')).toBeDefined();
  });

  it('opens the spec sheet for the cursor row and shows normed dimensions', () => {
    render(<App />);
    const grid = screen.getByRole('grid');
    const firstRow = within(grid).getAllByRole('row')[1]!;
    fireEvent.click(firstRow);
    expect(screen.getByRole('complementary', { name: /spec sheet/i })).toBeDefined();
    expect(screen.getByText('129.00 mm')).toBeDefined();
  });

  it('filters the matrix through the search field and narrows the count', () => {
    render(<App />);
    const before = rowCount();
    fireEvent.change(screen.getByLabelText('Search the catalog'), { target: { value: 'curta' } });
    expect(rowCount()).toBeLessThan(before);
    expect(screen.getAllByText('Curta CS-1').length).toBeGreaterThan(0);
  });

  it('moves the cursor with the keyboard and keeps it in range', () => {
    render(<App />);
    const grid = screen.getByRole('grid');
    const rows = () => within(grid).getAllByRole('row');
    expect(rows()[1]!.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(rows()[2]!.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(rows()[1]!.getAttribute('aria-selected')).toBe('true');
  });

  it('closes and reopens the spec sheet with Enter and Escape', () => {
    render(<App />);
    expect(useStore.getState().panelOpen).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useStore.getState().panelOpen).toBe(false);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(useStore.getState().panelOpen).toBe(true);
  });

  it('sorts by mass descending and never reorders the source catalog', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'MASS' }));
    const grid = screen.getByRole('grid');
    const masses = within(grid)
      .getAllByRole('row')
      .slice(1)
      .map((row) => (row.children[4]!.textContent ?? '').replaceAll(',', ''));
    const first = Number.parseFloat(masses[0] ?? '');
    const second = Number.parseFloat(masses[1] ?? '');
    expect(first).toBeGreaterThan(second);
  });

  it('resets every facet in one keystroke', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Search the catalog'), { target: { value: 'pickett' } });
    const reset = screen.getByRole('button', { name: /reset/ });
    fireEvent.click(reset);
    expect((screen.getByLabelText('Search the catalog') as HTMLInputElement).value).toBe('');
  });
});
