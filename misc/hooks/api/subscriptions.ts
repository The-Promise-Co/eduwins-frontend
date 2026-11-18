import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/misc/services/api';
import type {
  CheckoutResponse,
  SubscriptionPlan,
  SubscriptionStatus,
  SubscriptionVerifyResponse,
  PlanDuration,
} from '@/misc/types/subscription';

/** Public plan catalog — GET /api/subscriptions/plans */
export const useSubscriptionPlans = () => {
  return useQuery<{ plans: SubscriptionPlan[] }>({
    queryKey: ['subscriptions', 'plans'],
    queryFn: async () => {
      const response = await api.get<{ plans: SubscriptionPlan[] }>('/subscriptions/plans');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

/** Current tutor's status, entitlements, and history — GET /api/subscriptions/me */
export const useSubscription = () => {
  return useQuery<SubscriptionStatus>({
    queryKey: ['subscriptions', 'me'],
    queryFn: async () => {
      const response = await api.get<SubscriptionStatus>('/subscriptions/me');
      return response.data;
    },
  });
};

/**
 * Start checkout — POST /api/subscriptions/checkout.
 * The browser sends only a plan slug and term length; the backend owns the
 * price. Redirect the browser to `authorizationUrl` afterwards.
 */
export const useStartSubscriptionCheckout = () => {
  return useMutation<CheckoutResponse, Error, { plan: string; duration: PlanDuration }>({
    mutationFn: async ({ plan, duration }) => {
      const response = await api.post<CheckoutResponse>('/subscriptions/checkout', {
        plan,
        duration,
      });
      return response.data;
    },
  });
};

/** Verify a returned Paystack reference — GET /api/subscriptions/verify/:reference */
export const fetchSubscriptionVerification = async (reference: string): Promise<SubscriptionVerifyResponse> => {
  const response = await api.get<SubscriptionVerifyResponse>(`/subscriptions/verify/${encodeURIComponent(reference)}`);
  return response.data;
};

export const useInvalidateSubscription = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
  };
};
