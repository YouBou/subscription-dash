import { Users, UserPlus, UserMinus, DollarSign, RefreshCw } from 'lucide-react';
import type { AggregatedMetrics } from '../types';

interface Props {
  metrics: AggregatedMetrics;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toLocaleString();
}

function formatYen(n: number): string {
  if (n >= 100_000_000) return '¥' + (n / 100_000_000).toFixed(1) + '億';
  if (n >= 10_000) return '¥' + (n / 10_000).toFixed(0) + '万';
  return '¥' + n.toLocaleString();
}

function ChangeIndicator({ value, inverted = false }: { value: number; inverted?: boolean }) {
  const isPositive = inverted ? value < 0 : value > 0;
  const isNegative = inverted ? value > 0 : value < 0;

  return (
    <span className={`change-indicator ${isPositive ? 'positive' : isNegative ? 'negative' : ''}`}>
      {value > 0 ? '+' : ''}
      {value.toFixed(1)}%
      <span className="change-label">前期比</span>
    </span>
  );
}

export function KpiCards({ metrics }: Props) {
  const cards = [
    {
      title: '有効サブスク数',
      value: formatNumber(metrics.activeSubscriptions),
      change: metrics.activeChange,
      icon: Users,
      color: '#6366f1',
      inverted: false,
    },
    {
      title: '新規契約',
      value: formatNumber(metrics.newSubscriptions),
      change: metrics.newChange,
      icon: UserPlus,
      color: '#10b981',
      inverted: false,
    },
    {
      title: '解約数',
      value: formatNumber(metrics.cancellations),
      change: metrics.cancellationChange,
      icon: UserMinus,
      color: '#f43f5e',
      inverted: true,
    },
    {
      title: 'MRR',
      value: formatYen(metrics.mrr),
      change: metrics.mrrChange,
      icon: DollarSign,
      color: '#f59e0b',
      inverted: false,
    },
    {
      title: 'トライアル転換率',
      value: (metrics.trialConversionRate * 100).toFixed(1) + '%',
      change: metrics.trialConversionChange,
      icon: RefreshCw,
      color: '#8b5cf6',
      inverted: false,
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((card) => (
        <div key={card.title} className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">{card.title}</span>
            <div className="kpi-icon" style={{ backgroundColor: card.color + '18', color: card.color }}>
              <card.icon size={18} />
            </div>
          </div>
          <div className="kpi-value">{card.value}</div>
          <ChangeIndicator value={card.change} inverted={card.inverted} />
        </div>
      ))}
    </div>
  );
}
