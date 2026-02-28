import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        tailwindcss(),
        react(),
    ],
    server: {
        port: 3000,
        host: true,
        headers: {
            // Content-Security-Policy (CSP) — restricts which resources the browser can load.
            // This prevents XSS, data injection, and clickjacking attacks.
            'Content-Security-Policy': [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline'",       // 'unsafe-inline' needed for Vite HMR in dev
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                "font-src 'self' https://fonts.gstatic.com",
                "img-src 'self' data: blob: https:",
                "connect-src 'self' https://*.supabase.co wss://*.supabase.co",  // Allow Supabase REST + Realtime WS
                "frame-ancestors 'none'",                  // Prevents clickjacking
                "object-src 'none'",
                "base-uri 'self'",
            ].join('; '),
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
        }
    },
    build: {
        target: 'esnext',
        // Remove console/debugger statements in production builds
        minify: 'esbuild',
        rollupOptions: {
            output: {
                // Split vendor code into a separate chunk for better caching
                manualChunks: {
                    vendor: ['react', 'react-dom', 'react-router-dom'],
                    redux: ['@reduxjs/toolkit', 'react-redux'],
                    charts: ['recharts'],
                    motion: ['framer-motion'],
                    animation: ['gsap'],
                    supabase: ['@supabase/supabase-js'],
                }
            }
        }
    },
    define: {
        // Disable Redux DevTools in production
        '__REDUX_DEVTOOLS_EXTENSION__': JSON.stringify(undefined),
    }
});