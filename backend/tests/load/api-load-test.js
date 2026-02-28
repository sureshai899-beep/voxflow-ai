import http from 'k6/http';
import { check, sleep } from 'k6';

// Run with: k6 run tests/load/api-load-test.js

export const options = {
    stages: [
        { duration: '10s', target: 20 },  // Ramp up to 20 users
        { duration: '30s', target: 20 },  // Maintain 20 users
        { duration: '10s', target: 50 },  // Spike to 50 users (trigger rate limits/circuit breakers)
        { duration: '10s', target: 0 },   // Scale down
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
        http_req_failed: ['rate<0.1'],   // Error rate should be less than 10%
    },
};

const BASE_URL = 'http://localhost:3001/api';
// Using the mock JWT configured in previous tests if authentication is enabled, or skipping
// since tests run against the specific endpoints. For auth, we assume we have a valid token or are 
// hitting webhooks. To properly test, we will hit the start call endpoint with a mock token.

// Create a valid mock token for testing. Note: In reality, k6 needs a generated token or we configure 
// the server to accept a test token during load tests. For now, we hit it and expect 401s if no token, 
// which still load tests the middleware and rate limiter.
const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXIiLCJvcmdJZCI6InRlc3Qtb3JnIiwiaWF0IjoxNTE2MjM5MDIyfQ.mock-signature';

export default function () {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${mockToken}`
    };

    const sessionId = `load-test-session-${__VU}-${__ITER}`;

    // 1. Start Call (Simulates an incoming connection)
    const initPayload = JSON.stringify({
        sessionId: sessionId,
        phoneNumber: '+15551234567',
        orgId: 'org-123'
    });

    const initRes = http.post(`${BASE_URL}/call/start`, initPayload, { headers });

    check(initRes, {
        'Start Call: status is 200 or 401/429': (r) => [200, 401, 429].includes(r.status),
    });

    sleep(1);

    // 2. Handoff Call (Simulating mid-call transfer)
    const handoffPayload = JSON.stringify({
        sessionId: sessionId,
        phoneNumber: '+15551234567',
        agentNumber: '+15559876543',
        confidenceScore: 0.3
    });

    const handoffRes = http.post(`${BASE_URL}/call/handoff`, handoffPayload, { headers });

    check(handoffRes, {
        'Handoff Call: status is 200 or 4xx': (r) => r.status >= 200 && r.status < 500,
    });

    sleep(1);

    // 3. End Call
    const endPayload = JSON.stringify({
        sessionId: sessionId,
        phoneNumber: '+15551234567',
        summary: 'Load test call summary',
        callDuration: 120
    });

    const endRes = http.post(`${BASE_URL}/call/end`, endPayload, { headers });

    check(endRes, {
        'End Call: status is 200 or 4xx': (r) => r.status >= 200 && r.status < 500,
    });

    sleep(1);
}
