# Voxflow-AI: Neural Core (Backend) Documentation

The Neural Core is a high-performance Express.js application designed for sub-150ms voice interaction protocols and enterprise-grade resilience.

## Architecture

The backend follows a **Service-Controller-Router** pattern to decouple HTTP entry points from business logic.

### Directory Structure
- `src/services/`: Core logic (Call Lifecycle, Telemetry, Broadcaster).
- `src/controllers/`: Route handlers that parse requests and delegate to services.
- `src/routes/`: Centralized API definitions.
- `src/middleware/`: Global interceptors (Adaptive Rate Limiting, Audit).
- `src/schemas/`: Zod validation templates.

## Key Subsystems

### 1. Redis Resilience Layer (`redis.ts`)
The connection uses a custom `retryStrategy` and `reconnectOnError` logic. If Redis drops, the application continues to serve HTTP traffic, falling back to safe defaults for non-critical cached data.

### 2. Event Broadcaster (`services/broadcaster.ts`)
A singleton WebSocket manager. It provides a type-safe `emit(event, data)` method used throughout the service layer to push real-time updates (telemetry, alerts) to connected dashboards.

### 3. Telemetry Engine (`services/telemetry.service.ts`)
Handles high-density performance metrics (ASR confidence, SIP jitter). It includes an internal `Throttler` to limit the broadcast frequency of noisy metrics, ensuring WebSocket stability.

### 4. Adaptive Rate Limiter (`middleware/rate-limit.ts`)
Middleward that fetches organization-specific limits from Redis. It prevents core congestion by enforcing tier-based traffic control.

## Deployment & Config
- **Configuration**: Managed via `src/config.ts`.
- **Simulation Mode**: If `SUPABASE_URL` is missing, the backend boots in "Simulation Mode" using mock clients for all relational operations.

### 5. Knowledge Engine (`services/knowledge.service.ts`)
- **URL Scraping**: Uses `cheerio` for clean text extraction from standard web pages.
- **PDF Extraction**: Uses `pdf-parse` (2.4.x) for high-fidelity text parsing from PDF buffers.
- **FAQ Synchronization**: Automated invalidation of FAQ caches via secret-token validated webhooks triggered by Google Sheets.

### 6. Concurrency & Resilience
- **Dialog Persistence**: Full conversation history stored in Redis, allowing session resumption after disconnects (`updateConversationHistory`).
- **Auto-Callbacks**: BullMQ worker-driven logic in `queue.ts` that automatically triggers outbound calls via Exotel/Twilio when concurrency slots become available.
- **Resilient Monitoring**: Globably applied `resilienceMiddleware` that tracks memory pressure and event loop lag, shielding the core from over-exhaustion.
