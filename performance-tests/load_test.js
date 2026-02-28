import http from 'k6/http';
import { check, sleep } from 'k6';

// Test configuration: Load test to simulate normal usage and scale up
export const options = {
    stages: [
        { duration: '30s', target: 20 },  // Ramp-up to 20 users over 30 seconds
        { duration: '1m', target: 20 },   // Stay at 20 users for 1 minute
        { duration: '30s', target: 100 }, // Scale to 100 users
        { duration: '1m', target: 100 },  // Stay at 100 users
        { duration: '30s', target: 0 },   // Ramp-down to 0
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
        http_req_failed: ['rate<0.01'],   // Error rate must be < 1%
    },
};

export default function () {
    // Simulate a user checking reports on the dashboard
    const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

    // Usually this would hit the actual API route like /api/reports if it were a full backend.
    // We're hitting the main frontend serving route to just test connectivity here as an example.
    const res = http.get(BASE_URL);

    check(res, {
        'status is 200': (r) => r.status === 200,
        'response time OK': (r) => r.timings.duration < 500,
    });

    sleep(1); // Think time
}
