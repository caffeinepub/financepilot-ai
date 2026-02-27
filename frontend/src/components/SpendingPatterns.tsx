import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, TrendingUp, Award } from 'lucide-react';
import { useSpendingPatternsQuery } from '../hooks/useQueries';
import { formatCurrency, getCategoryLabel, getCategoryIcon } from '../lib/budgetUtils';

export default function SpendingPatterns() {
  const { data: patterns, isLoading } = useSpendingPatternsQuery();

  const risingCategories = patterns?.risingCategories ?? [];
  const hasSpike =
    patterns?.spendingSpikes && patterns.spendingSpikes.category !== '';
  const topCategories = patterns?.topCategories ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-foreground" />
        <h2 className="text-sm font-semibold text-foreground">Spending Patterns</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Rising Categories */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
              Rising Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <div className="flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            ) : risingCategories.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {risingCategories.map((cat) => (
                  <Badge
                    key={cat}
                    variant="secondary"
                    className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-700"
                  >
                    {getCategoryIcon(cat)} {getCategoryLabel(cat)}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No rising categories detected</p>
            )}
          </CardContent>
        </Card>

        {/* Spending Spikes */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              Spending Spikes
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : hasSpike && patterns ? (
              <div className="flex items-start gap-2">
                <span className="text-xl mt-0.5">
                  {getCategoryIcon(patterns.spendingSpikes.category)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {getCategoryLabel(patterns.spendingSpikes.category)}
                  </p>
                  <p className="text-xs text-destructive font-medium">
                    {formatCurrency(patterns.spendingSpikes.amount)} spike detected
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No unusual spending spikes detected</p>
            )}
          </CardContent>
        </Card>

        {/* Top 3 Spending Areas */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-primary" />
              Top 3 Spending Areas
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : topCategories.length > 0 ? (
              <div className="space-y-2">
                {topCategories.map((item, idx) => (
                  <div key={item.category} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-bold w-4 ${
                          idx === 0
                            ? 'text-amber-500'
                            : idx === 1
                              ? 'text-slate-400'
                              : 'text-amber-700'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="text-sm">{getCategoryIcon(item.category)}</span>
                      <span className="text-xs text-foreground font-medium">
                        {getCategoryLabel(item.category)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No spending data available</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
