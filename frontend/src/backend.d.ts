import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MonthSummary {
    weeklyTotals: Array<bigint>;
    totalSpend: bigint;
    perCategoryTotals: BudgetCategories;
}
export interface FinancialInsights {
    topCategory: string;
    weeklySummary: Array<bigint>;
    monthlyTotals: {
        previous: bigint;
        percentageChange: bigint;
        current: bigint;
    };
}
export interface BudgetAnalytics {
    categorySummaries: {
        other: CategorySpendingSummary;
        entertainment: CategorySpendingSummary;
        food: CategorySpendingSummary;
        transport: CategorySpendingSummary;
        bills: CategorySpendingSummary;
        shopping: CategorySpendingSummary;
    };
    totalSpent: bigint;
    totalRemaining: bigint;
    totalUsagePercent: bigint;
}
export interface BudgetAlerts {
    totalAlert: BudgetAlertLevel;
    categoryAlerts: {
        other: BudgetAlertLevel;
        entertainment: BudgetAlertLevel;
        food: BudgetAlertLevel;
        transport: BudgetAlertLevel;
        bills: BudgetAlertLevel;
        shopping: BudgetAlertLevel;
    };
}
export interface BudgetCategories {
    other: bigint;
    entertainment: bigint;
    food: bigint;
    transport: bigint;
    bills: bigint;
    shopping: bigint;
}
export interface CategorySpendingSummary {
    spent: bigint;
    usagePercent: bigint;
    remaining: bigint;
}
export interface SpendingPatternAnalysis {
    spendingSpikes: {
        category: string;
        amount: bigint;
    };
    topCategories: Array<{
        category: string;
        amount: bigint;
    }>;
    risingCategories: Array<string>;
}
export interface BudgetLimits {
    categoryLimits: BudgetCategories;
    totalMonthlyLimit: bigint;
}
export interface UserProfile {
    name: string;
}
export enum BudgetAlertLevel {
    warning = "warning",
    safe = "safe",
    overspending = "overspending",
    high_warning = "high_warning"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addOrUpdateExpense(year: bigint, month: bigint, category: string, amount: bigint, week: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getBudgetAlerts(user: Principal): Promise<BudgetAlerts>;
    getBudgetAnalytics(user: Principal): Promise<BudgetAnalytics>;
    getBudgetLimits(user: Principal): Promise<BudgetLimits>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFinancialInsights(): Promise<FinancialInsights>;
    getMonthSummary(year: bigint, month: bigint): Promise<MonthSummary>;
    getSpendingPatternAnalysis(): Promise<SpendingPatternAnalysis>;
    getTotalCategorySpending(user: Principal): Promise<BudgetCategories>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setBudgetLimits(limits: BudgetLimits): Promise<void>;
    updateBudgetAlerts(): Promise<void>;
}
