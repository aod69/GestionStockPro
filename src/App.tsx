import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { ResetPassword } from './components/ResetPassword';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Products } from './components/Products';
import { Stock } from './components/Stock';
import { Customers } from './components/Customers';
import { Sales } from './components/Sales';
import { Expenses } from './components/Expenses';
import { Analytics } from './components/Analytics';
import { Settings } from './components/Settings';
import { InstallPWA } from './components/InstallPWA';
import { supabase } from './lib/supabase';

const CURRENT_PAGE_KEY = 'app_current_page';

const loadPersistedPage = (): string => {
  try {
    const saved = localStorage.getItem(CURRENT_PAGE_KEY);
    return saved || 'dashboard';
  } catch {
    return 'dashboard';
  }
};

const savePersistedPage = (page: string) => {
  try {
    localStorage.setItem(CURRENT_PAGE_KEY, page);
  } catch {
    // Ignore storage errors
  }
};

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState(() => loadPersistedPage());
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const previousUserRef = useRef<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const type = hashParams.get('type');

    if (accessToken && type === 'recovery') {
      setIsPasswordRecovery(true);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && !loading && !isPasswordRecovery) {
      const currentUserId = user.id;

      if (previousUserRef.current === null) {
        previousUserRef.current = currentUserId;
        const page = loadPersistedPage();
        setCurrentPage(page);
      } else if (previousUserRef.current !== currentUserId) {
        previousUserRef.current = currentUserId;
        setCurrentPage('dashboard');
      }
    } else if (!user && !loading) {
      previousUserRef.current = null;
    }
  }, [user, loading, isPasswordRecovery]);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    savePersistedPage(page);
  };

  useEffect(() => {
    if (user && !isPasswordRecovery) {
      savePersistedPage(currentPage);
    }
  }, [currentPage, user, isPasswordRecovery]);

  useEffect(() => {
    const handleNavigateEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ page: string }>;
      if (customEvent.detail?.page) {
        handleNavigate(customEvent.detail.page);
      }
    };

    window.addEventListener('navigate', handleNavigateEvent);
    return () => window.removeEventListener('navigate', handleNavigateEvent);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isPasswordRecovery) {
    return <ResetPassword onComplete={() => setIsPasswordRecovery(false)} />;
  }

  if (!user) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'stock':
        return <Stock />;
      case 'customers':
        return <Customers />;
      case 'sales':
        return <Sales />;
      case 'expenses':
        return <Expenses />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <Layout currentPage={currentPage} onNavigate={handleNavigate}>
        {renderPage()}
      </Layout>
      <InstallPWA />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
