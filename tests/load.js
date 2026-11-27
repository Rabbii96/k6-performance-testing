// Load test: ramp to a small, polite load on a shared public demo and hold it.
// Run against your own environment with BASE_URL and a bigger TARGET for real numbers.
import { sleep } from 'k6';
import { recommendPizza } from '../lib/pizza.js';
import { summary } from '../lib/summary.js';

const TARGET = Number(__ENV.TARGET || 5);

export const options = {
  scenarios: {
    browse_and_order: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: TARGET },   // ramp up
        { duration: '1m', target: TARGET },    // steady state
        { duration: '15s', target: 0 },        // ramp down
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{endpoint:pizza}': ['p(95)<1500', 'p(99)<3000'],
    checks: ['rate>0.99'],
    business_rule_violations: ['count==0'],
  },
};

export default function () {
  recommendPizza({ vegetarian: __VU % 2 === 0 });
  sleep(Math.random() * 2 + 1); // think time 1-3 s, like a real user
}

export const handleSummary = summary('load');
