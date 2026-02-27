import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
  BudgetLimits,
  BudgetAnalytics,
  BudgetAlerts,
  UserProfile,
  FinancialInsights,
  SpendingPatternAnalysis,
  MonthSummary,
} from '../backend';

// ─── User Profile ────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Budget Limits ────────────────────────────────────────────────────────────

export function useGetBudgetLimits() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<BudgetLimits | null>({
    queryKey: ['budgetLimits', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getBudgetLimits(identity.getPrincipal());
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 30_000,
  });
}

export function useSetBudgetLimits() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (limits: BudgetLimits) => {
      if (!actor) throw new Error('Actor not available');
      await actor.setBudgetLimits(limits);
      await actor.updateBudgetAlerts();
    },
    onSuccess: () => {
      const principal = identity?.getPrincipal().toString();
      queryClient.invalidateQueries({ queryKey: ['budgetLimits', principal] });
      queryClient.invalidateQueries({ queryKey: ['budgetAnalytics', principal] });
      queryClient.invalidateQueries({ queryKey: ['budgetAlerts', principal] });
      queryClient.invalidateQueries({ queryKey: ['financialInsights'] });
      queryClient.invalidateQueries({ queryKey: ['spendingPatterns'] });
    },
  });
}

// ─── Budget Analytics ─────────────────────────────────────────────────────────

export function useGetBudgetAnalytics() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<BudgetAnalytics | null>({
    queryKey: ['budgetAnalytics', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getBudgetAnalytics(identity.getPrincipal());
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

// ─── Budget Alerts ────────────────────────────────────────────────────────────

export function useGetBudgetAlerts() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<BudgetAlerts | null>({
    queryKey: ['budgetAlerts', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getBudgetAlerts(identity.getPrincipal());
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

export function useUpdateBudgetAlerts() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateBudgetAlerts();
    },
    onSuccess: () => {
      const principal = identity?.getPrincipal().toString();
      queryClient.invalidateQueries({ queryKey: ['budgetAlerts', principal] });
      queryClient.invalidateQueries({ queryKey: ['budgetAnalytics', principal] });
    },
  });
}

// ─── Add Expense ──────────────────────────────────────────────────────────────

export function useAddExpense() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      year: bigint;
      month: bigint;
      category: string;
      amount: bigint;
      week: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addOrUpdateExpense(
        params.year,
        params.month,
        params.category,
        params.amount,
        params.week,
      );
    },
    onSuccess: () => {
      const principal = identity?.getPrincipal().toString();
      queryClient.invalidateQueries({ queryKey: ['budgetAnalytics', principal] });
      queryClient.invalidateQueries({ queryKey: ['budgetAlerts', principal] });
      queryClient.invalidateQueries({ queryKey: ['financialInsights'] });
      queryClient.invalidateQueries({ queryKey: ['spendingPatterns'] });
      queryClient.invalidateQueries({ queryKey: ['monthSummary'] });
    },
  });
}

// ─── Financial Insights ───────────────────────────────────────────────────────

export function useFinancialInsightsQuery() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<FinancialInsights | null>({
    queryKey: ['financialInsights'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getFinancialInsights();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 10_000,
    refetchInterval: 60_000,
  });
}

// ─── Spending Pattern Analysis ────────────────────────────────────────────────

export function useSpendingPatternsQuery() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<SpendingPatternAnalysis | null>({
    queryKey: ['spendingPatterns'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getSpendingPatternAnalysis();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 10_000,
    refetchInterval: 60_000,
  });
}

// ─── Month Summary ────────────────────────────────────────────────────────────

export function useMonthlySummaryQuery(year: bigint, month: bigint) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<MonthSummary | null>({
    queryKey: ['monthSummary', year.toString(), month.toString()],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getMonthSummary(year, month);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!identity,
    staleTime: 30_000,
  });
}
