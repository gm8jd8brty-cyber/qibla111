import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import PageLoader from '@/components/PageLoader';

// Add page imports here
// تحميل مؤجّل للشاشات لتقليل حجم الرسم الأول
const Start = lazy(() => import('@/pages/Start'));
const Home = lazy(() => import('@/pages/Home'));
const MosqueList = lazy(() => import('@/pages/MosqueList'));
const MosqueDetail = lazy(() => import('@/pages/MosqueDetail'));
const Recommendation = lazy(() => import('@/pages/Recommendation'));
const Saved = lazy(() => import('@/pages/Saved'));
const Admin = lazy(() => import('@/pages/Admin'));
const GoogleMosques = lazy(() => import('@/pages/GoogleMosques'));
const MosqueManagement = lazy(() => import('@/pages/MosqueManagement'));
const Settings = lazy(() => import('@/pages/Settings'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
      {/* Add your page Route elements here */}
      <Route path="/" element={<Start />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      {/* الشاشة الأولى مفتوحة، وتسجيل الدخول مطلوب بعدها */}
      <Route
        element={
          <ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />
        }
      >
        <Route element={<Layout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/mosques" element={<MosqueList />} />
          <Route path="/recommendation" element={<Recommendation />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/mosque/:id" element={<MosqueDetail />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/google-mosques" element={<GoogleMosques />} />
          <Route path="/mosque-management" element={<MosqueManagement />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};


function App() {
  // مزامنة الوضع الداكن مع تفضيل النظام
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = (isDark) => {
      document.documentElement.classList.toggle("dark", isDark);
    };
    applyTheme(mediaQuery.matches);
    const handleChange = (event) => applyTheme(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App