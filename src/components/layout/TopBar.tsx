// src/components/layout/TopBar.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { Phone, Mail } from "lucide-react";

const TopBar = () => {
  const [isVisible, setIsVisible] = useState(false);
  
  // ✅ DYNAMIC CONTACT INFO
  const [contactInfo, setContactInfo] = useState({
    phone: '0539240263',
    email: 'info@aps.edu.pk',
    tagline: 'Quality Education for Tomorrow\'s Leaders'
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // ✅ Load settings from localStorage
  useEffect(() => {
    const loadSettings = () => {
      const savedSettings = localStorage.getItem('aps_system_settings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          setContactInfo({
            phone: settings.contactPhone || '0539240263',
            email: settings.contactEmail || 'info@aps.edu.pk',
            tagline: settings.siteDescription ? settings.siteDescription.replace(/\s*Cantt Campus/gi, '') : 'Quality Education for Tomorrow\'s Leaders'
          });
        } catch (e) {
          console.error('Error loading settings:', e);
        }
      }
    };

    // Initial load
    loadSettings();

    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'aps_system_settings') {
        loadSettings();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <div className={`bg-primary text-primary-foreground text-sm py-2 transition-all duration-700 ease-out ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full'
    }`}>
      <style>{`
        @keyframes slideInFromTop {
          from {
            opacity: 0;
            transform: translateY(-100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }
        
        .animate-topbar {
          animation: slideInFromTop 0.5s ease-out;
        }
        
        .animate-contact-item {
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }
        
        .animate-contact-item:hover {
          transform: translateY(-2px);
        }
        
        .animate-contact-item:hover svg {
          transform: scale(1.2);
        }
        
        .animate-contact-item svg {
          transition: all 0.3s ease;
        }
        
        .animate-tagline {
          transition: all 0.3s ease;
          position: relative;
        }
        
        .animate-tagline:hover {
          transform: scale(1.05);
          letter-spacing: 0.5px;
        }
        
        .animate-tagline::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 1px;
          background-color: hsl(var(--secondary));
          transition: width 0.3s ease;
        }
        
        .animate-tagline:hover::after {
          width: 100%;
        }
        
        .animate-phone {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>

      <div className="container flex flex-wrap justify-between items-center gap-y-1 gap-x-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
          {/* DYNAMIC PHONE */}
          <a 
            href={`tel:${contactInfo.phone.replace(/[^+\d]/g, '')}`} 
            className="inline-flex items-center gap-1.5 transition-colors hover:text-secondary focus-visible:ring-1 focus-visible:ring-white rounded px-0.5"
            aria-label={`Call us at ${contactInfo.phone}`}
          >
            <Phone className="h-3 w-3 shrink-0" /> 
            <span>{contactInfo.phone}</span>
          </a>
          {/* DYNAMIC EMAIL */}
          <a 
            href={`mailto:${contactInfo.email}`} 
            className="inline-flex items-center gap-1.5 transition-colors hover:text-secondary focus-visible:ring-1 focus-visible:ring-white rounded px-0.5"
            aria-label={`Email us at ${contactInfo.email}`}
          >
            <Mail className="h-3 w-3 shrink-0" /> 
            <span>{contactInfo.email}</span>
          </a>
        </div>
        {/* DYNAMIC TAGLINE */}
        <span className="hidden md:inline-block text-xs sm:text-sm opacity-90 truncate max-w-md">{contactInfo.tagline}</span>
      </div>
    </div>
  );
};

export default TopBar;