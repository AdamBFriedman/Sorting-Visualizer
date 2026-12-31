import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import SortingVisualizer from './SortingVisualizer';

let callback;
let cancelFrame;

beforeEach(() => {
  callback = undefined;
  cancelFrame = vi.fn();
  vi.stubGlobal('requestAnimationFrame', vi.fn((next) => {
    callback = next;
    return 123;
  }));
  vi.stubGlobal('cancelAnimationFrame', cancelFrame);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('validates the requested length without changing the array', () => {
  render(<SortingVisualizer />);
  const input = screen.getByLabelText('Enter a number to change length of array');
  fireEvent.change(input, { target: { value: '1001' } });
  fireEvent.click(screen.getByText('Enter'));
  expect(screen.getByRole('alert').textContent).toContain('between 1 and 1000');
  expect(screen.getByText('Current Array Length: 350')).toBeTruthy();

  fireEvent.change(input, { target: { value: '1' } });
  fireEvent.click(screen.getByText('Enter'));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Current Array Length: 1')).toBeTruthy();
  fireEvent.click(screen.getByText('Merge Sort'));
  expect(callback).toBeUndefined();
});

it('animates sorted values and stops the previous animation when reset', () => {
  const { container } = render(<SortingVisualizer />);
  const input = screen.getByLabelText('Enter a number to change length of array');
  fireEvent.change(input, { target: { value: '3' } });
  vi.spyOn(Math, 'random')
    .mockReturnValueOnce(0.9)
    .mockReturnValueOnce(0.1)
    .mockReturnValueOnce(0.5);
  fireEvent.click(screen.getByText('Enter'));
  fireEvent.click(screen.getByText('Merge Sort'));
  expect(screen.getByText('Merge Sort').disabled).toBe(true);

  act(() => callback(0));
  act(() => callback(1000));
  const heights = Array.from(container.querySelectorAll('.array-bar'), (bar) => Number.parseFloat(bar.style.height));
  [77, 368, 658].forEach((value, index) => {
    expect(heights[index]).toBeCloseTo((value / 730) * 100, 3);
  });
  expect(screen.getByText('Merge Sort').disabled).toBe(false);

  fireEvent.click(screen.getByText('Merge Sort'));
  fireEvent.click(screen.getByText('Generate New Array'));
  expect(cancelFrame).toHaveBeenCalledWith(123);
  expect(screen.getByText('Merge Sort').disabled).toBe(false);
  expect(container.querySelectorAll('.array-bar')).toHaveLength(3);
});
