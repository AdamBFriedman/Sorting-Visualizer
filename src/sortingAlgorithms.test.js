import { describe, expect, it } from 'vitest';
import { getMergeSortAnimations } from './sortingAlgorithms';

describe('getMergeSortAnimations', () => {
  it('sorts through its animations without mutating the input', () => {
    const input = [5, 1, 3, 1, 2];
    const result = input.slice();
    const animations = getMergeSortAnimations(input);

    animations.forEach(([index, value], step) => {
      if (step % 3 === 2) result[index] = value;
    });

    expect(result).toEqual([1, 1, 2, 3, 5]);
    expect(input).toEqual([5, 1, 3, 1, 2]);
  });

  it('returns no animations for an empty or single-element array', () => {
    expect(getMergeSortAnimations([])).toEqual([]);
    expect(getMergeSortAnimations([5])).toEqual([]);
  });
});
