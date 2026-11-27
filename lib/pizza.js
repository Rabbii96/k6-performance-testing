// Shared request + checks for QuickPizza, Grafana's public demo app built for load-testing practice.
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

export const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';
// QuickPizza accepts any 16-character token for anonymous users
const TOKEN = __ENV.QP_TOKEN || 'abcdef0123456789';

export const pizzaCalories = new Trend('pizza_calories_per_slice');
export const ruleViolations = new Counter('business_rule_violations');

export function getConfig() {
  const res = http.get(`${BASE_URL}/api/config`, { tags: { endpoint: 'config' } });
  check(res, { 'config 200': (r) => r.status === 200 });
  return res;
}

/** Ask for a recommendation and verify the business rules, not only the status code. */
export function recommendPizza({ vegetarian = false, maxCalories = 1000 } = {}) {
  const payload = JSON.stringify({
    maxCaloriesPerSlice: maxCalories,
    mustBeVegetarian: vegetarian,
    excludedIngredients: [],
    excludedTools: [],
    maxNumberOfToppings: 5,
    minNumberOfToppings: 2,
  });
  const res = http.post(`${BASE_URL}/api/pizza`, payload, {
    headers: { 'Content-Type': 'application/json', Authorization: `token ${TOKEN}` },
    tags: { endpoint: 'pizza', vegetarian: String(vegetarian) },
  });

  const body = res.status === 200 ? res.json() : null;
  const pizza = body && body.pizza;
  const ok = check(res, {
    'pizza 200': (r) => r.status === 200,
    'has a name': () => !!(pizza && pizza.name),
    // 3 base ingredients (oil, tomatoes, cheese) + the 2-5 toppings we asked for
    'has 2-5 toppings': () => !!pizza && pizza.ingredients.length >= 5 && pizza.ingredients.length <= 8,
    'no duplicate ingredients': () => !!pizza && new Set(pizza.ingredients.map((i) => i.name)).size === pizza.ingredients.length,
    'vegetarian rule respected': () => !vegetarian || (!!pizza && pizza.ingredients.every((i) => i.vegetarian)),
  });
  if (!ok) ruleViolations.add(1);

  if (pizza) {
    const calories = pizza.dough.caloriesPerSlice + pizza.ingredients.reduce((s, i) => s + i.caloriesPerSlice, 0);
    pizzaCalories.add(calories);
    check(calories, { 'calories within limit': (c) => c <= maxCalories });
  }
  return res;
}
