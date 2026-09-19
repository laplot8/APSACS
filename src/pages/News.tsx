// src/pages/News.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, ChevronDown, ChevronUp, Newspaper as NewspaperIcon } from "lucide-react";

const defaultNews = [
  { 
    id: '1',
    title: "Sports Gala 2025", 
    date: "March 10, 2025", 
    venue: "APS Sports Ground",
    category: 'sports',
    important: true,
    fullContent: "The Annual Sports Gala 2025 will be held on March 10 at the APS Sports Ground. Students from all classes will participate in various sports including athletics, cricket, football, and badminton. Parents are cordially invited to attend and cheer for their children. The event will start at 9:00 AM sharp with the opening ceremony. Trophies and medals will be distributed to winners by the Chief Guest."
  },
  { 
    id: '2',
    title: "Parent-Teacher Meeting", 
    date: "March 15, 2025", 
    venue: "All Classrooms",
    category: 'academic',
    important: true,
    fullContent: "The Parent-Teacher Meeting for all classes will be held on March 15, 2025 from 2:00 PM to 5:00 PM. Parents are requested to collect their child's progress report and discuss academic performance with the respective class teachers. This is an important opportunity to understand your child's strengths and areas for improvement."
  },
  { 
    id: '3',
    title: "Summer Vacations", 
    date: "June 1 – August 15, 2025", 
    venue: "School Closed",
    category: 'general',
    important: false,
    fullContent: "The school will remain closed for summer vacations from June 1 to August 15, 2025. The academic session will resume on August 16, 2025. Students are encouraged to utilize this time for revision and completing their holiday homework. The school administration wishes all students and staff a safe and enjoyable summer break."
  },
  { 
    id: '4',
    title: "Annual Result Day", 
    date: "June 30, 2025", 
    venue: "Auditorium",
    category: 'academic',
    important: true,
    fullContent: "The Annual Result Day ceremony will be held on June 30, 2025 at 10:00 AM in the school auditorium. Position holders will be awarded medals and certificates. Parents of all students are requested to attend the ceremony. Report cards will be distributed after the ceremony. Refreshments will be served."
  },
];

const defaultUpcoming = [
  { 
    id: 'u1',
    title: "Science Exhibition", 
    date: "April 5, 2025", 
    venue: "Science Lab",
    fullContent: "The annual Science Exhibition will showcase innovative projects by students from classes 6-10. Topics include renewable energy, robotics, chemistry experiments, and environmental science. Parents and guests are invited to visit from 10:00 AM to 2:00 PM. Judges will evaluate projects and award prizes to the best exhibits.",
    active: true
  },
  { 
    id: 'u2',
    title: "Annual Sports Week", 
    date: "April 10-15, 2025", 
    venue: "Sports Ground",
    fullContent: "Sports Week will feature competitions in cricket, football, athletics, badminton, and table tennis. Students from all houses will compete for the championship trophy. Opening ceremony on April 10 at 9:00 AM. Finals will be held on April 15. All students must participate in at least one event.",
    active: true
  },
  { 
    id: 'u3',
    title: "Prize Distribution Ceremony", 
    date: "April 20, 2025", 
    venue: "Main Hall",
    fullContent: "Annual Prize Distribution Ceremony to honor academic achievers, sports champions, and extracurricular winners. Chief Guest: Brig (R) Mazhar Iqbal, Director APSACS. All parents are requested to attend. Refreshments will be served after the ceremony.",
    active: true
  },
];

