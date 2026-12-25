import React, { Component, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { ProtectedRoute } from './ProtectedRoute';

// Lazy-load secondary routes so initial landing page bundle stays fast & light
const CustomerHomePage = lazy(() =>
  import('../pages/customer/CustomerHomePage').then((m) => ({ default: m.CustomerHomePage }))
);
const SearchResultsPage = lazy(() =>
  import('../pages/customer/SearchResultsPage').then((m) => ({ default: m.SearchResultsPage }))
);
const PublicOrgPage = lazy(() =>
  import('../pages/customer/PublicOrgPage').then((m) => ({ default: m.PublicOrgPage }))
);
const ServiceQueuePage = lazy(() =>
  import('../pages/customer/ServiceQueuePage').then((m) => ({ default: m.ServiceQueuePage }))
);
const TicketTrackerPage = lazy(() =>
  import('../pages/customer/TicketTrackerPage').then((m) => ({ default: m.TicketTrackerPage }))
);
const LoginPage = lazy(() =>
  import('../pages/organization/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const OrgSetupPage = lazy(() =>
  import('../pages/organization/OrgSetupPage').then((m) => ({ default: m.OrgSetupPage }))
);
const DashboardPage = lazy(() =>
  import('../pages/organization/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ProfilePage = lazy(() =>
  import('../pages/organization/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const ServicesPage = lazy(() =>
  import('../pages/organization/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const QueueConsolePage = lazy(() =>
  import('../pages/organization/QueueConsolePage').then((m) => ({ default: m.QueueConsolePage }))
);

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <span className="h-2.5 w-2.5 rounded-full bg-[#10B981] animate-pulse" aria-label="Loading" />
  </div>
);

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
          <h2 className="text-lg font-semibold text-[#09090B] dark:text-white">
            Could not load this page
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
            Please check your connection and reload to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-full bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const AppRoutes = () => {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Customer / Guest Routes */}
        <Route path="/customer" element={<CustomerHomePage />} />
        <Route path="/customer/organizations" element={<SearchResultsPage />} />
        <Route path="/customer/organizations/:slug" element={<PublicOrgPage />} />
        <Route path="/customer/services/:serviceId" element={<ServiceQueuePage />} />
        <Route path="/customer/tickets/:publicToken" element={<TicketTrackerPage />} />

        {/* Public Organization Auth Routes */}
        <Route path="/organization" element={<Navigate to="/organization/login" replace />} />
        <Route path="/organization/register" element={<LoginPage initialMode="register" />} />
        <Route path="/organization/login" element={<LoginPage initialMode="login" />} />

        {/* Protected Owner Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/organization/setup" element={<OrgSetupPage />} />
          <Route path="/organization/dashboard" element={<DashboardPage />} />
          <Route path="/organization/profile" element={<ProfilePage />} />
          <Route path="/organization/services" element={<ServicesPage />} />
          <Route path="/organization/queues/:serviceId" element={<QueueConsolePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
};
