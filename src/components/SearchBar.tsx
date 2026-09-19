// src/components/SearchBar.tsx - FULL WEBSITE SEARCH
import { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, User, Image, Calendar, Home, Info, GraduationCap, Newspaper, Phone, LogIn, Shield, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: 'home' | 'about' | 'admissions' | 'news' | 'teacher' | 'gallery' | 'contact' | 'portal' | 'auth' | 'dashboard' | 'program';
  url: string;
  image?: string;
  date?: string;
  category?: string;
  page?: string;
}

export interface SearchBarProps {
  variant?: 'icon' | 'full';
  className?: string;
  onSelect?: () => void;
}

export const SearchBar = ({ variant = 'icon', className = '', onSelect }: SearchBarProps = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('aps_recent_searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved).slice(0, 5));
    }
  }, []);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Open search on Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Search function - POORI WEBSITE SEARCH
  useEffect(() => {
    const performSearch = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setIsLoading(true);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      const searchResults: SearchResult[] = [];
      const searchTerm = query.toLowerCase();

      // ========== PAGE CONTENT SEARCH ==========
      
      // 1. HOME PAGE
      const homeContent = [
        { title: "Home", desc: "Welcome to APS School & College - Main page" },
        { title: "Principal's Message", desc: "Message from Professor Dr. Syed Waqar Ali Rizvi" },
        { title: "Programs Offered", desc: "Science, Arts, Commerce, Computer Science" },
        { title: "Quick Links", desc: "Admissions, News, Gallery" }
      ];
      
      homeContent.forEach(item => {
        if (item.title.toLowerCase().includes(searchTerm) || item.desc.toLowerCase().includes(searchTerm)) {
          searchResults.push({
            id: 'home-1',
            title: item.title,
            description: item.desc,
            type: 'home',
            url: '/',
            page: 'Home'
          });
        }
      });

      // 2. ABOUT PAGE
      const aboutContent = [
        { title: "About Us", desc: "Learn about our history, vision, and mission" },
        { title: "Our History", desc: "APSACS established in 1978" },
        { title: "Vision & Mission", desc: "Leading educational institution in Pakistan" },
        { title: "Director's Message", desc: "Message from Brig (R) Mazhar Iqbal" },
        { title: "Core Values", desc: "Excellence, Integrity, Discipline, Respect" }
      ];
      
      aboutContent.forEach(item => {
        if (item.title.toLowerCase().includes(searchTerm) || item.desc.toLowerCase().includes(searchTerm)) {
          searchResults.push({
            id: 'about-1',
            title: item.title,
            description: item.desc,
            type: 'about',
            url: '/about',
            page: 'About'
          });
        }
      });

      // 3. ADMISSIONS PAGE
      const admissionsContent = [
        { title: "Admissions Open", desc: "Join APS family - Session 2025-26" },
        { title: "Admission Process", desc: "4 step process: Form, Documents, Test, Fee" },
        { title: "Fee Structure", desc: "Play Group to Kindergarten fee details" },
        { title: "Admission Form", desc: "Download admission form" },
        { title: "Admission Office", desc: "Contact admission office" }
      ];
      
      admissionsContent.forEach(item => {
        if (item.title.toLowerCase().includes(searchTerm) || item.desc.toLowerCase().includes(searchTerm)) {
          searchResults.push({
            id: 'admissions-1',
            title: item.title,
            description: item.desc,
            type: 'admissions',
            url: '/admissions',
            page: 'Admissions'
          });
        }
      });

      // 4. NEWS PAGE
      try {
        const news = JSON.parse(localStorage.getItem('aps_news') || '[]');
        news.forEach((item: any) => {
          if (
            item.title?.toLowerCase().includes(searchTerm) ||
            item.content?.toLowerCase().includes(searchTerm) ||
            item.summary?.toLowerCase().includes(searchTerm) ||
            item.category?.toLowerCase().includes(searchTerm)
          ) {
            searchResults.push({
              id: `news-${item.id}`,
              title: item.title,
              description: item.summary || item.content?.substring(0, 100) + '...',
              type: 'news',
              url: `/news#${item.id}`,
              date: item.date,
              category: item.category,
              page: 'News'
            });
          }
        });
      } catch (e) { console.error('News search error:', e); }

      // 5. TEACHERS PAGE
      try {
        const teachers = JSON.parse(localStorage.getItem('aps_teachers') || '[]');
        teachers.forEach((teacher: any) => {
          if (
            teacher.name?.toLowerCase().includes(searchTerm) ||
            teacher.designation?.toLowerCase().includes(searchTerm) ||
            teacher.department?.toLowerCase().includes(searchTerm) ||
            teacher.qualification?.toLowerCase().includes(searchTerm) ||
            teacher.achievement?.toLowerCase().includes(searchTerm)
          ) {
            searchResults.push({
              id: `teacher-${teacher.id}`,
              title: teacher.name,
              description: `${teacher.designation} • ${teacher.department}`,
              type: 'teacher',
              url: `/teachers#${teacher.id}`,
              image: teacher.photo,
              page: 'Teachers'
            });
          }
        });
      } catch (e) { console.error('Teachers search error:', e); }

      // 6. GALLERY PAGE
      try {
        const gallery = JSON.parse(localStorage.getItem('aps_gallery') || '[]');
        gallery.forEach((item: any) => {
          if (
            item.title?.toLowerCase().includes(searchTerm) ||
            item.description?.toLowerCase().includes(searchTerm) ||
            item.category?.toLowerCase().includes(searchTerm)
          ) {
            searchResults.push({
              id: `gallery-${item.id}`,
              title: item.title,
              description: item.description || item.category,
              type: 'gallery',
              url: `/gallery#${item.id}`,
              image: item.imageUrl,
              category: item.category,
              date: item.date,
              page: 'Gallery'
            });
          }
        });
      } catch (e) { console.error('Gallery search error:', e); }

      // 7. PROGRAMS (from News)
      try {
        const programs = JSON.parse(localStorage.getItem('aps_upcoming_programs') || '[]');
        programs.forEach((program: any) => {
          if (
            program.title?.toLowerCase().includes(searchTerm) ||
            program.fullContent?.toLowerCase().includes(searchTerm) ||
            program.venue?.toLowerCase().includes(searchTerm)
          ) {
            searchResults.push({
              id: `program-${program.id}`,
              title: program.title,
              description: `${program.date} • ${program.venue}`,
              type: 'program',
              url: `/news#${program.id}`,
              date: program.date,
              page: 'Programs'
            });
          }
        });
      } catch (e) { console.error('Programs search error:', e); }

      // 8. CONTACT PAGE
      const contactContent = [
        { title: "Contact Us", desc: "Get in touch with APS" },
        { title: "Location", desc: "Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan" },
        { title: "Phone", desc: "0539240263" },
        { title: "Email", desc: "info@aps.edu.pk" },
        { title: "Send Message", desc: "Contact form for inquiries" }
      ];
      
      contactContent.forEach(item => {
        if (item.title.toLowerCase().includes(searchTerm) || item.desc.toLowerCase().includes(searchTerm)) {
          searchResults.push({
            id: 'contact-1',
            title: item.title,
            description: item.desc,
            type: 'contact',
            url: '/contact',
            page: 'Contact'
          });
        }
      });

      // 9. POLICIES & TERMS
      const policyContent = [
        { title: "Privacy Policy", desc: "Data protection, confidentiality, and cookie policies", url: "/privacy-policy", page: "Privacy" },
        { title: "Terms & Conditions", desc: "Institutional rules, user portal code of conduct, and academic terms", url: "/terms-and-conditions", page: "Terms" }
      ];
      policyContent.forEach(item => {
        if (item.title.toLowerCase().includes(searchTerm) || item.desc.toLowerCase().includes(searchTerm) || 'policy'.includes(searchTerm) || 'terms'.includes(searchTerm)) {
          searchResults.push({
            id: `policy-${item.page}`,
            title: item.title,
            description: item.desc,
            type: 'portal',
            url: item.url,
            page: item.page
          });
        }
      });

      // 10. PORTAL PAGE
      if ('portal'.includes(searchTerm) || 'student portal'.includes(searchTerm)) {
        searchResults.push({
          id: 'portal-1',
          title: 'Student Portal',
          description: 'Access attendance, results, study material (Coming Soon)',
          type: 'portal',
          url: '/portal',
          page: 'Portal'
        });
      }

      // 10. AUTH PAGES
      if ('login'.includes(searchTerm) || 'sign in'.includes(searchTerm) || 'signin'.includes(searchTerm)) {
        searchResults.push({
          id: 'auth-1',
          title: 'Sign In',
          description: 'Login to your account',
          type: 'auth',
          url: '/auth',
          page: 'Authentication'
        });
      }
      
      if ('signup'.includes(searchTerm) || 'register'.includes(searchTerm) || 'sign up'.includes(searchTerm)) {
        searchResults.push({
          id: 'auth-2',
          title: 'Sign Up',
          description: 'Create new account',
          type: 'auth',
          url: '/auth',
          page: 'Authentication'
        });
      }
      
      if ('forgot password'.includes(searchTerm) || 'reset password'.includes(searchTerm)) {
        searchResults.push({
          id: 'auth-3',
          title: 'Forgot Password',
          description: 'Reset your password',
          type: 'auth',
          url: '/forgot-password',
          page: 'Authentication'
        });
      }

      // 11. DASHBOARD (if user is logged in - handled by ProtectedRoute)
      if ('dashboard'.includes(searchTerm) || 'admin'.includes(searchTerm)) {
        searchResults.push({
          id: 'dashboard-1',
          title: 'Dashboard',
          description: 'User dashboard (Login required)',
          type: 'dashboard',
          url: '/dashboard',
          page: 'Dashboard'
        });
      }

      // Remove duplicates
      const uniqueResults = searchResults.filter((result, index, self) =>
        index === self.findIndex((r) => r.id === result.id)
      );

      setResults(uniqueResults.slice(0, 15)); // Show up to 15 results
      setIsLoading(false);
    };

    performSearch();
  }, [query]);

  const saveRecentSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('aps_recent_searches', JSON.stringify(updated));
  };

  const handleResultClick = () => {
    saveRecentSearch(query);
    setIsOpen(false);
    setQuery('');
  };

  const handleRecentClick = (term: string) => {
    setQuery(term);
    saveRecentSearch(term);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('aps_recent_searches');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'home': return <Home className="h-4 w-4 text-gray-600 dark:text-gray-400" />;
      case 'about': return <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'admissions': return <GraduationCap className="h-4 w-4 text-green-600 dark:text-green-400" />;
      case 'news': return <Newspaper className="h-4 w-4 text-red-600 dark:text-red-400" />;
      case 'teacher': return <User className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
      case 'gallery': return <Image className="h-4 w-4 text-pink-600 dark:text-pink-400" />;
      case 'program': return <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />;
      case 'contact': return <Phone className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />;
      case 'portal': return <LogIn className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
      case 'auth': return <Shield className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />;
      case 'dashboard': return <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getPageBadge = (page?: string) => {
    if (!page) return null;
    
    const colors: Record<string, string> = {
      'Home': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
      'About': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'Admissions': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'News': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'Teachers': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'Gallery': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300',
      'Programs': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'Contact': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'Portal': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      'Authentication': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
      'Dashboard': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
    };

    return (
      <span className={`text-[10px] px-2 py-0.5 rounded-full ${colors[page] || 'bg-gray-100 text-gray-800'}`}>
        {page}
      </span>
    );
  };

  return (
    <>
      {/* Search Button */}
      {variant === 'full' ? (
        <button
          onClick={() => {
            setIsOpen(true);
            if (onSelect) onSelect();
          }}
          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-muted/70 hover:bg-muted text-muted-foreground text-sm font-medium transition-colors border border-border/60 text-left shadow-sm ${className}`}
          aria-label="Search website"
        >
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <span className="flex-1 truncate">Search website...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-background rounded border border-border text-muted-foreground">Ctrl+K</kbd>
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className={`p-2 rounded-full hover:bg-primary/10 transition-all transform hover:scale-110 active:scale-95 relative group ${className}`}
          title="Search (Ctrl+K)"
          aria-label="Open website search modal"
        >
          <Search className="h-5 w-5" />
          <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs bg-gray-900 text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Ctrl+K
          </span>
        </button>
      )}

      {/* Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            ref={searchRef}
            className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-top-4 duration-300"
          >
            {/* Search Input */}
            <div className="relative border-b border-gray-200 dark:border-gray-700">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search entire website... (Ctrl+K)"
                aria-label="Search entire website"
                className="w-full pl-12 pr-12 py-4 text-lg bg-transparent focus:outline-none text-foreground"
                autoFocus
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label="Clear search input"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              )}
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto p-2">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : query ? (
                results.length > 0 ? (
                  <div className="space-y-1">
                    {results.map((result) => (
                      <Link
                        key={result.id}
                        to={result.url}
                        onClick={handleResultClick}
                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                      >
                        <div className="shrink-0 mt-1">
                          {result.image ? (
                            <img
                              src={result.image}
                              alt={result.title}
                              className="h-10 w-10 rounded-lg object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              {getIcon(result.type)}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-foreground">
                              {result.title}
                            </h4>
                            {result.page && getPageBadge(result.page)}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                            {result.description}
                          </p>
                          {(result.date || result.category) && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {result.date && <span>{new Date(result.date).toLocaleDateString()}</span>}
                              {result.category && <span className="ml-2">• {result.category}</span>}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Search className="h-12 w-12 mx-auto mb-3 text-gray-300 dark:text-gray-700" />
                    <p className="text-muted-foreground">No results found for "{query}"</p>
                    <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">Try different keywords</p>
                  </div>
                )
              ) : (
                <div className="py-4">
                  {recentSearches.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between px-3 mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Recent Searches</h3>
                        <button
                          onClick={clearRecentSearches}
                          className="text-xs text-primary hover:underline"
                        >
                          Clear all
                        </button>
                      </div>
                      <div className="space-y-1">
                        {recentSearches.map((term, index) => (
                          <button
                            key={index}
                            onClick={() => handleRecentClick(term)}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-3"
                          >
                            <Search className="h-4 w-4 text-gray-400" />
                            <span className="text-foreground">{term}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <Search className="h-12 w-12 mx-auto mb-3 text-gray-300 dark:text-gray-700" />
                      <p className="text-muted-foreground">Search entire website</p>
                      <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">
                        Home • About • Admissions • News • Teachers • Gallery • Contact • Portal
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-3 text-xs text-muted-foreground flex justify-between">
              <span>Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">Esc</kbd> to close</span>
              <span>{results.length} results</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};