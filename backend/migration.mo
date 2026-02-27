import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type BudgetCategories = {
    food : Nat;
    transport : Nat;
    bills : Nat;
    shopping : Nat;
    entertainment : Nat;
    other : Nat;
  };

  type BudgetLimits = {
    totalMonthlyLimit : Nat;
    categoryLimits : BudgetCategories;
  };

  type CategorySpendingSummary = {
    spent : Nat;
    remaining : Nat;
    usagePercent : Nat;
  };

  type BudgetAnalytics = {
    totalSpent : Nat;
    totalRemaining : Nat;
    totalUsagePercent : Nat;
    categorySummaries : {
      food : CategorySpendingSummary;
      transport : CategorySpendingSummary;
      bills : CategorySpendingSummary;
      shopping : CategorySpendingSummary;
      entertainment : CategorySpendingSummary;
      other : CategorySpendingSummary;
    };
  };

  type BudgetAlertLevel = {
    #safe;
    #warning;
    #high_warning;
    #overspending;
  };

  type BudgetAlerts = {
    totalAlert : BudgetAlertLevel;
    categoryAlerts : {
      food : BudgetAlertLevel;
      transport : BudgetAlertLevel;
      bills : BudgetAlertLevel;
      shopping : BudgetAlertLevel;
      entertainment : BudgetAlertLevel;
      other : BudgetAlertLevel;
    };
  };

  public type MonthSummary = {
    totalSpend : Nat;
    perCategoryTotals : BudgetCategories;
    weeklyTotals : [Nat];
  };

  type OldActor = {
    userProfiles : Map.Map<Principal, { name : Text }>;
    budgetLimits : Map.Map<Principal, BudgetLimits>;
    budgetAlerts : Map.Map<Principal, BudgetAlerts>;
    totalCategorySpending : Map.Map<Principal, BudgetCategories>;
  };

  type NewActor = {
    userProfiles : Map.Map<Principal, { name : Text }>;
    monthSummaries : Map.Map<Text, MonthSummary>;
    budgetLimits : Map.Map<Principal, BudgetLimits>;
    budgetAlerts : Map.Map<Principal, BudgetAlerts>;
    totalCategorySpending : Map.Map<Principal, BudgetCategories>;
  };

  public func run(old : OldActor) : NewActor {
    let monthSummaries = Map.empty<Text, MonthSummary>();
    { old with monthSummaries };
  };
};
