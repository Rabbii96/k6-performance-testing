# k6-performance-testing

[![k6 performance](https://github.com/Rabbii96/k6-performance-testing/actions/workflows/k6.yml/badge.svg)](https://github.com/Rabbii96/k6-performance-testing/actions/workflows/k6.yml)

Performance tests in **k6** for [QuickPizza](https://quickpizza.grafana.com), Grafana's public demo app
made for load-testing practice. Smoke on every push; load and spike on demand — all with pass/fail
**thresholds**, so a slow build fails CI like a broken one.

| Test | Shape | Runs |
|---|---|---|
| `tests/smoke.js` | 1 user, 30 s | every push / PR |
| `tests/load.js` | `ramping-vus`: ramp → hold → ramp down, think time 1-3 s | manual (`TARGET` users) |
| `tests/spike.js` | `ramping-arrival-rate`: sudden jump in requests/second, then recovery | manual (`RATE`) |

## What makes these more than "hit the URL"

- **Business checks under load** — every response is checked: 2-5 toppings, vegetarian requests only get
  vegetarian ingredients, calories per slice stay under the requested limit. Failures go to a custom
  `business_rule_violations` counter with a `count==0` threshold.
- **Thresholds per endpoint** with tags: `http_req_duration{endpoint:pizza}` p95 / p99, error rate < 1%,
  checks > 99%.
- **Open vs closed model** — load uses virtual users (closed), spike uses arrival rate (open), which keeps
  sending traffic even when the server slows, like real users do. `dropped_iterations` shows when k6 itself
  couldn't keep up.
- **Custom metric** `pizza_calories_per_slice` (Trend) and a JSON summary uploaded as a CI artifact.
- Shared request/check code in `lib/`, so each test file only describes the load shape.

## Run

```bash
k6 run tests/smoke.js
k6 run -e TARGET=10 tests/load.js
k6 run -e BASE_URL=https://your-staging-app -e RATE=50 tests/spike.js
# or without installing k6:
docker run --rm -v "$PWD:/work" -w /work grafana/k6 run tests/smoke.js
```

Load on the public demo is deliberately small; point `BASE_URL` at your own environment for real capacity numbers.

---

By [Fazle Rabbi](https://www.linkedin.com/in/frabbii/) — SDET & DevOps engineer. AI-assisted (Claude Code), reviewed and run before commit.
