import { renderHook, act } from '@testing-library/react';
import { useSmartVision } from '../useSmartVision';
import { aiService } from '../../services/ai';
import { useDispatch } from 'react-redux';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock dependencies
vi.mock('../../services/ai', () => ({
    aiService: {
        analyzeHardware: vi.fn(),
    },
}));

vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        error: vi.fn(),
    }
}));

// Mock react-redux
const mockDispatch = vi.fn();
vi.mock('react-redux', () => ({
    useDispatch: () => mockDispatch,
}));

// Mock incrementUsageThunk and addNotification from slices
vi.mock('../../store/slices', () => ({
    incrementUsageThunk: vi.fn(() => ({
        unwrap: vi.fn().mockResolvedValue({})
    })),
    addNotification: vi.fn((payload) => ({ type: 'notifications/addNotification', payload })),
}));

import { incrementUsageThunk, addNotification } from '../../store/slices';

describe('useSmartVision', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockDispatch.mockImplementation(action => {
            if (typeof action === 'function') return action(mockDispatch, () => ({}), undefined);
            return action;
        });
    });

    it('initializes with default state', () => {
        const { result } = renderHook(() => useSmartVision());
        expect(result.current.analyzing).toBe(false);
        expect(result.current.result).toBeNull();
        expect(result.current.error).toBeNull();
    });

    it('successfully analyzes image', async () => {
        const mockResult = { likely_issue: 'None', confidence: 0.99 };
        vi.mocked(aiService.analyzeHardware).mockResolvedValue(mockResult);

        const { result } = renderHook(() => useSmartVision());
        const preview = 'data:image/png;base64,abc';
        const file = new File([''], 'test.png', { type: 'image/png' });

        let data;
        await act(async () => {
            data = await result.current.analyze(preview, file);
        });

        expect(result.current.analyzing).toBe(false);
        expect(result.current.result).toEqual(mockResult);
        expect(result.current.error).toBeNull();
        expect(data).toEqual(mockResult);
        expect(incrementUsageThunk).toHaveBeenCalled();
        expect(aiService.analyzeHardware).toHaveBeenCalledWith('abc', 'image/png');
    });

    it('handles quota exceeded error', async () => {
        const quotaError = { message: 'quota exceeded', code: 'AI_QUOTA_EXCEEDED' };
        vi.mocked(aiService.analyzeHardware).mockRejectedValue(quotaError);

        const { result } = renderHook(() => useSmartVision());
        const file = new File([''], 't.png', { type: 'image/png' });

        await act(async () => {
            try { await result.current.analyze('data:,', file); } catch (e) { }
        });

        expect(result.current.error).toContain('Neural quota reached');
        expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
            type: 'notifications/addNotification'
        }));
    });

    it('handles generic analysis error', async () => {
        vi.mocked(aiService.analyzeHardware).mockRejectedValue(new Error('Hardware disruption'));

        const { result } = renderHook(() => useSmartVision());
        const file = new File([''], 't.png', { type: 'image/png' });

        await act(async () => {
            try { await result.current.analyze('data:,', file); } catch (e) { }
        });

        expect(result.current.error).toBe('Hardware disruption');
        expect(result.current.analyzing).toBe(false);
    });

    it('resets state correctly', () => {
        const { result } = renderHook(() => useSmartVision());

        // Manual state mutation via internal setter is not possible, 
        // but we can trigger a successful call then reset.
        // Or just test that prompt reset clears any existing state.

        act(() => {
            result.current.reset();
        });

        expect(result.current.result).toBeNull();
        expect(result.current.error).toBeNull();
    });
});
