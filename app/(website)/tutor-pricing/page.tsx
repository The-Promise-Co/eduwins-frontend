'use client';

import { useState, Fragment, ReactElement } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Gem,
  Minus,
  Search,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useSubscriptionPlans } from '@/misc/hooks/api/subscriptions';
import { useUser } from '@/misc/context/UserContext';
import {
  DURATION_OPTIONS,
  formatPlanPrice,
  priceForDuration,
  type PlanDuration,
  type SubscriptionPlan,
} from '@/misc/types/subscription';

/* ── data ──────────────────────────────────────────── */

const PLAN_ORDER = ['silver', 'gold', 'platinum'];

const TIER_META: Record<string, { dot: string; check: string; popular: boolean; bestFor: string }> = {
  silver: {
    dot: 'bg-gray-400',
    check: 'text-gray-400',
    popular: false,
    bestFor: 'Tutors growing a steady course catalog',
  },
  gold: {
    dot: 'bg-[#FFB81C]',
    check: 'text-[#FFB81C]',
    popular: true,
    bestFor: 'Tutors ready to grow and get discovered',
  },
  platinum: {
    dot: 'bg-[#001A72]',
    check: 'text-[#001A72]',
    popular: false,
    bestFor: 'Full-time tutors running a teaching business',
  },
};

/** Static Free plan — limits mirror the published FAQ copy. */
const FREE_PLAN = {
  name: 'Free',
  dot: 'bg-emerald-500',
  check: 'text-emerald-500',
  bestFor: 'Best for getting started',
  includes: [
    'Create courses & publish your profile',
    'Accept bookings & live sessions',
    'Escrow-protected lesson payments',
    'Verified reviews & trust score',
    'Standard support',
  ],
};

/** Static Free-plan values for the comparison table (same data as the card + FAQ). */
const FREE_TABLE: Pick<SubscriptionPlan, 'limits' | 'features'> = {
  limits: { activeCourses: 2, totalVideoMinutes: 50 },
  features: { searchVisibility: 'standard', featuredBadge: false, support: 'standard', dripContent: false },
};

/** What the 30% service fee covers — shown as one quiet inline row. */
const FEE_COVERS = ['Escrow protection', 'Student marketing', 'Live classes & courses', 'Human support'];

/** Never-charged list, kept for the transparency ask but toned down. */
const NEVER_CHARGED = [
  'No listing fee',
  'No fee to receive bookings',
  'No payout fee',
  'No charge to chat with parents',
];

const FAQS = [
  {
    q: 'How much does Eduwins take?',
    a: 'A flat 30% service fee applies to every completed lesson. On a ₦5,000 lesson, ₦3,500 is credited to your wallet. The fee covers escrow protection, marketing that brings students to you, the teaching platform, and support — there are no other per-lesson deductions.',
  },
  {
    q: 'How much does it cost to join?',
    a: 'Nothing. Creating a tutor account and listing your profile is completely free — the Free plan has real limits (2 active courses, 50 minutes of video) but no expiry date. You only ever pay for an optional upgrade.',
  },
  {
    q: 'What do paid subscription tiers give me?',
    a: 'Silver, Gold, and Platinum raise your course and video limits and unlock benefits like better search visibility, a featured badge, and priority support — so you can publish more courses and get booked more often.',
  },
  {
    q: 'How do subscription terms work?',
    a: 'Paid plans are prepaid for 1, 3, 6, or 12 months. Longer terms cost less per month — up to 35% off with the 12-month term. Switching or upgrading takes effect immediately from your purchase date.',
  },
  {
    q: 'What happens if I cancel or don\'t renew?',
    a: 'Your courses and lessons stay live for your students — nothing is deleted. You simply return to Free plan limits until you have room again or subscribe.',
  },
  {
    q: 'Are there any hidden fees?',
    a: 'No. The lesson service fee and your optional subscription are the only costs, ever. No listing fee, no fee to receive booking requests, no payout or withdrawal fee, and no charge to chat with parents.',
  },
];

/* ── helpers ───────────────────────────────────────── */

const visibilityLabel = (v: SubscriptionPlan['features']['searchVisibility']): string =>
  ({ standard: 'Standard', improved: 'Improved', priority: 'Priority', premium: 'Premium' }[v]);

