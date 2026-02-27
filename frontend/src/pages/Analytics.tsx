import React, { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, TrendingUp, BarChart2, PieChart, Calendar } from 'lucide-react';
import {
  useFinancialInsightsQuery,
  useGetBudgetAnalytics,
  useGetBudgetLimits,
  useMonthlySummaryQuery,
} from '../hooks/useQueries';
import { formatCurrency, getCategoryLabel } from '../lib/budgetUtils';

// ─── Currency Tooltip ─────────────────────────────────────────────────────────

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CurrencyTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg p-3 text-xs">
      {label && <p className="font-semibold text-foreground mb-1">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }} className="font-medium">
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

// ─── Monthly Trend Chart ──────────────────────────────────────────────────────

function MonthlyTrendChart() {
  const now = new Date();
  const currentYear = BigInt(now.getFullYear());
  const currentMonth = BigInt(now.getMonth() + 1);

  // Fetch last 6 months
  const months = useMemo(() => {
    const result: { year: bigint; month: bigint; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push({
        year: BigInt(d.getFullYear()),
        month: BigInt(d.getMonth() + 1),
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      });
    }
    return result;
  }, []);

  const q0 = useMonthlySummaryQuery(months[0].year, months[0].month);
  const q1 = useMonthlySummaryQuery(months[1].year, months[1].month);
  const q2 = useMonthlySummaryQuery(months[2].year, months[2].month);
  const q3 = useMonthlySummaryQuery(months[3].year, months[3].month);
  const q4 = useMonthlySummaryQuery(months[4].year, months[4].month);
  const q5 = useMonthlySummaryQuery(months[5].year, months[5].month);

  const queries = [q0, q1, q2, q3, q4, q5];
  const isLoading = queries.some((q) => q.isLoading);

  const chartData = months.map((m, idx) => ({
    month: m.label,
    total: Number(queries[idx].data?.totalSpend ?? 0),
  }));

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Monthly Spending Trend
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 240)" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                width={50}
              />
              <Tooltip content={<CurrencyTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="total"
                name="Total Spend"
                stroke="oklch(0.55 0.18 185)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: 'oklch(0.55 0.18 185)' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Category Bar Chart ───────────────────────────────────────────────────────

function CategoryBarChart() {
  const { data: analytics, isLoading } = useGetBudgetAnalytics();

  const chartData = useMemo(() => {
    if (!analytics) return [];
    const cats = analytics.categorySummaries;
    return [
      { category: getCategoryLabel('food'), amount: Number(cats.food.spent) },
      { category: getCategoryLabel('transport'), amount: Number(cats.transport.spent) },
      { category: getCategoryLabel('bills'), amount: Number(cats.bills.spent) },
      { category: getCategoryLabel('shopping'), amount: Number(cats.shopping.spent) },
      { category: getCategoryLabel('entertainment'), amount: Number(cats.entertainment.spent) },
      { category: getCategoryLabel('other'), amount: Number(cats.other.spent) },
    ]
      .filter((d) => d.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [analytics]);

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BarChart2 className="h-4 w-4 text-primary" />
          Category Spending (This Month)
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 240)" />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                width={50}
              />
              <Tooltip content={<CurrencyTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar
                dataKey="amount"
                name="Spent"
                fill="oklch(0.55 0.18 185)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-56 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No spending data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Budget vs Actual Chart ───────────────────────────────────────────────────

function BudgetVsActualChart() {
  const { data: analytics, isLoading: analyticsLoading } = useGetBudgetAnalytics();
  const { data: limits, isLoading: limitsLoading } = useGetBudgetLimits();

  const isLoading = analyticsLoading || limitsLoading;

  const chartData = useMemo(() => {
    if (!analytics || !limits) return [];
    const cats = analytics.categorySummaries;
    const catLimits = limits.categoryLimits;
    return [
      {
        category: getCategoryLabel('food'),
        budget: Number(catLimits.food),
        actual: Number(cats.food.spent),
      },
      {
        category: getCategoryLabel('transport'),
        budget: Number(catLimits.transport),
        actual: Number(cats.transport.spent),
      },
      {
        category: getCategoryLabel('bills'),
        budget: Number(catLimits.bills),
        actual: Number(cats.bills.spent),
      },
      {
        category: getCategoryLabel('shopping'),
        budget: Number(catLimits.shopping),
        actual: Number(cats.shopping.spent),
      },
      {
        category: getCategoryLabel('entertainment'),
        budget: Number(catLimits.entertainment),
        actual: Number(cats.entertainment.spent),
      },
      {
        category: getCategoryLabel('other'),
        budget: Number(catLimits.other),
        actual: Number(cats.other.spent),
      },
    ].filter((d) => d.budget > 0 || d.actual > 0);
  }, [analytics, limits]);

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <PieChart className="h-4 w-4 text-primary" />
          Budget vs. Actual Spending
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 240)" />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                width={50}
              />
              <Tooltip content={<CurrencyTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar
                dataKey="budget"
                name="Budget"
                fill="oklch(0.65 0.12 240)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="actual"
                name="Actual"
                fill="oklch(0.55 0.18 185)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-56 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Set up your budget to see comparison</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Weekly Summary Chart ─────────────────────────────────────────────────────

function WeeklySummaryChart() {
  const { data: insights, isLoading } = useFinancialInsightsQuery();

  const chartData = useMemo(() => {
    if (!insights || insights.weeklySummary.length === 0) return [];
    return insights.weeklySummary.map((amount, idx) => ({
      week: `Week ${idx + 1}`,
      amount: Number(amount),
    }));
  }, [insights]);

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          Weekly Expense Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 240)" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(0.55 0.02 240)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                width={50}
              />
              <Tooltip content={<CurrencyTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar
                dataKey="amount"
                name="Weekly Spend"
                fill="oklch(0.6 0.16 160)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-56 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No weekly data available yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Analytics Page ───────────────────────────────────────────────────────────

export default function Analytics() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Visual Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Charts and insights for your spending patterns
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Dashboard
          </Link>
        </Button>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-4">
        <MonthlyTrendChart />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CategoryBarChart />
          <WeeklySummaryChart />
        </div>
        <BudgetVsActualChart />
      </div>
    </div>
  );
}
