// src/pages/Gallery.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, ImageIcon, Video, Play, Film } from "lucide-react";

const categoryOptions = [
  "Events",
  "Sports", 
  "Classrooms", 
  "Campus",
  "Other"
];

// Default photos
const defaultPhotos = [
  { id: 1, title: "Sports Day 2025", caption: "Students participating in athletics", category: "Sports", color: "bg-blue-200", imageUrl: "", type: "image" },
  { id: 2, title: "Annual Day Ceremony", caption: "Chief Guest addressing the audience", category: "Events", color: "bg-yellow-200", imageUrl: "", type: "image" },
  { id: 3, title: "Science Exhibition", caption: "Student projects on display", category: "Events", color: "bg-green-200", imageUrl: "", type: "image" },
  { id: 4, title: "Classroom Learning", caption: "Students in an interactive session", category: "Classrooms", color: "bg-purple-200", imageUrl: "", type: "image" },
  { id: 5, title: "School Library", caption: "Reading session in progress", category: "Campus", color: "bg-red-200", imageUrl: "", type: "image" },
  { id: 6, title: "Computer Lab", caption: "IT class in the modern lab", category: "Classrooms", color: "bg-indigo-200", imageUrl: "", type: "image" },
  { id: 7, title: "Football Match", caption: "Inter-house football finals", category: "Sports", color: "bg-orange-200", imageUrl: "", type: "image" },
  { id: 8, title: "Prize Distribution", caption: "Winners receiving trophies", category: "Events", color: "bg-pink-200", imageUrl: "", type: "image" },
  { id: 9, title: "Teachers Meeting", caption: "Staff room discussion", category: "Campus", color: "bg-teal-200", imageUrl: "", type: "image" },
  { id: 10, title: "School Playground", caption: "Students during recess", category: "Campus", color: "bg-cyan-200", imageUrl: "", type: "image" },
  { id: 11, title: "Art Room", caption: "Creative artwork by students", category: "Classrooms", color: "bg-amber-200", imageUrl: "", type: "image" },
  { id: 12, title: "Graduation Ceremony", caption: "Class of 2025 graduates", category: "Events", color: "bg-lime-200", imageUrl: "", type: "image" },
];

