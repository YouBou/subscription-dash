import { useMemo, useState } from 'react';
import { FilterBar } from './components/FilterBar';
import { KpiCards } from './components/KpiCards';
import { Charts } from './components/Charts';
import { RawDataViewer } from './components/RawDataViewer';
import { useFilteredData } from './hooks/useFilteredData';
import { getDailyData } from './data/generator';
import type { Filters } from './types';
import { BarChart3 } from 'lucide-react';

const defaultFilters: Filters = {
  dateRange: {
    start: new Date('2025-11-17'),
    end: new Date('2026-02-15'),
  },
  platform: 'all',
  planType: 'all',
};

export default function App() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const { metrics, chartData } = useFilteredData(filters);
  const allData = useMemo(() => getDailyData(), []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo-icon">
            <BarChart3 size={22} />
          </div>
          <div>
            <h1>Subscription Analytics</h1>
            <p className="header-subtitle">モバイルアプリ サブスクリプション管理ダッシュボード</p>
          </div>
        </div>
        <div className="header-right">
          <span className="header-badge">Demo</span>
          <span className="header-date">
            {filters.dateRange.start.toLocaleDateString('ja-JP')} 〜{' '}
            {filters.dateRange.end.toLocaleDateString('ja-JP')}
          </span>
        </div>
      </header>

      <main className="app-main">
        <FilterBar filters={filters} onChange={setFilters} />
        <KpiCards metrics={metrics} />
        <Charts data={chartData} />
        <RawDataViewer data={allData} filters={filters} />
      </main>
    </div>
  );
}
