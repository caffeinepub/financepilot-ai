import React from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { TrendingUp, Shield, PieChart, Bell } from 'lucide-react';

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === 'logging-in';

  const features = [
    {
      icon: PieChart,
      title: 'Budget Management',
      desc: 'Set monthly and category-specific spending limits',
    },
    {
      icon: TrendingUp,
      title: 'Spending Monitoring',
      desc: 'Track your expenses with real-time progress bars',
    },
    {
      icon: Bell,
      title: 'Smart Alerts',
      desc: 'Get notified at 80%, 90%, and 100% of your budget',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      desc: 'Your data is stored securely on the Internet Computer',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-10 max-w-lg">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary mb-4">
            <span className="text-primary-foreground text-2xl font-bold font-display">FP</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-foreground mb-3">
            FinancePilot <span className="text-primary">AI</span>
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Take control of your finances with intelligent budget management,
            real-time spending alerts, and visual progress tracking.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 w-full max-w-lg">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Button
          onClick={login}
          disabled={isLoggingIn}
          size="lg"
          className="h-11 px-8 text-base font-semibold"
        >
          {isLoggingIn ? (
            <>
              <span className="h-4 w-4 mr-2 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              Connecting...
            </>
          ) : (
            'Get Started — Login'
          )}
        </Button>
        <p className="text-xs text-muted-foreground mt-3">
          Secure login via Internet Identity
        </p>
      </div>
    </div>
  );
}
