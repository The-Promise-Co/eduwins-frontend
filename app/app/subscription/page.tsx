'use client';

import { useState, useEffect, ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSubscriptionPlans, useSubscription, useStartSubscriptionCheckout } from '@/misc/hooks/api/subscriptions';
import { useUser } from '@/misc/context/UserContext';
import {
  formatPlanPrice,
  priceForDuration,
  DURATION_OPTIONS,
  type PlanDuration,
  type SubscriptionPlan,
} from '@/misc/types/subscription';
import {
  Gem,
  CheckCircle2,
  Loader2,
  AlertCircle,
  BadgeCheck,
  Infinity as InfinityIcon,
} from 'lucide-react';
import PageHeader from '@/misc/components/PageHeader';

const PLAN_ORDER = ['silver', 'gold', 'platinum'];

const TIER_META: Record<string, { dot: string; popular: boolean }> = {
  silver: { dot: 'bg-gray-400', popular: false },
  gold: { dot: 'bg-secondary', popular: true },
  platinum: { dot: 'bg-primary', popular: false },
};

/** Sentence-case helper — keeps feature copy consistent with neighboring rows. */
const capitalizeFirst = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

const describeLimit = (limit: number | 'unlimited', unit: string): ReactElement =>
  limit === 'unlimited' ? (
    <span className="inline-flex items-center gap-1"><InfinityIcon size={12} className="shrink-0 mt-0.5" /> Unlimited {unit}</span>
  ) : (
    <span>{limit} {unit}</span>
  );

