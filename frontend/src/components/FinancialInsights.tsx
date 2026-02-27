import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, Trophy, Calendar, BarChart2 } from 'lucide-react';
import { useFinancialInsightsQuery } from '../hooks/useQueries';
import { formatCurrency, getCategoryLabel, getCategoryIcon } from '../lib/budgetUtils';

export default function FinancialInsights() {
  const { data: insights, isLoading } = useFinancialInsightsQuery();

  const percentageChange = insights ? Number(insights.monthlyTotals.percentageChange) : 0;
  const isIncrease = percentageChange > 0;
  const isDecrease = percentageChange < 0;

  const weeklySummary = insights?.weeklySummary ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <BarChart2 className="h-4 w-4 text-foreground" />
        <h2 className="text-sm font-semibold text-foreground">Financial Insights</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Highest Spending Category */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Top Spending Category
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : insights ? (
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getCategoryIcon(insights.topCategory)}</span>
                <div>
                  <p className="text-base font-bold font-display text-foreground">
                    {getCategoryLabel(insights.topCategory)}
                  </p>
                  <p className="text-xs text-muted-foreground">Highest this month</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Month-over-Month Change */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              {isIncrease ? (
                <TrendingUp className="h-3.5 w-3.5 text-destructive" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-budget-safe" />
              )}
              Month-over-Month
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <Skeleton className="h-8 w-28" />
            ) : insights ? (
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xl font-bold font-display ${
                      isIncrease
                        ? 'text-destructive'
                        : isDecrease
                          ? 'text-budget-safe'
                          : 'text-foreground'
                    }`}
                  >
                    {isIncrease ? '+' : ''}
                    {percentageChange}%
                  </span>
                  {isIncrease ? (
                    <TrendingUp className="h-4 w-4 text-destructive" />
                  ) : isDecrease ? (
                    <TrendingDown className="h-4 w-4 text-budget-safe" />
                  ) : null}
                </div>
                <div className="flex gap-3 mt-1">
                  <p className="text-xs text-muted-foreground">
                    Current: <span className="font-medium text-foreground">{formatCurrency(insights.monthlyTotals.current)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Prev: <span className="font-medium text-foreground">{formatCurrency(insights.monthlyTotals.previous)}</span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Weekly Summary */}
        <Card className="shadow-card sm:col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Weekly Spending Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <div className="flex gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 flex-1" />
                ))}
              </div>
            ) : weeklySummary.length > 0 ? (
              <div className="grid grid-cols-4 gap-2">
                {weeklySummary.map((amount, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center p-2 rounded-lg bg-muted/50 border border-border"
                  >
                    <span className="text-xs text-muted-foreground font-medium mb-1">
                      Week {idx + 1}
                    </span>
                    <span className="text-sm font-bold font-display text-foreground">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No weekly data available yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
