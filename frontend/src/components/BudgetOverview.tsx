import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, PieChart } from 'lucide-react';
import { useGetBudgetAnalytics } from '../hooks/useQueries';
import BudgetProgressBar from './BudgetProgressBar';
import { formatCurrency, getCategoryIcon, getCategoryLabel } from '../lib/budgetUtils';

const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'entertainment', 'other'] as const;

export default function BudgetOverview() {
  const { data: analytics, isLoading, error } = useGetBudgetAnalytics();

  if (isLoading) {
    return (
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold font-display">
            <PieChart className="h-4 w-4 text-primary" />
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error || !analytics) {
    return (
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold font-display">
            <PieChart className="h-4 w-4 text-primary" />
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <PieChart className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground font-medium">No budget set yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Set up your budget limits to track spending
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalPercent = Number(analytics.totalUsagePercent);
  const categorySummaries = analytics.categorySummaries;

  // Only show categories that have been spent on or have limits
  const activeCategories = CATEGORIES.filter((cat) => {
    const summary = categorySummaries[cat];
    return Number(summary.spent) > 0 || Number(summary.usagePercent) > 0;
  });

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-semibold font-display">
            <PieChart className="h-4 w-4 text-primary" />
            Budget Overview
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3" />
            <span>This month</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Overall Budget Summary */}
        <div className="rounded-lg bg-muted/50 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">Total Monthly Budget</span>
            <div className="text-right">
              <div className="text-lg font-bold font-display text-foreground">
                {formatCurrency(analytics.totalSpent)}
              </div>
              <div className="text-xs text-muted-foreground">
                of {formatCurrency(analytics.totalSpent + analytics.totalRemaining)}
              </div>
            </div>
          </div>
          <BudgetProgressBar
            label="Overall"
            spent={analytics.totalSpent}
            limit={analytics.totalSpent + analytics.totalRemaining}
            remaining={analytics.totalRemaining}
            usagePercent={analytics.totalUsagePercent}
            showAmounts={false}
          />
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Spent</div>
              <div className="text-sm font-semibold text-foreground">
                {formatCurrency(analytics.totalSpent)}
              </div>
            </div>
            <div className="text-center border-x border-border">
              <div className="text-xs text-muted-foreground">Remaining</div>
              <div className="text-sm font-semibold text-foreground">
                {formatCurrency(analytics.totalRemaining)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Used</div>
              <div className="text-sm font-semibold text-foreground">{totalPercent}%</div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        {activeCategories.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              By Category
            </h4>
            <div className="space-y-4">
              {activeCategories.map((cat) => {
                const summary = categorySummaries[cat];
                const limit = summary.spent + summary.remaining;
                return (
                  <BudgetProgressBar
                    key={cat}
                    label={getCategoryLabel(cat)}
                    icon={getCategoryIcon(cat)}
                    spent={summary.spent}
                    limit={limit}
                    remaining={summary.remaining}
                    usagePercent={summary.usagePercent}
                  />
                );
              })}
            </div>
          </div>
        )}

        {activeCategories.length === 0 && (
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">
              No spending recorded yet. Add expenses to see category breakdown.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