// Default videos
const defaultVideos = [
  { id: 101, title: "Sports Day Highlights 2025", caption: "Best moments from sports day", category: "Sports", thumbnail: "", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", type: "video" },
  { id: 102, title: "Science Exhibition 2025", caption: "Students showcasing projects", category: "Events", thumbnail: "", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", type: "video" },
  { id: 103, title: "Annual Day Performance", caption: "Cultural performances by students", category: "Events", thumbnail: "", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", type: "video" },
];

const Gallery = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [active, setActive] = useState("All");
  const [mediaType, setMediaType] = useState<"all" | "images" | "videos">("all");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [videoLightbox, setVideoLightbox] = useState<string | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('aps_gallery_categories');
    return saved ? JSON.parse(saved) : ["All", ...categoryOptions];
  });

  // ===== FEATURE CHECK =====
  const [galleryEnabled, setGalleryEnabled] = useState(true);
  const [featureLoading, setFeatureLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Lock body scroll and listen for Escape key when lightbox is open
  useEffect(() => {
    if (lightbox !== null || videoLightbox !== null) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setLightbox(null);
          setVideoLightbox(null);
        }
      };

      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [lightbox, videoLightbox]);

  // Load photos and videos on component mount
  useEffect(() => {
    loadPhotos();
    loadVideos();
    
    // Listen for storage changes
    const handleStorageChange = () => {
      loadPhotos();
      loadVideos();
      const savedCats = localStorage.getItem('aps_gallery_categories');
      if (savedCats) setCategories(JSON.parse(savedCats));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ===== FEATURE CHECK LOAD =====
  useEffect(() => {
    const saved = localStorage.getItem('aps_system_settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        setGalleryEnabled(settings.features?.enableGallery !== false);
      } catch (e) {
        console.error('Error parsing settings:', e);
      }
    }
    setFeatureLoading(false);
  }, []);

  // Load photos from localStorage
  const loadPhotos = () => {
    try {
      const saved = localStorage.getItem('aps_gallery');
      if (saved) {
        const galleryImages = JSON.parse(saved);
        if (Array.isArray(galleryImages) && galleryImages.length > 0) {
          // Convert gallery images to photo format
          const formattedPhotos = galleryImages.map((img: any, index: number) => ({
            id: img.id || index + 1,
            title: img.title || 'Untitled',
            caption: img.description || img.title || 'No description',
            category: img.category || 'General',
            color: getColorForCategory(img.category),
            imageUrl: img.imageUrl || '',
            type: img.type || 'image'
          }));
          setPhotos(formattedPhotos);
        } else {
          setPhotos(defaultPhotos);
        }
      } else {
        setPhotos(defaultPhotos);
      }
    } catch (error) {
      console.error('Error loading gallery:', error);
      setPhotos(defaultPhotos);
    }
  };

  // Load videos from localStorage
  const loadVideos = () => {
    try {
      const saved = localStorage.getItem('aps_gallery_videos');
      if (saved) {
        const galleryVideos = JSON.parse(saved);
        if (Array.isArray(galleryVideos) && galleryVideos.length > 0) {
          setVideos(galleryVideos);
        } else {
          setVideos(defaultVideos);
        }
      } else {
        setVideos(defaultVideos);
      }
    } catch (error) {
      console.error('Error loading videos:', error);
      setVideos(defaultVideos);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get color based on category
  const getColorForCategory = (category: string) => {
    const colors: Record<string, string> = {
      'Events': 'bg-yellow-200',
      'Sports': 'bg-blue-200',
      'Classrooms': 'bg-purple-200',
      'Campus': 'bg-green-200',
      'General': 'bg-gray-200'
    };
    return colors[category] || 'bg-gray-200';
  };

  // Get all media items
  const getAllMedia = () => {
    const allItems = [
      ...photos.map(p => ({ ...p, mediaType: 'image' })),
      ...videos.map(v => ({ ...v, mediaType: 'video' }))
    ];
    return allItems;
  };

  // Get unique categories from all media
  const availableCategories = ["All", ...new Set(getAllMedia().map(p => p.category))];

  // Filter media based on active category and media type
  const getFilteredMedia = () => {
    let allItems = getAllMedia();
    
    // Filter by category
    if (active !== "All") {
      allItems = allItems.filter(item => item.category === active);
    }
    
    // Filter by media type
    if (mediaType === "images") {
      allItems = allItems.filter(item => item.mediaType === 'image');
    } else if (mediaType === "videos") {
      allItems = allItems.filter(item => item.mediaType === 'video');
    }
    
    return allItems;
  };

  const filteredMedia = getFilteredMedia();

  // Loading state
  if (loading || featureLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // ===== FEATURE CHECK - DISABLED STATE =====
  if (!galleryEnabled) {
    return (
      <div className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <section className="bg-primary text-primary-foreground py-12">
          <div className="container text-center">
            <h1 className="text-3xl md:text-4xl font-bold">School Gallery</h1>
            <p className="mt-2 opacity-80">Memories at APS</p>
          </div>
        </section>
        <section className="py-16">
          <div className="container text-center">
            <div className="bg-white rounded-xl shadow-lg p-12 max-w-md mx-auto">
              <ImageIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Gallery Disabled</h2>
              <p className="text-gray-500">Gallery is currently disabled by the administrator.</p>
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
        
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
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
        
        .animate-header {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-filter-btn {
          animation: fadeInScale 0.3s ease-out;
          transition: all 0.2s ease;
        }
        
        .animate-filter-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px -5px rgba(0, 0, 0, 0.3);
        }
        
        .animate-filter-btn:active {
          transform: translateY(0);
        }
        
        .animate-grid-item {
          animation: fadeInScale 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-grid-item:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-grid-item:hover img {
          transform: scale(1.1);
        }
        
        .animate-grid-item img {
          transition: transform 0.5s ease;
        }
        
        .play-button {
          transition: all 0.3s ease;
        }
        
        .animate-grid-item:hover .play-button {
          transform: scale(1.2);
          background-color: #dc2626;
        }
        
        .animate-lightbox {
          animation: fadeInScale 0.3s ease-out;
        }
        
        .close-button {
          transition: all 0.3s ease;
        }
        
        .close-button:hover {
          transform: scale(1.1);
          color: #ef4444;
        }
        
        .animate-icon {
          transition: all 0.3s ease;
        }
        
        .animate-icon:hover {
          transform: scale(1.2);
        }
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            School Gallery
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Cherished moments and milestone events at APS
          </p>
        </div>
      </section>

      {/* Media Type & Category Filters */}
      <section className="py-8 bg-background border-b border-border/50">
        <div className="container max-w-5xl space-y-4">
          {/* Media Type Filters */}
          <div className="flex flex-wrap justify-center gap-2">
            <Button 
              variant={mediaType === "all" ? "default" : "outline"} 
              onClick={() => setMediaType("all")} 
              size="sm"
              className="rounded-full px-4 font-medium transition-all"
            >
              All Media
            </Button>
            <Button 
              variant={mediaType === "images" ? "default" : "outline"} 
              onClick={() => setMediaType("images")} 
              size="sm"
              className="rounded-full px-4 font-medium transition-all"
            >
              <ImageIcon className="h-4 w-4 mr-1.5" />
              Images
            </Button>
            <Button 
              variant={mediaType === "videos" ? "default" : "outline"} 
              onClick={() => setMediaType("videos")} 
              size="sm"
              className="rounded-full px-4 font-medium transition-all"
            >
              <Video className="h-4 w-4 mr-1.5" />
              Videos
            </Button>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 pt-2 border-t border-border/40">
            {availableCategories.map((c) => (
              <Button 
                key={c} 
                variant={active === c ? "secondary" : "ghost"} 
                onClick={() => setActive(c)} 
                size="sm"
                className="rounded-full px-3 text-xs sm:text-sm font-medium transition-all"
              >
                {c}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12 md:py-16 bg-muted/20">
        <div className="container">
          {filteredMedia.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border/60 rounded-2xl max-w-md mx-auto p-8">
              <ImageIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-muted-foreground font-medium">No media found in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
              {filteredMedia.map((item, index) => (
                <div
                  key={`${item.mediaType}-${item.id}`}
                  className="cursor-pointer group rounded-xl overflow-hidden border border-border/60 bg-card shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  onClick={() => {
                    if (item.mediaType === 'image') {
                      setLightbox(item.id);
                    } else {
                      setVideoLightbox(item.videoUrl || item.imageUrl);
                    }
                  }}
                >
                  {item.mediaType === 'image' ? (
                    // Image Display
                    item.imageUrl ? (
                      <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                        <img 
                          src={item.imageUrl} 
                          alt={item.title} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            const parent = (e.target as HTMLImageElement).parentElement;
                            if (parent) {
                              parent.classList.add(item.color);
                              const icon = document.createElement('div');
                              icon.className = 'flex items-center justify-center h-full';
                              icon.innerHTML = '<svg class="h-8 w-8 opacity-30" ...></svg>';
                              parent.appendChild(icon);
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <div className={`${item.color} aspect-[4/3] flex items-center justify-center transition-colors`}>
                        <ImageIcon className="h-10 w-10 opacity-30 transition-transform duration-300 group-hover:scale-110 group-hover:opacity-60" />
                      </div>
                    )
                  ) : (
                    // Video Display
                    <div className="aspect-[4/3] overflow-hidden bg-neutral-900 relative">
                      {item.thumbnail ? (
                        <img 
                          src={item.thumbnail} 
                          alt={item.title} 
                          className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-neutral-900">
                          <Film className="h-10 w-10 text-neutral-500" />
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                        <div className="bg-red-600 rounded-full p-3.5 shadow-lg play-button transition-transform duration-300 group-hover:scale-115">
                          <Play className="h-5 w-5 text-white fill-white translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="p-4 bg-card flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        {item.mediaType === 'video' && <Video className="h-3.5 w-3.5 text-secondary shrink-0" />}
                        <h3 className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-muted-foreground capitalize">
                        {item.mediaType}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Image Lightbox - Viewport Fixed Portal */}
      {lightbox !== null && createPortal(
        <div 
          className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 md:p-8 animate-in fade-in duration-200" 
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview lightbox"
        >
          <div 
            className="bg-card text-card-foreground rounded-2xl max-w-4xl w-full max-h-[90dvh] overflow-hidden shadow-2xl border border-border/60 relative flex flex-col animate-in zoom-in-95 duration-200" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button - Always visible, top right, high contrast */}
            <button 
              type="button"
              className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer" 
              onClick={() => setLightbox(null)}
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            
            {/* Responsive Image Stage */}
            {photos.find(p => p.id === lightbox)?.imageUrl ? (
              <div className="relative flex-1 min-h-0 bg-neutral-950 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
                <img 
                  src={photos.find(p => p.id === lightbox)?.imageUrl} 
                  alt={photos.find(p => p.id === lightbox)?.title} 
                  className="max-w-full max-h-[58dvh] sm:max-h-[64dvh] md:max-h-[68dvh] object-contain select-none"
                  loading="eager"
                />
              </div>
            ) : (
              <div className={`${photos.find(p => p.id === lightbox)?.color || 'bg-muted'} w-full h-56 sm:h-72 md:h-80 flex flex-col items-center justify-center gap-2.5 p-6`}>
                <ImageIcon className="h-16 w-16 opacity-35 text-foreground" />
                <span className="text-xs sm:text-sm font-semibold opacity-60 uppercase tracking-wider">
                  {photos.find(p => p.id === lightbox)?.category || 'Campus'} Photo
                </span>
              </div>
            )}

            {/* Metadata Section - Scrollable if content exceeds container */}
            <div className="p-4 sm:p-5 bg-card shrink-0 border-t border-border/50 flex flex-col gap-1.5 overflow-y-auto max-h-[28dvh]">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="font-bold text-lg sm:text-xl text-foreground leading-tight">
                  {photos.find(p => p.id === lightbox)?.title}
                </h3>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                  {photos.find(p => p.id === lightbox)?.category}
                </span>
              </div>
              {photos.find(p => p.id === lightbox)?.caption && (
                <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                  {photos.find(p => p.id === lightbox)?.caption}
                </p>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Video Lightbox - Viewport Fixed Portal */}
      {videoLightbox && createPortal(
        <div 
          className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200" 
          onClick={() => setVideoLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Video preview lightbox"
        >
          <button 
            type="button"
            className="absolute top-4 right-4 z-50 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer" 
            onClick={() => setVideoLightbox(null)}
            aria-label="Close video preview"
          >
            <X className="h-6 w-6" />
          </button>
          
          <div 
            className="relative w-full max-w-4xl max-h-[85dvh] overflow-hidden rounded-2xl shadow-2xl border border-white/15 bg-black" 
            onClick={(e) => e.stopPropagation()}
          >
            {videoLightbox.includes('youtube') || videoLightbox.includes('youtu.be') ? (
              <div className="relative pb-[56.25%] h-0">
                <iframe
                  src={videoLightbox.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                  className="absolute top-0 left-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video Player"
                />
              </div>
            ) : (
              <video 
                src={videoLightbox} 
                className="w-full max-h-[80dvh] bg-black"
                controls
                autoPlay
                playsInline
              />
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Gallery;