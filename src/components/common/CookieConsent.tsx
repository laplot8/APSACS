import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Cookie, ShieldCheck, SlidersHorizontal, Check } from 'lucide-react';

export interface CookiePreferences {
  essential: boolean;
  preferences: boolean;
  analytics: boolean;
}

export interface ConsentRecord {
  consented: boolean;
  timestamp: string;
  version: string;
  categories: CookiePreferences;
}

const STORAGE_KEY = 'aps_cookie_consent_v1';
const CURRENT_VERSION = '1.0';

export const CookieConsent: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    preferences: true,
    analytics: false,
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: ConsentRecord = JSON.parse(stored);
        if (parsed && parsed.version === CURRENT_VERSION && parsed.consented) {
          setPreferences(parsed.categories);
          setShowBanner(false);
          return;
        }
      }
    } catch {
      // Ignore parse error
    }

    // Delay showing banner slightly for smooth initial render
    const timer = setTimeout(() => setShowBanner(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Listen for global open event from footer or other links
  useEffect(() => {
    const handleOpen = () => {
      setShowModal(true);
    };
    window.addEventListener('aps:open-cookie-preferences', handleOpen);
    return () => window.removeEventListener('aps:open-cookie-preferences', handleOpen);
  }, []);

  const saveConsent = (categories: CookiePreferences) => {
    const record: ConsentRecord = {
      consented: true,
      timestamp: new Date().toISOString(),
      version: CURRENT_VERSION,
      categories: {
        ...categories,
        essential: true, // Always true
      },
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Storage error
    }

    setPreferences(record.categories);
    setShowBanner(false);
    setShowModal(false);

    window.dispatchEvent(
      new CustomEvent('aps:cookie-consent-updated', { detail: record })
    );
  };

  const handleAcceptAll = () => {
    saveConsent({ essential: true, preferences: true, analytics: true });
  };

  const handleRejectNonEssential = () => {
    saveConsent({ essential: true, preferences: false, analytics: false });
  };

  const handleSaveCustom = () => {
    saveConsent(preferences);
  };

  return (
    <>
      {/* Floating Bottom Banner */}
      {showBanner && !showModal && (
        <aside
          aria-label="Cookie preferences"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          <div className="bg-card/95 backdrop-blur-md text-card-foreground border border-border/80 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0">
                <Cookie className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-foreground">
                  Cookie & Privacy Preferences
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  We use cookies and local storage to ensure portal security, remember your settings, and improve your browsing experience.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                size="sm"
                onClick={handleAcceptAll}
                className="flex-1 min-w-[100px] h-9 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
                aria-label="Accept all cookies and privacy preferences"
              >
                Accept All
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRejectNonEssential}
                className="flex-1 min-w-[100px] h-9 text-xs font-medium"
                aria-label="Accept essential cookies only"
              >
                Essential Only
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowModal(true)}
                className="h-9 px-3 text-xs font-medium text-foreground/80 hover:text-foreground hover:bg-muted"
                aria-label="Customize cookie settings"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
                Customize
              </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Preferences Dialog */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[500px] max-w-[calc(100vw-2rem)] p-6 rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
              <DialogTitle className="text-lg font-semibold text-foreground">
                Manage Cookie Preferences
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Customize how we handle cookies and stored data on this device. Essential cookies are required for portal operations.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            {/* Essential */}
            <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-muted/40 border border-border/40">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">Strictly Necessary</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                    Always Active
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Required for authentication sessions, CSRF protection, and platform security.
                </p>
              </div>
              <Switch checked={true} disabled className="opacity-70 mt-1" />
            </div>

            {/* Preferences */}
            <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-colors">
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-foreground">Functionality & Preferences</span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Stores your visual theme (light/dark), remembered email on login, and portal layout choices.
                </p>
              </div>
              <Switch
                checked={preferences.preferences}
                onCheckedChange={(checked) =>
                  setPreferences((prev) => ({ ...prev, preferences: checked }))
                }
                className="mt-1"
              />
            </div>

            {/* Analytics */}
            <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-colors">
              <div className="space-y-0.5">
                <span className="text-sm font-semibold text-foreground">Anonymous Analytics</span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Helps us understand website usage and popularity of academic pages without tracking identity.
                </p>
              </div>
              <Switch
                checked={preferences.analytics}
                onCheckedChange={(checked) =>
                  setPreferences((prev) => ({ ...prev, analytics: checked }))
                }
                className="mt-1"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRejectNonEssential}
              className="w-full sm:w-auto h-9 text-xs"
            >
              Reject Non-Essential
            </Button>
            <Button
              size="sm"
              onClick={handleSaveCustom}
              className="w-full sm:w-auto h-9 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Check className="h-3.5 w-3.5 mr-1" />
              Save Preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