const News = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [latestNews, setLatestNews] = useState(() => {
    const saved = localStorage.getItem('aps_news');
    if (saved) {
      const news = JSON.parse(saved);
      return news.slice(0, 4).map((n: any) => ({
        id: n.id,
        title: n.title,
        date: n.date,
        venue: n.venue || 'APS School',
        fullContent: n.content || n.summary || 'No detailed content available.'
      }));
    }
    return defaultNews;
  });

  const [upcoming, setUpcoming] = useState(() => {
    const saved = localStorage.getItem('aps_upcoming_programs');
    return saved ? JSON.parse(saved) : defaultUpcoming;
  });

  const [expandedNews, setExpandedNews] = useState<string | null>(null);
  const [expandedUpcoming, setExpandedUpcoming] = useState<string | null>(null);

  // ===== FEATURE CHECK =====
  const [newsEnabled, setNewsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('aps_system_settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        setNewsEnabled(settings.features?.enableNews !== false);
      } catch (e) {
        console.error('Error parsing settings:', e);
      }
    }
    setLoading(false);
  }, []);

  // Toggle expand/collapse for news
  const toggleNewsExpand = (id: string) => {
    if (expandedNews === id) {
      setExpandedNews(null);
    } else {
      setExpandedNews(id);
      setExpandedUpcoming(null);
    }
  };

  // Toggle expand/collapse for upcoming
  const toggleUpcomingExpand = (id: string) => {
    if (expandedUpcoming === id) {
      setExpandedUpcoming(null);
    } else {
      setExpandedUpcoming(id);
      setExpandedNews(null);
    }
  };

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const savedNews = localStorage.getItem('aps_news');
      if (savedNews) {
        const news = JSON.parse(savedNews);
        setLatestNews(news.slice(0, 4).map((n: any) => ({
          id: n.id,
          title: n.title,
          date: n.date,
          venue: n.venue || 'APS School',
          fullContent: n.content || n.summary || 'No detailed content available.'
        })));
      }
      
      const savedUpcoming = localStorage.getItem('aps_upcoming_programs');
      if (savedUpcoming) setUpcoming(JSON.parse(savedUpcoming));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Filter active upcoming programs
  const activeUpcoming = upcoming.filter((u: any) => u.active !== false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // ===== FEATURE CHECK - DISABLED STATE =====
  if (!newsEnabled) {
    return (
      <div className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <section className="bg-primary text-primary-foreground py-12">
          <div className="container text-center">
            <h1 className="text-3xl md:text-4xl font-bold">News & Events</h1>
            <p className="mt-2 opacity-80">Stay updated with the latest at APS</p>
          </div>
        </section>
        <section className="py-16">
          <div className="container text-center">
            <div className="bg-white rounded-xl shadow-lg p-12 max-w-md mx-auto">
              <NewspaperIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">News Disabled</h2>
              <p className="text-gray-500">News section is currently disabled by the administrator.</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-700 ease-out ${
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
        
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-header {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-card {
          animation: fadeInLeft 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-card:hover .animate-icon {
          transform: scale(1.2);
        }
        
        .animate-card-content {
          transition: all 0.3s ease;
        }
        
        .animate-expand {
          animation: slideDown 0.3s ease-out;
        }
        
        .animate-icon {
          transition: all 0.3s ease;
        }
        
        .animate-icon:hover {
          transform: scale(1.2);
        }
        
        .chevron-icon {
          transition: all 0.3s ease;
        }
        
        .animate-card:hover .chevron-icon {
          transform: translateY(2px);
        }
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            News & Events
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Stay updated with the latest at APS
          </p>
        </div>
      </section>

      {/* Latest News Section */}
      <section className="py-14 md:py-18 bg-background">
        <div className="container max-w-3xl">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">
              Latest News
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Recent updates, announcements, and school circulars</p>
          </div>
          <div className="space-y-4">
            {latestNews.map((n, index) => (
              <Card 
                key={n.id} 
                className="cursor-pointer border border-border/70 border-l-4 border-l-primary shadow-xs hover:shadow-md transition-all duration-200 group"
                onClick={() => toggleNewsExpand(n.id)}
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors leading-snug">
                        {n.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Calendar className="h-3.5 w-3.5 text-primary shrink-0" /> {n.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <MapPin className="h-3.5 w-3.5 text-secondary shrink-0" /> {n.venue}
                        </span>
                      </div>
                    </div>
                    <div className="p-1 rounded-md text-primary group-hover:bg-primary/10 transition-colors shrink-0 mt-0.5">
                      {expandedNews === n.id ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>

                  {expandedNews === n.id && (
                    <div className="mt-4 pt-4 border-t border-border/60 animate-expand">
                      <p className="text-foreground/90 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                        {n.fullContent}
                      </p>
                      <div className="mt-3 text-xs text-primary font-medium flex items-center gap-1">
                        <span>Click to collapse</span> ▲
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Programs Section */}
      <section className="py-14 md:py-18 bg-muted/40 border-t border-border/40">
        <div className="container max-w-3xl">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">
              Upcoming Programs
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Mark your calendar for forthcoming events and ceremonies</p>
          </div>
          <div className="space-y-4">
            {activeUpcoming.map((u: any, index) => (
              <Card 
                key={u.id} 
                className="cursor-pointer border border-border/70 border-l-4 border-l-secondary shadow-xs hover:shadow-md transition-all duration-200 group"
                onClick={() => toggleUpcomingExpand(u.id)}
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-secondary transition-colors leading-snug">
                        📅 {u.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Calendar className="h-3.5 w-3.5 text-secondary shrink-0" /> {u.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> {u.venue}
                        </span>
                      </div>
                    </div>
                    <div className="p-1 rounded-md text-secondary group-hover:bg-secondary/10 transition-colors shrink-0 mt-0.5">
                      {expandedUpcoming === u.id ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>

                  {expandedUpcoming === u.id && (
                    <div className="mt-4 pt-4 border-t border-border/60 animate-expand">
                      <p className="text-foreground/90 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                        {u.fullContent}
                      </p>
                      <div className="mt-3 text-xs text-secondary font-medium flex items-center gap-1">
                        <span>Click to collapse</span> ▲
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default News;