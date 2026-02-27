import { BudgetAlertLevel } from '../backend';

export type AlertLevel = BudgetAlertLevel;

export function getAlertLevelFromPercent(percent: number): BudgetAlertLevel {
  if (percent >= 100) return BudgetAlertLevel.overspending;
  if (percent >= 90) return BudgetAlertLevel.high_warning;
  if (percent >= 80) return BudgetAlertLevel.warning;
  return BudgetAlertLevel.safe;
}

export function getProgressColor(percent: number): string {
  if (percent >= 100) return 'bg-budget-overspending';
  if (percent >= 90) return 'bg-budget-high-warning';
  if (percent >= 80) return 'bg-budget-warning';
  return 'bg-budget-safe';
}

export function getProgressBarStyle(percent: number): React.CSSProperties {
  if (percent >= 100) return { backgroundColor: 'oklch(0.55 0.22 25)' };
  if (percent >= 90) return { backgroundColor: 'oklch(0.65 0.2 45)' };
  if (percent >= 80) return { backgroundColor: 'oklch(0.72 0.18 75)' };
  return { backgroundColor: 'oklch(0.55 0.15 145)' };
}

export function getAlertLevelLabel(level: BudgetAlertLevel): string {
  switch (level) {
    case BudgetAlertLevel.warning: return 'Warning';
    case BudgetAlertLevel.high_warning: return 'High Warning';
    case BudgetAlertLevel.overspending: return 'Overspending';
    default: return 'Safe';
  }
}

export function getAlertCardStyle(level: BudgetAlertLevel): {
  bg: string;
  border: string;
  text: string;
  icon: string;
} {
  switch (level) {
    case BudgetAlertLevel.warning:
      return {
        bg: 'bg-yellow-50 dark:bg-yellow-950/30',
        border: 'border-yellow-300 dark:border-yellow-700',
        text: 'text-yellow-800 dark:text-yellow-200',
        icon: 'text-yellow-500',
      };
    case BudgetAlertLevel.high_warning:
      return {
        bg: 'bg-orange-50 dark:bg-orange-950/30',
        border: 'border-orange-300 dark:border-orange-700',
        text: 'text-orange-800 dark:text-orange-200',
        icon: 'text-orange-500',
      };
    case BudgetAlertLevel.overspending:
      return {
        bg: 'bg-red-50 dark:bg-red-950/30',
        border: 'border-red-300 dark:border-red-700',
        text: 'text-red-800 dark:text-red-200',
        icon: 'text-red-500',
      };
    default:
      return {
        bg: 'bg-green-50 dark:bg-green-950/30',
        border: 'border-green-300 dark:border-green-700',
        text: 'text-green-800 dark:text-green-200',
        icon: 'text-green-500',
      };
  }
}

export function formatCurrency(amount: bigint | number): string {
  const num = typeof amount === 'bigint' ? Number(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    food: '🍽️',
    transport: '🚗',
    bills: '📄',
    shopping: '🛍️',
    entertainment: '🎬',
    other: '📦',
  };
  return icons[category] || '📦';
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    food: 'Food & Dining',
    transport: 'Transport',
    bills: 'Bills & Utilities',
    shopping: 'Shopping',
    entertainment: 'Entertainment',
    other: 'Other',
  };
  return labels[category] || category;
}

// Need React import for CSSProperties
import React from 'react';
