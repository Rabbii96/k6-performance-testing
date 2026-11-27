// End-of-test summary: console text + a JSON file CI uploads as an artifact.
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

export function summary(name) {
  return (data) => ({
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    [`results/${name}-summary.json`]: JSON.stringify(data, null, 2),
  });
}
