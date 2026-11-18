'use client';

import { useEffect, useState, ReactElement, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { fetchSubscriptionVerification, useInvalidateSubscription } from '@/misc/hooks/api/subscriptions';
import { CheckCircle2, XCircle, Loader2, AlertTriangle, Gem } from 'lucide-react';
import PageHeader from '@/misc/components/PageHeader';

type Phase = 'verifying' | 'success' | 'failed' | 'missing';

function ConfirmContent(): ReactElement {
  const searchParams = useSearchParams();
  const router = useRouter();
  const invalidateSubscription = useInvalidateSubscription();
  const [phase, setPhase] = useState<Phase>('verifying');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const reference = searchParams.get('reference') || searchParams.get('trxref');
    if (!reference) {
      setPhase('missing');
      return;
    }

    let cancelled = false;
    setPhase('verifying');
    fetchSubscriptionVerification(reference)
      .then(() => {
        if (cancelled) return;
        invalidateSubscription();
        setPhase('success');
        // Brief pause so the confirmation registers, then hand off to the
        // subscription page — whose banner is the real confirmation.
        // replace() so back-button skips the stale confirm page.
        setTimeout(() => { if (!cancelled) router.replace('/app/subscription'); }, 2500);
      })
      .catch((err) => {
        if (cancelled) return;
        setMessage(err.response?.data?.error || 'Payment verification failed. If you were charged, contact support with your payment reference.');
        setPhase('failed');
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Payment status"
        subtitle="Confirming your subscription payment"
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
        {phase === 'verifying' && (
          <>
            <Loader2 size={40} className="animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-lg font-black text-gray-900 mb-1">Verifying your payment…</h2>
            <p className="text-sm text-gray-500">Hold on — we&apos;re confirming your payment with Paystack. This usually takes a few seconds.</p>
          </>
        )}

        {phase === 'success' && (
          <>
            <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={28} className="text-emerald-500" />
            </div>
            <h2 className="text-lg font-black text-gray-900 mb-1">Subscription activated</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-xl mx-auto">Your plan is now active. Taking you to your subscription…</p>
            <button
              onClick={() => router.push('/app/subscription')}
              className="inline-flex items-center gap-2 py-3 px-6 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary/90 transition"
            >
              <Gem size={15} /> Back to subscription
            </button>
          </>
        )}

        {phase === 'failed' && (
          <>
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle size={28} className="text-red-500" />
            </div>
            <h2 className="text-lg font-black text-gray-900 mb-1">Payment not confirmed</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-xl mx-auto">{message}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => router.push('/app/subscription')}
                className="py-3 px-6 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary/90 transition"
              >
                Back to plans
              </button>
              <button
                onClick={() => router.push('/app/dashboard')}
                className="py-3 px-6 rounded-xl text-sm font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
              >
                Go to dashboard
              </button>
            </div>
          </>
        )}

        {phase === 'missing' && (
          <>
            <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={28} className="text-amber-500" />
            </div>
            <h2 className="text-lg font-black text-gray-900 mb-1">No payment reference found</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-xl mx-auto">We couldn&apos;t find a payment reference in this link. If you completed a payment, check your subscription status — it may already be active.</p>
            <button
              onClick={() => router.push('/app/subscription')}
              className="py-3 px-6 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary/90 transition"
            >
              Check my subscription
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function SubscriptionConfirmPage(): ReactElement {
  return (
    <Suspense fallback={
      <div className="space-y-6 pb-12">
        <PageHeader title="Payment status" subtitle="Confirming your subscription payment" />
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <Loader2 size={40} className="animate-spin text-primary mx-auto" />
        </div>
      </div>
    }>
      <ConfirmContent />
    </Suspense>
  );
}
