import React, { useEffect, useState } from 'react';
import { useGetBudgetLimits, useSetBudgetLimits } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Loader2, DollarSign, Save } from 'lucide-react';
import { getCategoryIcon, getCategoryLabel } from '../lib/budgetUtils';

const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'entertainment', 'other'] as const;

type CategoryKey = typeof CATEGORIES[number];

interface FormValues {
  totalMonthlyLimit: string;
  food: string;
  transport: string;
  bills: string;
  shopping: string;
  entertainment: string;
  other: string;
}

const defaultValues: FormValues = {
  totalMonthlyLimit: '',
  food: '',
  transport: '',
  bills: '',
  shopping: '',
  entertainment: '',
  other: '',
};

export default function BudgetManagementForm() {
  const { data: budgetLimits, isLoading } = useGetBudgetLimits();
  const { mutateAsync: setBudgetLimits, isPending, isSuccess, isError, error } = useSetBudgetLimits();

  const [values, setValues] = useState<FormValues>(defaultValues);
  const [validationErrors, setValidationErrors] = useState<Partial<FormValues>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  // Pre-populate form with existing budget values
  useEffect(() => {
    if (budgetLimits) {
      setValues({
        totalMonthlyLimit: Number(budgetLimits.totalMonthlyLimit).toString(),
        food: Number(budgetLimits.categoryLimits.food).toString(),
        transport: Number(budgetLimits.categoryLimits.transport).toString(),
        bills: Number(budgetLimits.categoryLimits.bills).toString(),
        shopping: Number(budgetLimits.categoryLimits.shopping).toString(),
        entertainment: Number(budgetLimits.categoryLimits.entertainment).toString(),
        other: Number(budgetLimits.categoryLimits.other).toString(),
      });
    }
  }, [budgetLimits]);

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setShowSuccess(false);
  };

  const validate = (): boolean => {
    const errors: Partial<FormValues> = {};
    let valid = true;

    const checkField = (field: keyof FormValues, label: string) => {
      const val = values[field].trim();
      if (val === '') return; // Optional fields are allowed to be empty (0)
      const num = Number(val);
      if (isNaN(num) || num < 0 || !Number.isInteger(num)) {
        errors[field] = `${label} must be a non-negative whole number`;
        valid = false;
      }
    };

    checkField('totalMonthlyLimit', 'Total monthly limit');
    CATEGORIES.forEach((cat) => checkField(cat, getCategoryLabel(cat)));

    setValidationErrors(errors);
    return valid;
  };

  const parseValue = (val: string): bigint => {
    const trimmed = val.trim();
    if (trimmed === '') return BigInt(0);
    return BigInt(Math.max(0, Math.floor(Number(trimmed))));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await setBudgetLimits({
        totalMonthlyLimit: parseValue(values.totalMonthlyLimit),
        categoryLimits: {
          food: parseValue(values.food),
          transport: parseValue(values.transport),
          bills: parseValue(values.bills),
          shopping: parseValue(values.shopping),
          entertainment: parseValue(values.entertainment),
          other: parseValue(values.other),
        },
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 4000);
    } catch {
      // Error handled by mutation state
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Total Monthly Budget */}
      <Card className="shadow-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold font-display">
            <DollarSign className="h-4 w-4 text-primary" />
            Total Monthly Limit
          </CardTitle>
          <CardDescription>
            Set your overall monthly spending cap across all categories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="totalMonthlyLimit">Monthly Budget ($)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="totalMonthlyLimit"
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 3000"
                value={values.totalMonthlyLimit}
                onChange={(e) => handleChange('totalMonthlyLimit', e.target.value)}
                className="pl-7"
              />
            </div>
            {validationErrors.totalMonthlyLimit && (
              <p className="text-xs text-destructive">{validationErrors.totalMonthlyLimit}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Category Budgets */}
      <Card className="shadow-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold font-display">
            Category Budgets
          </CardTitle>
          <CardDescription>
            Set spending limits for individual categories. Leave blank to set no limit (0).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES.map((cat, idx) => (
              <React.Fragment key={cat}>
                <div className="space-y-2">
                  <Label htmlFor={cat} className="flex items-center gap-1.5">
                    <span>{getCategoryIcon(cat)}</span>
                    <span>{getCategoryLabel(cat)}</span>
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                      $
                    </span>
                    <Input
                      id={cat}
                      type="number"
                      min="0"
                      step="1"
                      placeholder="e.g. 500"
                      value={values[cat as CategoryKey]}
                      onChange={(e) => handleChange(cat as CategoryKey, e.target.value)}
                      className="pl-7"
                    />
                  </div>
                  {validationErrors[cat as CategoryKey] && (
                    <p className="text-xs text-destructive">
                      {validationErrors[cat as CategoryKey]}
                    </p>
                  )}
                </div>
                {idx === 1 && <Separator className="col-span-full sm:hidden" />}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex flex-col gap-3">
        {showSuccess && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 px-4 py-3 animate-slide-in">
            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              Budget limits saved successfully!
            </p>
          </div>
        )}
        {isError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
            <p className="text-sm text-destructive">
              Failed to save budget. Please try again.
            </p>
          </div>
        )}
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Budget Limits
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
