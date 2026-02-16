import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Download, Database, X } from 'lucide-react';
import type { DailyRecord, Filters } from '../types';

interface Props {
  data: DailyRecord[];
  filters: Filters;
}

type SortKey = keyof DailyRecord;
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 50;

const columnLabels: Record<string, string> = {
  date: '日付',
  platform: 'プラットフォーム',
  planType: 'プラン',
  activeSubscriptions: '有効サブスク',
  newSubscriptions: '新規',
  cancellations: '解約',
  mrr: 'MRR (¥)',
  trialStarts: 'トライアル開始',
  trialConversions: 'トライアル転換',
};

export function RawDataViewer({ data, filters }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    return data.filter((r) => {
      const d = new Date(r.date);
      if (d < filters.dateRange.start || d > filters.dateRange.end) return false;
      if (filters.platform !== 'all' && r.platform !== filters.platform) return false;
      if (filters.planType !== 'all' && r.planType !== filters.planType) return false;
      return true;
    });
  }, [data, filters]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      const as = String(av);
      const bs = String(bv);
      return sortDir === 'asc' ? as.localeCompare(bs) : bs.localeCompare(as);
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const pageData = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(0);
  };

  const handleExportCsv = () => {
    const headers = Object.keys(columnLabels);
    const csvRows = [
      headers.map((h) => columnLabels[h]).join(','),
      ...sorted.map((r) => headers.map((h) => r[h as SortKey]).join(',')),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscription-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) {
    return (
      <button className="raw-data-toggle" onClick={() => setIsOpen(true)}>
        <Database size={16} />
        <span>生データを表示</span>
        <span className="raw-data-count">{filtered.length}件</span>
      </button>
    );
  }

  return (
    <div className="raw-data-panel">
      <div className="raw-data-header">
        <div className="raw-data-title">
          <Database size={18} />
          <h3>生データ</h3>
          <span className="raw-data-count">{filtered.length}件</span>
        </div>
        <div className="raw-data-actions">
          <button className="raw-data-export" onClick={handleExportCsv}>
            <Download size={14} />
            CSV出力
          </button>
          <button className="raw-data-close" onClick={() => setIsOpen(false)}>
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="raw-data-table-wrapper">
        <table className="raw-data-table">
          <thead>
            <tr>
              {Object.entries(columnLabels).map(([key, label]) => (
                <th key={key} onClick={() => handleSort(key as SortKey)}>
                  <span className="th-content">
                    {label}
                    {sortKey === key &&
                      (sortDir === 'asc' ? (
                        <ChevronUp size={12} />
                      ) : (
                        <ChevronDown size={12} />
                      ))}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((r, i) => (
              <tr key={`${r.date}-${r.platform}-${r.planType}-${i}`}>
                <td>{r.date}</td>
                <td>
                  <span className={`platform-badge ${r.platform}`}>
                    {r.platform === 'ios' ? 'iOS' : 'Android'}
                  </span>
                </td>
                <td>
                  <span className={`plan-badge ${r.planType}`}>
                    {r.planType === 'monthly' ? '月額' : '年額'}
                  </span>
                </td>
                <td className="num">{r.activeSubscriptions.toLocaleString()}</td>
                <td className="num">{r.newSubscriptions.toLocaleString()}</td>
                <td className="num">{r.cancellations.toLocaleString()}</td>
                <td className="num">¥{r.mrr.toLocaleString()}</td>
                <td className="num">{r.trialStarts.toLocaleString()}</td>
                <td className="num">{r.trialConversions.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="raw-data-pagination">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            前へ
          </button>
          <span>
            {page + 1} / {totalPages}
          </span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
            次へ
          </button>
        </div>
      )}
    </div>
  );
}
