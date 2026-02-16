export type Platform = 'all' | 'ios' | 'android';
export type PlanType = 'all' | 'monthly' | 'annual';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface Filters {
  dateRange: DateRange;
  platform: Platform;
  planType: PlanType;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  platform: 'ios' | 'android';
  planType: 'monthly' | 'annual';
  activeSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  mrr: number;
  trialStarts: number;
  trialConversions: number;
}

export interface AggregatedMetrics {
  activeSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  mrr: number;
  trialConversionRate: number;
  activeChange: number;
  newChange: number;
  cancellationChange: number;
  mrrChange: number;
  trialConversionChange: number;
}

export interface ChartDataPoint {
  date: string;
  label: string;
  activeSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  mrr: number;
  trialConversionRate: number;
}
