// src/pages/Index.tsx - WITH ANIMATIONS (no rotations)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, Newspaper, Image, FlaskConical, Palette, BarChart3, Monitor, ChevronLeft, ChevronRight, Users, Award, Clock } from "lucide-react";
import principalPhoto from "@/assets/principal-photo.jpg";
import principalPhotoWebp350 from "@/assets/principal-photo-350.webp";
import principalPhotoWebp674 from "@/assets/principal-photo-674.webp";

// ✅ Import AnimatedCounter component
import { AnimatedCounter } from "@/components/AnimatedCounter";

const getSliderSrcSet = (imagePath: string) => {
  if (typeof imagePath === 'string') {
    if (imagePath.includes('slider-1')) return '/slider-1-768.webp 768w, /slider-1-1280.webp 1280w, /slider-1.jpg 1920w';
    if (imagePath.includes('slider-2')) return '/slider-2-768.webp 768w, /slider-2-1280.webp 1280w, /slider-2.jpg 1920w';
    if (imagePath.includes('slider-3')) return '/slider-3-768.webp 768w, /slider-3-1280.webp 1280w, /slider-3.jpg 1920w';
  }
  return undefined;
};

// Default slides
const defaultSlides = [
  { 
    id: 'slide-1',
    title: "Welcome to GAK School & College", 
    subtitle: "Shaping minds, building character, and preparing students for a bright future.", 
    cta: "Explore Our School",
    ctaLink: "/about",
    image: "/slider-1.jpg",
    active: true
  },
  { 
    id: 'slide-2',
    title: "Excellence in Education", 
    subtitle: "Providing quality education under the APSACS system since 1978.", 
    cta: "Explore Our School",
    ctaLink: "/about",
    image: "/slider-2.jpg",
    active: true
  },
  { 
    id: 'slide-3',
    title: "Admissions Open 2025-26", 
    subtitle: "Join our family of scholars and achievers. Apply today!", 
    cta: "Apply Now",
    ctaLink: "/admissions",
    image: "/slider-3.jpg",
    active: true
  },
];

// Default announcements
const defaultAnnouncements = [
  { id: 'ann-1', text: "Sports Gala 2025 scheduled for March 10 at GAK Sports Ground", active: true },
  { id: 'ann-2', text: "Parent-Teacher Meeting on March 15 — All parents are invited", active: true },
  { id: 'ann-3', text: "Summer Vacations from June 1 to August 15", active: true },
  { id: 'ann-4', text: "Annual Result Day on June 30 at the Auditorium", active: true },
];

const programs = [
  { icon: FlaskConical, name: "Science", desc: "Physics, Chemistry, Biology, Mathematics" },
  { icon: Palette, name: "Arts", desc: "History, Geography, Islamic Studies, Urdu" },
  { icon: BarChart3, name: "Commerce", desc: "Accounting, Economics, Business Studies" },
  { icon: Monitor, name: "Computer Science", desc: "Programming, IT, Web Development" },
];

