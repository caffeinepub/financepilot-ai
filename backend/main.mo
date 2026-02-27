import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import List "mo:core/List";
import Migration "migration";
import Int "mo:core/Int";
import Time "mo:core/Time";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type BudgetCategories = {
    food : Nat;
    transport : Nat;
    bills : Nat;
    shopping : Nat;
    entertainment : Nat;
    other : Nat;
  };

  public type BudgetLimits = {
    totalMonthlyLimit : Nat;
    categoryLimits : BudgetCategories;
  };

  public type CategorySpendingSummary = {
    spent : Nat;
    remaining : Nat;
    usagePercent : Nat;
  };

  public type BudgetAnalytics = {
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

  public type BudgetAlertLevel = {
    #safe;
    #warning;
    #high_warning;
    #overspending;
  };

  public type BudgetAlerts = {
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

  public type FinancialInsights = {
    topCategory : Text;
    monthlyTotals : {
      current : Nat;
      previous : Nat;
      percentageChange : Int;
    };
    weeklySummary : [Nat];
  };

  public type SpendingPatternAnalysis = {
    risingCategories : [Text];
    spendingSpikes : {
      category : Text;
      amount : Nat;
    };
    topCategories : [{
      category : Text;
      amount : Nat;
    }];
  };

  let monthSummaries = Map.empty<Text, MonthSummary>();

  let budgetLimits = Map.empty<Principal, BudgetLimits>();
  let budgetAlerts = Map.empty<Principal, BudgetAlerts>();
  let totalCategorySpending = Map.empty<Principal, BudgetCategories>();

  public query ({ caller }) func getBudgetLimits(user : Principal) : async BudgetLimits {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own budget limits");
    };
    switch (budgetLimits.get(user)) {
      case (null) { Runtime.trap("No budget limits set for this user.") };
      case (?limits) { limits };
    };
  };

  public shared ({ caller }) func setBudgetLimits(limits : BudgetLimits) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set budgets");
    };
    budgetLimits.add(caller, limits);
  };

  public query ({ caller }) func getTotalCategorySpending(user : Principal) : async BudgetCategories {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own spending data");
    };
    switch (totalCategorySpending.get(user)) {
      case (null) {
        {
          food = 0;
          transport = 0;
          bills = 0;
          shopping = 0;
          entertainment = 0;
          other = 0;
        }
      };
      case (?totals) { totals };
    };
  };

  public query ({ caller }) func getBudgetAnalytics(user : Principal) : async BudgetAnalytics {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own budget analytics");
    };

    let limits = switch (budgetLimits.get(user)) {
      case (null) { Runtime.trap("No budget limits set for this user.") };
      case (?l) { l };
    };

    let totals = switch (totalCategorySpending.get(user)) {
      case (null) {
        {
          food = 0;
          transport = 0;
          bills = 0;
          shopping = 0;
          entertainment = 0;
          other = 0;
        }
      };
      case (?t) { t };
    };

    let totalSpent = totals.food + totals.transport + totals.bills + totals.shopping + totals.entertainment + totals.other;
    let totalRemaining = if (limits.totalMonthlyLimit > totalSpent) {
      limits.totalMonthlyLimit - totalSpent;
    } else { 0 };
    let totalUsagePercent = if (limits.totalMonthlyLimit == 0) { 0 } else {
      (totalSpent * 100) / limits.totalMonthlyLimit;
    };

    let categorySummaries = {
      food = {
        spent = totals.food;
        remaining = if (limits.categoryLimits.food > totals.food) {
          limits.categoryLimits.food - totals.food;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.food == 0) { 0 } else {
          (totals.food * 100) / limits.categoryLimits.food;
        };
      };
      transport = {
        spent = totals.transport;
        remaining = if (limits.categoryLimits.transport > totals.transport) {
          limits.categoryLimits.transport - totals.transport;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.transport == 0) { 0 } else {
          (totals.transport * 100) / limits.categoryLimits.transport;
        };
      };
      bills = {
        spent = totals.bills;
        remaining = if (limits.categoryLimits.bills > totals.bills) {
          limits.categoryLimits.bills - totals.bills;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.bills == 0) { 0 } else {
          (totals.bills * 100) / limits.categoryLimits.bills;
        };
      };
      shopping = {
        spent = totals.shopping;
        remaining = if (limits.categoryLimits.shopping > totals.shopping) {
          limits.categoryLimits.shopping - totals.shopping;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.shopping == 0) { 0 } else {
          (totals.shopping * 100) / limits.categoryLimits.shopping;
        };
      };
      entertainment = {
        spent = totals.entertainment;
        remaining = if (limits.categoryLimits.entertainment > totals.entertainment) {
          limits.categoryLimits.entertainment - totals.entertainment;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.entertainment == 0) { 0 } else {
          (totals.entertainment * 100) / limits.categoryLimits.entertainment;
        };
      };
      other = {
        spent = totals.other;
        remaining = if (limits.categoryLimits.other > totals.other) {
          limits.categoryLimits.other - totals.other;
        } else { 0 };
        usagePercent = if (limits.categoryLimits.other == 0) { 0 } else {
          (totals.other * 100) / limits.categoryLimits.other;
        };
      };
    };

    {
      totalSpent;
      totalRemaining;
      totalUsagePercent;
      categorySummaries;
    };
  };

  public query ({ caller }) func getBudgetAlerts(user : Principal) : async BudgetAlerts {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own budget alerts");
    };
    switch (budgetAlerts.get(user)) {
      case (null) { Runtime.trap("No budget alerts available for this user.") };
      case (?alerts) { alerts };
    };
  };

  public shared ({ caller }) func updateBudgetAlerts() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update budget alerts");
    };

    if (AccessControl.isAdmin(accessControlState, caller)) {
      // Admins can recalculate alerts for all users
      for ((user, limits) in budgetLimits.entries()) {
        let totals = switch (totalCategorySpending.get(user)) {
          case (null) {
            {
              food = 0;
              transport = 0;
              bills = 0;
              shopping = 0;
              entertainment = 0;
              other = 0;
            }
          };
          case (?t) { t };
        };

        let totalAlert = getAlertLevel(
          totals.food + totals.transport + totals.bills + totals.shopping + totals.entertainment + totals.other,
          limits.totalMonthlyLimit,
        );

        let categoryAlerts = {
          food = getAlertLevel(totals.food, limits.categoryLimits.food);
          transport = getAlertLevel(totals.transport, limits.categoryLimits.transport);
          bills = getAlertLevel(totals.bills, limits.categoryLimits.bills);
          shopping = getAlertLevel(totals.shopping, limits.categoryLimits.shopping);
          entertainment = getAlertLevel(totals.entertainment, limits.categoryLimits.entertainment);
          other = getAlertLevel(totals.other, limits.categoryLimits.other);
        };

        budgetAlerts.add(user, { totalAlert; categoryAlerts });
      };
    } else {
      // Regular users can only update their own alerts
      let limits = switch (budgetLimits.get(caller)) {
        case (null) { Runtime.trap("No budget limits set for this user.") };
        case (?l) { l };
      };

      let totals = switch (totalCategorySpending.get(caller)) {
        case (null) {
          {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          }
        };
        case (?t) { t };
      };

      let totalAlert = getAlertLevel(
        totals.food + totals.transport + totals.bills + totals.shopping + totals.entertainment + totals.other,
        limits.totalMonthlyLimit,
      );

      let categoryAlerts = {
        food = getAlertLevel(totals.food, limits.categoryLimits.food);
        transport = getAlertLevel(totals.transport, limits.categoryLimits.transport);
        bills = getAlertLevel(totals.bills, limits.categoryLimits.bills);
        shopping = getAlertLevel(totals.shopping, limits.categoryLimits.shopping);
        entertainment = getAlertLevel(totals.entertainment, limits.categoryLimits.entertainment);
        other = getAlertLevel(totals.other, limits.categoryLimits.other);
      };

      budgetAlerts.add(caller, { totalAlert; categoryAlerts });
    };
  };

  func getAlertLevel(spent : Nat, limit : Nat) : BudgetAlertLevel {
    if (limit == 0) { return #safe };

    let percent = (spent * 100) / limit;

    if (percent < 80) { #safe }
    else if (percent < 90) { #warning }
    else if (percent < 100) { #high_warning }
    else { #overspending };
  };

  func monthKey(year : Nat, month : Nat) : Text {
    let yearStr = year.toText();
    let monthStr = if (month < 10) { "0" # month.toText() } else { month.toText() };
    yearStr # "-" # monthStr;
  };

  public shared ({ caller }) func addOrUpdateExpense(year : Nat, month : Nat, category : Text, amount : Nat, week : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add expenses");
    };

    let key = monthKey(year, month);

    let existingSummary = switch (monthSummaries.get(key)) {
      case (?summary) { summary };
      case (null) {
        {
          totalSpend = 0;
          perCategoryTotals = {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          };
          weeklyTotals = [];
        };
      };
    };

    let newPerCategoryTotals = switch (category) {
      case ("food") { { existingSummary.perCategoryTotals with food = existingSummary.perCategoryTotals.food + amount } };
      case ("transport") { { existingSummary.perCategoryTotals with transport = existingSummary.perCategoryTotals.transport + amount } };
      case ("bills") { { existingSummary.perCategoryTotals with bills = existingSummary.perCategoryTotals.bills + amount } };
      case ("shopping") { { existingSummary.perCategoryTotals with shopping = existingSummary.perCategoryTotals.shopping + amount } };
      case ("entertainment") { { existingSummary.perCategoryTotals with entertainment = existingSummary.perCategoryTotals.entertainment + amount } };
      case ("other") { { existingSummary.perCategoryTotals with other = existingSummary.perCategoryTotals.other + amount } };
      case (_) { existingSummary.perCategoryTotals };
    };

    let newWeeklyTotals = if (week <= 4) {
      let mutWeeklyTotals = if (existingSummary.weeklyTotals.size() < 4) {
        Array.tabulate(4, func(i) { if (i < existingSummary.weeklyTotals.size()) { existingSummary.weeklyTotals[i] } else { 0 } });
      } else { existingSummary.weeklyTotals };
      Array.tabulate(mutWeeklyTotals.size(), func(i) { if (i == (week - 1).toInt() or false) { mutWeeklyTotals[i] + amount } else { mutWeeklyTotals[i] } });
    } else { existingSummary.weeklyTotals };

    let newTotalSpend = existingSummary.totalSpend + amount;

    let newSummary : MonthSummary = {
      totalSpend = newTotalSpend;
      perCategoryTotals = newPerCategoryTotals;
      weeklyTotals = newWeeklyTotals;
    };

    monthSummaries.add(key, newSummary);
  };

  public query ({ caller }) func getMonthSummary(year : Nat, month : Nat) : async MonthSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view month summaries");
    };
    let key = monthKey(year, month);
    switch (monthSummaries.get(key)) {
      case (?summary) { summary };
      case (null) { Runtime.trap("No summary found for the specified month.") };
    };
  };

  public query ({ caller }) func getFinancialInsights() : async FinancialInsights {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view financial insights");
    };

    let currentTime = Time.now();
    let nanosecondsInYear = 31536000000000;
    let nanosecondsInMonth = 2628000000000;

    let currentYear = (currentTime / nanosecondsInYear) + 1970;
    let currentMonth = ((currentTime % nanosecondsInYear) / nanosecondsInMonth).toNat();
    let currentMonthNat = currentMonth + 1;
    let currentYearNat = currentYear.toNat();

    let currentKey = monthKey(currentYearNat, currentMonthNat);
    let previousMonthNat = if (currentMonthNat == 1) { 12 } else { currentMonthNat - 1 };
    let previousYearNat = if (currentMonthNat == 1) { currentYearNat - 1 } else { currentYearNat };
    let previousKey = monthKey(previousYearNat, previousMonthNat);

    let currentSummary = switch (monthSummaries.get(currentKey)) {
      case (?summary) { summary };
      case (null) {
        {
          totalSpend = 0;
          perCategoryTotals = {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          };
          weeklyTotals = [];
        };
      };
    };

    let previousSummary = switch (monthSummaries.get(previousKey)) {
      case (?summary) { summary };
      case (null) {
        {
          totalSpend = 0;
          perCategoryTotals = {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          };
          weeklyTotals = [];
        };
      };
    };

    let topCategory =
      if (currentSummary.perCategoryTotals.food >= currentSummary.perCategoryTotals.transport and
         currentSummary.perCategoryTotals.food >= currentSummary.perCategoryTotals.bills and
         currentSummary.perCategoryTotals.food >= currentSummary.perCategoryTotals.shopping and
         currentSummary.perCategoryTotals.food >= currentSummary.perCategoryTotals.entertainment and
         currentSummary.perCategoryTotals.food >= currentSummary.perCategoryTotals.other
      ) { "food" }
      else if (currentSummary.perCategoryTotals.transport >= currentSummary.perCategoryTotals.bills and
        currentSummary.perCategoryTotals.transport >= currentSummary.perCategoryTotals.shopping and
        currentSummary.perCategoryTotals.transport >= currentSummary.perCategoryTotals.entertainment and
        currentSummary.perCategoryTotals.transport >= currentSummary.perCategoryTotals.other
      ) { "transport" }
      else if (currentSummary.perCategoryTotals.bills >= currentSummary.perCategoryTotals.shopping and
        currentSummary.perCategoryTotals.bills >= currentSummary.perCategoryTotals.entertainment and
        currentSummary.perCategoryTotals.bills >= currentSummary.perCategoryTotals.other
      ) { "bills" }
      else if (currentSummary.perCategoryTotals.shopping >= currentSummary.perCategoryTotals.entertainment and currentSummary.perCategoryTotals.shopping >= currentSummary.perCategoryTotals.other) {
        "shopping";
      } else if (currentSummary.perCategoryTotals.entertainment >= currentSummary.perCategoryTotals.other) {
        "entertainment";
      } else { "other" };

    let percentageChange = if (previousSummary.totalSpend == 0) {
      if (currentSummary.totalSpend > 0) { 100 } else { 0 };
    } else {
      let change = (currentSummary.totalSpend - previousSummary.totalSpend).toInt();
      let percent = ((change * 100).toNat() / previousSummary.totalSpend).toInt();
      percent;
    };

    {
      topCategory;
      monthlyTotals = {
        current = currentSummary.totalSpend;
        previous = previousSummary.totalSpend;
        percentageChange;
      };
      weeklySummary = currentSummary.weeklyTotals;
    };
  };

  public query ({ caller }) func getSpendingPatternAnalysis() : async SpendingPatternAnalysis {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view spending pattern analysis");
    };

    let currentTime = Time.now();
    let nanosecondsInYear = 31536000000000;
    let nanosecondsInMonth = 2628000000000;

    let currentYear = (currentTime / nanosecondsInYear) + 1970;
    let currentMonth = ((currentTime % nanosecondsInYear) / nanosecondsInMonth).toNat();
    let currentMonthNat = currentMonth + 1;
    let currentYearNat = currentYear.toNat();
    let previousMonthNat = if (currentMonthNat == 1) { 12 } else { currentMonthNat - 1 };
    let previousYearNat = if (currentMonthNat == 1) { currentYearNat - 1 } else { currentYearNat };

    let currentKey = monthKey(currentYearNat, currentMonthNat);
    let previousKey = monthKey(previousYearNat, previousMonthNat);

    let currentSummary = switch (monthSummaries.get(currentKey)) {
      case (?summary) { summary };
      case (null) {
        {
          totalSpend = 0;
          perCategoryTotals = {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          };
          weeklyTotals = [];
        };
      };
    };

    let previousSummary = switch (monthSummaries.get(previousKey)) {
      case (?summary) { summary };
      case (null) {
        {
          totalSpend = 0;
          perCategoryTotals = {
            food = 0;
            transport = 0;
            bills = 0;
            shopping = 0;
            entertainment = 0;
            other = 0;
          };
          weeklyTotals = [];
        };
      };
    };

    let risingCategories = List.empty<Text>();
    if (currentSummary.perCategoryTotals.food > previousSummary.perCategoryTotals.food) {
      risingCategories.add("food");
    };
    if (currentSummary.perCategoryTotals.transport > previousSummary.perCategoryTotals.transport) {
      risingCategories.add("transport");
    };
    if (currentSummary.perCategoryTotals.bills > previousSummary.perCategoryTotals.bills) {
      risingCategories.add("bills");
    };
    if (currentSummary.perCategoryTotals.shopping > previousSummary.perCategoryTotals.shopping) {
      risingCategories.add("shopping");
    };
    if (currentSummary.perCategoryTotals.entertainment > previousSummary.perCategoryTotals.entertainment) {
      risingCategories.add("entertainment");
    };
    if (currentSummary.perCategoryTotals.other > previousSummary.perCategoryTotals.other) {
      risingCategories.add("other");
    };

    let findSpendingSpike = func(category : Text, currentTotal : Nat, currentWeeklyTotals : [Nat]) : ?{ category : Text; amount : Nat } {
      let avgTotal = if (currentWeeklyTotals.size() > 0) {
        let totalSum = currentWeeklyTotals.foldLeft(0, func(acc, x) { acc + x });
        totalSum / currentWeeklyTotals.size();
      } else { 0 };

      if (avgTotal > 0) {
        for (amount in currentWeeklyTotals.values()) {
          if (amount > avgTotal * 2) {
            return ?{ category; amount };
          };
        };
      };
      null;
    };

    let spendingSpikes = List.empty<{ category : Text; amount : Nat }>();
    switch (findSpendingSpike("food", currentSummary.perCategoryTotals.food, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };
    switch (findSpendingSpike("transport", currentSummary.perCategoryTotals.transport, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };
    switch (findSpendingSpike("bills", currentSummary.perCategoryTotals.bills, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };
    switch (findSpendingSpike("shopping", currentSummary.perCategoryTotals.shopping, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };
    switch (findSpendingSpike("entertainment", currentSummary.perCategoryTotals.entertainment, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };
    switch (findSpendingSpike("other", currentSummary.perCategoryTotals.other, currentSummary.weeklyTotals)) {
      case (?spike) { spendingSpikes.add({ category = spike.category; amount = spike.amount }) };
      case (null) {};
    };

    let topCategories = List.empty<{ category : Text; amount : Nat }>();
    topCategories.add({ category = "food"; amount = currentSummary.perCategoryTotals.food });
    topCategories.add({ category = "transport"; amount = currentSummary.perCategoryTotals.transport });
    topCategories.add({ category = "bills"; amount = currentSummary.perCategoryTotals.bills });
    topCategories.add({ category = "shopping"; amount = currentSummary.perCategoryTotals.shopping });
    topCategories.add({ category = "entertainment"; amount = currentSummary.perCategoryTotals.entertainment });
    topCategories.add({ category = "other"; amount = currentSummary.perCategoryTotals.other });

    let sortedTopCategories = topCategories.toArray().sort(
      func(a, b) {
        if (a.amount > b.amount) { Nat.compare(b.amount, a.amount) } else {
          Nat.compare(a.amount, b.amount);
        };
      }
    );

    let top3Categories = if (sortedTopCategories.size() > 3) {
      [sortedTopCategories[0], sortedTopCategories[1], sortedTopCategories[2]];
    } else {
      sortedTopCategories;
    };

    {
      risingCategories = risingCategories.toArray();
      spendingSpikes = {
        category = if (spendingSpikes.isEmpty()) { "" } else {
          spendingSpikes.toArray()[0].category;
        };
        amount = if (spendingSpikes.isEmpty()) { 0 } else {
          spendingSpikes.toArray()[0].amount;
        };
      };
      topCategories = top3Categories;
    };
  };
};
