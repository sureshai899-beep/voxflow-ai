import '@testing-library/jest-dom';

// Mocks for browser APIs that might be missing in jsdom
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => { }, // deprecated
        removeListener: () => { }, // deprecated
        addEventListener: () => { },
        removeEventListener: () => { },
        dispatchEvent: () => false,
    }),
});

Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: class {
        observe() { }
        unobserve() { }
        disconnect() { }
    }
});