export default function SubscriptionPage(): ReactElement {
  const router = useRouter();
  const { user } = useUser();
  const [duration, setDuration] = useState<PlanDuration>(1);
  const [startingPlan, setStartingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  const plansQuery = useSubscriptionPlans();
  const subscriptionQuery = useSubscription();
  const checkoutMutation = useStartSubscriptionCheckout();

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'teacher') {
      router.replace('/app/dashboard');
    }
  }, [user, router]);

  const plans = (plansQuery.data?.plans || []).slice()
    .sort((a, b) => {
      const ai = PLAN_ORDER.indexOf(a.slug);
      const bi = PLAN_ORDER.indexOf(b.slug);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });

  const subscription = subscriptionQuery.data;
  const currentPlan = subscriptionQuery.isLoading ? null : (subscription?.plan || 'Free');
  const isActivePaid = Boolean(subscription?.planSlug);
  const daysLeft = subscription?.subscriptionEndsAt
    ? Math.max(0, Math.ceil((new Date(subscription.subscriptionEndsAt).getTime() - Date.now()) / 86400000))
    : null;

  const startCheckout = async (plan: SubscriptionPlan) => {
    setError('');
    setStartingPlan(plan.slug);
    try {
      const data = await checkoutMutation.mutateAsync({ plan: plan.slug, duration });
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        setError('Checkout could not be started. Please try again.');
        setStartingPlan(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not start checkout. Please try again.');
      setStartingPlan(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Subscription"
        subtitle="Choose the plan that fits where your teaching is heading"
      />

      {/* Current plan — the page's primary element */}
      <div className="bg-primary rounded-2xl p-6 md:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center shrink-0">
            <Gem size={22} className="text-primary" />
          </div>
          <div>
            {currentPlan === null ? (
              <div className="h-8 w-40 rounded-lg bg-white/25 animate-pulse" />
            ) : (
              <h2 className="text-2xl font-black leading-tight">
                {isActivePaid ? <>Your {currentPlan} plan</> : 'Free plan'}
              </h2>
            )}
            {isActivePaid && subscription?.subscriptionEndsAt ? (
              <p className="text-sm text-white/70 mt-1">
                Active until{' '}
                <span className="font-bold text-secondary">
                  {new Date(subscription.subscriptionEndsAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                {daysLeft !== null && daysLeft > 0 && daysLeft <= 7 && (
                  <> — renew to keep your benefits.</>
                )}
              </p>
            ) : currentPlan !== null && subscription?.limits ? (
              <p className="text-sm text-white/70 mt-1">
                {describeLimit(subscription.limits.activeCourses, 'active course' + (subscription.limits.activeCourses === 1 ? '' : 's'))}
                {' · '}
                {describeLimit(subscription.limits.totalVideoMinutes, 'video minutes included')}
              </p>
            ) : null}
          </div>
        </div>
        {isActivePaid && daysLeft !== null && (
          <div className="sm:text-right shrink-0">
            <p className="text-4xl font-black text-secondary leading-none tabular-nums">{daysLeft}</p>
            <p className="text-xs text-white/70 font-medium mt-1">{daysLeft === 1 ? 'day remaining' : 'days remaining'}</p>
          </div>
        )}
      </div>

      {/* Alert */}
      {error && (
        <div className="p-4 rounded-xl text-sm font-medium border bg-red-50 text-red-700 border-red-100 flex items-start gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {/* Upgrade options — heading owns the billing-term selector */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="lg:pt-2">
            <h2 className="text-xl font-black text-primary">Upgrade options</h2>
            <p className="text-sm text-gray-500 mt-0.5">Pick a billing term — longer terms save more each month.</p>
          </div>
          <div className="inline-flex flex-wrap gap-1 rounded-full bg-gray-100 p-1" role="group" aria-label="Billing term">
            {DURATION_OPTIONS.map((option) => (
              <button
                key={option.months}
                onClick={() => setDuration(option.months)}
                aria-pressed={duration === option.months}
                className={`py-1.5 px-4 rounded-full text-sm font-bold transition ${
                  duration === option.months
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-gray-700 hover:text-primary'
                }`}
              >
                {option.label}
                {option.discount && (
                  <span className={`ml-1.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider leading-none ${
                    duration === option.months
                      ? 'bg-white/10 text-secondary'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {option.discount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Plans */}
        {plansQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6" role="status" aria-busy="true" aria-label="Loading plans">
          {['silver', 'gold', 'platinum'].map((slug) => (
            <div key={slug} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="h-[31px] bg-gray-50" />
              <div className="p-6">
                <div className="h-3 w-16 rounded bg-gray-100 animate-pulse mb-2" />
                <div className="h-9 w-32 rounded bg-gray-100 animate-pulse mb-6" />
                <div className="h-11 rounded-xl bg-gray-100 animate-pulse mb-6" />
                <div className="h-3 w-10 rounded bg-gray-50 animate-pulse mb-4" />
                <div className="space-y-3">
                  <div className="h-3 w-full rounded bg-gray-50 animate-pulse" />
                  <div className="h-3 w-5/6 rounded bg-gray-50 animate-pulse" />
                  <div className="h-3 w-2/3 rounded bg-gray-50 animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : plansQuery.isError ? (
        <div className="p-4 rounded-xl text-sm font-medium border bg-red-50 text-red-700 border-red-100 flex items-start gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>Could not load plans. Check your connection and try again.</span>
          <button
            onClick={() => plansQuery.refetch()}
            className="ml-auto shrink-0 text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-lg bg-red-700 text-white hover:bg-red-800 transition"
          >
            Retry
          </button>
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <Gem size={28} className="text-gray-300 mx-auto mb-3" />
          <h2 className="text-base font-black text-gray-900 mb-1">No plans available yet</h2>
          <p className="text-sm text-gray-500">Subscription plans are being set up. Check back again shortly.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          {plans.map((plan) => {
            const meta = TIER_META[plan.slug] || { dot: 'bg-gray-400', popular: false };
            const price = priceForDuration(plan, duration);
            const isCurrent = subscription?.planSlug === plan.slug;
            const isStarting = checkoutMutation.isPending && startingPlan === plan.slug;
            const bannerText = isCurrent ? 'Your Current Plan' : meta.popular ? 'Most Popular' : null;
            const ctaUnavailable = subscriptionQuery.isLoading;

            return (
              <div
                key={plan.slug}
                className={`relative bg-white rounded-2xl overflow-hidden flex flex-col transition-shadow hover:shadow-lg ${
                  meta.popular ? 'border-2 border-secondary shadow-md' : 'border border-gray-100 shadow-sm'
                } ${isCurrent ? 'ring-2 ring-emerald-400' : ''}`}
              >
                <div
                  {...(bannerText ? {} : { 'aria-hidden': true as const })}
                  className={`text-center text-[10px] font-black uppercase tracking-widest leading-[15px] py-2 ${
                    isCurrent
                      ? 'bg-emerald-700 text-white'
                      : meta.popular
                        ? 'bg-secondary text-primary'
                        : 'text-transparent select-none hidden md:block'
                  }`}
                >
                  {bannerText ?? '\u00A0'}
                </div>

                <div className="p-6 flex flex-col flex-1">
                  {/* Tier name & price */}
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                    <h2 className="text-xs font-black uppercase tracking-widest text-gray-500">{plan.name}</h2>
                  </div>
                  {plan.tagline && <p className="text-xs text-gray-500 mb-2">{plan.tagline}</p>}
                  <div className="flex items-end gap-1 mb-1">
                    <span className="text-3xl font-black text-primary">{formatPlanPrice(price, plan.currency)}</span>
                    <span className="text-xs text-gray-500 font-medium pb-1">/ {duration} {duration === 1 ? 'month' : 'months'}</span>
                  </div>
                  <p
                    className={`text-[10px] text-gray-500 mb-5 ${duration > 1 && price != null ? '' : 'invisible'}`}
                  >
                    ≈ {formatPlanPrice(price != null ? Math.round(price / duration) : 0, plan.currency)}/mo
                  </p>

                  {/* CTA — the current plan is renewable: re-purchase restarts
                      the term immediately (prepaid, no proration). */}
                  {price == null ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl text-sm font-bold bg-gray-100 text-gray-400 cursor-not-allowed mb-6 flex items-center justify-center gap-2"
                    >
                      Not available for this term
                    </button>
                  ) : (
                    <button
                      onClick={() => startCheckout(plan)}
                      disabled={checkoutMutation.isPending || ctaUnavailable}
                      className={`w-full py-3 rounded-xl text-sm font-bold mb-6 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                        meta.popular
                          ? 'bg-secondary text-primary hover:bg-secondary/90'
                          : 'bg-primary text-white hover:bg-primary/90'
                      }`}
                    >
                      {isStarting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span className="sr-only">Starting checkout…</span>
                        </>
                      ) : isCurrent ? (
                        <><Gem size={14} /> Renew — {duration} {duration === 1 ? 'month' : 'months'}</>
                      ) : isActivePaid ? (
                        <><Gem size={14} /> Switch to {plan.name}</>
                      ) : (
                        <><Gem size={14} /> Subscribe Now</>
                      )}
                    </button>
                  )}

                  {/* Entitlements */}
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">Includes</p>
                    <div className="flex items-start gap-2.5 text-xs text-gray-700">
                      <BadgeCheck size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                      {describeLimit(plan.limits.activeCourses, 'active courses')}
                    </div>
                    <div className="flex items-start gap-2.5 text-xs text-gray-700">
                      <BadgeCheck size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                      {describeLimit(plan.limits.totalVideoMinutes, 'video minutes')}
                    </div>
                    {plan.features.dripContent && (
                      <div className="flex items-start gap-2.5 text-xs text-gray-700">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>Drip lesson organization</span>
                      </div>
                    )}
                    {plan.features.featuredBadge && (
                      <div className="flex items-start gap-2.5 text-xs text-gray-700">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>Featured teacher badge</span>
                      </div>
                    )}
                    <div className="flex items-start gap-2.5 text-xs text-gray-700">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{capitalizeFirst(plan.features.searchVisibility)} search visibility</span>
                    </div>
                    {plan.features.support === 'priority' && (
                      <div className="flex items-start gap-2.5 text-xs text-gray-700">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>Priority support</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </section>

      <p className="text-center text-xs text-gray-600">
        Questions about our plans?{' '}
        <Link href="/support/faq" className="text-primary font-bold hover:underline">
          Read our FAQ
        </Link>
      </p>
    </div>
  );
}
