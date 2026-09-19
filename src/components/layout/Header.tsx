// src/components/layout/Header.tsx - SIRF THEME BUTTON ANIMATION
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, LogIn, Moon, Sun, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import apsacsLogo from "@/assets/apsacs-logo.jpg";
import { SearchBar } from "@/components/SearchBar";

// Scroll to top function
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "smooth"
  });
};

const navItems = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Admissions", path: "/admissions" },
  { label: "News", path: "/news" },
  { label: "Teachers", path: "/teachers" },
  { label: "Gallery", path: "/gallery" },
  { label: "Contact", path: "/contact" },
];

// THEME TYPES
type ThemeMode = 'light' | 'dark' | 'system';

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // ✅ DYNAMIC STATES
  const [logo, setLogo] = useState(apsacsLogo);
  const [siteName, setSiteName] = useState("APS&C Garrison Academy Kharian");
  const [siteDescription, setSiteDescription] = useState("Quality Education for Tomorrow's Leaders");

  // THEME STATE
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('aps_theme_mode') as ThemeMode | null;
    return saved || 'system';
  });

  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  // ANIMATION STATE for theme button
  const [themeAnimation, setThemeAnimation] = useState('');
  const [prevTheme, setPrevTheme] = useState<ThemeMode>(themeMode);

  // ANIMATION STATE for header entrance
  const [isVisible, setIsVisible] = useState(false);

  // SCROLL STATE for sticky header shadow & border
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled(top > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // EFFECT 1: Scroll to top
  useEffect(() => {
    scrollToTop();
  }, [location.pathname]);

  // EFFECT 2: Load settings
  useEffect(() => {
    const loadSettings = () => {
      const savedSettings = localStorage.getItem('aps_system_settings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          if (settings.logo) setLogo(settings.logo);
          if (settings.siteName) setSiteName(settings.siteName.replace(/\s*Cantt Campus/gi, '').toUpperCase());
          if (settings.siteDescription) setSiteDescription(settings.siteDescription.replace(/\s*Cantt Campus/gi, ''));
        } catch (e) {
          console.error('Error loading settings:', e);
        }
      }
    };

    loadSettings();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'aps_system_settings') {
        loadSettings();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // EFFECT 3: System theme listener
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // EFFECT 4: Apply theme
  useEffect(() => {
    let activeTheme: 'light' | 'dark';
    
    if (themeMode === 'system') {
      activeTheme = systemTheme;
    } else {
      activeTheme = themeMode;
    }

    if (activeTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    localStorage.setItem('aps_theme_mode', themeMode);
  }, [themeMode, systemTheme]);

  // EFFECT 5: Header entrance animation
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // EFFECT 6: Theme button animation
  useEffect(() => {
    if (prevTheme !== themeMode) {
      // Different animations for different theme transitions
      if (prevTheme === 'light' && themeMode === 'dark') {
        setThemeAnimation('animate-theme-to-dark');
      } else if (prevTheme === 'dark' && themeMode === 'light') {
        setThemeAnimation('animate-theme-to-light');
      } else if (themeMode === 'system') {
        setThemeAnimation('animate-theme-to-system');
      } else {
        setThemeAnimation('animate-theme-pulse');
      }
      
      // Remove animation class after it completes
      const timer = setTimeout(() => {
        setThemeAnimation('');
      }, 500);
      
      setPrevTheme(themeMode);
      return () => clearTimeout(timer);
    }
  }, [themeMode, prevTheme]);

  const cycleTheme = () => {
    setThemeMode(prev => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  const getThemeIcon = () => {
    if (themeMode === 'system') return <Laptop className="h-5 w-5" />;
    if (themeMode === 'dark') return <Moon className="h-5 w-5" />;
    return <Sun className="h-5 w-5" />;
  };

  const getThemeTooltip = () => {
    if (themeMode === 'system') return `System (${systemTheme})`;
    if (themeMode === 'dark') return 'Dark mode';
    return 'Light mode';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNavigation = (path: string) => {
    setMobileOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 transition-all duration-300 ease-out ${
      isScrolled ? 'shadow-md border-b border-border/80' : 'shadow-sm border-b border-border/40'
    } ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        /* LIGHT MODE TO DARK MODE ANIMATION */
        @keyframes themeToDark {
          0% {
            transform: scale(1) translateY(0);
          }
          25% {
            transform: scale(0.9) translateY(-3px);
          }
          50% {
            transform: scale(1.1) translateY(3px);
          }
          75% {
            transform: scale(0.95) translateY(-2px);
          }
          100% {
            transform: scale(1) translateY(0);
          }
        }
        
        /* DARK MODE TO LIGHT MODE ANIMATION */
        @keyframes themeToLight {
          0% {
            transform: scale(1) rotate(0deg);
          }
          25% {
            transform: scale(1.2) rotate(-5deg);
          }
          50% {
            transform: scale(0.8) rotate(5deg);
          }
          75% {
            transform: scale(1.1) rotate(-2deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
          }
        }
        
        /* SYSTEM MODE ANIMATION */
        @keyframes themeToSystem {
          0% {
            transform: scale(1) translateX(0);
          }
          25% {
            transform: scale(0.9) translateX(-5px);
          }
          50% {
            transform: scale(1.2) translateX(5px);
          }
          75% {
            transform: scale(0.95) translateX(-2px);
          }
          100% {
            transform: scale(1) translateX(0);
          }
        }
        
        /* PULSE ANIMATION */
        @keyframes themePulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.3);
          }
        }
        
        .animate-theme-to-dark {
          animation: themeToDark 0.5s ease-out;
        }
        
        .animate-theme-to-light {
          animation: themeToLight 0.5s ease-out;
        }
        
        .animate-theme-to-system {
          animation: themeToSystem 0.5s ease-out;
        }
        
        .animate-theme-pulse {
          animation: themePulse 0.3s ease-out;
        }
        
        .animate-nav-item {
          transition: all 0.3s ease;
        }
        
        .animate-nav-item:hover {
          transform: scale(1.05);
        }
        
        .animate-logo {
          transition: all 0.5s ease;
        }
        
        .animate-logo:hover {
          transform: scale(1.1);
          border-color: hsl(var(--secondary));
        }
        
        .animate-logo img {
          transition: all 0.5s ease;
        }
        
        .animate-logo:hover img {
          transform: scale(1.1);
        }
        
        .animate-site-name {
          transition: all 0.3s ease;
        }
        
        .animate-site-name:hover {
          color: hsl(var(--secondary));
          transform: scale(1.05);
        }
        
        .animate-description {
          transition: all 0.3s ease;
        }
        
        .animate-description:hover {
          transform: translateX(5px);
        }
        
        .animate-theme-button {
          transition: all 0.3s ease;
        }
        
        .animate-theme-button:hover {
          transform: scale(1.1);
        }
        
        .animate-theme-icon {
          transition: all 0.3s ease;
          display: inline-block;
        }
        
        .animate-button {
          transition: all 0.3s ease;
        }
        
        .animate-button:hover {
          transform: scale(1.05);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-button:active {
          transform: scale(0.95);
        }
        
        .animate-mobile-item {
          transition: all 0.3s ease;
        }
        
        .animate-mobile-item:hover {
          transform: translateX(5px);
        }
        
        .animate-mobile-theme-btn {
          transition: all 0.3s ease;
        }
        
        .animate-mobile-theme-btn:hover {
          transform: scale(1.05);
        }
      `}</style>

      <div className="container flex items-center justify-between py-2.5 sm:py-3 gap-2 sm:gap-4">
        {/* Logo with scale animation on hover */}
        <Link 
          to="/" 
          onClick={() => handleNavigation("/")}
          className="flex items-center gap-2.5 sm:gap-3 group min-w-0"
        >
          <div className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full overflow-hidden bg-white flex items-center justify-center border-2 border-primary shrink-0 animate-logo shadow-sm">
            <img 
              src={logo}
              alt="APSACS Logo" 
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={(e) => {
                (e.target as HTMLImageElement).src = apsacsLogo;
              }}
            />
          </div>
          <div className="min-w-0">
            <span className="block text-sm sm:text-base md:text-lg font-bold text-primary leading-tight tracking-tight line-clamp-2 animate-site-name">
              <span className="sm:hidden">APS&C GAK</span>
              <span className="hidden sm:inline">APS&C Garrison Academy Kharian</span>
            </span>
            <p className="text-[11px] md:text-xs text-muted-foreground hidden sm:block truncate max-w-xs md:max-w-sm lg:max-w-md animate-description">
              {siteDescription ? siteDescription.replace(/\s*Cantt Campus/gi, '') : "Quality Education for Tomorrow's Leaders"}
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden xl:flex items-center gap-1 shrink-0">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => handleNavigation(item.path)}
              className={`px-3 py-2 rounded-md text-sm font-semibold transition-colors ${
                location.pathname === item.path
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground hover:bg-primary/10"
              }`}
            >
              {item.label}
            </Link>
          ))}
          
          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-2 ml-2">
            {/* SEARCH BUTTON */}
            <SearchBar />
            
            {/* THEME TOGGLE BUTTON - SIRF ISME ANIMATION HAI */}
            <button
              onClick={cycleTheme}
              className="p-2 rounded-full hover:bg-primary/10 animate-theme-button relative overflow-hidden"
              title={getThemeTooltip()}
              aria-label={`Switch theme (currently ${getThemeTooltip()})`}
            >
              <span className={`inline-block ${themeAnimation}`}>
                {getThemeIcon()}
              </span>
            </button>
            
            {/* LOGIN / DASHBOARD BUTTON */}
            {user ? (
              <div className="flex items-center gap-2">
                <Button 
                  asChild
                  variant="default" 
                  size="sm" 
                  className="bg-primary animate-button"
                >
                  <Link to="/dashboard" aria-label="Go to User Dashboard">
                    <User className="h-4 w-4 mr-1 transition-transform duration-300 group-hover:scale-110" />
                    Dashboard
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  className="animate-button hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                  aria-label="Log out of account"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Button 
                asChild
                variant="default" 
                size="sm" 
                className="bg-primary animate-button group"
              >
                <Link to="/auth" aria-label="Sign in or register for portal account">
                  <LogIn className="h-4 w-4 mr-1 transition-transform duration-300 group-hover:translate-x-1" />
                  Login / Sign Up
                </Link>
              </Button>
            )}
          </div>
        </nav>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 xl:hidden">
          {/* MOBILE THEME BUTTON - SIRF ISME BHI ANIMATION HAI */}
          <button
            onClick={cycleTheme}
            className="p-2 rounded-full hover:bg-primary/10 animate-mobile-theme-btn relative overflow-hidden"
            title={getThemeTooltip()}
            aria-label={`Switch theme (currently ${getThemeTooltip()})`}
          >
            <span className={`inline-block ${themeAnimation}`}>
              {getThemeIcon()}
            </span>
          </button>

          {user ? (
            <Button 
              asChild
              variant="default" 
              size="sm" 
              className="bg-primary animate-button"
            >
              <Link to="/dashboard" aria-label="User Dashboard">
                <User className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline text-xs font-semibold">Dashboard</span>
              </Link>
            </Button>
          ) : (
            <Button 
              asChild
              variant="default" 
              size="sm" 
              className="bg-primary animate-button"
            >
              <Link to="/auth" aria-label="Sign in to portal">
                <LogIn className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline text-xs font-semibold">Login</span>
              </Link>
            </Button>
          )}
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setMobileOpen(!mobileOpen)}
            className="animate-button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <span className="transition-transform duration-300">
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </span>
          </Button>
        </div>
      </div>

      {/* Mobile nav dropdown */}
      <div className={`xl:hidden transition-all duration-300 ease-in-out overflow-hidden border-b bg-background/98 backdrop-blur shadow-lg ${
        mobileOpen ? 'max-h-[calc(100dvh-4.5rem)] overflow-y-auto opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
      }`}>
        <nav className="divide-y divide-border/60 pb-3">
          {/* MOBILE SEARCH BAR IN MENU */}
          <div className="p-3 bg-muted/30">
            <SearchBar variant="full" onSelect={() => setMobileOpen(false)} />
          </div>

          <div className="py-2 px-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center px-4 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                  location.pathname === item.path
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground hover:bg-primary/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          
          <div className="pt-3 px-4 space-y-3">
            {/* MOBILE THEME OPTIONS */}
            <div className="py-1">
              <p className="text-xs font-medium text-muted-foreground mb-2">Theme</p>
              <div className="flex gap-2">
                {[
                  { mode: 'light', icon: Sun, label: 'Light' },
                  { mode: 'dark', icon: Moon, label: 'Dark' },
                  { mode: 'system', icon: Laptop, label: 'Auto' }
                ].map((item) => (
                  <button
                    key={item.mode}
                    onClick={() => {
                      setThemeMode(item.mode as ThemeMode);
                      setMobileOpen(false);
                    }}
                    className={`flex-1 py-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      themeMode === item.mode 
                        ? 'bg-primary text-primary-foreground shadow-sm' 
                        : 'bg-muted text-foreground hover:bg-muted/80'
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" /> 
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 py-2.5 px-3 text-center rounded-md text-sm font-semibold bg-primary text-primary-foreground"
                  >
                    <User className="h-4 w-4 inline mr-1.5" />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="py-2.5 px-3 rounded-md text-sm font-semibold text-destructive hover:bg-destructive/10 border border-destructive/20"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full py-2.5 text-center rounded-md text-sm font-semibold bg-primary text-primary-foreground"
                >
                  <LogIn className="h-4 w-4 inline mr-1.5" />
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;