import { useMemo } from 'react';
import { getDailyData } from '../data/generator';
import type { Filters, AggregatedMetrics, ChartDataPoint, DailyRecord } from '../types';
import { format, subDays, isWithinInterval } from 'date-fns';

function filterRecords(data: DailyRecord[], filters: Filters): DailyRecord[] {
  return data.filter((r) => {
    const d = new Date(r.date);
    if (!isWithinInterval(d, { start: filters.dateRange.start, end: filters.dateRange.end }))
      return false;
    if (filters.platform !== 'all' && r.platform !== filters.platform) return false;
    if (filters.planType !== 'all' && r.planType !== filters.planType) return false;
    return true;
  });
}

function aggregateByDate(records: DailyRecord[]): Map<string, ChartDataPoint> {
  const map = new Map<string, ChartDataPoint>();
  for (const r of records) {
    const existing = map.get(r.date);
    if (existing) {
      existing.activeSubscriptions += r.activeSubscriptions;
      existing.newSubscriptions += r.newSubscriptions;
      existing.cancellations += r.cancellations;
      existing.mrr += r.mrr;
      // For trial conversion, we'll recalculate after
    } else {
      map.set(r.date, {
        date: r.date,
        label: format(new Date(r.date), 'M/d'),
        activeSubscriptions: r.activeSubscriptions,
        newSubscriptions: r.newSubscriptions,
        cancellations: r.cancellations,
        mrr: r.mrr,
        trialConversionRate: 0,
      });
    }
  }
  return map;
}

export function useFilteredData(filters: Filters) {
  const allData = useMemo(() => getDailyData(), []);

  return useMemo(() => {
    const filtered = filterRecords(allData, filters);

    // Previous period for comparison
    const periodLength =
      (filters.dateRange.end.getTime() - filters.dateRange.start.getTime()) / (1000 * 60 * 60 * 24);
    const prevFilters: Filters = {
      ...filters,
      dateRange: {
        start: subDays(filters.dateRange.start, periodLength),
        end: subDays(filters.dateRange.end, periodLength),
      },
    };
    const prevFiltered = filterRecords(allData, prevFilters);

    // Aggregate current
    const totalTrialStarts = filtered.reduce((s, r) => s + r.trialStarts, 0);
    const totalTrialConversions = filtered.reduce((s, r) => s + r.trialConversions, 0);

    // Get latest day's active count and MRR
    const latestDate = filtered.length > 0 ? filtered.reduce((max, r) => (r.date > max ? r.date : max), filtered[0].date) : '';
    const latestRecords = filtered.filter((r) => r.date === latestDate);
    const currentActive = latestRecords.reduce((s, r) => s + r.activeSubscriptions, 0);
    const currentMrr = latestRecords.reduce((s, r) => s + r.mrr, 0);

    const totalNew = filtered.reduce((s, r) => s + r.newSubscriptions, 0);
    const totalCancel = filtered.reduce((s, r) => s + r.cancellations, 0);
    const trialConversionRate = totalTrialStarts > 0 ? totalTrialConversions / totalTrialStarts : 0;

    // Previous period
    const prevTrialStarts = prevFiltered.reduce((s, r) => s + r.trialStarts, 0);
    const prevTrialConversions = prevFiltered.reduce((s, r) => s + r.trialConversions, 0);
    const prevLatestDate = prevFiltered.length > 0 ? prevFiltered.reduce((max, r) => (r.date > max ? r.date : max), prevFiltered[0].date) : '';
    const prevLatestRecords = prevFiltered.filter((r) => r.date === prevLatestDate);
    const prevActive = prevLatestRecords.reduce((s, r) => s + r.activeSubscriptions, 0);
    const prevMrr = prevLatestRecords.reduce((s, r) => s + r.mrr, 0);
    const prevNew = prevFiltered.reduce((s, r) => s + r.newSubscriptions, 0);
    const prevCancel = prevFiltered.reduce((s, r) => s + r.cancellations, 0);
    const prevTrialRate = prevTrialStarts > 0 ? prevTrialConversions / prevTrialStarts : 0;

    const pctChange = (cur: number, prev: number) =>
      prev === 0 ? 0 : ((cur - prev) / prev) * 100;

    const metrics: AggregatedMetrics = {
      activeSubscriptions: currentActive,
      newSubscriptions: totalNew,
      cancellations: totalCancel,
      mrr: currentMrr,
      trialConversionRate,
      activeChange: pctChange(currentActive, prevActive),
      newChange: pctChange(totalNew, prevNew),
      cancellationChange: pctChange(totalCancel, prevCancel),
      mrrChange: pctChange(currentMrr, prevMrr),
      trialConversionChange: pctChange(trialConversionRate, prevTrialRate),
    };

    // Chart data
    const byDate = aggregateByDate(filtered);
    // Calculate trial conversion per date
    const trialByDate = new Map<string, { starts: number; conversions: number }>();
    for (const r of filtered) {
      const e = trialByDate.get(r.date);
      if (e) {
        e.starts += r.trialStarts;
        e.conversions += r.trialConversions;
      } else {
        trialByDate.set(r.date, { starts: r.trialStarts, conversions: r.trialConversions });
      }
    }
    for (const [date, point] of byDate) {
      const trial = trialByDate.get(date);
      point.trialConversionRate = trial && trial.starts > 0 ? trial.conversions / trial.starts : 0;
    }

    const chartData = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));

    // Downsample if too many points
    const maxPoints = 90;
    let displayData = chartData;
    if (chartData.length > maxPoints) {
      const step = Math.ceil(chartData.length / maxPoints);
      displayData = chartData.filter((_, i) => i % step === 0);
    }

    return { metrics, chartData: displayData };
  }, [allData, filters]);
}