/** Human-readable checklist lines derived from server-owned plan limits & features. */
const planFeatureLines = (plan: SubscriptionPlan): string[] => {
  const { limits, features } = plan;
  const lines = [
    limits.activeCourses === 'unlimited'
      ? 'Unlimited active courses'
      : `${limits.activeCourses} active course${limits.activeCourses === 1 ? '' : 's'}`,
    limits.totalVideoMinutes === 'unlimited'
      ? 'Unlimited video minutes'
      : `${limits.totalVideoMinutes.toLocaleString()} video minutes`,
    `${visibilityLabel(features.searchVisibility)} search placement`,
  ];
  if (features.featuredBadge) lines.push('Featured tutor badge');
  if (features.dripContent) lines.push('Drip-release course lessons');
  lines.push(features.support === 'priority' ? 'Priority support' : 'Standard support');
  return lines;
};

/** Normalized cell values for the comparison table, from server-owned plan data. */
const tableValues = (plan: Pick<SubscriptionPlan, 'limits' | 'features'>) => ({
  active: plan.limits.activeCourses === 'unlimited' ? 'Unlimited' : String(plan.limits.activeCourses),
  video: plan.limits.totalVideoMinutes === 'unlimited'
    ? 'Unlimited'
    : plan.limits.totalVideoMinutes.toLocaleString(),
  visibility: visibilityLabel(plan.features.searchVisibility),
  badge: plan.features.featuredBadge,
  drip: plan.features.dripContent,
  support: plan.features.support === 'priority' ? 'Priority' : 'Standard',
});

type TableCell = boolean | string;
type TableGroup = { group: string; rows: { label: string; desc?: string; values: TableCell[] }[] };

/** Declarative comparison rows — `pick` reads each column's normalized values. */
const TABLE_ROWS: {
  group: string;
  label: string;
  desc?: string;
  pick: (v: ReturnType<typeof tableValues>) => TableCell;
}[] = [
  { group: 'Teach', label: 'Active courses', pick: (v) => v.active },
  { group: 'Teach', label: 'Video minutes included', pick: (v) => v.video },
  { group: 'Teach', label: 'Teach online & in-person', pick: () => true },
  { group: 'Get discovered', label: 'Search placement', pick: (v) => v.visibility },
  { group: 'Get discovered', label: 'Featured tutor badge', pick: (v) => v.badge },
  { group: 'Get discovered', label: 'Drip-release course lessons', pick: (v) => v.drip },
  { group: 'Payments', label: 'Escrow-protected payments', pick: () => true },
  { group: 'Payments', label: 'Service fee per lesson', desc: 'A flat rate on every completed lesson', pick: () => '30%' },
  { group: 'Payments', label: 'Withdraw to any Nigerian bank', pick: () => true },
  { group: 'Support', label: 'Support access', pick: (v) => v.support },
];

/* ── page ──────────────────────────────────────────── */

