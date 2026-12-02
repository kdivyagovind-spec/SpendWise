import { useState } from 'react';
import { CurrencyCode, TransactionCategory } from '../types/expense';
import { formatCurrency, getCategoryColor, getMonthLabel } from '../utils/format';

export interface MonthlySummaryItem {
  monthKey: string;
  income: number;
  expense: number;
}

interface MonthlyBarChartProps {
  data: MonthlySummaryItem[];
  currency: CurrencyCode;
  mode?: 'expenses' | 'comparison';
}

export function MonthlyBarChart({
  data,
  currency,
  mode = 'comparison',
}: MonthlyBarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-[#64748B]">
        No monthly data available yet.
      </div>
    );
  }

  const maxValue = Math.max(
    1,
    ...data.map((d) =>
      mode === 'expenses' ? d.expense : Math.max(d.income, d.expense)
    )
  );
  // Round nice ceiling
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
  const niceMax = Math.ceil(maxValue / magnitude) * magnitude || 100;

  const chartHeight = 220;
  const chartWidth = 600;
  const paddingLeft = 56;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 34;
  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const groupWidth = plotWidth / data.length;

  return (
    <div className="w-full">
      {mode === 'comparison' && (
        <div className="mb-4 flex items-center justify-end gap-5 text-xs font-medium text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#4A6FA5]" />
            <span>Income</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#243B64]" />
            <span>Expenses</span>
          </div>
        </div>
      )}

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-60 w-full overflow-visible"
          role="img"
          aria-label={
            mode === 'expenses'
              ? 'Monthly expense overview bar chart'
              : 'Monthly income versus expenses bar chart'
          }
        >
          {/* Grid lines & Y-axis labels */}
          {yTicks.map((ratio) => {
            const y = paddingTop + plotHeight * (1 - ratio);
            const val = niceMax * ratio;
            const formatted =
              val >= 1000
                ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
                : `${Math.round(val)}`;
            return (
              <g key={ratio}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartWidth - paddingRight}
                  y2={y}
                  stroke="#E4E7F0"
                  strokeDasharray={ratio === 0 ? undefined : '3 3'}
                  strokeWidth={1}
                />
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#64748B] font-mono text-[11px]"
                >
                  {formatted}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const centerX = paddingLeft + groupWidth * idx + groupWidth / 2;
            const barWidth =
              mode === 'expenses'
                ? Math.min(38, groupWidth * 0.48)
                : Math.min(24, groupWidth * 0.3);

            const expenseHeight = (item.expense / niceMax) * plotHeight;
            const incomeHeight = (item.income / niceMax) * plotHeight;
            const isHovered = hoveredIndex === idx;

            return (
              <g
                key={item.monthKey}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Hover column highlight */}
                <rect
                  x={paddingLeft + groupWidth * idx + 4}
                  y={paddingTop}
                  width={Math.max(0, groupWidth - 8)}
                  height={plotHeight}
                  rx={6}
                  fill={isHovered ? '#EEF0FF' : 'transparent'}
                  opacity={0.7}
                />

                {mode === 'expenses' ? (
                  <rect
                    x={centerX - barWidth / 2}
                    y={paddingTop + plotHeight - expenseHeight}
                    width={barWidth}
                    height={Math.max(0, expenseHeight)}
                    rx={4}
                    fill={isHovered ? '#1B2E4F' : '#243B64'}
                  />
                ) : (
                  <>
                    <rect
                      x={centerX - barWidth - 3}
                      y={paddingTop + plotHeight - incomeHeight}
                      width={barWidth}
                      height={Math.max(0, incomeHeight)}
                      rx={4}
                      fill={isHovered ? '#3B5D8F' : '#4A6FA5'}
                    />
                    <rect
                      x={centerX + 3}
                      y={paddingTop + plotHeight - expenseHeight}
                      width={barWidth}
                      height={Math.max(0, expenseHeight)}
                      rx={4}
                      fill={isHovered ? '#1B2E4F' : '#243B64'}
                    />
                  </>
                )}

                <text
                  x={centerX}
                  y={chartHeight - 8}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isHovered ? 'fill-[#243B64]' : 'fill-[#64748B]'
                  }`}
                >
                  {getMonthLabel(item.monthKey)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Accessible summary strip below chart on hover or default */}
        <div className="mt-2 flex min-h-7 items-center justify-between rounded-lg bg-[#F7F8FC] px-3 py-1.5 text-xs text-[#475569]">
          {hoveredIndex !== null && data[hoveredIndex] ? (
            <>
              <span className="font-semibold text-[#243B64]">
                {getMonthLabel(data[hoveredIndex].monthKey)}
              </span>
              <div className="flex items-center gap-4 font-mono tabular-nums">
                {mode === 'comparison' && (
                  <span>
                    Income:{' '}
                    <strong className="text-[#16A34A]">
                      {formatCurrency(data[hoveredIndex].income, currency)}
                    </strong>
                  </span>
                )}
                <span>
                  Expenses:{' '}
                  <strong className="text-[#243B64]">
                    {formatCurrency(data[hoveredIndex].expense, currency)}
                  </strong>
                </span>
              </div>
            </>
          ) : (
            <span className="text-[#64748B]">
              Hover over any month column to inspect exact totals.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export interface CategoryBreakdownItem {
  category: TransactionCategory;
  amount: number;
  count: number;
  percentage: number;
}

interface CategoryDonutChartProps {
  items: CategoryBreakdownItem[];
  totalAmount: number;
  currency: CurrencyCode;
}

export function CategoryDonutChart({
  items,
  totalAmount,
  currency,
}: CategoryDonutChartProps) {
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  if (items.length === 0 || totalAmount <= 0) {
    return (
      <div className="flex h-52 items-center justify-center text-sm text-[#64748B]">
        No expenses recorded for this period.
      </div>
    );
  }

  const size = 180;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const activeItem = items.find((i) => i.category === hoveredCat);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-44 w-44 shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label="Category expense breakdown donut chart"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#EEF0FF"
            strokeWidth={strokeWidth}
          />
          {items.map((item) => {
            const dashLength = (item.percentage / 100) * circumference;
            const dashOffset = -(cumulativePercent / 100) * circumference;
            cumulativePercent += item.percentage;
            const color = getCategoryColor(item.category);
            const isHovered = hoveredCat === item.category;

            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredCat(item.category)}
                onMouseLeave={() => setHoveredCat(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="max-w-full truncate text-[11px] font-medium text-[#64748B]">
            {activeItem ? activeItem.category : 'Total Spent'}
          </span>
          <span className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#243B64]">
            {formatCurrency(
              activeItem ? activeItem.amount : totalAmount,
              currency
            )}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {items.map((item) => {
          const color = getCategoryColor(item.category);
          const isHovered = hoveredCat === item.category;
          return (
            <div
              key={item.category}
              onMouseEnter={() => setHoveredCat(item.category)}
              onMouseLeave={() => setHoveredCat(null)}
              className={`rounded-lg px-2.5 py-1.5 transition-colors ${
                isHovered ? 'bg-[#EEF0FF]/70' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate font-medium text-[#1E293B]">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                  <span className="text-[#64748B]">
                    {item.percentage.toFixed(1)}%
                  </span>
                  <span className="font-semibold text-[#243B64]">
                    {formatCurrency(item.amount, currency)}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0FF]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, item.percentage)}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
