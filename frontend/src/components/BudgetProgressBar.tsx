import React from 'react';
import { getProgressBarStyle, formatCurrency } from '../lib/budgetUtils';

interface BudgetProgressBarProps {
  label: string;
  icon?: string;
  spent: bigint;
  limit: bigint;
  remaining: bigint;
  usagePercent: bigint;
  showAmounts?: boolean;
}

export default function BudgetProgressBar({
  label,
  icon,
  spent,
  limit,
  remaining,
  usagePercent,
  showAmounts = true,
}: BudgetProgressBarProps) {
  const percent = Number(usagePercent);
  const clampedPercent = Math.min(percent, 100);
  const barStyle = getProgressBarStyle(percent);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          {icon && <span className="text-base">{icon}</span>}
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {showAmounts && (
            <>
              <span className="font-semibold text-foreground">{formatCurrency(spent)}</span>
              <span>/</span>
              <span>{formatCurrency(limit)}</span>
            </>
          )}
          <span
            className="font-bold tabular-nums"
            style={{ color: barStyle.backgroundColor }}
          >
            {percent}%
          </span>
        </div>
      </div>

      {/* Progress track */}
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clampedPercent}%`,
            ...barStyle,
          }}
        />
      </div>

      {showAmounts && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {percent >= 100
              ? `Over by ${formatCurrency(spent - limit)}`
              : `${formatCurrency(remaining)} remaining`}
          </span>
          {percent >= 100 && (
            <span className="font-semibold text-red-600 dark:text-red-400">
              Overspent!
            </span>
          )}
        </div>
      )}
    </div>
  );
}
