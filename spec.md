# Specification

## Summary
**Goal:** Add a Financial Insights Engine, Spending Pattern Analysis, and a Visual Analytics page to the FinancePilot AI dashboard.

**Planned changes:**
- Add a backend query function that returns highest spending category, current vs. previous month totals, percentage change, and weekly spending summary for the current month.
- Add a backend query function that returns rising expense categories, unusual spending spikes, and top 3 spending categories for the current month.
- Add stable storage for per-month spending summaries (total spend, per-category totals, weekly totals), recomputed on every expense add/delete, with a query to retrieve by year-month key.
- Add a Financial Insights section to the dashboard with four auto-refreshing cards: highest spending category, month-over-month change (with directional arrow), top 3 spending areas, and weekly spending summary.
- Add a Spending Patterns section to the dashboard below Financial Insights, with cards for rising categories (colored badges), spending spike alerts, and empty states when no patterns are detected.
- Add a Visual Analytics page accessible from the navigation with four responsive Recharts charts: monthly spending trend (last 6 months), per-category bar chart, budget vs. actual grouped bar chart, and weekly expense totals bar chart.
- Add `useFinancialInsightsQuery`, `useSpendingPatternsQuery`, and `useMonthlySummaryQuery` hooks to `useQueries.ts`, following existing conventions; existing expense mutation hooks invalidate the new query keys on success.

**User-visible outcome:** Users can view auto-generated financial insight cards and spending pattern alerts on the dashboard, and navigate to a dedicated Visual Analytics page to explore interactive charts showing spending trends, category breakdowns, budget vs. actual comparisons, and weekly totals.
