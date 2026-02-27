import React from 'react';
import { Link } from '@tanstack/react-router';
import BudgetManagementForm from '../components/BudgetManagementForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Settings } from 'lucide-react';

export default function BudgetManagement() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            <h1 className="text-xl font-bold font-display text-foreground">Budget Settings</h1>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Set your monthly spending limits and category budgets
          </p>
        </div>
      </div>

      <BudgetManagementForm />
    </div>
  );
}
