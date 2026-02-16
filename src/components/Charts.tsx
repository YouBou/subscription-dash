import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import type { ChartDataPoint } from '../types';

// recharts Formatter expects value to be potentially undefined
type FmtVal = string | number | undefined;

interface Props {
  data: ChartDataPoint[];
}

function formatYenShort(n: number): string {
  if (n >= 100_000_000) return (n / 100_000_000).toFixed(1) + '億';
  if (n >= 10_000) return (n / 10_000).toFixed(0) + '万';
  return n.toLocaleString();
}

const commonAxisProps = {
  tick: { fontSize: 11, fill: '#94a3b8' },
  axisLine: { stroke: '#e2e8f0' },
  tickLine: false,
};

const commonGridProps = {
  strokeDasharray: '3 3',
  stroke: '#f1f5f9',
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="chart-card">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-body">{children}</div>
    </div>
  );
}

export function Charts({ data }: Props) {
  return (
    <div className="charts-grid">
      <ChartCard title="有効サブスクリプション数">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid {...commonGridProps} />
            <XAxis dataKey="label" {...commonAxisProps} />
            <YAxis {...commonAxisProps} tickFormatter={formatYenShort} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              formatter={(v: FmtVal) => [Number(v).toLocaleString(), '有効数']}
            />
            <Area
              type="monotone"
              dataKey="activeSubscriptions"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#activeGrad)"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="新規契約 / 解約">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid {...commonGridProps} />
            <XAxis dataKey="label" {...commonAxisProps} />
            <YAxis {...commonAxisProps} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              formatter={(v: FmtVal, name?: string) => [
                Number(v).toLocaleString(),
                name === 'newSubscriptions' ? '新規' : '解約',
              ]}
            />
            <Legend
              formatter={(value: string) => (value === 'newSubscriptions' ? '新規' : '解約')}
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
            />
            <Bar dataKey="newSubscriptions" fill="#10b981" radius={[3, 3, 0, 0]} />
            <Bar dataKey="cancellations" fill="#f43f5e" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="MRR（月次経常収益）">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid {...commonGridProps} />
            <XAxis dataKey="label" {...commonAxisProps} />
            <YAxis {...commonAxisProps} tickFormatter={(v) => '¥' + formatYenShort(v)} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              formatter={(v: FmtVal) => ['¥' + Number(v).toLocaleString(), 'MRR']}
            />
            <Area
              type="monotone"
              dataKey="mrr"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="url(#mrrGrad)"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="トライアル転換率">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid {...commonGridProps} />
            <XAxis dataKey="label" {...commonAxisProps} />
            <YAxis
              {...commonAxisProps}
              domain={[0, 1]}
              tickFormatter={(v) => (v * 100).toFixed(0) + '%'}
            />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              formatter={(v: FmtVal) => [(Number(v) * 100).toFixed(1) + '%', '転換率']}
            />
            <Line
              type="monotone"
              dataKey="trialConversionRate"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
