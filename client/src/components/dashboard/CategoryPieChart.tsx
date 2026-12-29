import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryBreakdownItem } from '../../types';
import { getCategoryColor } from '../../utils/categories';
import { formatINR, formatINRShort, formatPercentage } from '../../utils/format';

interface CategoryPieChartProps {
  items: CategoryBreakdownItem[];
  total: number;
  monthLabel: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: CategoryBreakdownItem;
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: getCategoryColor(item.category) }}
        />
        <span className="text-xs font-semibold text-slate-800">{item.category}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
        {formatINR(item.amount)}
      </p>
      <p className="text-[11px] text-slate-500">
        {formatPercentage(item.percentage)} · {item.count} transaction
        {item.count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export function CategoryPieChart({ items, total, monthLabel }: CategoryPieChartProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Expense Breakdown
        </h2>
        <p className="text-xs text-slate-500">By category for {monthLabel}</p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 min-h-[240px] items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-500">
          No expense transactions recorded for {monthLabel}.
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          <div className="relative h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {items.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={getCategoryColor(entry.category)}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-400">Total</span>
              <span className="text-base font-semibold text-slate-900 tabular-nums">
                {formatINRShort(total)}
              </span>
            </div>
          </div>

          <ul className="space-y-2">
            {items.slice(0, 6).map((item) => (
              <li
                key={item.category}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2 text-slate-700">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: getCategoryColor(item.category) }}
                  />
                  <span className="truncate font-medium">{item.category}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {formatINR(item.amount)}
                  </span>
                  <span className="w-11 text-right text-slate-400">
                    {formatPercentage(item.percentage)}
                  </span>
                </span>
              </li>
            ))}
            {items.length > 6 && (
              <li className="pt-1 text-center text-[11px] text-slate-400">
                +{items.length - 6} more categor{items.length - 6 === 1 ? 'y' : 'ies'}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
