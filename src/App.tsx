import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApiError } from './services/http';
import { AppLayout } from './layouts/AppLayout';
import { GameLayout } from './layouts/GameLayout';
import { LoadingScreen } from './components/LoadingScreen';
import { SeoHead } from './components/SeoHead';
import { HomePage } from './pages/HomePage';
import { GamePage } from './pages/GamePage';
import { ProfilePage } from './pages/ProfilePage';
import { QuestsPage } from './pages/QuestsPage';
import { IconsPage } from './pages/IconsPage';
import { SettingsPage } from './pages/SettingsPage';
import { PracticePage } from './pages/PracticePage';
import { TermsPage } from './pages/TermsPage';
import { TermsOfSalePage } from './pages/TermsOfSalePage';
import { ProgressionPage } from './pages/ProgressionPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { SubscriptionSuccessPage } from './pages/SubscriptionSuccessPage';
import { SubscriptionCancelPage } from './pages/SubscriptionCancelPage';
import { VipPage } from './pages/VipPage';
import { LegalNoticePage } from './pages/LegalNoticePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { InstallPage } from './pages/InstallPage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';

const LessonsPage = lazy(() =>
  import('./pages/LessonsPage').then((m) => ({ default: m.LessonsPage }))
);
const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((m) => ({ default: m.LessonPage }))
);

const NativeAppBridge =
  import.meta.env.MODE === 'mobile'
    ? lazy(() =>
        import('./components/NativeAppBridge').then((m) => ({ default: m.NativeAppBridge }))
      )
    : null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !(error instanceof ApiError) && failureCount < 2,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SeoHead />
        {NativeAppBridge && (
          <Suspense>
            <NativeAppBridge />
          </Suspense>
        )}
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="quests" element={<QuestsPage />} />
            <Route path="practice" element={<PracticePage />} />
            <Route
              path="lessons"
              element={
                <Suspense fallback={<LoadingScreen />}>
                  <Outlet />
                </Suspense>
              }
            >
              <Route index element={<LessonsPage />} />
              <Route path=":notion" element={<LessonPage />} />
            </Route>
            <Route path="icons" element={<IconsPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="terms-of-sale" element={<TermsOfSalePage />} />
            <Route path="progression" element={<ProgressionPage />} />
            <Route path="app" element={<InstallPage />} />
            <Route path="subscription" element={<SubscriptionPage />} />
            <Route path="subscription/success" element={<SubscriptionSuccessPage />} />
            <Route path="subscription/cancel" element={<SubscriptionCancelPage />} />
            <Route path="vip" element={<VipPage />} />
            <Route path="legal-notice" element={<LegalNoticePage />} />
            <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="auth/callback" element={<OAuthCallbackPage />} />
          </Route>
          <Route element={<GameLayout />}>
            <Route path="game/:gameId?" element={<GamePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