const Index = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState(() => {
    const saved = localStorage.getItem('aps_home_sliders');
    return saved ? JSON.parse(saved) : defaultSlides;
  });
  
  const [announcements, setAnnouncements] = useState(() => {
    const saved = localStorage.getItem('aps_announcements');
    return saved ? JSON.parse(saved) : defaultAnnouncements;
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Filter active slides only
  const activeSlides = slides.filter((s: any) => s.active !== false);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % activeSlides.length), 5000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const updatedSlides = localStorage.getItem('aps_home_sliders');
      if (updatedSlides) setSlides(JSON.parse(updatedSlides));
      
      const updatedAnn = localStorage.getItem('aps_announcements');
      if (updatedAnn) setAnnouncements(JSON.parse(updatedAnn));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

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
        
        @keyframes slideInFromBottom {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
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
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-slider {
          animation: scaleIn 0.5s ease-out;
        }
        
        .animate-principal {
          animation: fadeInLeft 0.8s ease-out;
        }
        
        .animate-principal:hover .principal-image {
          transform: scale(1.05);
          border-color: hsl(var(--secondary));
        }
        
        .principal-image {
          transition: all 0.5s ease;
        }
        
        .animate-message {
          animation: fadeInRight 0.8s ease-out;
        }
        
        .animate-stats-card {
          animation: slideInFromBottom 0.6s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-stats-card:hover {
          transform: translateY(-8px) scale(1.05);
          box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.2);
        }
        
        .animate-stats-card:hover .stats-icon {
          transform: scale(1.2);
        }
        
        .stats-icon {
          transition: all 0.3s ease;
        }
        
        .animate-quick-link {
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-quick-link:hover {
          transform: translateY(-8px) scale(1.03);
          box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.2);
        }
        
        .animate-quick-link:hover .quick-link-icon {
          transform: scale(1.2);
        }
        
        .quick-link-icon {
          transition: all 0.3s ease;
        }
        
        .animate-program {
          animation: scaleIn 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-program:hover {
          transform: translateY(-5px) scale(1.05);
          background: rgba(255, 255, 255, 0.25);
        }
        
        .animate-program:hover .program-icon {
          transform: scale(1.2);
        }
        
        .program-icon {
          transition: all 0.3s ease;
        }
        
        .animate-ticker {
          animation: ticker 20s linear infinite;
        }
        
        .animate-ticker span {
          transition: all 0.3s ease;
        }
        
        .animate-ticker span:hover {
          transform: scale(1.05);
          color: hsl(var(--primary));
        }
        
        .animate-extra-stat {
          animation: scaleIn 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-extra-stat:hover {
          transform: translateY(-3px) scale(1.05);
        }
        
        .slider-dot {
          transition: transform 0.3s ease, opacity 0.3s ease;
          will-change: transform, opacity;
        }
        
        .slider-dot:hover {
          transform: scale(1.3);
          opacity: 1;
        }
        
        .slider-arrow {
          transition: transform 0.3s ease, opacity 0.3s ease;
          will-change: transform, opacity;
        }
        
        .slider-arrow:hover {
          transform: scale(1.15);
          opacity: 1;
        }
      `}</style>

      {/* Hero Slider */}
      <section className="relative text-primary-foreground overflow-hidden min-h-[440px] sm:min-h-[500px] md:h-[580px] flex items-center justify-center animate-slider">
        {activeSlides.map((slide: any, index: number) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === current ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <picture className="w-full h-full block">
              {getSliderSrcSet(slide.image) && (
                <source srcSet={getSliderSrcSet(slide.image)} sizes="(max-width: 768px) 100vw, 100vw" type="image/webp" />
              )}
              <img
                src={slide.image}
                alt={slide.title}
                width="1920"
                height="1080"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding={index === 0 ? "sync" : "async"}
                className="w-full h-full object-cover transition-transform duration-10000 hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder-image.jpg';
                }}
              />
            </picture>
            <div className="absolute inset-0 bg-primary/75 backdrop-brightness-90" />
          </div>
        ))}
        
        <div className="container relative z-10 py-12 sm:py-20 md:py-28 text-center h-full flex flex-col justify-center max-w-4xl mx-auto px-4">
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-3 sm:mb-4 transition-all duration-300 drop-shadow-md">
            {activeSlides[current]?.title}
          </h1>
          <p className="text-sm sm:text-base md:text-xl opacity-95 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
            {activeSlides[current]?.subtitle}
          </p>
          <div className="mx-auto">
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold text-sm sm:text-base px-6 py-3 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
              <Link 
                to={activeSlides[current]?.ctaLink || "/about"} 
                aria-label={`${
                  (!activeSlides[current]?.cta || activeSlides[current]?.cta === 'Learn More' || activeSlides[current]?.cta === 'Explore More')
                    ? 'Explore Our School'
                    : activeSlides[current]?.cta
                } - APS&C Garrison Academy Kharian`}
              >
                {(!activeSlides[current]?.cta || activeSlides[current]?.cta === 'Learn More' || activeSlides[current]?.cta === 'Explore More')
                  ? 'Explore Our School'
                  : activeSlides[current]?.cta}
              </Link>
            </Button>
          </div>
          <div className="flex justify-center gap-1 sm:gap-2 mt-6 sm:mt-8">
            {activeSlides.map((_: any, i: number) => (
              <button 
                key={i} 
                onClick={() => setCurrent(i)} 
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary cursor-pointer"
                aria-label={`Go to slide ${i + 1}`}
              >
                <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all slider-dot ${i === current ? "bg-secondary scale-125 shadow" : "bg-primary-foreground/40 hover:bg-primary-foreground/70"}`} />
              </button>
            ))}
          </div>
        </div>
        <button 
          onClick={() => setCurrent((c) => (c - 1 + activeSlides.length) % activeSlides.length)} 
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] p-2 rounded-full bg-black/30 hover:bg-black/50 text-primary-foreground backdrop-blur transition-all flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8" />
        </button>
        <button 
          onClick={() => setCurrent((c) => (c + 1) % activeSlides.length)} 
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] p-2 rounded-full bg-black/30 hover:bg-black/50 text-primary-foreground backdrop-blur transition-all flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          aria-label="Next slide"
        >
          <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8" />
        </button>
      </section>
      
      {/* Principal's Message */}
      <section className="py-12 sm:py-16 bg-muted/50 border-y border-border/40">
        <div className="container grid md:grid-cols-[220px_1fr] gap-6 md:gap-10 items-center max-w-5xl mx-auto">
          <div className="flex flex-col items-center animate-principal group">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-secondary shrink-0 principal-image shadow-md transition-all duration-500 group-hover:border-primary group-hover:shadow-xl">
              <picture className="w-full h-full block">
                <source srcSet={`${principalPhotoWebp350} 350w, ${principalPhotoWebp674} 674w`} sizes="(max-width: 640px) 144px, 176px" type="image/webp" />
                <img 
                  src={principalPhoto} 
                  alt="Professor Dr. Syed Waqar Ali Rizvi - Principal" 
                  width="176"
                  height="176"
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </picture>
            </div>
            <p className="font-bold text-primary mt-3 text-center transition-all duration-300 group-hover:text-secondary group-hover:scale-105">
              Professor Dr. Syed Waqar Ali Rizvi
            </p>
            <p className="text-xs text-muted-foreground transition-all duration-300 group-hover:text-primary">
              Principal
            </p>
          </div>
          <div className="animate-message text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4 transition-all duration-300 hover:translate-x-1 hover:text-secondary">
              Principal's Message
            </h2>
            <p className="text-foreground/90 leading-relaxed mb-3 transition-all duration-300 hover:text-foreground">
              Welcome to the GAK School & College family. Our institution has been a beacon of excellence in education for over four decades. We are committed to providing an environment where students can grow intellectually, morally, and socially.
            </p>
            <p className="text-foreground/90 leading-relaxed transition-all duration-300 hover:text-foreground">
              At GAK, we believe that every child has the potential to become a future leader. Our dedicated faculty, modern facilities, and comprehensive curriculum ensure that our students receive the best education possible. Together, we strive to build a brighter tomorrow.
            </p>
          </div>
        </div>
      </section>

      {/* ANIMATED STATS SECTION */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center mb-3 transition-all duration-300 hover:text-secondary">
            Our Excellence in Number
          </h2>
          <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto text-sm sm:text-base">
            Decades of commitment to quality education have made us a trusted institution
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-card text-card-foreground rounded-2xl shadow-md hover:shadow-xl p-6 sm:p-8 border border-border/60 transition-all duration-300 flex flex-col items-center justify-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 stats-icon">
                <Users className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
              </div>
              <AnimatedCounter 
                end={1200} 
                suffix="+" 
                title="Students"
                description="Currently enrolled"
              />
            </div>
            
            <div className="bg-card text-card-foreground rounded-2xl shadow-md hover:shadow-xl p-6 sm:p-8 border border-border/60 transition-all duration-300 flex flex-col items-center justify-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 stats-icon">
                <GraduationCap className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
              </div>
              <AnimatedCounter 
                end={200} 
                suffix="+" 
                title="Teachers"
                description="Dedicated faculty"
              />
            </div>
            
            <div className="bg-card text-card-foreground rounded-2xl shadow-md hover:shadow-xl p-6 sm:p-8 border border-border/60 transition-all duration-300 flex flex-col items-center justify-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 stats-icon">
                <Award className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
              </div>
              <AnimatedCounter 
                end={45} 
                suffix="+" 
                title="Years"
                description="of excellence"
              />
            </div>
          </div>

          {/* Extra stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-10 pt-8 border-t border-border/60">
            <div className="text-center p-3 rounded-lg bg-card/60 border border-border/40 transition-all hover:shadow-sm">
              <div className="text-2xl sm:text-3xl font-bold text-secondary">50+</div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">Classrooms</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-card/60 border border-border/40 transition-all hover:shadow-sm">
              <div className="text-2xl sm:text-3xl font-bold text-secondary">100%</div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">Pass Rate</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-card/60 border border-border/40 transition-all hover:shadow-sm">
              <div className="text-2xl sm:text-3xl font-bold text-secondary">15+</div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">Sports</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-card/60 border border-border/40 transition-all hover:shadow-sm">
              <div className="text-2xl sm:text-3xl font-bold text-secondary">5000+</div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">Alumni</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-3">
              Explore GAK
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Discover opportunities, stay informed, and engage with our vibrant academic community.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: GraduationCap, title: "Admissions Open", desc: "Join our academic community for session 2025-26.", link: "/admissions", cta: "Apply Now" },
              { icon: Newspaper, title: "News & Events", desc: "Stay updated with the latest happenings at GAK.", link: "/news", cta: "School News & Events" },
              { icon: Image, title: "Photo Gallery", desc: "Explore moments captured at our school events.", link: "/gallery", cta: "View Photos" },
            ].map((item, index) => (
              <Card 
                key={item.title} 
                className="flex flex-col h-full text-center hover:shadow-xl border-t-4 border-t-secondary transition-all duration-300 group"
              >
                <CardContent className="pt-8 pb-6 px-6 flex flex-col flex-1 items-center">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-5 transition-transform duration-300 group-hover:scale-110">
                    <item.icon className="h-8 w-8 text-secondary transition-colors duration-300 group-hover:text-primary" />
                  </div>
                  <h3 className="font-bold text-lg text-foreground mb-2 transition-colors duration-300 group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                    {item.desc}
                  </p>
                  <div className="mt-auto pt-2 w-full">
                    <Button asChild variant="outline" className="w-full sm:w-auto min-h-[42px] border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200">
                      <Link to={item.link} className="inline-block w-full sm:w-auto" aria-label={`${item.cta} - ${item.title}`}>
                        {item.cta}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">
              Programs Offered
            </h2>
            <p className="text-primary-foreground/80 text-sm sm:text-base">
              Comprehensive educational pathways tailored for every stage of child development.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {programs.map((p, index) => (
              <div 
                key={p.name} 
                className="bg-primary-foreground/10 hover:bg-primary-foreground/15 border border-primary-foreground/10 rounded-xl p-6 text-center transition-all duration-300 flex flex-col items-center justify-between group"
              >
                <div className="w-14 h-14 rounded-full bg-primary-foreground/15 flex items-center justify-center mx-auto mb-4 transition-transform duration-300 group-hover:scale-110">
                  <p.icon className="h-7 w-7 text-secondary group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="font-bold text-lg mb-2">{p.name}</h3>
                <p className="text-sm opacity-85 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News Ticker */}
      <section className="bg-secondary py-3 sm:py-3.5 overflow-hidden border-y border-secondary/80 select-none">
        <div className="flex w-max whitespace-nowrap animate-ticker active:[animation-play-state:paused]">
          {(() => {
            const activeAnnouncements = announcements.filter((a: any) => a.active !== false);
            const list = activeAnnouncements.length > 0 ? activeAnnouncements : [];
            const duplicated = [...list, ...list];
            return duplicated.map((ann: any, i: number) => (
              <span key={`${ann.id || i}-${i}`} className="mx-4 sm:mx-8 text-secondary-foreground font-medium text-xs sm:text-sm tracking-wide inline-flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0"></span>
                <span>{ann.text}</span>
              </span>
            ));
          })()}
        </div>
      </section>
    </div>
  );
};

export default Index;