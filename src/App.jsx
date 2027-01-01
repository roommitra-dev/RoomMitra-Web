import React, { Suspense } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { GOOGLE_CLIENT_ID } from './lib/env';
import { lazyWithRetry } from './lib/lazyWithRetry';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AppStateProvider, useAppState } from './store/AppStateContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Modals } from './components/layout/Modals';
import { FeedbackOverlays } from './features/notifications/components/FeedbackOverlays';
import { RoomitraLoader } from './components/ui/RoomitraLoader';
import { SkeletonPage } from './components/ui/skeleton';
import { SiteHomePage } from './pages/SiteHomePage';
import { HomePage } from './pages/rooms/HomePage';

const AboutPage = lazyWithRetry(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const PrivacyPage = lazyWithRetry(() =>
  import('./pages/legal/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazyWithRetry(() =>
  import('./pages/legal/TermsPage').then((m) => ({ default: m.TermsPage })),
);
const AuthPage = lazyWithRetry(() =>
  import('./pages/auth/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const MessPage = lazyWithRetry(() =>
  import('./pages/mess/MessPage').then((m) => ({ default: m.MessPage })),
);
const ListMessPage = lazyWithRetry(() =>
  import('./pages/mess/ListMessPage').then((m) => ({ default: m.ListMessPage })),
);
const SearchPage = lazyWithRetry(() =>
  import('./pages/rooms/SearchPage').then((m) => ({ default: m.SearchPage })),
);
const ResultsPage = lazyWithRetry(() =>
  import('./pages/rooms/ResultsPage').then((m) => ({ default: m.ResultsPage })),
);
const FilterPage = lazyWithRetry(() =>
  import('./pages/rooms/FilterPage').then((m) => ({ default: m.FilterPage })),
);
const ListingDetailPage = lazyWithRetry(() =>
  import('./pages/rooms/ListingDetailPage').then((m) => ({ default: m.ListingDetailPage })),
);
const MapPage = lazyWithRetry(() =>
  import('./pages/rooms/MapPage').then((m) => ({ default: m.MapPage })),
);
const ListRoomPage = lazyWithRetry(() =>
  import('./pages/rooms/ListRoomPage').then((m) => ({ default: m.ListRoomPage })),
);
const WishlistPage = lazyWithRetry(() =>
  import('./pages/rooms/WishlistPage').then((m) => ({ default: m.WishlistPage })),
);
const InboxPage = lazyWithRetry(() =>
  import('./pages/inbox/InboxPage').then((m) => ({ default: m.InboxPage })),
);
const NotificationsPage = lazyWithRetry(() =>
  import('./pages/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const ProfilePage = lazyWithRetry(() =>
  import('./pages/account/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const NotFoundPage = lazyWithRetry(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RoomMitraShell() {
  const {
    activeScreen,
    isInitialLoading,
    loadProgress,
    isActionLoading,
    actionProgress,
  } = useAppState();

  const activeDone = !isInitialLoading && !isActionLoading;
  const activeProgress = isInitialLoading ? loadProgress : actionProgress;

  const renderScreen = () => {
    switch (activeScreen) {
      case 'landing':
        return <SiteHomePage />;
      case 'about':
        return <AboutPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'auth':
        return <AuthPage />;
      case 'home':
        return <HomePage />;
      case 'mess':
        return <MessPage />;
      case 'list-mess':
        return <ListMessPage />;
      case 'search':
        return <SearchPage />;
      case 'results':
        return <ResultsPage />;
      case 'filter':
        return <FilterPage />;
      case 'detail':
        return <ListingDetailPage />;
      case 'map':
        return <MapPage />;
      case 'list-room':
        return <ListRoomPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'messages':
      case 'chat':
        return <InboxPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case '404':
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full">
        <ErrorBoundary resetKey={activeScreen}>
          <Suspense fallback={<SkeletonPage variant="home" message="Loading view" />}>
            {renderScreen()}
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <Modals />
      <FeedbackOverlays />
      <RoomitraLoader
        progress={activeProgress}
        done={activeDone}
      />
    </div>
  );
}

export default function App() {
  const appContent = (
    <ErrorBoundary>
      <AppStateProvider>
        <RoomMitraShell />
      </AppStateProvider>
    </ErrorBoundary>
  );

  return GOOGLE_CLIENT_ID ? (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{appContent}</GoogleOAuthProvider>
  ) : (
    appContent
  );
}
