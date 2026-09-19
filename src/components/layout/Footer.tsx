// src/components/layout/Footer.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Phone, Mail, MapPin } from "lucide-react";
import apsacsLogo from "@/assets/apsacs-logo.jpg"; // ✅ DEFAULT LOGO

// Scroll to top function
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "smooth"
  });
};

const Footer = () => {
  const [isVisible, setIsVisible] = useState(false);
  
  // ✅ DYNAMIC STATE for logo and contact info
  const [logo, setLogo] = useState(apsacsLogo);
  const [contactInfo, setContactInfo] = useState({
    phone: '0539240263',
    email: 'info@aps.edu.pk',
    address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
    siteName: 'APS&C GARRISON ACADEMY KHARIAN'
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
          if (settings.logo) setLogo(settings.logo); // ✅ DYNAMIC LOGO
          setContactInfo({
            phone: settings.contactPhone || '0539240263',
            email: settings.contactEmail || 'info@aps.edu.pk',
            address: settings.address || 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
            siteName: (settings.siteName ? settings.siteName.replace(/\s*Cantt Campus/gi, '') : 'APS&C GARRISON ACADEMY KHARIAN').toUpperCase()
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
    <footer className={`bg-primary text-primary-foreground transition-all duration-700 ease-out ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        
        .animate-footer-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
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
          transform: scale(1.15);
        }
        
        .animate-social-icon {
          transition: all 0.3s ease;
          display: inline-block;
        }
        
        .animate-social-icon:hover {
          transform: translateY(-5px) scale(1.2);
          color: hsl(var(--secondary));
        }
        
        .animate-link {
          transition: all 0.3s ease;
          display: inline-block;
        }
        
        .animate-link:hover {
          transform: translateX(5px);
          color: hsl(var(--secondary));
        }
        
        .animate-contact-item {
          transition: all 0.3s ease;
        }
        
        .animate-contact-item:hover {
          transform: translateX(5px);
        }
        
        .animate-contact-item:hover svg {
          transform: scale(1.2);
          color: hsl(var(--secondary));
        }
        
        .animate-contact-item svg {
          transition: all 0.3s ease;
        }
        
        .animate-copyright {
          transition: all 0.3s ease;
        }
        
        .animate-copyright:hover {
          transform: scale(1.05);
          opacity: 1;
        }
        
        .footer-divider {
          animation: scaleIn 0.5s ease-out 0.8s both;
        }
      `}</style>

      <div className="container py-10 sm:py-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
        {/* About Section */}
        <div className="animate-footer-section">
          <div className="flex items-center gap-3 mb-4 group">
            <div className="h-11 w-11 rounded-full overflow-hidden bg-white flex items-center justify-center border-2 border-white shrink-0 animate-logo shadow-sm">
              <img 
                src={logo}
                alt="APSACS Logo" 
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = apsacsLogo;
                }}
              />
            </div>
            {/* DYNAMIC SITE NAME */}
            <span className="text-base sm:text-lg font-bold leading-tight transition-all duration-300 group-hover:text-secondary group-hover:scale-105">
              {contactInfo.siteName}
            </span>
          </div>
          <p className="text-sm opacity-85 leading-relaxed transition-all duration-300 hover:opacity-100">
            Providing quality education and nurturing future leaders since 1978. A proud institution under the APSACS system.
          </p>
          <div className="flex items-center gap-2 mt-4">
            <a 
              href="https://www.facebook.com/apsacgakcampusofficial" 
              target="_blank" 
              rel="noopener noreferrer"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all hover:scale-110 hover:text-secondary"
              aria-label="Visit APS Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a 
              href="https://twitter.com/APSKharian" 
              target="_blank" 
              rel="noopener noreferrer"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all hover:scale-110 hover:text-secondary"
              aria-label="Visit APS Twitter"
            >
              <Twitter className="h-4 w-4" />
            </a>
            <a 
              href="https://www.instagram.com/garrisonacademy_gak_official" 
              target="_blank" 
              rel="noopener noreferrer"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all hover:scale-110 hover:text-secondary"
              aria-label="Visit APS Instagram"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Quick Links Section */}
        <div className="animate-footer-section" style={{animationDelay: '0.2s'}}>
          <h3 className="font-bold text-lg mb-4 transition-all duration-300 hover:text-secondary hover:translate-x-1">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link 
                to="/about" 
                onClick={scrollToTop}
                className="animate-link"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link 
                to="/admissions" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Admissions
              </Link>
            </li>
            <li>
              <Link 
                to="/teachers" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Faculty & Teachers
              </Link>
            </li>
            <li>
              <Link 
                to="/news" 
                onClick={scrollToTop}
                className="animate-link"
              >
                News & Events
              </Link>
            </li>
            <li>
              <Link 
                to="/gallery" 
                onClick={scrollToTop}
                className="animate-link"
              >
                School Gallery
              </Link>
            </li>
            <li>
              <Link 
                to="/portal" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Community Portal
              </Link>
            </li>
            <li>
              <Link 
                to="/contact" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link 
                to="/privacy-policy" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link 
                to="/terms-and-conditions" 
                onClick={scrollToTop}
                className="animate-link"
              >
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

{/* Contact Info Section */}
<div className="animate-footer-section" style={{animationDelay: '0.3s'}}>
  <h3 className="font-bold text-lg mb-4 transition-all duration-300 hover:text-secondary hover:translate-x-1">
    Contact Info
  </h3>
  <ul className="space-y-2 text-sm">
    {/* DYNAMIC ADDRESS - full width line */}
    <li className="flex items-start gap-2 animate-contact-item group w-full">
      <MapPin className="h-4 w-4 mt-0.5 shrink-0 transition-all duration-300 group-hover:text-secondary" /> 
      <address className="not-italic transition-all duration-300 group-hover:text-secondary flex-1">{contactInfo.address}</address>
    </li>
    {/* DYNAMIC PHONE - separate line */}
    <li className="flex items-center gap-2 animate-contact-item group w-full">
      <Phone className="h-4 w-4 shrink-0 transition-all duration-300 group-hover:text-secondary" /> 
      <a href={`tel:${contactInfo.phone.replace(/[^+\d]/g, '')}`} className="transition-all duration-300 group-hover:text-secondary">{contactInfo.phone}</a>
    </li>
    {/* DYNAMIC EMAIL - separate line */}
    <li className="flex items-center gap-2 animate-contact-item group w-full">
      <Mail className="h-4 w-4 shrink-0 transition-all duration-300 group-hover:text-secondary" /> 
      <a href={`mailto:${contactInfo.email}`} className="transition-all duration-300 group-hover:text-secondary">{contactInfo.email}</a>
    </li>
  </ul>
</div>
      </div>

      {/* Footer Bottom */}
      <div className="border-t border-primary-foreground/20 py-4 md:pb-6 footer-divider">
        <div className="container flex flex-col md:flex-row justify-between items-center text-xs sm:text-sm opacity-85 gap-3 text-center md:text-left md:pr-24">
          {/* DYNAMIC COPYRIGHT YEAR and SITE NAME */}
          <span className="animate-copyright">
            © {new Date().getFullYear()} {contactInfo.siteName}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/privacy-policy"
              onClick={scrollToTop}
              className="hover:text-secondary underline underline-offset-4 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-and-conditions"
              onClick={scrollToTop}
              className="hover:text-secondary underline underline-offset-4 transition-colors"
            >
              Terms & Conditions
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('aps:open-cookie-preferences'))}
              className="hover:text-secondary underline underline-offset-4 transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-white rounded"
            >
              Cookie Settings
            </button>
            <span className="animate-copyright">
              Website engineering by{' '}
              <a
                href="https://hantalyze.com/?utm_source=aps_kharian&utm_medium=footer&utm_campaign=website_credit&utm_content=hantalyze_attribution"
                target="_blank"
                rel="noopener"
                className="font-semibold underline underline-offset-4 hover:text-secondary focus-visible:ring-1 focus-visible:ring-white rounded"
              >
                Hantalyze
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;