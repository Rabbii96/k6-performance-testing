// Smoke test: 1 user, 30 seconds. Runs on every push — "does it work at all, and is it fast enough?"
import { sleep } from 'k6';
import { getConfig, recommendPizza } from '../lib/pizza.js';
import { summary } from '../lib/summary.js';

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],                 // < 1% errors
    'http_req_duration{endpoint:pizza}': ['p(95)<1500'],
    checks: ['rate>0.99'],
    business_rule_violations: ['count==0'],
  },
};

export default function () {
  getConfig();
  recommendPizza({ vegetarian: Math.random() < 0.5 });
  sleep(1);
}

export const handleSummary = summary('smoke');
