import React, { useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HashRouter, Routes, Route, useLocation, Navigate, Link, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from './store/store';
import { fetchSession, setAuth } from './store/slices';
import { subscribeToRealtimeUpdates } from './store/apiSlice';
import { authService } from './services/auth';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationContainer from './components/NotificationContainer';
import WorkspaceSwitcher from './components/WorkspaceSwitcher';
import {
  LayoutDashboard, Users, BarChart3, Settings, Phone,
  LifeBuoy, LogOut, ScanEye, Shield, Zap, Database, Activity, Cpu, Microchip, ChevronRight, Radio
} from 'lucide-react';
import { PageLoader, BrandLogo } from './components/ui';
import { log } from './utils/logger';
import ErrorBoundary from './components/ErrorBoundary';
import { RoleType } from './types';

// Lazy Loaded Pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Leads = lazy(() => import('./pages/Leads'));
const LeadDetails = lazy(() => import('./pages/LeadDetails'));
const SupportTickets = lazy(() => import('./pages/SupportTickets'));
const Billing = lazy(() => import('./pages/Billing'));
const Analytics = lazy(() => import('./pages/Analytics'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const CallHistory = lazy(() => import('./pages/CallHistory'));
const CallDetails = lazy(() => import('./pages/CallDetails'));
const LiveCalls = lazy(() => import('./pages/LiveCalls'));
const SmartVision = lazy(() => import('./pages/SmartVision'));
const Team = lazy(() => import('./pages/Team'));
const RolesPermissions = lazy(() => import('./pages/RolesPermissions'));
const ScriptBuilder = lazy(() => import('./pages/ScriptBuilder'));
const Integrations = lazy(() => import('./pages/Integrations'));
const ApiKeys = lazy(() => import('./pages/ApiKeys'));
const SystemLogs = lazy(() => import('./pages/SystemLogs'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'));
const UpgradePlan = lazy(() => import('./pages/UpgradePlan'));
const DataExport = lazy(() => import('./pages/DataExport'));
const SMSIntegration = lazy(() => import('./pages/SMSIntegration'));
const CalendarIntegration = lazy(() => import('./pages/CalendarIntegration'));
const WhatsAppIntegration = lazy(() => import('./pages/WhatsAppIntegration'));
const IntentMapping = lazy(() => import('./pages/IntentMapping'));
const PhoneNumbers = lazy(() => import('./pages/PhoneNumbers'));
const EmailAutomations = lazy(() => import('./pages/EmailAutomations'));
const Webhooks = lazy(() => import('./pages/Webhooks'));
const AISuggestions = lazy(() => import('./pages/AISuggestions'));
const FAQManager = lazy(() => import('./pages/FAQManager'));
const ActivityLogs = lazy(() => import('./pages/ActivityLogs'));
const UsageAnalytics = lazy(() => import('./pages/UsageAnalytics'));
const FunnelAnalytics = lazy(() => import('./pages/FunnelAnalytics'));
const EscalationProtocol = lazy(() => import('./pages/EscalationProtocol'));
const Reports = lazy(() => import('./pages/Reports'));
const DeleteAccount = lazy(() => import('./pages/DeleteAccount'));
const ObservabilityDashboard = lazy(() => import('./pages/ObservabilityDashboard'));

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminPlans = lazy(() => import('./pages/AdminPlans'));

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Verification = lazy(() => import('./pages/Verification'));
const ClientGateway = lazy(() => import('./pages/ClientGateway'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Careers = lazy(() => import('./pages/Careers'));
const Blog = lazy(() => import('./pages/Blog'));
const Press = lazy(() => import('./pages/Press'));
const Features = lazy(() => import('./pages/Features'));
const UseCases = lazy(() => import('./pages/UseCases'));
const Pricing = lazy(() => import('./pages/Pricing'));
const CaseStudies = lazy(() => import('./pages/CaseStudies'));
const HelpCenter = lazy(() => import('./pages/HelpCenter'));
const Legal = lazy(() => import('./pages/Legal'));
const Terms = lazy(() => import('./pages/Terms'));
const DemoRequest = lazy(() => import('./pages/DemoRequest'));

import UserMenu from './components/UserMenu';

const Sidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const navItems = [
    { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard, id: 'nav-dashboard' },
    { name: 'Vision Lab', path: '/app/vision', icon: ScanEye, id: 'nav-vision' },
    { name: 'Neural Monitor', path: '/app/monitor', icon: Activity, id: 'nav-monitor' },
    { name: 'Observability', path: '/app/observability', icon: Radio, id: 'nav-observability' },
    { name: 'Intelligence', path: '/app/knowledge', icon: Microchip, id: 'nav-knowledge' },
    { name: 'Conversational', path: '/app/scripts', icon: Zap, id: 'nav-scripts' },
    { name: 'Node Analytics', path: '/app/analytics', icon: BarChart3, id: 'nav-analytics' },
    { name: 'Infrastructure', path: '/app/settings', icon: Settings, id: 'nav-settings' },
  ];

  return (
    <aside className="w-80 bg-surface border-r border-white/5 flex flex-col h-screen sticky top-0 shrink-0 z-40 overflow-hidden">
      <div className="p-10 pb-6 shrink-0">
        <BrandLogo size="md" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar space-y-12">
        <WorkspaceSwitcher />

        <div>
          <p className="px-5 text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] mb-6">Neural Substrate</p>
          <div className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  id={item.id}
                  to={item.path}
                  className={`flex items-center gap-4 px-5 py-4 rounded-[1.5rem] transition-all relative group overflow-hidden ${isActive
                    ? 'bg-primary/20 text-white shadow-2xl shadow-primary/10'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <item.icon size={20} className={isActive ? 'text-primary' : 'text-slate-300 group-hover:text-primary transition-colors'} strokeWidth={isActive ? 3 : 2} />
                  <span className="text-[11px] font-[950] uppercase tracking-widest">{item.name}</span>
                  {isActive && <motion.div layoutId="active-pill" className="absolute left-0 w-1.5 h-6 bg-primary rounded-r-full" />}
                </Link>
              );
            })}
          </div>
        </div>

        {user?.role === RoleType.Admin && (
          <div>
            <p className="px-5 text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] mb-6">Root Authority</p>
            <Link
              to="/admin/dashboard"
              className={`flex items-center gap-4 px-5 py-4 rounded-[1.5rem] transition-all relative group overflow-hidden ${location.pathname.startsWith('/admin') ? 'bg-primary/20 text-white shadow-2xl shadow-primary/10' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <Shield size={20} strokeWidth={3} />
              <span className="text-[11px] font-[950] uppercase tracking-widest">Admin Layer</span>
            </Link>
          </div>
        )}
      </div>

      <div className="p-4 shrink-0">
        <UserMenu />
      </div>
    </aside>
  );
};

const Layout = ({ children }: { children?: React.ReactNode }) => (
  <div className="flex min-h-screen bg-background vision-grid">
    <Sidebar />
    <main className="flex-1 min-w-0 p-10 max-w-[1600px] overflow-x-hidden relative">
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-700 h-full text-white">
        {children || <Outlet />}
      </div>
    </main>
  </div>
);

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchSession());
    // Subscribe to Supabase realtime channels for live UI updates.
    // Returns an unsubscribe function for cleanup on unmount.
    const unsubscribe = subscribeToRealtimeUpdates(dispatch);
    return () => { unsubscribe(); };
  }, [dispatch]);

  if (isLoading) return <PageLoader />;

  return (
    <ErrorBoundary>
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <NotificationContainer />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verification" element={<Verification />} />
            <Route path="/vision-gate" element={<ClientGateway />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/press" element={<Press />} />
            <Route path="/features" element={<Features />} />
            <Route path="/use-cases" element={<UseCases />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/legal" element={<Legal />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/demo" element={<DemoRequest />} />

            {/* Protected App Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<Layout />}>
                <Route index element={<Navigate to="/app/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="vision" element={<SmartVision />} />
                <Route path="monitor" element={<LiveCalls />} />
                <Route path="leads" element={<Leads />} />
                <Route path="leads/:id" element={<LeadDetails />} />
                <Route path="tickets" element={<SupportTickets />} />
                <Route path="call-history" element={<CallHistory />} />
                <Route path="call-history/:id" element={<CallDetails />} />
                <Route path="call-details/:id" element={<CallDetails />} />
                <Route path="scripts" element={<ScriptBuilder />} />
                <Route path="knowledge" element={<KnowledgeBase />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="api-keys" element={<ApiKeys />} />
                <Route path="logs" element={<SystemLogs />} />
                <Route path="activity" element={<ActivityLogs />} />
                <Route path="upgrade" element={<UpgradePlan />} />
                <Route path="delete-account" element={<DeleteAccount />} />
                <Route path="integrations" element={<Integrations />} />
                <Route path="integrations/sms" element={<SMSIntegration />} />
                <Route path="integrations/calendar" element={<CalendarIntegration />} />
                <Route path="integrations/whatsapp" element={<WhatsAppIntegration />} />
                <Route path="intent-mapping" element={<IntentMapping />} />
                <Route path="phone-numbers" element={<PhoneNumbers />} />
                <Route path="email-automations" element={<EmailAutomations />} />
                <Route path="webhooks" element={<Webhooks />} />
                <Route path="suggestions" element={<AISuggestions />} />
                <Route path="team" element={<Team />} />
                <Route path="faq" element={<FAQManager />} />
                <Route path="observability" element={<ObservabilityDashboard />} />
                <Route path="usage" element={<UsageAnalytics />} />
                <Route path="funnel" element={<FunnelAnalytics />} />
                <Route path="escalation" element={<EscalationProtocol />} />
                <Route path="billing" element={<Billing />} />
                <Route path="reports" element={<Reports />} />
              </Route>
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={[RoleType.Admin]} />}>
              <Route path="/admin" element={<Layout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="roles" element={<RolesPermissions />} />
                <Route path="plans" element={<AdminPlans />} />
              </Route>
            </Route>

            {/* Catch-all Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </ErrorBoundary>
  );
};

export default App;