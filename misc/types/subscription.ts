// Subscription types — mirror the backend contract at /api/subscriptions.
// Plans, prices, limits, and entitlements are always server-owned values;
// the frontend never hardcodes or validates pricing itself.

export type PlanFeature = {
  searchVisibility: 'standard' | 'improved' | 'priority' | 'premium';
  featuredBadge: boolean;
  support: 'standard' | 'priority';
  dripContent: boolean;
};

export type PlanLimit = {
  activeCourses: number | 'unlimited';
  totalVideoMinutes: number | 'unlimited';
};

export interface SubscriptionPlan {
  slug: 'silver' | 'gold' | 'platinum' | string;
  name: string;
  tagline: string | null;
  sortOrder: number;
  isActive: boolean;
  currency: string;
  // Total price per prepaid term (null = term not offered)
  price1Month: number | null;
  price3Months: number | null;
  price6Months: number | null;
  price12Months: number | null;
  limits: PlanLimit;
  features: PlanFeature;
}

export interface SubscriptionEntitlements {
  plan: string; // 'Free' | plan display name
  planSlug: string | null;
  limits: PlanLimit;
  features: PlanFeature;
  subscriptionEndsAt: string | null;
}

export interface SubscriptionHistoryEntry {
  id: string;
  planSlug: string;
  planSnapshot: { name: string; limits: PlanLimit; features: PlanFeature } | null;
  durationMonths: number;
  amountPaid: string;
  status: 'pending' | 'active' | 'expired' | 'superseded' | 'failed';
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
}

export interface SubscriptionStatus extends SubscriptionEntitlements {
  history: SubscriptionHistoryEntry[];
}

export interface CheckoutResponse {
  authorizationUrl: string;
  accessCode?: string;
  reference: string;
  subscriptionId: string;
  price: number;
  currency: string;
}

export interface SubscriptionVerifyResponse {
  verified: boolean;
  skipped: boolean;
  subscription: SubscriptionEntitlements | null;
}

export const DURATION_OPTIONS: { months: PlanDuration; label: string; discount?: string }[] = [
  { months: 1, label: '1 month' },
  { months: 3, label: '3 months', discount: '10% off' },
  { months: 6, label: '6 months', discount: '25% off' },
  { months: 12, label: '12 months', discount: '35% off' },
];

export type PlanDuration = 1 | 3 | 6 | 12;

export const priceForDuration = (plan: SubscriptionPlan, months: PlanDuration): number | null => {
  switch (months) {
    case 1: return plan.price1Month;
    case 3: return plan.price3Months;
    case 6: return plan.price6Months;
    case 12: return plan.price12Months;
    default: return null;
  }
};

export const formatPlanPrice = (amount: number | null, currency = 'NGN'): string => {
  if (amount == null) return '—';
  const symbol = currency === 'NGN' ? '₦' : `${currency} `;
  return `${symbol}${amount.toLocaleString()}`;
};
