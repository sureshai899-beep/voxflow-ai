import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '../../hooks/useDebounce';

describe('useDebounce', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('returns the initial value immediately', () => {
        const { result } = renderHook(() => useDebounce('hello', 300));
        expect(result.current).toBe('hello');
    });

    it('does not update value before delay has elapsed', () => {
        let value = 'initial';
        const { result, rerender } = renderHook(() => useDebounce(value, 300));

        // Change the value
        value = 'updated';
        rerender();

        // Advance time partially — still old value
        act(() => { vi.advanceTimersByTime(200); });
        expect(result.current).toBe('initial');
    });

    it('updates the value after the delay has elapsed', () => {
        let value = 'initial';
        const { result, rerender } = renderHook(() => useDebounce(value, 300));

        value = 'updated';
        rerender();

        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBe('updated');
    });

    it('resets the timer on rapid consecutive changes', () => {
        let value = 'a';
        const { result, rerender } = renderHook(() => useDebounce(value, 300));

        // Rapid changes
        value = 'b';
        rerender();
        act(() => { vi.advanceTimersByTime(100); });

        value = 'c';
        rerender();
        act(() => { vi.advanceTimersByTime(100); });

        // Only 200ms since last change — not debounced yet
        expect(result.current).toBe('a');

        // Now advance past the full delay
        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBe('c');
    });

    it('works correctly with numeric values', () => {
        let value = 0;
        const { result, rerender } = renderHook(() => useDebounce(value, 200));

        value = 42;
        rerender();
        act(() => { vi.advanceTimersByTime(200); });
        expect(result.current).toBe(42);
    });

    it('works correctly with object values', () => {
        let value = { name: 'Alice' };
        const { result, rerender } = renderHook(() => useDebounce(value, 100));

        const updated = { name: 'Bob' };
        value = updated;
        rerender();
        act(() => { vi.advanceTimersByTime(100); });
        expect(result.current).toEqual({ name: 'Bob' });
    });

    it('clears the timer on unmount', () => {
        const setTimeoutSpy = vi.spyOn(global, 'clearTimeout');
        const { unmount } = renderHook(() => useDebounce('value', 500));
        unmount();
        expect(setTimeoutSpy).toHaveBeenCalled();
    });
});
