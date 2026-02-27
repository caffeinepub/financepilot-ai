import React from 'react';
import { AlertTriangle, AlertCircle, XCircle, CheckCircle } from 'lucide-react';
import { BudgetAlertLevel } from '../backend';
import { useGetBudgetAlerts, useGetBudgetAnalytics } from '../hooks/useQueries';
import { getAlertLevelLabel, getAlertCardStyle, getCategoryLabel, getCategoryIcon } from '../lib/budgetUtils';
import { Skeleton } from '@/components/ui/skeleton';

const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'entertainment', 'other'] as const;

interface AlertCardProps {
  level: BudgetAlertLevel;
  name: string;
  icon?: string;
  usagePercent: number;
}

function AlertCard({ level, name, icon, usagePercent }: AlertCardProps) {
  const style = getAlertCardStyle(level);

  const Icon =
    level === BudgetAlertLevel.overspending
      ? XCircle
      : level === BudgetAlertLevel.high_warning
      ? AlertCircle
      : AlertTriangle;

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-3 animate-slide-in ${style.bg} ${style.border}`}
    >
      <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${style.icon}`} />
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-semibold ${style.text}`}>
          {icon && <span className="mr-1">{icon}</span>}
          {name}
        </div>
        <div className={`text-xs mt-0.5 ${style.text} opacity-80`}>
          {getAlertLevelLabel(level)} — {usagePercent}% of budget used
        </div>
      </div>
      <div
        className={`text-xs font-bold px-2 py-0.5 rounded-full ${style.bg} ${style.text} border ${style.border} flex-shrink-0`}
      >
        {getAlertLevelLabel(level)}
      </div>
    </div>
  );
}

export default function BudgetAlertCards() {
  const { data: alerts, isLoading: alertsLoading } = useGetBudgetAlerts();
  const { data: analytics } = useGetBudgetAnalytics();

  if (alertsLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </div>
    );
  }

  if (!alerts) return null;

  const activeAlerts: AlertCardProps[] = [];

  // Check overall budget alert
  if (alerts.totalAlert !== BudgetAlertLevel.safe) {
    activeAlerts.push({
      level: alerts.totalAlert,
      name: 'Overall Monthly Budget',
      usagePercent: analytics ? Number(analytics.totalUsagePercent) : 0,
    });
  }

  // Check category alerts
  const categoryAlerts = alerts.categoryAlerts;
  for (const cat of CATEGORIES) {
    const level = categoryAlerts[cat];
    if (level !== BudgetAlertLevel.safe) {
      const catAnalytics = analytics?.categorySummaries[cat];
      activeAlerts.push({
        level,
        name: getCategoryLabel(cat),
        icon: getCategoryIcon(cat),
        usagePercent: catAnalytics ? Number(catAnalytics.usagePercent) : 0,
      });
    }
  }

  if (activeAlerts.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 p-3">
        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
        <div>
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            All budgets on track
          </p>
          <p className="text-xs text-green-700 dark:text-green-300 opacity-80">
            You're within all your spending limits
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {activeAlerts.map((alert, i) => (
        <AlertCard key={`${alert.name}-${i}`} {...alert} />
      ))}
    </div>
  );
}
