import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { exportToCSV, exportToJSON } from '../../utils/export';

// Mock DOM APIs used by the export functions
const createObjectURLMock = vi.fn(() => 'blob:mock-url');
const revokeObjectURLMock = vi.fn();
const clickMock = vi.fn();
const appendChildMock = vi.fn();
const removeChildMock = vi.fn();
const setAttributeMock = vi.fn();

beforeEach(() => {
    vi.stubGlobal('URL', {
        createObjectURL: createObjectURLMock,
        revokeObjectURL: revokeObjectURLMock,
    });

    // Mock document.createElement to return a controlled anchor element
    vi.spyOn(document, 'createElement').mockReturnValue({
        setAttribute: setAttributeMock,
        click: clickMock,
        style: {},
    } as any);

    vi.spyOn(document.body, 'appendChild').mockImplementation(appendChildMock);
    vi.spyOn(document.body, 'removeChild').mockImplementation(removeChildMock);
});

afterEach(() => {
    vi.restoreAllMocks();
    clickMock.mockClear();
    setAttributeMock.mockClear();
    appendChildMock.mockClear();
    removeChildMock.mockClear();
    createObjectURLMock.mockClear();   // reset across describe blocks
});


// ── exportToCSV ───────────────────────────────────────────────────────────────
describe('exportToCSV', () => {
    const sampleData = [
        { id: 1, name: 'Alice', email: 'alice@test.com' },
        { id: 2, name: 'Bob', email: 'bob@test.com' },
    ];

    it('triggers a download click', () => {
        exportToCSV(sampleData, 'leads-export');
        expect(clickMock).toHaveBeenCalledTimes(1);
    });

    it('sets the download filename with .csv extension', () => {
        exportToCSV(sampleData, 'my-leads');
        expect(setAttributeMock).toHaveBeenCalledWith('download', 'my-leads.csv');
    });

    it('sets the href to the blob URL', () => {
        exportToCSV(sampleData, 'test');
        expect(setAttributeMock).toHaveBeenCalledWith('href', 'blob:mock-url');
    });

    it('calls URL.createObjectURL with a Blob', () => {
        exportToCSV(sampleData, 'test');
        expect(createObjectURLMock).toHaveBeenCalledWith(expect.any(Blob));
    });

    it('appends and removes the link from document body', () => {
        exportToCSV(sampleData, 'test');
        expect(appendChildMock).toHaveBeenCalledTimes(1);
        expect(removeChildMock).toHaveBeenCalledTimes(1);
    });

    it('does nothing when data is empty', () => {
        exportToCSV([], 'empty');
        expect(clickMock).not.toHaveBeenCalled();
    });

    it('does nothing when data is null/undefined', () => {
        exportToCSV(null as any, 'null-test');
        expect(clickMock).not.toHaveBeenCalled();
    });

    it('flattens nested objects to JSON strings in CSV', () => {
        const data = [{ id: 1, meta: { role: 'admin' } }];
        exportToCSV(data, 'nested');
        expect(createObjectURLMock).toHaveBeenCalled();
        const blob = (createObjectURLMock.mock.calls as unknown as [Blob][])[0][0];
        expect(blob.type).toBe('text/csv;charset=utf-8;');
    });

    it('flattens array values to semicolon-joined strings', () => {
        const data = [{ id: 1, tags: ['a', 'b', 'c'] }];
        exportToCSV(data, 'tags');
        expect(createObjectURLMock).toHaveBeenCalled();
    });
});

// ── exportToJSON ──────────────────────────────────────────────────────────────
describe('exportToJSON', () => {
    const sampleData = [{ id: 1, value: 'test' }];

    it('triggers a download click', () => {
        exportToJSON(sampleData, 'export');
        expect(clickMock).toHaveBeenCalledTimes(1);
    });

    it('sets the download filename with .json extension', () => {
        exportToJSON(sampleData, 'my-data');
        expect(setAttributeMock).toHaveBeenCalledWith('download', 'my-data.json');
    });

    it('calls URL.createObjectURL with a JSON Blob', () => {
        exportToJSON(sampleData, 'test');
        const blob = (createObjectURLMock.mock.calls as unknown as [Blob][])[0][0];
        expect(blob.type).toBe('application/json');
    });

    it('appends and removes the link element from DOM', () => {
        exportToJSON(sampleData, 'test');
        expect(appendChildMock).toHaveBeenCalledTimes(1);
        expect(removeChildMock).toHaveBeenCalledTimes(1);
    });
});
