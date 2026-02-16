import type { DailyRecord } from '../types';

function gaussianRandom(): number {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function pickRandomSpikeDates(count: number, startDate: Date, endDate: Date): Set<string> {
  const dates = new Set<string>();
  const range = endDate.getTime() - startDate.getTime();
  while (dates.size < count) {
    const d = new Date(startDate.getTime() + Math.random() * range);
    dates.add(d.toISOString().split('T')[0]);
  }
  return dates;
}

function generateDailyData(): DailyRecord[] {
  const records: DailyRecord[] = [];
  const startDate = new Date('2025-01-01');
  const endDate = new Date('2026-02-15');

  const platforms = ['ios', 'android'] as const;
  const plans = ['monthly', 'annual'] as const;

  // Randomize base values within realistic ranges
  const randomBase = (center: number, spread: number) =>
    Math.round(center + (Math.random() - 0.5) * 2 * spread);

  const baseConfig = {
    ios_monthly: {
      active: randomBase(12000, 2000),
      newSub: randomBase(80, 15),
      cancel: randomBase(50, 10),
      price: 980,
      trialStart: randomBase(120, 20),
    },
    ios_annual: {
      active: randomBase(5500, 1000),
      newSub: randomBase(25, 6),
      cancel: randomBase(10, 3),
      price: 9800,
      trialStart: randomBase(40, 8),
    },
    android_monthly: {
      active: randomBase(8500, 1500),
      newSub: randomBase(65, 12),
      cancel: randomBase(45, 8),
      price: 980,
      trialStart: randomBase(95, 15),
    },
    android_annual: {
      active: randomBase(3800, 700),
      newSub: randomBase(18, 5),
      cancel: randomBase(8, 2),
      price: 9800,
      trialStart: randomBase(30, 6),
    },
  };

  // Track running active count
  const activeCounts: Record<string, number> = {};
  for (const p of platforms) {
    for (const pl of plans) {
      activeCounts[`${p}_${pl}`] = baseConfig[`${p}_${pl}`].active;
    }
  }

  // Randomly pick 8-14 spike dates
  const spikeCount = 8 + Math.floor(Math.random() * 7);
  const spikeDates = pickRandomSpikeDates(spikeCount, startDate, endDate);

  // Randomize growth rate
  const growthRate = 0.0002 + Math.random() * 0.0003;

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

    // Growth trend over time
    const growthFactor = 1 + dayIndex * growthRate;

    // Spike
    const isSpike = spikeDates.has(dateStr);
    const spikeFactor = isSpike ? 1.8 + Math.random() * 0.7 : 1.0;

    for (const platform of platforms) {
      for (const plan of plans) {
        const key = `${platform}_${plan}` as keyof typeof baseConfig;
        const cfg = baseConfig[key];

        const noise = () => 1 + gaussianRandom() * 0.15;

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
        const convRate = Math.min(0.8, Math.max(0.1, baseConvRate + gaussianRandom() * 0.08));
        const trialConversions = Math.round(trialStarts * convRate);

        // MRR = active * monthlyPrice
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

// Generate once per page load (changes on server restart / full reload)
const generatedData: DailyRecord[] = generateDailyData();

export function getDailyData(): DailyRecord[] {
  return generatedData;
}
