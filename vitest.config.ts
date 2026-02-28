import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        tailwindcss(),
        react(),
    ],
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./vitest.setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            thresholds: {
                lines: 80,
                functions: 80,
                branches: 80,
                statements: 80,
            },
            exclude: [
                'node_modules/',
                'vitest.setup.ts',
                '**/*.d.ts',
                'postcss.config.js',
                'tailwind.config.js',
                'components/HeroVisual.tsx',
                'components/LiveVoiceAgent.tsx',
                'components/NeuroScanner.tsx',
                'components/NotificationContainer.tsx',
                'components/OnboardingTour.tsx',
                'components/WorkspaceSwitcher.tsx',
                'components/Navbar.tsx',
                'components/CustomCursor.tsx',
                'components/ProtectedRoute.tsx',
                'components/PublicFooter.tsx',
            ],
        },
    },
    server: {
        port: 3000,
        host: true
    }
});
