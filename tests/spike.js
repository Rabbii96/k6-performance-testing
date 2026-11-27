// Spike test pattern: sudden jump in arrivals, then recovery. Constant arrival rate means k6 keeps sending
// requests even when the system slows down — closer to real traffic than a fixed number of users.
// Manual only (workflow_dispatch); keep RATE low on public demos.
import { recommendPizza } from '../lib/pizza.js';
import { summary } from '../lib/summary.js';

const RATE = Number(__ENV.RATE || 4);

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-arrival-rate',
      startRate: 1,
      timeUnit: '1s',
      preAllocatedVUs: 10,
      maxVUs: 30,
      stages: [
        { duration: '20s', target: 1 },
        { duration: '10s', target: RATE },   // spike
        { duration: '30s', target: RATE },
        { duration: '10s', target: 1 },      // recovery
        { duration: '20s', target: 1 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{endpoint:pizza}': ['p(95)<2500'],
    dropped_iterations: ['count<10'],
  },
};

export default function () {
  recommendPizza();
}

export const handleSummary = summary('spike');
