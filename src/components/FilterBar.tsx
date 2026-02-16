import { useCallback } from 'react';
import { Calendar, Smartphone, CreditCard } from 'lucide-react';
import type { Filters, Platform, PlanType } from '../types';

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const presets = [
  { label: '7日', days: 7 },
  { label: '30日', days: 30 },
  { label: '90日', days: 90 },
  { label: '180日', days: 180 },
  { label: '1年', days: 365 },
];

export function FilterBar({ filters, onChange }: Props) {
  const activeDays = Math.round(
    (filters.dateRange.end.getTime() - filters.dateRange.start.getTime()) / (1000 * 60 * 60 * 24)
  );

  const setPreset = useCallback(
    (days: number) => {
      const end = new Date('2026-02-15');
      const start = new Date(end);
      start.setDate(start.getDate() - days);
      onChange({ ...filters, dateRange: { start, end } });
    },
    [filters, onChange]
  );

  const setPlatform = useCallback(
    (platform: Platform) => {
      onChange({ ...filters, platform });
    },
    [filters, onChange]
  );

  const setPlanType = useCallback(
    (planType: PlanType) => {
      onChange({ ...filters, planType });
    },
    [filters, onChange]
  );

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <div className="filter-label">
          <Calendar size={14} />
          <span>期間</span>
        </div>
        <div className="filter-options">
          {presets.map((p) => (
            <button
              key={p.days}
              className={`filter-btn ${activeDays === p.days ? 'active' : ''}`}
              onClick={() => setPreset(p.days)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <Smartphone size={14} />
          <span>プラットフォーム</span>
        </div>
        <div className="filter-options">
          {([['all', 'すべて'], ['ios', 'iOS'], ['android', 'Android']] as const).map(
            ([value, label]) => (
              <button
                key={value}
                className={`filter-btn ${filters.platform === value ? 'active' : ''}`}
                onClick={() => setPlatform(value)}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <CreditCard size={14} />
          <span>プラン</span>
        </div>
        <div className="filter-options">
          {([['all', 'すべて'], ['monthly', '月額'], ['annual', '年額']] as const).map(
            ([value, label]) => (
              <button
                key={value}
                className={`filter-btn ${filters.planType === value ? 'active' : ''}`}
                onClick={() => setPlanType(value)}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
