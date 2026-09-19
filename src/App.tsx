// src/App.tsx - WITH ANIMATIONS
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, lazy, Suspense } from "react";
import SeoManager from "@/components/seo/SeoManager";

import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import Layout from "@/components/layout/Layout";

// Eagerly load homepage for zero initial delay
import Index from "./pages/Index";

// Lazy load secondary & heavy pages to minimize initial bundle size
const About = lazy(() => import("./pages/About"));
const Admissions = lazy(() => import("./pages/Admissions"));
const News = lazy(() => import("./pages/News"));
const Teachers = lazy(() => import("./pages/Teachers"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Portal = lazy(() => import("./pages/Portal"));
const Contact = lazy(() => import("./pages/Contact"));
const Auth = lazy(() => import("./pages/Auth"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const NotFound = lazy(() => import("./pages/NotFound"));

const PageFallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center p-6">
    <div className="text-center space-y-2">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      <p className="text-xs text-muted-foreground font-medium animate-pulse">Loading...</p>
    </div>
  </div>
);

// Icons
import { Search, Wrench } from "lucide-react";
import { DialogProvider, useDialog } from "@/contexts/DialogContext";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { CookieConsent } from "@/components/common/CookieConsent";

// ===== THEME UTILITY FUNCTION =====
const hexToHsl = (hex: string): { h: number; s: number; l: number } | null => {
  hex = hex.replace(/^#/, '');
  let r = parseInt(hex.substring(0, 2), 16) / 255;
  let g = parseInt(hex.substring(2, 4), 16) / 255;
  let b = parseInt(hex.substring(4, 6), 16) / 255;
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
};

const loadAndApplyTheme = () => {
  const saved = localStorage.getItem('aps_system_settings');
  if (!saved) return;
  
  try {
    const settings = JSON.parse(saved);
    const { primaryColor, secondaryColor } = settings;
    const root = document.documentElement;
    
    if (primaryColor) {
      const primaryHsl = hexToHsl(primaryColor);
      if (primaryHsl) {
        root.style.setProperty('--primary', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
        root.style.setProperty('--ring', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
        root.style.setProperty('--primary-foreground', primaryHsl.l < 60 ? '0 0% 100%' : '0 0% 15%');
      }
    }
    
    if (secondaryColor) {
      const secondaryHsl = hexToHsl(secondaryColor);
      if (secondaryHsl) {
        root.style.setProperty('--secondary', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
        root.style.setProperty('--accent', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
        root.style.setProperty('--secondary-foreground', secondaryHsl.l < 60 ? '0 0% 100%' : '0 0% 15%');
      }
    }
    
  } catch (error) {
    console.error('Error applying theme:', error);
  }
};

// ===== MAINTENANCE PAGE COMPONENT =====
const MaintenancePage = ({ message }: { message: string }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
    }`}>
      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }
        
        .maintenance-card {
          animation: fadeInScale 0.6s ease-out;
        }
        
        .maintenance-icon {
          animation: bounce 2s ease-in-out infinite;
        }
        
        .maintenance-icon svg {
          animation: rotate 3s linear infinite;
        }
        
        .maintenance-message {
          animation: pulse 2s ease-in-out infinite;
        }
        
        .hover-scale {
          transition: all 0.3s ease;
        }
        
        .hover-scale:hover {
          transform: scale(1.05);
        }
      `}</style>

      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center maintenance-card hover:shadow-2xl transition-all duration-300 hover:scale-105">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 maintenance-icon">
          <Wrench className="h-10 w-10 text-orange-600 transition-all duration-300 hover:rotate-90" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2 transition-all duration-300 hover:text-orange-600">
          Under Maintenance
        </h1>
        <p className="text-gray-600 mb-6 maintenance-message">
          {message || 'Site is under maintenance. Please check back later.'}
        </p>
        <div className="border-t pt-6">
          <p className="text-sm text-gray-500 transition-all duration-300 hover:text-gray-700">
            Thank you for your patience
          </p>
        </div>
      </div>
    </div>
  );
};

const queryClient = new QueryClient();

function SearchShortcutPill({ searchHintVisible }: { searchHintVisible: boolean }) {
  const location = useLocation();
  const isAuthRoute = ['/auth', '/signin', '/signup', '/forgot-password'].includes(location.pathname) || location.pathname.startsWith('/auth');
  if (isAuthRoute) return null;

  return (
    <div className={`fixed bottom-10 right-6 z-40 hidden md:block transition-all duration-500 ease-out ${
      searchHintVisible 
        ? 'translate-y-0 opacity-85 hover:opacity-100' 
        : 'translate-y-12 opacity-0 pointer-events-none'
    }`}>
      <button
        type="button"
        onClick={() => {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
        }}
        className="bg-primary/95 hover:bg-primary text-primary-foreground px-3.5 py-1.5 rounded-full text-xs shadow-md hover:shadow-lg flex items-center gap-2 backdrop-blur transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Search website (Ctrl + K)"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="font-medium">Search <kbd className="px-1.5 py-0.5 bg-white/20 rounded text-[11px]">Ctrl K</kbd></span>
      </button>
    </div>
  );
}

function App() {
  const [maintenance, setMaintenance] = useState({ enabled: false, message: '' });
  const [loading, setLoading] = useState(true);
  const [searchHintVisible, setSearchHintVisible] = useState(false);

  useEffect(() => {
    loadAndApplyTheme();
    
    const loadSettings = () => {
      const saved = localStorage.getItem('aps_system_settings');
      if (saved) {
        try {
          const settings = JSON.parse(saved);
          setMaintenance(settings.maintenance || { enabled: false, message: 'Site under maintenance' });
        } catch (e) {
          console.error('Error parsing settings:', e);
        }
      }
      setLoading(false);
    };
    
    loadSettings();
    
    // Show search hint after 2 seconds
    setTimeout(() => {
      setSearchHintVisible(true);
    }, 2000);
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'aps_system_settings') {
        loadAndApplyTheme();
        loadSettings();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          
          .loading-spinner {
            animation: spin 1s linear infinite;
          }
          
          .loading-text {
            animation: pulse 1.5s ease-in-out infinite;
          }
        `}</style>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4 loading-spinner"></div>
          <p className="text-gray-600 loading-text">Loading APS Community...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <DialogProvider>
              <SyncErrorListener />
              <Toaster />
              <BrowserRouter>
                <SeoManager />
                <CookieConsent />
                {/* Quick search shortcut pill (hidden on auth routes) */}
                <SearchShortcutPill searchHintVisible={searchHintVisible} />
                
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    {/* CONTACT - Always accessible with Layout */}
                    <Route element={<Layout />}>
                      <Route path="/contact" element={<Contact />} />
                    </Route>
                    
                    {/* AUTH ROUTES - Always accessible */}
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/signin" element={<Navigate to="/auth" replace />} />
                    <Route path="/signup" element={<Navigate to="/auth" replace />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    
                    {/* DASHBOARD - Always accessible with protection */}
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    
                    {/* OTHER PUBLIC ROUTES - With maintenance check */}
                    <Route element={<Layout />}>
                      <Route path="/" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <Index />} />
                      <Route path="/about" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <About />} />
                      <Route path="/admissions" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <Admissions />} />
                      <Route path="/news" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <News />} />
                      <Route path="/teachers" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <Teachers />} />
                      <Route path="/gallery" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <Gallery />} />
                      <Route path="/portal" element={maintenance.enabled ? <MaintenancePage message={maintenance.message} /> : <Portal />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
                      <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                      <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
                    </Route>
                    
                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </DialogProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

const SyncErrorListener = () => {
  const { alert } = useDialog();
  useEffect(() => {
    const handleSyncError = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string; message: string }>).detail;
      console.error('Server persistence failed', detail);
      alert('This change was saved in this browser but could not be persisted to the server. Please check the server connection and try again.', {
        title: 'Server Sync Notice',
        type: 'warning',
      });
    };
    window.addEventListener('aps:sync-error', handleSyncError);
    return () => window.removeEventListener('aps:sync-error', handleSyncError);
  }, [alert]);
  return null;
};

export default App;