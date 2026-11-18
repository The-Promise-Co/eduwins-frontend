'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/misc/context/UserContext';
import { SessionUiProvider, useSessionUi } from '@/misc/context/SessionUiContext';
import AppSidebar from '@/misc/components/AppSidebar';
import AppHeader from '@/misc/components/AppHeader';

const PAGE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Home',
  '/app/profile': 'Profile',
  '/app/profile/teaching': 'Teaching',
  '/app/profile/certifications': 'Certifications',
  '/app/profile/education': 'Education',
  '/app/subscription': 'Subscription',
  '/app/subscription/confirm': 'Payment Status',
  '/app/welfare-fund': 'Welfare Fund',
  '/app/schedule': 'Schedule',
  '/app/booking-requests': 'Schedule',
  '/app/earnings': 'Earnings',
  '/app/payouts': 'Payout History',
  '/app/progress': 'Progress Report',
  '/app/profile/notifications': 'Notifications',
  '/app/profile/security': 'Security & Settings',
  '/app/search': 'Search Teachers',
  '/app/vault': 'Digital Vault',
  '/app/vault/create': 'Create Vault Item',
  '/app/chat': 'Chat',
  '/app/ambassador': 'Ambassador Programme',
  '/app/withdrawals': 'Withdrawals',
  '/app/progress-reports': 'Progress Reports',
  '/app/courses': 'Courses',
  '/app/courses/create': 'Create Course',
  '/app/referrals': 'Referrals',
  '/app/assessments': 'Assessments',
  '/app/assessments/create': 'Create Assessment',
  '/app/children': 'My Children',
};

function getPageTitle(path: string): string {
  if (PAGE_TITLES[path]) return PAGE_TITLES[path];
  if (path.match(/^\/app\/assessments\/[^/]+\/take/)) return 'Take Assessment';
  if (path.match(/^\/app\/assessments\/[^/]+\/results/)) return 'Assessment Results';
  if (path.match(/^\/app\/assessments\/[^/]+\/edit/)) return 'Edit Assessment';
  if (path.match(/^\/app\/assessments\/[^/]+/)) return 'Assessment Details';
  if (path.startsWith('/app/courses/create')) return 'Create Course';
  if (path.match(/^\/app\/courses\/[^/]+\/edit/)) return 'Edit Course';
  if (path.match(/^\/app\/courses\/[^/]+\/learn/)) return 'Course Player';
  if (path.match(/^\/app\/courses\/[^/]+/)) return 'Course Details';
  if (path.match(/^\/app\/vault\/[^/]+/)) return 'Vault Item';
  if (path.match(/^\/app\/children\/[^/]+/)) return 'Child Profile';
  return 'Dashboard';
}

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, loading } = useUser();
  const { inCall, isFullscreen, isDarkMode } = useSessionUi();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pageTitle = getPageTitle(pathname);

  // Close mobile menu on path change for responsive view
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // While a session is live, lock the nav collapsed and close the mobile menu
  useEffect(() => {
    if (inCall) {
      setSidebarCollapsed(true);
      setIsMobileMenuOpen(false);
    }
  }, [inCall]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#001A72]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FFB81C] flex items-center justify-center font-black text-[#001A72] text-lg mx-auto mb-4 animate-pulse">
            EW
          </div>
          <p className="text-white/60 text-sm">Verifying access...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen overflow-hidden ${
        isFullscreen ? 'bg-black p-0' : 'bg-primary md:py-2 md:pr-2'
      }`}
    >
      {!isFullscreen && (
        <AppSidebar
          collapsed={inCall || sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          locked={inCall}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />
      )}
      <div
        className={`flex flex-col flex-1 min-w-0 overflow-hidden ${
          isFullscreen
            ? 'm-0 rounded-none bg-black'
            : `m-0 md:m-2 rounded-none md:rounded-[1.4rem] ${isDarkMode ? 'bg-gray-950' : 'bg-[#F4F5F7]'}`
        }`}
      >
        {!isFullscreen && (
          <AppHeader
            title={pageTitle}
            menuDisabled={inCall}
            onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        )}
        <main
          className={
            inCall || isFullscreen
              ? 'flex-1 flex flex-col overflow-hidden p-0'
              : 'flex-1 overflow-y-auto p-4 md:p-6'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionUiProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </SessionUiProvider>
  );
}
