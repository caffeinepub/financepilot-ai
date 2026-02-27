import React from 'react';
import { Link } from '@tanstack/react-router';
import { useGetBudgetAnalytics, useGetBudgetAlerts, useGetBudgetLimits } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import BudgetOverview from '../components/BudgetOverview';
import BudgetAlertCards from '../components/BudgetAlertCards';
import FinancialInsights from '../components/FinancialInsights';
import SpendingPatterns from '../components/SpendingPatterns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bell,
  Settings,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  BarChart2,
} from 'lucide-react';
import { formatCurrency } from '../lib/budgetUtils';
import { BudgetAlertLevel } from '../backend';

export default function Dashboard() {
  const { identity } = useInternetIdentity();
  const { data: analytics, isLoading: analyticsLoading } = useGetBudgetAnalytics();
  const { data: alerts } = useGetBudgetAlerts();
  const { data: budgetLimits } = useGetBudgetLimits();

  // Count active alerts
  const activeAlertCount = React.useMemo(() => {
    if (!alerts) return 0;
    let count = 0;
    if (alerts.totalAlert !== BudgetAlertLevel.safe) count++;
    const cats = alerts.categoryAlerts;
    const catKeys = ['food', 'transport', 'bills', 'shopping', 'entertainment', 'other'] as const;
    for (const cat of catKeys) {
      if (cats[cat] !== BudgetAlertLevel.safe) count++;
    }
    return count;
  }, [alerts]);

  const hasBudget = !!budgetLimits;

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} overview
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/analytics">
              <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
              Analytics
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/budget">
              <Settings className="h-3.5 w-3.5 mr-1.5" />
              Budget
            </Link>
          </Button>
        </div>
      </div>

      {/* No budget CTA */}
      {!hasBudget && !analyticsLoading && (
        <Card className="border-primary/30 bg-primary/5 shadow-card">
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Set up your budget</p>
                <p className="text-xs text-muted-foreground">
                  Define your monthly spending limits to start tracking
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="flex-shrink-0">
              <Link to="/budget">
                Set Budget
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick stats */}
      {hasBudget && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Total Spent */}
          <Card className="shadow-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Spent</span>
              </div>
              {analyticsLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="text-xl font-bold font-display text-foreground">
                  {analytics ? formatCurrency(analytics.totalSpent) : '$0'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Remaining */}
          <Card className="shadow-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Remaining</span>
              </div>
              {analyticsLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="text-xl font-bold font-display text-foreground">
                  {analytics ? formatCurrency(analytics.totalRemaining) : '$0'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Usage % */}
          <Card className="shadow-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Used</span>
              </div>
              {analyticsLoading ? (
                <Skeleton className="h-6 w-16" />
              ) : (
                <div className="text-xl font-bold font-display text-foreground">
                  {analytics ? `${Number(analytics.totalUsagePercent)}%` : '0%'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="shadow-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <Bell className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground font-medium">Alerts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="text-xl font-bold font-display text-foreground">
                  {activeAlertCount}
                </div>
                {activeAlertCount > 0 && (
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alerts section */}
      {hasBudget && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Budget Alerts</h2>
            {activeAlertCount > 0 && (
              <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold">
                {activeAlertCount}
              </span>
            )}
          </div>
          <BudgetAlertCards />
        </div>
      )}

      {/* Budget Overview */}
      <BudgetOverview />

      {/* Financial Insights */}
      <FinancialInsights />

      {/* Spending Patterns */}
      <SpendingPatterns />
    </div>
  );
}
