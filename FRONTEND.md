# Voxflow-AI: Neural Interface (Frontend) Documentation

The Neural Interface is a React + Redux Toolkit application optimized for real-time observability and low-latency interaction.

## Core Concepts

### 1. Redux Modularization (`store/slices/`)
The store is divided into domain-specific slices to prevent monolithic state growth:
- `auth.slice.ts`: Identity and Session management.
- `crm.slice.ts`: Lead and Ticket nodes.
- `org.slice.ts`: Organization settings and Agent calibration.
- `calls.slice.ts`: Real-time call state and telemetry history.

### 2. Infrastructure Simulation Mode
The frontend is designed to run without a live Supabase backend during local development or E2E testing.
- **Mock Client**: Found in `utils/supabase.ts`. It mimics the Supabase API signature.
- **Manual Overrides**: `authService.ts` contains simulation bypasses for rapid prototyping.

### 3. Real-time Observability
The `ObservabilityDashboard` listens for WebSocket pulses from the backend. Metrics are handled via selective selectors to ensure high-frequency updates don't trigger unnecessary re-renders of the entire UI.

## Component Philosophy
- **Atomic Layouts**: Clean separation between logical containers and visual components.
- **State Hydration**: The `App.tsx` handles initial session restoration and organization context switching.

## Development
- **Styling**: TailwindCSS 4.x for design-system tokens.
- **Testing**: Vitest for unit logic; Cypress for E2E user flows.
