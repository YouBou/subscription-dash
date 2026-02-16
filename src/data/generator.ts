import type { DailyRecord } from '../types';

// Seeded pseudo-random number generator for reproducibility
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);

function gaussianRandom(): number {
  let u = 0,
    v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function generateDailyData(): DailyRecord[] {
  const records: DailyRecord[] = [];
  const startDate = new Date('2025-01-01');
  const endDate = new Date('2026-02-15');

  const platforms = ['ios', 'android'] as const;
  const plans = ['monthly', 'annual'] as const;

  // Base values per platform/plan
  const baseConfig = {
    ios_monthly: { active: 12000, newSub: 80, cancel: 50, price: 980, trialStart: 120 },
    ios_annual: { active: 5500, newSub: 25, cancel: 10, price: 9800, trialStart: 40 },
    android_monthly: { active: 8500, newSub: 65, cancel: 45, price: 980, trialStart: 95 },
    android_annual: { active: 3800, newSub: 18, cancel: 8, price: 9800, trialStart: 30 },
  };

  // Track running active count
  const activeCounts: Record<string, number> = {};
  for (const p of platforms) {
    for (const pl of plans) {
      activeCounts[`${p}_${pl}`] = baseConfig[`${p}_${pl}`].active;
    }
  }

  // Spike dates (simulate campaigns, events)
  const spikeDates = new Set([
    '2025-01-15', '2025-03-01', '2025-04-10', '2025-06-15',
    '2025-07-20', '2025-09-01', '2025-10-15', '2025-11-25',
    '2025-12-25', '2026-01-01', '2026-01-15',
  ]);

  const current = new Date(startDate);
  let dayIndex = 0;

  while (current <= endDate) {
    const dateStr = current.toISOString().split('T')[0];
    const dayOfWeek = current.getDay();
    const month = current.getMonth();

    // Seasonal factor: higher in Q1/Q4
    const seasonalFactor =
      month <= 1 || month >= 10 ? 1.15 : month >= 5 && month <= 7 ? 0.85 : 1.0;

    // Weekend dip
    const weekendFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.7 : 1.0;

    // Growth trend over time (slight upward)
    const growthFactor = 1 + dayIndex * 0.0003;

    // Spike
    const isSpike = spikeDates.has(dateStr);
    const spikeFactor = isSpike ? 1.8 + rand() * 0.7 : 1.0;

    for (const platform of platforms) {
      for (const plan of plans) {
        const key = `${platform}_${plan}` as keyof typeof baseConfig;
        const cfg = baseConfig[key];

        const noise = () => 1 + gaussianRandom() * 0.12;

        const newSubs = Math.max(
          1,
          Math.round(
            cfg.newSub * seasonalFactor * weekendFactor * growthFactor * spikeFactor * noise()
          )
        );

        // Cancellations: inversely affected by spikes (retention campaigns)
        const cancelFactor = isSpike ? 0.6 : 1.0;
        const cancellations = Math.max(
          0,
          Math.round(
            cfg.cancel * seasonalFactor * (2 - weekendFactor) * cancelFactor * noise()
          )
        );

        // Update running count
        activeCounts[key] = Math.max(100, activeCounts[key] + newSubs - cancellations);

        const trialStarts = Math.max(
          0,
          Math.round(cfg.trialStart * seasonalFactor * weekendFactor * spikeFactor * noise())
        );

        // Trial conversion: 30-55% base, better on iOS, better for annual
        const baseConvRate =
          platform === 'ios' ? (plan === 'annual' ? 0.48 : 0.38) : plan === 'annual' ? 0.42 : 0.32;
        const convRate = Math.min(0.8, Math.max(0.1, baseConvRate + gaussianRandom() * 0.06));
        const trialConversions = Math.round(trialStarts * convRate);

        // MRR = active * price / 100 (price is in yen)
        const monthlyPrice = plan === 'annual' ? cfg.price / 12 : cfg.price;
        const mrr = Math.round(activeCounts[key] * monthlyPrice);

        records.push({
          date: dateStr,
          platform,
          planType: plan,
          activeSubscriptions: activeCounts[key],
          newSubscriptions: newSubs,
          cancellations,
          mrr,
          trialStarts,
          trialConversions,
        });
      }
    }

    current.setDate(current.getDate() + 1);
    dayIndex++;
  }

  return records;
}

// Generate once and cache
let cachedData: DailyRecord[] | null = null;

export function getDailyData(): DailyRecord[] {
  if (!cachedData) {
    cachedData = generateDailyData();
  }
  return cachedData;
}