export default function TutorPricingPage(): ReactElement {
  const { user } = useUser();
  const [duration, setDuration] = useState<PlanDuration>(1);
  const plansQuery = useSubscriptionPlans();

  const plans = (plansQuery.data?.plans || []).slice().sort((a, b) => {
    const ai = PLAN_ORDER.indexOf(a.slug);
    const bi = PLAN_ORDER.indexOf(b.slug);
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
  });

  const tutorCtaHref = user?.role === 'teacher' ? '/app/subscription' : '/register?role=tutor';
  const tutorCtaLabel = user?.role === 'teacher' ? 'Manage Your Subscription' : 'Get Started Free';

  // Comparison table — only built once the public catalog resolves; skip on error/empty.
  const columns: { name: string; dot: string; popular: boolean; data: Pick<SubscriptionPlan, 'limits' | 'features'> }[] =
    plans.length > 0
      ? [
          { name: 'Free', dot: FREE_PLAN.dot, popular: false, data: FREE_TABLE },
          ...plans.map((p) => ({
            name: p.name,
            dot: TIER_META[p.slug]?.dot || 'bg-gray-400',
            popular: TIER_META[p.slug]?.popular || false,
            data: p,
          })),
        ]
      : [];

  const valueList = columns.map((col) => tableValues(col.data));

  const tableGroups: TableGroup[] = columns.length === 0
    ? []
    : TABLE_ROWS.reduce<TableGroup[]>((acc, def) => {
        let group = acc.find((g) => g.group === def.group);
        if (!group) {
          group = { group: def.group, rows: [] };
          acc.push(group);
        }
        group.rows.push({
          label: def.label,
          desc: def.desc,
          values: valueList.map((v) => def.pick(v)),
        });
        return acc;
      }, []);

  const renderCta = (href: string, label: string, extraClass = '', disabled = false) => (
    <Link
      href={href}
      aria-disabled={disabled || undefined}
      className={`inline-flex items-center justify-center gap-2 font-black text-sm px-6 py-3 rounded-2xl transition ${
        disabled
          ? 'pointer-events-none bg-gray-100 text-gray-400 cursor-not-allowed'
          : extraClass || 'bg-[#001A72] text-white hover:bg-[#001A72]/90'
      }`}
    >
      {label} {!disabled && <ArrowRight size={16} />}
    </Link>
  );

  return (
    <div className="min-h-screen bg-white">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-[#001A72] pt-24 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#FFB81C]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.1] mb-6">
            Grow your tutoring<br />
            <span className="text-[#FFB81C]">business your way</span>
          </h1>

          <p className="text-white/70 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Find students, get booked, and get paid securely — start free, and upgrade only when you&apos;re ready.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href={tutorCtaHref}
              className="inline-flex items-center justify-center gap-2 bg-[#FFB81C] text-[#001A72] font-black text-base px-8 py-4 rounded-2xl hover:bg-[#FFB81C]/90 transition shadow-xl shadow-[#FFB81C]/20 hover:-translate-y-0.5"
            >
              {tutorCtaLabel} <ArrowRight size={18} />
            </Link>
            <Link
              href="#plans"
              className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white font-bold text-base px-8 py-4 rounded-2xl hover:bg-white/15 transition"
            >
              Compare Plans
            </Link>
          </div>

          <p className="mt-8 text-sm text-white/50">
            Looking to learn instead?{' '}
            <Link href="/search" className="inline-flex items-center gap-1.5 font-semibold text-[#FFB81C] hover:text-white transition">
              <Search size={14} /> Find a tutor
            </Link>
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60 L0 30 Q360 0 720 30 Q1080 60 1440 30 L1440 60 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ── PLAN CARDS ── */}
      <section id="plans" className="py-20 px-4 sm:px-6 lg:px-8 bg-white scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs font-black text-[#FFB81C] uppercase tracking-widest mb-2">Plans & Fees</p>
            <h2 className="text-3xl md:text-4xl font-black text-[#001A72]">Start Free. Upgrade When You&apos;re Ready.</h2>
          </div>

          {/* billing term selector */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex flex-wrap justify-center gap-1 rounded-full bg-gray-50 border border-gray-100 p-1" role="group" aria-label="Billing term">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.months}
                  onClick={() => setDuration(option.months)}
                  aria-pressed={duration === option.months}
                  className={`py-1.5 px-4 rounded-full text-sm font-bold transition ${
                    duration === option.months
                      ? 'bg-[#001A72] text-white shadow-sm'
                      : 'text-gray-700 hover:text-[#001A72]'
                  }`}
                >
                  {option.label}
                  {option.discount && (
                    <span className={`ml-1.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider leading-none ${
                      duration === option.months
                        ? 'bg-white/10 text-[#FFB81C]'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {option.discount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Free plan — static */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${FREE_PLAN.dot}`} />
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-700">{FREE_PLAN.name}</h3>
                </div>
                <p className="text-sm text-gray-500 mb-1">{FREE_PLAN.bestFor}</p>
                <p className="mt-4 mb-2 text-xs font-bold text-gray-700">Free includes:</p>
                <ul className="space-y-2.5 flex-1 mb-6">
                  {FREE_PLAN.includes.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={15} className={`${FREE_PLAN.check} mt-0.5 shrink-0`} /> {f}
                    </li>
                  ))}
                </ul>
                <div className="h-px bg-gray-100 mb-4" />
                <p className="mb-4">
                  <span className="text-3xl font-black text-[#001A72]">₦0</span>
                  <span className="text-sm text-gray-400 font-medium"> forever</span>
                </p>
                {renderCta('/register?role=tutor', user?.role === 'teacher' ? 'Your Current Plan' : 'Create Free Account', 'bg-[#001A72] text-white hover:bg-[#001A72]/90 w-full')}
              </div>
            </div>

            {/* Paid plans — live from the public plans catalog */}
            {plansQuery.isLoading ? (
              <>
                {['silver', 'gold', 'platinum'].map((slug) => (
                  <div key={slug} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6" role="status" aria-busy="true">
                    <div className="h-3 w-20 rounded bg-gray-100 animate-pulse mb-3" />
                    <div className="h-3 w-full rounded bg-gray-50 animate-pulse mb-6" />
                    <div className="space-y-3 mb-6">
                      <div className="h-3 w-full rounded bg-gray-50 animate-pulse" />
                      <div className="h-3 w-5/6 rounded bg-gray-50 animate-pulse" />
                      <div className="h-3 w-2/3 rounded bg-gray-50 animate-pulse" />
                    </div>
                    <div className="h-9 w-28 rounded bg-gray-100 animate-pulse mb-4" />
                    <div className="h-11 rounded-xl bg-gray-100 animate-pulse" />
                  </div>
                ))}
              </>
            ) : plansQuery.isError ? (
              <div className="sm:col-span-2 lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                <AlertCircle size={28} className="text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-black text-gray-900 mb-1">Could not load plans</h3>
                <p className="text-sm text-gray-500 mb-5">Check your connection and try again.</p>
                <button
                  onClick={() => plansQuery.refetch()}
                  className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider px-4 py-2 rounded-xl bg-[#001A72] text-white hover:bg-[#001A72]/90 transition"
                >
                  Retry
                </button>
              </div>
            ) : plans.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                <Gem size={28} className="text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-black text-gray-900 mb-1">Plans coming soon</h3>
                <p className="text-sm text-gray-500">Subscription tiers are being set up — start on Free and upgrade later.</p>
              </div>
            ) : (
              plans.map((plan) => {
                const meta = TIER_META[plan.slug] || { dot: 'bg-gray-400', check: 'text-gray-400', popular: false, bestFor: `Unlock more with ${plan.name}` };
                const price = priceForDuration(plan, duration);
                const perMonth = price != null && duration > 1 ? Math.round(price / duration) : null;

                return (
                  <div
                    key={plan.slug}
                    className={`relative bg-white rounded-2xl flex flex-col transition-shadow hover:shadow-lg ${
                      meta.popular ? 'border-2 border-[#FFB81C] shadow-md' : 'border border-gray-100 shadow-sm'
                    }`}
                  >
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-700">{plan.name}</h3>
                        {meta.popular && (
                          <span className="ml-auto rounded-full bg-[#FFB81C]/15 text-[#001A72] text-[10px] font-black uppercase tracking-wider px-2 py-0.5">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mb-1">{plan.tagline || meta.bestFor}</p>
                      <p className="mt-4 mb-2 text-xs font-bold text-gray-700">Everything in Free, plus:</p>
                      <ul className="space-y-2.5 flex-1 mb-6">
                        {planFeatureLines(plan).map((f) => (
                          <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle2 size={15} className={`mt-0.5 shrink-0 ${meta.check}`} /> {f}
                          </li>
                        ))}
                      </ul>
                      <div className="h-px bg-gray-100 mb-4" />
                      <p className="mb-1">
                        {price != null ? (
                          <>
                            <span className="text-3xl font-black text-[#001A72] tabular-nums">{formatPlanPrice(price, plan.currency)}</span>
                            <span className="text-sm text-gray-400 font-medium"> / {duration} {duration === 1 ? 'month' : 'months'}</span>
                          </>
                        ) : (
                          <span className="text-3xl font-black text-gray-300">—</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-400 mb-4">
                        {perMonth != null ? <>≈ {formatPlanPrice(perMonth, plan.currency)} per month</> : price == null ? 'Not available for this term' : 'Billed monthly'}
                      </p>
                      {renderCta(
                        tutorCtaHref,
                        'Get ' + plan.name,
                        meta.popular
                          ? 'bg-[#FFB81C] text-[#001A72] hover:bg-[#FFB81C]/90 w-full'
                          : 'bg-[#001A72] text-white hover:bg-[#001A72]/90 w-full',
                        price == null,
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <p className="text-center text-xs text-gray-400 mt-8 flex items-center justify-center gap-1.5">
            <Sparkles size={12} className="text-[#FFB81C]" />
            Longer terms cost less per month — switch or upgrade any time from your dashboard.
          </p>

          {/* ── fee note: the service fee's one soft home on this page ── */}
          <div className="max-w-3xl mx-auto mt-12 bg-gray-50 border border-gray-100 rounded-2xl p-6 sm:p-8 text-center">
            <p className="text-sm text-gray-600 leading-relaxed">
              A <span className="font-bold text-[#001A72]">30% service fee</span> applies per completed lesson — on a ₦5,000 lesson, ₦3,500 lands in your wallet.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {FEE_COVERS.map((item) => (
                <span key={item} className="text-xs font-semibold text-gray-500 bg-white border border-gray-100 rounded-full px-3 py-1">
                  {item}
                </span>
              ))}
            </div>
            <div className="h-px bg-gray-200 my-5" />
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-left">
              {NEVER_CHARGED.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                  <p className="text-xs text-gray-500">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURE COMPARISON ── */}
      {tableGroups.length > 0 && (
        <section id="compare" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 scroll-mt-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs font-black text-[#FFB81C] uppercase tracking-widest mb-2">Compare Plans</p>
              <h2 className="text-3xl md:text-4xl font-black text-[#001A72]">Key Features</h2>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th scope="col" className="py-4 px-5 text-left text-xs font-black uppercase tracking-widest text-gray-400 w-[34%]">Features</th>
                      {columns.map((col) => (
                        <th scope="col" key={col.name} className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                            <span className="text-xs font-black uppercase tracking-widest text-gray-700">{col.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableGroups.map((group) => (
                      <Fragment key={group.group}>
                        <tr className="bg-gray-50/70">
                          <td colSpan={columns.length + 1} className="py-2.5 px-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            {group.group}
                          </td>
                        </tr>
                        {group.rows.map((row) => (
                          <tr key={`${group.group}-${row.label}`} className="border-t border-gray-100 hover:bg-gray-50/50 transition">
                            <td className="py-3.5 px-5">
                              <p className="font-bold text-[#001A72]">{row.label}</p>
                              {row.desc && <p className="text-xs text-gray-400 mt-0.5">{row.desc}</p>}
                            </td>
                            {row.values.map((value, i) => (
                              <td key={i} className="py-3.5 px-4 text-center text-gray-600">
                                {value === true ? (
                                  <>
                                    <CheckCircle2 size={16} className="text-emerald-500 inline-block" />
                                    <span className="sr-only">Included</span>
                                  </>
                                ) : value === false ? (
                                  <>
                                    <Minus size={16} className="text-gray-300 inline-block" />
                                    <span className="sr-only">Not included</span>
                                  </>
                                ) : (
                                  <span className="text-sm font-medium">{value}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-black text-[#FFB81C] uppercase tracking-widest mb-2">FAQ</p>
            <h2 className="text-3xl font-black text-[#001A72]">Pricing Questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map(({ q, a }) => (
              <div key={q} className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-[#FFB81C] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-black text-[#001A72] mb-1">{q}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-8">
            Still have questions? <Link href="/support/faq" className="font-bold text-[#001A72] hover:text-[#FFB81C] transition">Read the full FAQ <ArrowRight size={12} className="inline" /></Link>
          </p>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#001A72] relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#FFB81C]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Start Building Your Tutoring Business Today
          </h2>
          <p className="text-white/60 text-base mb-10 leading-relaxed">
            Join thousands of tutors already earning on Eduwins — free to start.
          </p>
          <Link
            href={tutorCtaHref}
            className="inline-flex items-center gap-2 bg-[#FFB81C] text-[#001A72] font-black text-base px-10 py-4 rounded-2xl hover:bg-[#FFB81C]/90 transition shadow-2xl shadow-[#FFB81C]/20 hover:-translate-y-0.5"
          >
            {tutorCtaLabel} <ArrowRight size={18} />
          </Link>
          <p className="text-white/30 text-xs mt-6">No credit card required · Takes less than 2 minutes</p>
        </div>
      </section>

    </div>
  );
}
