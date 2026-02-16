const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Random Dummy Data Generation ---
// Data is regenerated every time the server starts.

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomDate(startYear = 2023, endYear = 2026) {
  const start = new Date(startYear, 0, 1).getTime();
  const end = new Date(endYear, 11, 31).getTime();
  return new Date(start + Math.random() * (end - start)).toISOString().split('T')[0];
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const PLAN_NAMES = ['Free', 'Starter', 'Basic', 'Pro', 'Business', 'Enterprise'];
const PLAN_INTERVALS = ['monthly', 'yearly'];
const STATUSES = ['active', 'cancelled', 'past_due', 'trialing', 'paused'];
const FIRST_NAMES = [
  'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Hank',
  'Ivy', 'Jack', 'Karen', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul',
  'Quinn', 'Ruby', 'Sam', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xander',
  'Yuki', 'Zara',
];
const LAST_NAMES = [
  'Anderson', 'Brown', 'Clark', 'Davis', 'Evans', 'Foster', 'Garcia',
  'Harris', 'Ito', 'Johnson', 'Kim', 'Lee', 'Martinez', 'Nelson',
  'Olsen', 'Patel', 'Quinn', 'Robinson', 'Smith', 'Tanaka', 'Ueda',
  'Vasquez', 'Wang', 'Xu', 'Yamamoto', 'Zhang',
];
const DOMAINS = ['example.com', 'mail.com', 'test.org', 'demo.net', 'sample.io'];

function generateSubscriptions(count) {
  const subscriptions = [];
  for (let i = 0; i < count; i++) {
    const firstName = pickRandom(FIRST_NAMES);
    const lastName = pickRandom(LAST_NAMES);
    const plan = pickRandom(PLAN_NAMES);
    const interval = pickRandom(PLAN_INTERVALS);
    const basePrice = plan === 'Free' ? 0 : randomFloat(5, 299);
    const price = interval === 'yearly' ? parseFloat((basePrice * 10).toFixed(2)) : basePrice;

    subscriptions.push({
      id: i + 1,
      customerName: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${pickRandom(DOMAINS)}`,
      plan,
      interval,
      priceUsd: price,
      status: pickRandom(STATUSES),
      startDate: randomDate(2023, 2025),
      currentPeriodEnd: randomDate(2026, 2027),
      mrr: interval === 'yearly' ? parseFloat((price / 12).toFixed(2)) : price,
    });
  }
  return subscriptions;
}

// Generate data once at server startup
const SUBSCRIPTION_COUNT = randomInt(30, 60);
const subscriptions = generateSubscriptions(SUBSCRIPTION_COUNT);

// Compute summary metrics
function computeSummary(subs) {
  const totalMrr = subs.reduce((sum, s) => sum + s.mrr, 0);
  const active = subs.filter((s) => s.status === 'active').length;
  const cancelled = subs.filter((s) => s.status === 'cancelled').length;
  const pastDue = subs.filter((s) => s.status === 'past_due').length;
  const trialing = subs.filter((s) => s.status === 'trialing').length;
  const paused = subs.filter((s) => s.status === 'paused').length;
  const churnRate = subs.length > 0 ? parseFloat(((cancelled / subs.length) * 100).toFixed(1)) : 0;

  const planBreakdown = {};
  for (const s of subs) {
    if (!planBreakdown[s.plan]) {
      planBreakdown[s.plan] = { count: 0, mrr: 0 };
    }
    planBreakdown[s.plan].count++;
    planBreakdown[s.plan].mrr = parseFloat((planBreakdown[s.plan].mrr + s.mrr).toFixed(2));
  }

  return {
    totalSubscriptions: subs.length,
    totalMrr: parseFloat(totalMrr.toFixed(2)),
    arr: parseFloat((totalMrr * 12).toFixed(2)),
    statusCounts: { active, cancelled, past_due: pastDue, trialing, paused },
    churnRate,
    planBreakdown,
  };
}

const summary = computeSummary(subscriptions);

console.log(`[startup] Generated ${subscriptions.length} random subscriptions (seed: ${Date.now()})`);

// --- API Routes ---

app.get('/api/summary', (_req, res) => {
  res.json(summary);
});

app.get('/api/subscriptions', (_req, res) => {
  res.json(subscriptions);
});

// --- Serve Static Files ---
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
