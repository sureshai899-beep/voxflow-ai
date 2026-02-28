import { describe, it, expect, vi, beforeEach } from 'vitest';
import { aiService } from '../ai';
import { AIError, ErrorCode } from '../../utils/errors';

// Mock GoogleGenAI functions
const mockGenerateContent = vi.fn();

vi.mock('@google/genai', () => {
    return {
        GoogleGenAI: class {
            constructor() { }
            models = {
                generateContent: mockGenerateContent
            };
        },
        Type: {
            OBJECT: 'OBJECT',
            STRING: 'STRING',
            BOOLEAN: 'BOOLEAN',
            ARRAY: 'ARRAY',
            NUMBER: 'NUMBER'
        }
    };
});

// Mock logger
vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        error: vi.fn(),
    }
}));

describe('AIService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Set API key for tests
        vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key');
    });

    describe('analyzeCallTranscript', () => {
        it('throws AIError when API key is missing', async () => {
            vi.stubEnv('VITE_GEMINI_API_KEY', '');
            await expect(aiService.analyzeCallTranscript('txt')).rejects.toThrow(AIError);
        });

        it('parses successful AI response', async () => {
            const mockData = { summary: 'Good call', confidence_score: 0.9 };
            mockGenerateContent.mockResolvedValue({
                text: JSON.stringify(mockData)
            });

            const result = await aiService.analyzeCallTranscript('transcript text');
            expect(result).toEqual(mockData);
            expect(mockGenerateContent).toHaveBeenCalled();
        });

        it('throws AIError when response is empty', async () => {
            mockGenerateContent.mockResolvedValue({
                text: ''
            });
            await expect(aiService.analyzeCallTranscript('txt')).rejects.toThrow(AIError);
        });

        it('wraps generic errors into AIError', async () => {
            mockGenerateContent.mockRejectedValue(new Error('Network fail'));
            await expect(aiService.analyzeCallTranscript('txt')).rejects.toThrow(AIError);
        });
    });

    describe('analyzeHardware', () => {
        it('successfully analyzes hardware imagery', async () => {
            const mockDiag = { likely_issue: 'Burned capacitor', confidence: 0.85 };
            mockGenerateContent.mockResolvedValue({
                text: JSON.stringify(mockDiag)
            });

            const result = await aiService.analyzeHardware('base64...', 'image/png');
            expect(result.likely_issue).toBe('Burned capacitor');
        });
    });

    describe('analyzeAudio', () => {
        it('analyzes audio data', async () => {
            mockGenerateContent.mockResolvedValue({
                text: JSON.stringify({ summary: 'Audio summary' })
            });

            const result = await aiService.analyzeAudio('base64...', 'audio/wav');
            expect(result.summary).toBe('Audio summary');
        });
    });
});
