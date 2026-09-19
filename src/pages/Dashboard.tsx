// src/pages/Dashboard.tsx - COMPLETE FIXED VERSION
import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authService, Post, Poll } from '@/services/authService';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LogOut, User, Users, BarChart3, Shield, Trash2, CheckCircle, CheckCheck,
  Construction, Bell, MessageSquare, Image as ImageIcon, 
  Upload, X, Inbox, Archive, RefreshCw, Mail, MailOpen,
  Search, Filter, Clock, AlertCircle, Eye, EyeOff, MinusCircle,
  PlusCircle, HelpCircle, Vote, PenTool, Home, UserPlus,
  Settings, BookOpen, GraduationCap, DollarSign, 
  Newspaper, UserCheck, UserX, Edit, Save, Camera,
  Download, Share2, Heart, ThumbsUp, Calendar, FileText,
  Award, Star, BookMarked, Globe, Phone, MapPin, ChevronDown, ChevronUp,
  Menu, LayoutDashboard, Briefcase, Image as ImageLucide, BellRing,
  UsersRound, FileSpreadsheet, BookOpenCheck, Receipt, CalendarDays,
  FolderOpen, Palette, Wrench, Megaphone, Presentation, RotateCw,
  Sparkles, Zap, Flame, Activity, TrendingUp, Award as AwardIcon,
  CalendarClock, CalendarRange, CalendarX, CalendarCheck, ExternalLink,
  CircleUser, UserCircle, UserCog, UserRound, UserRoundCheck, UserRoundX,
  Reply, MailQuestion, ZoomIn, XCircle, Video, Play, Pause, Volume2, VolumeX, Film
} from 'lucide-react';

import { CreatePoll } from '@/components/polls/CreatePoll';
import { PostCard } from '@/components/posts/PostCard';
import { useDialog } from '@/contexts/DialogContext';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';
import {
  DashboardHeader,
  ImageLightboxModal,
  VideoLightboxModal,
  AdminOverviewSection,
  AdminMessagesSection,
  AdminPollCreatorPanel,
  AdminPollsManagerPanel,
  AdminUsersSection,
  ContentHomeSection,
  ContentFeeSection,
  ContentTeachersSection,
  ContentGallerySection,
  ContentNewsSection,
  ContentProgramsSection,
  ContentAdmissionsSection,
  ContentSettingsSection,
} from '@/components/dashboard';

// ==================== TYPES ====================
type UserRole = 'super_admin' | 'admin' | 'principal' | 'head_of_department' | 'teacher' | 'student' | 'alumni';

interface HomeSlider {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaLink: string;
  image: string;
  active: boolean;
  order: number;
}

interface Announcement {
  id: string;
  text: string;
  active: boolean;
}

interface FeeStructure {
  id: string;
  category: string;
  class?: string;
  admissionFee: number;
  tuitionFee: number;
  annualCharges: number;
  transportFee?: number;
  hostelFee?: number;
  total: number;
}

interface AdmissionForm {
  formUrl: string;
  formName: string;
  hasForm: boolean;
  uploadedAt: string;
}

interface UpcomingProgram {
  id: string;
  title: string;
  date: string;
  venue: string;
  fullContent: string;
  active: boolean;
}

interface Teacher {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience: number;
  achievement: string;
  photo: string;
  email: string;
  active: boolean;
}

interface DepartmentOption {
  id: string;
  name: string;
  active: boolean;
}

interface GalleryCategory {
  id: string;
  name: string;
  active: boolean;
}

interface GalleryImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  date: string;
  uploadedBy: string;
  active: boolean;
  type?: 'image';
}

// ===== GalleryVideo Interface =====
interface GalleryVideo {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail?: string;
  category: string;
  date: string;
  uploadedBy: string;
  active: boolean;
  type: 'video';
}

interface NewsItem {
  id: string;
  title: string;
  content: string;
  summary: string;
  imageUrl?: string;
  date: string;
  category: string;
  important: boolean;
  views: number;
  likes?: number;
  comments?: number;
  active: boolean;
}

interface AdmissionSettings {
  admissionsOpen: boolean;
  academicYear: string;
  startDate: string;
  endDate: string;
  originalEndDate: string;
  extended: boolean;
  classes: {
    name: string;
    seats: number;
    fee: number;
    requirements: string[];
  }[];
  contactInfo: {
    phone: string;
    email: string;
    address: string;
  };
  instructions: string[];
}

interface SystemSettings {
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  features: {
    enableAlumniFeed: boolean;
    enablePolls: boolean;
    enableGallery: boolean;
    enableNews: boolean;
    enableContactForm: boolean;
  };
  maintenance: {
    enabled: boolean;
    message: string;
  };
}

interface AppUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  designation?: string;
  qualifications?: string[];
  joiningDate?: string;
  profilePicture?: string;
  phone?: string;
  address?: string;
  status: 'pending' | 'approved' | 'rejected';
  batch?: string;
  dateOfBirth?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
  archived: boolean;
}

interface Notification {
  id: string;
  type: 'message' | 'approval' | 'content' | 'poll' | 'post';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  viewed: boolean;
  data?: any;
}

interface HomePageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutText: string;
  stats: {
    students: number;
    teachers: number;
    alumni: number;
    years: number;
  };
  announcements: {
    id: string;
    title: string;
    content: string;
    date: string;
    important: boolean;
  }[];
}

// ===== ACTIVITY LOG TYPES =====
interface ActivityLogEntry {
  id: string;
  type: 'user' | 'content' | 'post';
  action: string;
  timestamp: string;
}

// ==================== DEFAULT DATA ====================
const defaultSliders: HomeSlider[] = [
  { id: 'slide-1', title: "Welcome to APS School & College", subtitle: "Shaping minds, building character, and preparing students for a bright future.", cta: "Explore Our School", ctaLink: "/about", image: "/slider-1.jpg", active: true, order: 1 },
  { id: 'slide-2', title: "Excellence in Education", subtitle: "Providing quality education under the APSACS system since 1978.", cta: "Explore Our School", ctaLink: "/about", image: "/slider-2.jpg", active: true, order: 2 },
  { id: 'slide-3', title: "Admissions Open 2025-26", subtitle: "Join our family of scholars and achievers. Apply today!", cta: "Apply Now", ctaLink: "/admissions", image: "/slider-3.jpg", active: true, order: 3 },
];

const defaultAnnouncements: Announcement[] = [
  { id: 'ann-1', text: "Sports Gala 2025 scheduled for March 10 at APS Sports Ground", active: true },
  { id: 'ann-2', text: "Parent-Teacher Meeting on March 15 — All parents are invited", active: true },
  { id: 'ann-3', text: "Summer Vacations from June 1 to August 15", active: true },
  { id: 'ann-4', text: "Annual Result Day on June 30 at the Auditorium", active: true },
];

const defaultFeeStructure: FeeStructure[] = [
  { id: 'fee-1', category: "Play Group", class: "Play Group", admissionFee: 5000, tuitionFee: 3000, annualCharges: 2000, total: 10000 },
  { id: 'fee-2', category: "Nursery", class: "Nursery", admissionFee: 5000, tuitionFee: 3200, annualCharges: 2000, total: 10200 },
  { id: 'fee-3', category: "Kindergarten", class: "Kindergarten", admissionFee: 6000, tuitionFee: 3500, annualCharges: 2500, total: 12000 },
];

const defaultAdmissionForm: AdmissionForm = {
  formUrl: '',
  formName: 'Admission Form 2025-26.pdf',
  hasForm: false,
  uploadedAt: ''
};

const defaultUpcomingPrograms: UpcomingProgram[] = [
  { id: 'u1', title: "Science Exhibition", date: "April 5, 2025", venue: "Science Lab", fullContent: "The annual Science Exhibition will showcase innovative projects by students from classes 6-10. Topics include renewable energy, robotics, chemistry experiments, and environmental science.", active: true },
  { id: 'u2', title: "Annual Sports Week", date: "April 10-15, 2025", venue: "Sports Ground", fullContent: "Sports Week will feature competitions in cricket, football, athletics, badminton, and table tennis.", active: true },
  { id: 'u3', title: "Prize Distribution Ceremony", date: "April 20, 2025", venue: "Main Hall", fullContent: "Annual Prize Distribution Ceremony to honor academic achievers, sports champions, and extracurricular winners.", active: true },
];

const defaultTeachers: Teacher[] = [
  { id: 't1', name: "Mr. Ali Khan", designation: "Senior Mathematics Teacher", department: "Science", qualification: "M.Sc Mathematics", experience: 15, achievement: "Best Teacher Award 2024", photo: "", email: "ali.khan@aps.edu.pk", active: true },
  { id: 't2', name: "Ms. Sara Ahmed", designation: "Science Coordinator", department: "Science", qualification: "M.Phil Chemistry", experience: 12, achievement: "Science Coordinator", photo: "", email: "sara.ahmed@aps.edu.pk", active: true },
  { id: 't3', name: "Mr. Ahmed Raza", designation: "English Dept Head", department: "Arts", qualification: "MA English", experience: 10, achievement: "English Dept Head", photo: "", email: "ahmed.raza@aps.edu.pk", active: true },
  { id: 't4', name: "Ms. Fatima Noor", designation: "Arts Incharge", department: "Arts", qualification: "MA Islamiat", experience: 8, achievement: "Arts Incharge", photo: "", email: "fatima.noor@aps.edu.pk", active: true },
  { id: 't5', name: "Mr. Usman Tariq", designation: "Commerce Coordinator", department: "Commerce", qualification: "M.Com", experience: 7, achievement: "Commerce Coordinator", photo: "", email: "usman.tariq@aps.edu.pk", active: true },
  { id: 't6', name: "Mr. Zeeshan Malik", designation: "IT Department Head", department: "Computer Science", qualification: "BS Computer Science", experience: 5, achievement: "IT Department Head", photo: "", email: "zeeshan.malik@aps.edu.pk", active: true },
];

const defaultDepartmentOptions: DepartmentOption[] = [
  { id: 'dept-1', name: "Science", active: true },
  { id: 'dept-2', name: "Arts", active: true },
  { id: 'dept-3', name: "Commerce", active: true },
  { id: 'dept-4', name: "Computer Science", active: true },
  { id: 'dept-5', name: "Mathematics", active: true },
  { id: 'dept-6', name: "Languages", active: true },
  { id: 'dept-7', name: "Islamiat", active: true },
  { id: 'dept-8', name: "Physical Education", active: true },
  { id: 'dept-9', name: "Other", active: true },
];

const defaultGalleryCategories: GalleryCategory[] = [
  { id: 'cat-1', name: "Events", active: true },
  { id: 'cat-2', name: "Sports", active: true },
  { id: 'cat-3', name: "Classrooms", active: true },
  { id: 'cat-4', name: "Campus", active: true },
  { id: 'cat-5', name: "Other", active: true },
];

const defaultGalleryImages: GalleryImage[] = [
  { id: '1', title: "Sports Day 2025", description: "Students participating in athletics", imageUrl: "/assets/sports-day.jpg", category: "Sports", date: "2024-02-15", uploadedBy: "admin", active: true, type: 'image' },
  { id: '2', title: "Science Exhibition", description: "Students showcasing their projects", imageUrl: "/assets/science-exhibition.jpg", category: "Events", date: "2024-01-20", uploadedBy: "admin", active: true, type: 'image' },
];

// ===== Default Gallery Videos =====
const defaultGalleryVideos: GalleryVideo[] = [
  { 
    id: 'video-1', 
    title: "Sports Day 2025 Highlights", 
    description: "Best moments from the annual sports day", 
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", 
    thumbnail: "/assets/video-thumb-1.jpg",
    category: "Sports", 
    date: new Date().toISOString(), 
    uploadedBy: "admin", 
    active: true,
    type: 'video'
  },
  { 
    id: 'video-2', 
    title: "Science Exhibition 2025", 
    description: "Students showcasing their innovative projects", 
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", 
    thumbnail: "/assets/video-thumb-2.jpg",
    category: "Events", 
    date: new Date().toISOString(), 
    uploadedBy: "admin", 
    active: true,
    type: 'video'
  },
];

const defaultNews: NewsItem[] = [
  { id: '1', title: "Admissions Open 2025", content: "Admissions for academic year 2025 are now open. Apply online before April 30, 2024.", summary: "Apply now for Play Group to Class 9", date: "2024-03-01", category: "academic", important: true, views: 150, likes: 25, comments: 10, active: true },
  { id: '2', title: "Sports Gala 2024", content: "Annual Sports Gala will be held from March 15-20. All students are encouraged to participate.", summary: "March 15-20, 2024", date: "2024-02-28", category: "sports", important: false, views: 89, likes: 15, comments: 5, active: true },
];

const defaultAdmissionSettings: AdmissionSettings = {
  admissionsOpen: true,
  academicYear: '2025-2026',
  startDate: '2024-03-01',
  endDate: '2024-04-30',
  originalEndDate: '2024-04-30',
  extended: false,
  classes: [
    { name: 'Play Group', seats: 50, fee: 10000, requirements: ['Birth Certificate', 'B-Form'] }
  ],
  contactInfo: {
    phone: '0539240263',
    email: 'info@aps.edu.pk',
    address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan'
  },
  instructions: ['Fill the form carefully', 'Upload required documents', 'Pay fee online']
};

const defaultSystemSettings: SystemSettings = {
  siteName: 'GAK Community',
  siteDescription: 'Army Public School Community Portal',
  logo: '/assets/apsacs-logo.jpg',
  favicon: '/assets/favicon.ico',
  primaryColor: '#2e8a50',
  secondaryColor: '#ffc61a',
  contactEmail: 'info@aps.edu.pk',
  contactPhone: '+92 53 9240263',
  address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
  socialMedia: {},
  features: {
    enableAlumniFeed: true,
    enablePolls: true,
    enableGallery: true,
    enableNews: true,
    enableContactForm: true
  },
  maintenance: {
    enabled: false,
    message: 'Site under maintenance'
  }
};

// ==================== UTILITY FUNCTIONS ====================
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

// HEX TO HSL FUNCTION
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

// Animation Classes
const animations = {
  fadeIn: 'animate-in fade-in duration-500',
  slideIn: 'animate-in slide-in-from-bottom-4 duration-500',
  scaleIn: 'animate-in zoom-in-95 duration-300',
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
  shimmer: 'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent'
};

// ==================== MAIN COMPONENT ====================
export default function Dashboard() {
  const { user, isAdmin, logout } = useAuth();
  const { showAlert, showConfirm } = useDialog();
  const navigate = useNavigate();
  
  const currentUser = user;
  const currentIsAdmin = isAdmin || false;

  
  // State Management
  const [posts, setPosts] = useState<Post[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [activeTab, setActiveTab] = useState('alumni');
  const [userVotes, setUserVotes] = useState<Record<string, string>>({});
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [postError, setPostError] = useState<string | null>(null);
  const [postImage, setPostImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [creatingPoll, setCreatingPoll] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<AppUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [userFilter, setUserFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [userRoleFilter, setUserRoleFilter] = useState<UserRole | 'all'>('all');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [homeContent, setHomeContent] = useState<HomePageContent>({
    heroTitle: 'Army Public School & College',
    heroSubtitle: 'Excellence in Education',
    heroImage: '/assets/apsacs-logo.jpg',
    aboutText: 'Army Public School is committed to providing quality education...',
    stats: { students: 2000, teachers: 150, alumni: 5000, years: 25 },
    announcements: []
  });
  const [editingHome, setEditingHome] = useState(false);
  const [feeStructure, setFeeStructure] = useState<FeeStructure[]>([]);
  const [editingFee, setEditingFee] = useState<string | null>(null);
  const [newFeeEntry, setNewFeeEntry] = useState<Partial<FeeStructure>>({});
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [editingTeacher, setEditingTeacher] = useState<string | null>(null);
  const [newTeacher, setNewTeacher] = useState<Partial<Teacher>>({});
  const [uploadingTeacherPhoto, setUploadingTeacherPhoto] = useState(false);
  const teacherPhotoRef = useRef<HTMLInputElement>(null);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  // ===== Gallery Videos State =====
  const [galleryVideos, setGalleryVideos] = useState<GalleryVideo[]>(defaultGalleryVideos);
  
  // ===== VIDEO UPLOAD STATES FOR POSTS - FIXED (SINGLE SET) =====
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [postVideo, setPostVideo] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const videoInputRef = useRef<HTMLInputElement>(null);
  // ❌ REMOVED: const [uploadingPostVideo, setUploadingPostVideo] = useState(false);
  // ❌ REMOVED: const postVideoInputRef = useRef<HTMLInputElement>(null);
  
  const [newGalleryVideo, setNewGalleryVideo] = useState<Partial<GalleryVideo>>({ type: 'video', active: true });
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);
  const [newGalleryImage, setNewGalleryImage] = useState<Partial<GalleryImage>>({ type: 'image' });
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [editingNews, setEditingNews] = useState<string | null>(null);
  const [newNewsItem, setNewNewsItem] = useState<Partial<NewsItem>>({});
  const [admissionSettings, setAdmissionSettings] = useState<AdmissionSettings>(defaultAdmissionSettings);
  const [editingAdmission, setEditingAdmission] = useState(false);
  const [sliders, setSliders] = useState<HomeSlider[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [admissionForm, setAdmissionForm] = useState<AdmissionForm>(defaultAdmissionForm);
  const [upcomingPrograms, setUpcomingPrograms] = useState<UpcomingProgram[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<DepartmentOption[]>([]);
  const [galleryCategories, setGalleryCategories] = useState<GalleryCategory[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(defaultSystemSettings);
  const [editingSlider, setEditingSlider] = useState<string | null>(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState<string | null>(null);
  const [editingProgram, setEditingProgram] = useState<string | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingSettings, setEditingSettings] = useState(false);
  const [newSlider, setNewSlider] = useState<Partial<HomeSlider>>({ active: true, order: 1 });
  const [newAnnouncement, setNewAnnouncement] = useState<Partial<Announcement>>({ active: true });
  const [newProgram, setNewProgram] = useState<Partial<UpcomingProgram>>({ active: true });
  const [newDepartment, setNewDepartment] = useState<Partial<DepartmentOption>>({ active: true });
  const [newCategory, setNewCategory] = useState<Partial<GalleryCategory>>({ active: true });
  const [uploadingSliderImage, setUploadingSliderImage] = useState(false);
  const [uploadingForm, setUploadingForm] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const sliderImageRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLInputElement>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const [lastViewedAlumni, setLastViewedAlumni] = useState<string>(localStorage.getItem('aps_last_viewed_alumni') || '0');
  const [viewedMessages, setViewedMessages] = useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [contentMainView, setContentMainView] = useState('home');

  // Add form visibility states
  const [showAddSlider, setShowAddSlider] = useState(false);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [showAddGallery, setShowAddGallery] = useState(false);
  const [showAddNews, setShowAddNews] = useState(false);
  const [showAddProgram, setShowAddProgram] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, string>>({});
  const [expandedAdminSections, setExpandedAdminSections] = useState<Record<string, string>>({});
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [showPollsManager, setShowPollsManager] = useState(false);

  // State for managing which quick action panel is open
  const [openQuickAction, setOpenQuickAction] = useState<string | null>(null);

  // Unread messages state
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Activity Log State
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [lastViewedActivity, setLastViewedActivity] = useState<string>(localStorage.getItem('aps_last_viewed_activity') || '0');
  const [unviewedActivityCount, setUnviewedActivityCount] = useState(0);
  // ===== LIGHTBOX STATE FOR ALUMNI IMAGES =====
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState('');

  // ===== Video Lightbox State =====
  const [videoLightboxOpen, setVideoLightboxOpen] = useState(false);
  const [videoLightboxUrl, setVideoLightboxUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // ERROR STATES FOR FILE UPLOADS
  const [imageError, setImageError] = useState('');
  const [videoError, setVideoError] = useState('');
  const [thumbnailError, setThumbnailError] = useState('');

  
  // Check if admissions are expired
  const isAdmissionsExpired = () => {
    if (!admissionSettings.admissionsOpen) return true;
    const today = new Date();
    const endDate = new Date(admissionSettings.endDate);
    return today > endDate;
  };

  // Get admission status
  const getAdmissionStatus = () => {
    if (!admissionSettings.admissionsOpen) return { status: 'closed', text: 'Admissions Closed', color: 'text-red-600 bg-red-100' };
    if (isAdmissionsExpired()) return { status: 'expired', text: 'Admissions Expired', color: 'text-orange-600 bg-orange-100' };
    if (admissionSettings.extended) return { status: 'extended', text: 'Admissions Extended', color: 'text-green-600 bg-green-100' };
    return { status: 'open', text: 'Admissions Open', color: 'text-green-600 bg-green-100' };
  };

  

  // Scroll to top when tab changes
  useEffect(() => {
    scrollToTop();
  }, [activeTab]);

  // Load all data
  useEffect(() => {
  if (currentUser) {
    loadAllData();
    loadUsers();
    loadContentData();
    loadNewContentData();
    
    const savedViewedMessages = JSON.parse(localStorage.getItem('aps_viewed_messages') || '[]');
    setViewedMessages(savedViewedMessages);

    // Load activity log (yeh line ~670 pe hogi)
    const savedLog = JSON.parse(localStorage.getItem('aps_activity_log') || '[]');
    setActivityLog(savedLog);
    
    // YEH LINE ADD KARO (savedLog set karne ke BAAD):
    updateUnviewedActivityCount(savedLog);

    // ===== Load Gallery Videos =====
    const savedVideos = localStorage.getItem('aps_gallery_videos');
    if (savedVideos) {
      setGalleryVideos(JSON.parse(savedVideos));
    } else {
      localStorage.setItem('aps_gallery_videos', JSON.stringify(defaultGalleryVideos));
    }
  }
  }, [currentUser]);
  // Periodic message check
  useEffect(() => {
    loadContactMessages();
    const interval = setInterval(() => {
      checkForNewMessages();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Update unread count
  useEffect(() => {
    const unread = notifications.filter(n => !n.read && !n.viewed).length;
    setUnreadCount(unread);
  }, [notifications]);

  // Track when alumni tab is viewed
  useEffect(() => {
    if (activeTab === 'alumni') {
      const now = Date.now().toString();
      localStorage.setItem('aps_last_viewed_alumni', now);
      setLastViewedAlumni(now);
    }
  }, [activeTab]);

  // ===== LIGHTBOX FUNCTIONS =====
  const openLightbox = (imageUrl: string) => {
    setLightboxImage(imageUrl);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxImage('');
  };

  // ===== Video Lightbox Functions =====
  const openVideoLightbox = (videoUrl: string) => {
    setVideoLightboxUrl(videoUrl);
    setVideoLightboxOpen(true);
    setIsPlaying(true);
  };

  const closeVideoLightbox = () => {
    setVideoLightboxOpen(false);
    setVideoLightboxUrl('');
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // ===== EXPORT FUNCTIONS =====
  const exportUsersToCSV = () => {
    // Create CSV content with ALL user details
    let csvContent = "Name,Email,Role,Status,Date of Birth,Phone,Address,Department,Designation,Qualifications,Joining Date,Batch,Created Date\n";
    
    users.forEach(user => {
      const dob = user.dateOfBirth || 'N/A';
      const phone = user.phone || 'N/A';
      const address = user.address || 'N/A';
      const department = user.department || 'N/A';
      const designation = user.designation || 'N/A';
      const qualifications = user.qualifications ? user.qualifications.join('; ') : 'N/A';
      const joiningDate = user.joiningDate || 'N/A';
      const batch = user.batch || 'N/A';
      
      csvContent += `"${user.name}","${user.email}","${user.role}","${user.status}","${dob}","${phone}","${address}","${department}","${designation}","${qualifications}","${joiningDate}","${batch}","${new Date(user.createdAt).toLocaleDateString()}"\n`;
    });

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `users_complete_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Add to activity log
    addActivityLog('user', `Admin exported user directory (${users.length} users) without authentication secrets`);
    setOpenQuickAction(null); // Close panel after action
  };

  const exportMessagesToTXT = () => {
    // Create TXT content
    let txtContent = "CONTACT MESSAGES EXPORT\n";
    txtContent += "=".repeat(50) + "\n";
    txtContent += `Export Date: ${new Date().toLocaleString()}\n`;
    txtContent += `Total Messages: ${contactMessages.length}\n`;
    txtContent += "=".repeat(50) + "\n\n";
    
    contactMessages.forEach((msg, index) => {
      txtContent += `MESSAGE #${index + 1}\n`;
      txtContent += `-`.repeat(30) + "\n";
      txtContent += `Name: ${msg.name}\n`;
      txtContent += `Email: ${msg.email}\n`;
      txtContent += `Date: ${new Date(msg.createdAt).toLocaleString()}\n`;
      txtContent += `Status: ${msg.read ? 'Read' : 'Unread'} | ${msg.archived ? 'Archived' : 'Not Archived'}\n`;
      txtContent += `\nMessage:\n${msg.message}\n`;
      txtContent += `\n${"=".repeat(50)}\n\n`;
    });

    // Create download link
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `messages_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Add to activity log
    addActivityLog('user', `Admin exported messages (${contactMessages.length} messages) as TXT`);
    setOpenQuickAction(null); // Close panel after action
  };

  const exportActivityLogToTXT = () => {
    // Create TXT content for activity log
    let txtContent = "ACTIVITY LOG EXPORT\n";
    txtContent += "=".repeat(50) + "\n";
    txtContent += `Export Date: ${new Date().toLocaleString()}\n`;
    txtContent += `Total Activities: ${activityLog.length}\n`;
    txtContent += "=".repeat(50) + "\n\n";
    
    activityLog.forEach((log, index) => {
      txtContent += `ACTIVITY #${index + 1}\n`;
      txtContent += `-`.repeat(30) + "\n";
      txtContent += `Type: ${log.type}\n`;
      txtContent += `Action: ${log.action}\n`;
      txtContent += `Date/Time: ${new Date(log.timestamp).toLocaleString()}\n`;
      txtContent += `\n${"=".repeat(50)}\n\n`;
    });

    // Create download link
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `activity_log_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Add to activity log (but don't log this to avoid infinite loop)
    // We'll manually add
    const newLog: ActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      type: 'user',
      action: `Admin exported activity log (${activityLog.length} entries)`,
      timestamp: new Date().toISOString()
    };
    const updatedLog = [newLog, ...activityLog].slice(0, 1000);
    setActivityLog(updatedLog);
    localStorage.setItem('aps_activity_log', JSON.stringify(updatedLog));
    
    setOpenQuickAction(null); // Close panel after action
  };
  // Export All Website Data Function
const exportAllWebsiteData = () => {
  // Create TXT content
  let txtContent = "APS WEBSITE COMPLETE DATA EXPORT\n";
  txtContent += "=".repeat(80) + "\n";
  txtContent += `Export Date: ${new Date().toLocaleString()}\n`;
  txtContent += "=".repeat(80) + "\n\n";

  // 1. SYSTEM SETTINGS
  txtContent += "🔧 SYSTEM SETTINGS\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Site Name: ${systemSettings.siteName}\n`;
  txtContent += `Site Description: ${systemSettings.siteDescription}\n`;
  txtContent += `Contact Email: ${systemSettings.contactEmail}\n`;
  txtContent += `Contact Phone: ${systemSettings.contactPhone}\n`;
  txtContent += `Address: ${systemSettings.address}\n`;
  txtContent += `Primary Color: ${systemSettings.primaryColor}\n`;
  txtContent += `Secondary Color: ${systemSettings.secondaryColor}\n`;
  txtContent += `Features: Gallery: ${systemSettings.features.enableGallery ? '✅' : '❌'}, News: ${systemSettings.features.enableNews ? '✅' : '❌'}\n`;
  txtContent += `Maintenance Mode: ${systemSettings.maintenance.enabled ? '✅' : '❌'}\n\n`;

  // 2. HOME SLIDERS
  txtContent += "🎯 HOME SLIDERS\n";
  txtContent += "-".repeat(50) + "\n";
  sliders.forEach((slider, index) => {
    txtContent += `${index + 1}. ${slider.title}\n`;
    txtContent += `   Subtitle: ${slider.subtitle}\n`;
    txtContent += `   CTA: ${slider.cta} → ${slider.ctaLink}\n`;
    txtContent += `   Status: ${slider.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Image: ${slider.image ? '📸 Image attached' : 'No image'}\n\n`;
  });

  // 3. ANNOUNCEMENTS
  txtContent += "📢 ANNOUNCEMENTS\n";
  txtContent += "-".repeat(50) + "\n";
  announcements.forEach((ann, index) => {
    txtContent += `${index + 1}. ${ann.text}\n`;
    txtContent += `   Status: ${ann.active ? 'Active ✅' : 'Inactive ❌'}\n\n`;
  });

  // 4. UPCOMING PROGRAMS/EVENTS
  txtContent += "📅 UPCOMING PROGRAMS\n";
  txtContent += "-".repeat(50) + "\n";
  upcomingPrograms.forEach((prog, index) => {
    txtContent += `${index + 1}. ${prog.title}\n`;
    txtContent += `   Date: ${prog.date}\n`;
    txtContent += `   Venue: ${prog.venue}\n`;
    txtContent += `   Description: ${prog.fullContent}\n`;
    txtContent += `   Status: ${prog.active ? 'Active ✅' : 'Inactive ❌'}\n\n`;
  });

  // 5. NEWS
  txtContent += "📰 NEWS ARTICLES\n";
  txtContent += "-".repeat(50) + "\n";
  news.forEach((item, index) => {
    txtContent += `${index + 1}. ${item.title}\n`;
    txtContent += `   Summary: ${item.summary}\n`;
    txtContent += `   Category: ${item.category}\n`;
    txtContent += `   Date: ${item.date}\n`;
    txtContent += `   Important: ${item.important ? '✅' : '❌'}\n`;
    txtContent += `   Views: ${item.views}\n`;
    txtContent += `   Status: ${item.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Image: ${item.imageUrl ? '📸 Image attached' : 'No image'}\n\n`;
  });

  // 6. GALLERY IMAGES
  txtContent += "🖼️ GALLERY IMAGES\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Total Images: ${gallery.length}\n`;
  gallery.forEach((img, index) => {
    txtContent += `${index + 1}. ${img.title}\n`;
    txtContent += `   Description: ${img.description}\n`;
    txtContent += `   Category: ${img.category}\n`;
    txtContent += `   Date: ${new Date(img.date).toLocaleDateString()}\n`;
    txtContent += `   Uploaded By: ${img.uploadedBy}\n`;
    txtContent += `   Status: ${img.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Image File: ${img.imageUrl ? '📸 Image attached' : 'No image'}\n\n`;
  });

  // 7. GALLERY VIDEOS
  txtContent += "🎬 GALLERY VIDEOS\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Total Videos: ${galleryVideos.length}\n`;
  galleryVideos.forEach((video, index) => {
    txtContent += `${index + 1}. ${video.title}\n`;
    txtContent += `   Description: ${video.description}\n`;
    txtContent += `   Category: ${video.category}\n`;
    txtContent += `   Date: ${new Date(video.date).toLocaleDateString()}\n`;
    txtContent += `   Uploaded By: ${video.uploadedBy}\n`;
    txtContent += `   Status: ${video.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Video URL: ${video.videoUrl}\n`;
    txtContent += `   Thumbnail: ${video.thumbnail ? '📸 Thumbnail attached' : 'No thumbnail'}\n\n`;
  });

  // 8. TEACHERS
  txtContent += "👨‍🏫 TEACHERS\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Total Teachers: ${teachers.length}\n`;
  teachers.forEach((teacher, index) => {
    txtContent += `${index + 1}. ${teacher.name}\n`;
    txtContent += `   Designation: ${teacher.designation}\n`;
    txtContent += `   Department: ${teacher.department}\n`;
    txtContent += `   Qualification: ${teacher.qualification}\n`;
    txtContent += `   Experience: ${teacher.experience} years\n`;
    txtContent += `   Achievement: ${teacher.achievement}\n`;
    txtContent += `   Email: ${teacher.email}\n`;
    txtContent += `   Status: ${teacher.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Photo: ${teacher.photo ? '📸 Photo attached' : 'No photo'}\n\n`;
  });

  // 9. FEE STRUCTURE
  txtContent += "💰 FEE STRUCTURE\n";
  txtContent += "-".repeat(50) + "\n";
  feeStructure.forEach((fee, index) => {
    txtContent += `${index + 1}. ${fee.class || fee.category}\n`;
    txtContent += `   Admission Fee: Rs.${fee.admissionFee}\n`;
    txtContent += `   Tuition Fee: Rs.${fee.tuitionFee}\n`;
    txtContent += `   Annual Charges: Rs.${fee.annualCharges}\n`;
    txtContent += `   Transport Fee: ${fee.transportFee ? 'Rs.' + fee.transportFee : 'N/A'}\n`;
    txtContent += `   Hostel Fee: ${fee.hostelFee ? 'Rs.' + fee.hostelFee : 'N/A'}\n`;
    txtContent += `   Total: Rs.${fee.total}\n\n`;
  });

  // 10. ADMISSION SETTINGS
  txtContent += "📝 ADMISSION SETTINGS\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Admissions Open: ${admissionSettings.admissionsOpen ? '✅' : '❌'}\n`;
  txtContent += `Academic Year: ${admissionSettings.academicYear}\n`;
  txtContent += `Start Date: ${new Date(admissionSettings.startDate).toLocaleDateString()}\n`;
  txtContent += `End Date: ${new Date(admissionSettings.endDate).toLocaleDateString()}\n`;
  txtContent += `Extended: ${admissionSettings.extended ? '✅' : '❌'}\n`;
  txtContent += `Contact Phone: ${admissionSettings.contactInfo.phone}\n`;
  txtContent += `Contact Email: ${admissionSettings.contactInfo.email}\n`;
  txtContent += `Address: ${admissionSettings.contactInfo.address}\n\n`;

  // 11. ADMISSION FORM
  txtContent += "📄 ADMISSION FORM\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Form Available: ${admissionForm.hasForm ? '✅' : '❌'}\n`;
  txtContent += `Form Name: ${admissionForm.formName || 'N/A'}\n`;
  txtContent += `Uploaded At: ${admissionForm.uploadedAt ? new Date(admissionForm.uploadedAt).toLocaleString() : 'N/A'}\n\n`;

  // 12. DEPARTMENT OPTIONS
  txtContent += "🏢 DEPARTMENTS\n";
  txtContent += "-".repeat(50) + "\n";
  departmentOptions.forEach((dept, index) => {
    txtContent += `${index + 1}. ${dept.name} - ${dept.active ? 'Active ✅' : 'Inactive ❌'}\n`;
  });
  txtContent += "\n";

  // 13. GALLERY CATEGORIES
  txtContent += "📁 GALLERY CATEGORIES\n";
  txtContent += "-".repeat(50) + "\n";
  galleryCategories.forEach((cat, index) => {
    txtContent += `${index + 1}. ${cat.name} - ${cat.active ? 'Active ✅' : 'Inactive ❌'}\n`;
  });
  txtContent += "\n";

  // 14. POLLS
  txtContent += "📊 POLLS\n";
  txtContent += "-".repeat(50) + "\n";
  polls.forEach((poll, index) => {
    txtContent += `${index + 1}. ${poll.question}\n`;
    txtContent += `   Created By: ${poll.createdBy}\n`;
    txtContent += `   Created At: ${new Date(poll.createdAt).toLocaleString()}\n`;
    txtContent += `   Status: ${poll.active ? 'Active ✅' : 'Inactive ❌'}\n`;
    txtContent += `   Options:\n`;
    poll.options.forEach((opt, optIndex) => {
      txtContent += `      ${optIndex + 1}. ${opt.text} - ${opt.votes.length} votes\n`;
    });
    txtContent += "\n";
  });

  // 15. POSTS
  txtContent += "💬 COMMUNITY POSTS\n";
  txtContent += "-".repeat(50) + "\n";
  posts.forEach((post, index) => {
    txtContent += `${index + 1}. ${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}\n`;
    txtContent += `   Author: ${(post as any).authorName || post.userName} (${(post as any).authorRole || post.userRole})\n`;
    txtContent += `   Date: ${new Date(post.createdAt).toLocaleString()}\n`;
    txtContent += `   Likes: ${post.likes?.length || 0}\n`;
    txtContent += `   Comments: ${post.comments?.length || 0}\n`;
    txtContent += `   Image: ${post.image ? '📸 Image attached' : 'No image'}\n`;
    txtContent += `   Video: ${(post as any).video || post.videoUrl ? '🎬 Video attached' : 'No video'}\n\n`;
  });

  // 16. CONTACT MESSAGES
  txtContent += "✉️ CONTACT MESSAGES\n";
  txtContent += "-".repeat(50) + "\n";
  contactMessages.forEach((msg, index) => {
    txtContent += `${index + 1}. From: ${msg.name} (${msg.email})\n`;
    txtContent += `   Date: ${new Date(msg.createdAt).toLocaleString()}\n`;
    txtContent += `   Message: ${msg.message}\n`;
    txtContent += `   Status: ${msg.read ? 'Read ✅' : 'Unread ❌'} | ${msg.archived ? 'Archived' : 'Not Archived'}\n\n`;
  });

  // 17. USERS
  txtContent += "👥 USERS\n";
  txtContent += "-".repeat(50) + "\n";
  txtContent += `Total Users: ${users.length}\n`;
  users.forEach((user, index) => {
    txtContent += `${index + 1}. ${user.name} (${user.email})\n`;
    txtContent += `   Role: ${user.role}\n`;
    txtContent += `   Status: ${user.status}\n`;
    txtContent += `   Joined: ${new Date(user.createdAt).toLocaleDateString()}\n\n`;
  });

  txtContent += "=".repeat(80) + "\n";
  txtContent += "END OF EXPORT\n";
  txtContent += "=".repeat(80) + "\n";

  // Create download link
  const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.setAttribute('download', `aps_website_complete_data_${new Date().toISOString().split('T')[0]}.txt`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  // Add to activity log
  addActivityLog('user', `Admin exported COMPLETE website data (${new Date().toLocaleString()})`);
  
  // Show success message
  showAlert('✅ Complete website data exported successfully!');
};

  // ===== ACTIVITY LOG FUNCTIONS =====
  const addActivityLog = (type: 'user' | 'content' | 'post', action: string) => {
    const newLog: ActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      type,
      action,
      timestamp: new Date().toISOString()
    };
    const updatedLog = [newLog, ...activityLog].slice(0, 1000);
    setActivityLog(updatedLog);
    localStorage.setItem('aps_activity_log', JSON.stringify(updatedLog));
    updateUnviewedActivityCount(updatedLog);
  };
  const updateUnviewedActivityCount = (logs: ActivityLogEntry[]) => {
  const lastView = parseInt(lastViewedActivity);
  const count = logs.filter(log => new Date(log.timestamp).getTime() > lastView).length;
  setUnviewedActivityCount(count);
  };

  // ========== DATA LOADING FUNCTIONS ==========
  const loadAllData = async () => {
    await loadData();
    loadContactMessages();
    loadNotifications();
  };

  const loadData = async () => {
    try {
      const [allPosts, allPolls] = await Promise.all([authService.refreshPosts(), authService.refreshPolls()]);
      setPosts(allPosts);
      setPolls(allPolls);
      const votes: Record<string, string> = {};
      allPolls.forEach(poll => poll.options.forEach(opt => { if (opt.votes.includes(currentUser?.id || '')) votes[poll.id] = opt.id; }));
      setUserVotes(votes);
    } catch (error) {
      console.error('Community data refresh failed:', error);
      setPosts(authService.getPosts());
      setPolls(authService.getPolls());
    }
  };

  const loadContactMessages = () => {
    const messages = JSON.parse(localStorage.getItem('aps_contact_messages') || '[]');
    setContactMessages(messages);
    const unread = messages.filter((m: ContactMessage) => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    return messages;
  };

  const loadNotifications = () => {
    const notifs = JSON.parse(localStorage.getItem('aps_admin_notifications') || '[]');
    setNotifications(notifs);
  };

  const loadUsers = () => {
    const savedUsers = JSON.parse(localStorage.getItem('aps_all_users') || '[]');
    if (savedUsers.length === 0) {
      setUsers([]);
      setPendingApprovals([]);
    } else {
      setUsers(savedUsers);
      setPendingApprovals(savedUsers.filter((u: AppUser) => u.status === 'pending'));
    }
  };

  const loadContentData = () => {
    const savedHome = localStorage.getItem('aps_home_content');
    if (savedHome) setHomeContent(JSON.parse(savedHome));

    const savedFee = localStorage.getItem('aps_fee_structure');
    if (savedFee) {
      setFeeStructure(JSON.parse(savedFee));
    } else {
      setFeeStructure(defaultFeeStructure);
    }

    const savedTeachers = localStorage.getItem('aps_teachers');
    if (savedTeachers) {
      setTeachers(JSON.parse(savedTeachers));
    } else {
      setTeachers(defaultTeachers);
    }

    const savedGallery = localStorage.getItem('aps_gallery');
    if (savedGallery) {
      setGallery(JSON.parse(savedGallery));
    } else {
      setGallery(defaultGalleryImages);
    }

    const savedNews = localStorage.getItem('aps_news');
    if (savedNews) {
      setNews(JSON.parse(savedNews));
    } else {
      setNews(defaultNews);
    }

    const savedAdmissions = localStorage.getItem('aps_admissions');
    if (savedAdmissions) setAdmissionSettings(JSON.parse(savedAdmissions));
  };

  const loadNewContentData = () => {
    const savedSliders = localStorage.getItem('aps_home_sliders');
    setSliders(savedSliders ? JSON.parse(savedSliders) : defaultSliders);
    
    const savedAnnouncements = localStorage.getItem('aps_announcements');
    setAnnouncements(savedAnnouncements ? JSON.parse(savedAnnouncements) : defaultAnnouncements);
    
    const savedForm = localStorage.getItem('aps_admission_form');
    setAdmissionForm(savedForm ? JSON.parse(savedForm) : defaultAdmissionForm);
    
    const savedPrograms = localStorage.getItem('aps_upcoming_programs');
    setUpcomingPrograms(savedPrograms ? JSON.parse(savedPrograms) : defaultUpcomingPrograms);
    
    const savedDepts = localStorage.getItem('aps_department_options');
    setDepartmentOptions(savedDepts ? JSON.parse(savedDepts) : defaultDepartmentOptions);
    
    const savedCats = localStorage.getItem('aps_gallery_categories');
    setGalleryCategories(savedCats ? JSON.parse(savedCats) : defaultGalleryCategories);
    
    const savedSettings = localStorage.getItem('aps_system_settings');
    if (savedSettings) {
      setSystemSettings(JSON.parse(savedSettings));
    } else {
      setSystemSettings(defaultSystemSettings);
    }

    // ===== Load Gallery Videos =====
    const savedVideos = localStorage.getItem('aps_gallery_videos');
    if (savedVideos) {
      setGalleryVideos(JSON.parse(savedVideos));
    }
  };

  // ========== REFRESH ALL DATA ==========
  const handleRefreshAll = async () => {
    setIsRefreshingAll(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    loadAllData();
    loadUsers();
    loadContentData();
    loadNewContentData();
    setIsRefreshingAll(false);
    
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      type: 'content',
      title: '🔄 Data Refreshed',
      message: 'All dashboard data has been refreshed',
      createdAt: new Date().toISOString(),
      read: false,
      viewed: false
    };
    const updatedNotifs = [newNotif, ...notifications];
    localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
    
    addActivityLog('content', 'Admin refreshed all dashboard data');
  };

  // ========== NOTIFICATION FUNCTIONS ==========
  const checkForNewMessages = () => {
    const messages: ContactMessage[] = JSON.parse(localStorage.getItem('aps_contact_messages') || '[]');
    const existingNotifs: Notification[] = JSON.parse(localStorage.getItem('aps_admin_notifications') || '[]');
    
    setContactMessages(messages);
    const unread = messages.filter(m => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    
    const newNotifications: Notification[] = [];
    
    messages.forEach(msg => {
      if (viewedMessages.includes(msg.id)) return;
      const notifExists = existingNotifs.some(n => n.type === 'message' && n.data?.messageId === msg.id);
      if (!notifExists && !msg.read && !msg.archived) {
        newNotifications.push({
          id: `notif-${Date.now()}-${msg.id}`,
          type: 'message',
          title: '📬 New Message',
          message: `${msg.name} sent you a message`,
          createdAt: new Date().toISOString(),
          read: false,
          viewed: false,
          data: { messageId: msg.id, email: msg.email }
        });
      }
    });

    const pending = users.filter(u => u.status === 'pending');
    if (pending.length > 0) {
      const approvalNotifExists = existingNotifs.some(n => n.type === 'approval' && !n.viewed);
      if (!approvalNotifExists) {
        newNotifications.push({
          id: `notif-approval-${Date.now()}`,
          type: 'approval',
          title: '👥 Pending Approvals',
          message: `${pending.length} user(s) waiting for approval`,
          createdAt: new Date().toISOString(),
          read: false,
          viewed: false,
          data: { count: pending.length }
        });
      }
    }

    if (newNotifications.length > 0) {
      const updatedNotifications = [...newNotifications, ...existingNotifs];
      localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifications));
      setNotifications(updatedNotifications);
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    const updatedNotifs = notifications.filter(n => n.id !== notif.id);
    localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
    setShowNotifications(false);

    if (notif.type === 'message' && notif.data?.messageId) {
      const msg = contactMessages.find(m => m.id === notif.data.messageId);
      if (msg) {
        handleReadMessage(msg);
        setActiveTab('admin');
        setOpenQuickAction('messages'); // Open messages panel
        setTimeout(() => {
          const messageElement = document.getElementById(`message-${msg.id}`);
          if (messageElement) messageElement.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else if (notif.type === 'approval') {
      setActiveTab('admin');
      setOpenQuickAction('users');
    }
  };

  const handleMarkAllAsRead = () => {
    const updatedNotifs = notifications.map(n => ({ ...n, read: true, viewed: true }));
    localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
    setShowNotifications(false);
  };

  // ========== USER MANAGEMENT FUNCTIONS ==========
  const refreshAdminUsers = async () => {
    const fresh = await api<AppUser[]>('/users?limit=500');
    const normalized = fresh.map((item: any) => ({ ...item, role: String(item.role).toLowerCase(), status: String(item.status).toLowerCase() })) as AppUser[];
    localStorage.setItem('aps_all_users', JSON.stringify(normalized));
    setUsers(normalized);
    setPendingApprovals(normalized.filter(u => u.status === 'pending'));
  };

  const handleApproveUser = async (userId: string) => {
    try {
      await api(`/users/${userId}/approve`, { method: 'POST', body: JSON.stringify({}) });
      await refreshAdminUsers();
      const user = users.find(u => u.id === userId);
      if (user) addActivityLog('user', `Admin approved ${user.name} (${user.email})`);
    } catch (error) {
      showAlert((error as Error).message || 'Unable to approve user');
    }
  };

  const handleRejectUser = async (userId: string, reason: string) => {
    try {
      await api(`/users/${userId}/reject`, { method: 'POST', body: JSON.stringify({ reason }) });
      await refreshAdminUsers();
      const user = users.find(u => u.id === userId);
      if (user) addActivityLog('user', `Admin rejected ${user.name} (${user.email}) - Reason: ${reason}`);
    } catch (error) {
      showAlert((error as Error).message || 'Unable to reject user');
    }
  };

  const handleUpdateUserRole = async (userId: string, role: UserRole) => {
    try {
      await api(`/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role: String(role).toUpperCase() }) });
      await refreshAdminUsers();
      const user = users.find(u => u.id === userId);
      if (user) addActivityLog('user', `Admin changed ${user.name}'s role to ${role}`);
    } catch (error) {
      showAlert((error as Error).message || 'Unable to update user role');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!await showConfirm('Are you sure you want to delete this user?')) return;
    try {
      const user = users.find(u => u.id === userId);
      await api(`/users/${userId}`, { method: 'DELETE' });
      await refreshAdminUsers();
      if (user) addActivityLog('user', `Admin deleted user ${user.name} (${user.email})`);
    } catch (error) {
      showAlert((error as Error).message || 'Unable to delete user');
    }
  };

  // ========== CONTENT MANAGEMENT FUNCTIONS (with activity log) ==========
  const handleSaveHomeContent = () => {
    localStorage.setItem('aps_home_content', JSON.stringify(homeContent));
    setEditingHome(false);
    
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      type: 'content',
      title: '📄 Home Page Updated',
      message: 'Home page content has been updated',
      createdAt: new Date().toISOString(),
      read: false,
      viewed: false
    };
    const updatedNotifs = [newNotif, ...notifications];
    localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
    
    addActivityLog('content', 'Admin updated home page content');
  };

  const handleAddFeeEntry = () => {
    if (newFeeEntry.class && newFeeEntry.admissionFee && newFeeEntry.tuitionFee) {
      const entry: FeeStructure = {
        id: `fee-${Date.now()}`,
        class: newFeeEntry.class,
        category: newFeeEntry.class,
        admissionFee: newFeeEntry.admissionFee,
        tuitionFee: newFeeEntry.tuitionFee,
        annualCharges: newFeeEntry.annualCharges || 0,
        transportFee: newFeeEntry.transportFee,
        hostelFee: newFeeEntry.hostelFee,
        total: (newFeeEntry.admissionFee || 0) + (newFeeEntry.tuitionFee || 0) + (newFeeEntry.annualCharges || 0)
      };
      const updated = [...feeStructure, entry];
      localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
      setFeeStructure(updated);
      setNewFeeEntry({});
      
      addActivityLog('content', `Admin added fee entry for ${entry.class}`);
    }
  };

  const handleUpdateFeeEntry = (id: string) => {
    const updated = feeStructure.map(f => 
      f.id === id ? { 
        ...f, 
        ...newFeeEntry, 
        category: newFeeEntry.class || f.class || f.category,
        class: newFeeEntry.class || f.class || f.category,
        total: (newFeeEntry.admissionFee || f.admissionFee) + 
               (newFeeEntry.tuitionFee || f.tuitionFee) + 
               (newFeeEntry.annualCharges || f.annualCharges) 
      } : f
    );
    localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
    setFeeStructure(updated);
    setEditingFee(null);
    setNewFeeEntry({});
    
    addActivityLog('content', 'Admin updated fee entry');
  };

  const handleDeleteFeeEntry = async (id: string) => {
    if (await showConfirm('Delete this fee entry?')) {
      const fee = feeStructure.find(f => f.id === id);
      const updated = feeStructure.filter(f => f.id !== id);
      localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
      setFeeStructure(updated);
      
      if (fee) {
        addActivityLog('content', `Admin deleted fee entry for ${fee.class || fee.category}`);
      }
    }
  };

  const handleAddTeacher = () => {
    if (newTeacher.name && newTeacher.email) {
      const teacher: Teacher = {
        id: `teacher-${Date.now()}`,
        name: newTeacher.name,
        designation: newTeacher.designation || 'Teacher',
        department: newTeacher.department || 'General',
        qualification: newTeacher.qualification || '',
        experience: newTeacher.experience || 0,
        photo: newTeacher.photo || '',
        achievement: newTeacher.achievement || '',
        email: newTeacher.email,
        active: true
      };
      const updated = [...teachers, teacher];
      localStorage.setItem('aps_teachers', JSON.stringify(updated));
      setTeachers(updated);
      setNewTeacher({});
      
      addActivityLog('content', `Admin added teacher: ${teacher.name}`);
    }
  };

  const handleUpdateTeacher = (id: string) => {
    const teacher = teachers.find(t => t.id === id);
    const updated = teachers.map(t => 
      t.id === id ? { ...t, ...newTeacher } : t
    );
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
    setEditingTeacher(null);
    setNewTeacher({});
    
    if (teacher) {
      addActivityLog('content', `Admin updated teacher: ${teacher.name}`);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (await showConfirm('Delete this teacher?')) {
      const teacher = teachers.find(t => t.id === id);
      const updated = teachers.filter(t => t.id !== id);
      localStorage.setItem('aps_teachers', JSON.stringify(updated));
      setTeachers(updated);
      
      if (teacher) {
        addActivityLog('content', `Admin deleted teacher: ${teacher.name}`);
      }
    }
  };

  const handleToggleTeacherActive = (id: string) => {
    const teacher = teachers.find(t => t.id === id);
    const updated = teachers.map(t => 
      t.id === id ? { ...t, active: !t.active } : t
    );
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
    
    if (teacher) {
      const status = !teacher.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made teacher ${teacher.name} ${status}`);
    }
  };

  const handleTeacherPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingTeacherPhoto(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewTeacher({ ...newTeacher, photo: reader.result as string });
      setUploadingTeacherPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddGalleryImage = () => {
    if (newGalleryImage.title && newGalleryImage.imageUrl) {
      const image: GalleryImage = {
        id: `gallery-${Date.now()}`,
        title: newGalleryImage.title,
        description: newGalleryImage.description || '',
        imageUrl: newGalleryImage.imageUrl,
        category: newGalleryImage.category || 'General',
        date: new Date().toISOString(),
        uploadedBy: currentUser?.name || 'Admin',
        active: true,
        type: 'image'
      };
      const updated = [...gallery, image];
      localStorage.setItem('aps_gallery', JSON.stringify(updated));
      setGallery(updated);
      setNewGalleryImage({ type: 'image' });
      setShowAddGallery(false);
      
      addActivityLog('content', `Admin added gallery image: ${image.title}`);
    }
  };

  const handleGalleryImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingGalleryImage(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewGalleryImage({ ...newGalleryImage, imageUrl: reader.result as string });
      setUploadingGalleryImage(false);
    };
    reader.readAsDataURL(file);
  };

  // ===== Gallery Video Functions =====
  const handleAddGalleryVideo = () => {
    if (newGalleryVideo.title && newGalleryVideo.videoUrl) {
      const video: GalleryVideo = {
        id: `video-${Date.now()}`,
        title: newGalleryVideo.title,
        description: newGalleryVideo.description || '',
        videoUrl: newGalleryVideo.videoUrl,
        thumbnail: newGalleryVideo.thumbnail || '',
        category: newGalleryVideo.category || 'General',
        date: new Date().toISOString(),
        uploadedBy: currentUser?.name || 'Admin',
        active: newGalleryVideo.active !== false,
        type: 'video'
      };
      const updated = [...galleryVideos, video];
      localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
      setGalleryVideos(updated);
      setNewGalleryVideo({ type: 'video', active: true });
      setShowAddVideo(false);
      
      addActivityLog('content', `Admin added gallery video: ${video.title}`);
    }
  };

  const handleGalleryVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideo(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewGalleryVideo({ ...newGalleryVideo, videoUrl: reader.result as string });
      setUploadingVideo(false);
    };
    reader.readAsDataURL(file);
  };

  const handleThumbnailUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setNewGalleryVideo({ ...newGalleryVideo, thumbnail: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteGalleryVideo = async (id: string) => {
    if (await showConfirm('Delete this video?')) {
      const video = galleryVideos.find(v => v.id === id);
      const updated = galleryVideos.filter(v => v.id !== id);
      localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
      setGalleryVideos(updated);
      
      if (video) {
        addActivityLog('content', `Admin deleted gallery video: ${video.title}`);
      }
    }
  };

  const handleToggleVideoActive = (id: string) => {
    const video = galleryVideos.find(v => v.id === id);
    const updated = galleryVideos.map(v => 
      v.id === id ? { ...v, active: !v.active } : v
    );
    localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
    setGalleryVideos(updated);
    
    if (video) {
      const status = !video.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made gallery video "${video.title}" ${status}`);
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    if (await showConfirm('Delete this image?')) {
      const image = gallery.find(g => g.id === id);
      const updated = gallery.filter(g => g.id !== id);
      localStorage.setItem('aps_gallery', JSON.stringify(updated));
      setGallery(updated);
      
      if (image) {
        addActivityLog('content', `Admin deleted gallery image: ${image.title}`);
      }
    }
  };

  const handleToggleGalleryActive = (id: string) => {
    const image = gallery.find(g => g.id === id);
    const updated = gallery.map(g => 
      g.id === id ? { ...g, active: !g.active } : g
    );
    localStorage.setItem('aps_gallery', JSON.stringify(updated));
    setGallery(updated);
    
    if (image) {
      const status = !image.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made gallery image "${image.title}" ${status}`);
    }
  };

  const handleAddNews = () => {
    if (newNewsItem.title && newNewsItem.content) {
      const item: NewsItem = {
        id: `news-${Date.now()}`,
        title: newNewsItem.title,
        content: newNewsItem.content,
        summary: newNewsItem.summary || newNewsItem.content.substring(0, 100) + '...',
        imageUrl: newNewsItem.imageUrl,
        date: new Date().toISOString().split('T')[0],
        category: newNewsItem.category || 'general',
        important: newNewsItem.important || false,
        views: 0,
        active: true
      };
      const updated = [item, ...news];
      localStorage.setItem('aps_news', JSON.stringify(updated));
      setNews(updated);
      setNewNewsItem({});
      setShowAddNews(false);
      
      addActivityLog('content', `Admin added news: ${item.title}`);
    }
  };

  const handleUpdateNews = (id: string) => {
    const newsItem = news.find(n => n.id === id);
    const updated = news.map(n => 
      n.id === id ? { ...n, ...newNewsItem } : n
    );
    localStorage.setItem('aps_news', JSON.stringify(updated));
    setNews(updated);
    setEditingNews(null);
    setNewNewsItem({});
    
    if (newsItem) {
      addActivityLog('content', `Admin updated news: ${newsItem.title}`);
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (await showConfirm('Delete this news?')) {
      const newsItem = news.find(n => n.id === id);
      const updated = news.filter(n => n.id !== id);
      localStorage.setItem('aps_news', JSON.stringify(updated));
      setNews(updated);
      
      if (newsItem) {
        addActivityLog('content', `Admin deleted news: ${newsItem.title}`);
      }
    }
  };

  const handleSaveAdmissions = () => {
    localStorage.setItem('aps_admissions', JSON.stringify(admissionSettings));
    setEditingAdmission(false);
    
    addActivityLog('content', 'Admin updated admission settings');
  };

  // ========== NEW ADMIN FUNCTIONS ==========
  const handleAddSlider = () => {
    if (newSlider.title && newSlider.subtitle) {
      const slider: HomeSlider = {
        id: `slide-${Date.now()}`,
        title: newSlider.title,
        subtitle: newSlider.subtitle || '',
        cta: newSlider.cta || 'Learn More',
        ctaLink: newSlider.ctaLink || '/about',
        image: newSlider.image || '/slider-placeholder.jpg',
        active: newSlider.active !== false,
        order: sliders.length + 1
      };
      const updated = [...sliders, slider];
      localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
      setSliders(updated);
      setNewSlider({ active: true, order: updated.length + 1 });
      setShowAddSlider(false);
      
      addActivityLog('content', `Admin added home slider: ${slider.title}`);
    }
  };

  const handleUpdateSlider = (id: string) => {
    const slider = sliders.find(s => s.id === id);
    const updated = sliders.map(s => 
      s.id === id ? { ...s, ...newSlider } : s
    );
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
    setEditingSlider(null);
    setNewSlider({ active: true, order: updated.length + 1 });
    
    if (slider) {
      addActivityLog('content', `Admin updated home slider: ${slider.title}`);
    }
  };

  const handleDeleteSlider = async (id: string) => {
    if (await showConfirm('Delete this slider?')) {
      const slider = sliders.find(s => s.id === id);
      const updated = sliders.filter(s => s.id !== id);
      localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
      setSliders(updated);
      
      if (slider) {
        addActivityLog('content', `Admin deleted home slider: ${slider.title}`);
      }
    }
  };

  const handleToggleSliderActive = (id: string) => {
    const slider = sliders.find(s => s.id === id);
    const updated = sliders.map(s => 
      s.id === id ? { ...s, active: !s.active } : s
    );
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
    
    if (slider) {
      const status = !slider.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made slider "${slider.title}" ${status}`);
    }
  };

  const handleSliderImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingSliderImage(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewSlider({ ...newSlider, image: reader.result as string });
      setUploadingSliderImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddAnnouncement = () => {
    if (newAnnouncement.text) {
      const announcement: Announcement = {
        id: `ann-${Date.now()}`,
        text: newAnnouncement.text,
        active: newAnnouncement.active !== false
      };
      const updated = [...announcements, announcement];
      localStorage.setItem('aps_announcements', JSON.stringify(updated));
      setAnnouncements(updated);
      setNewAnnouncement({ active: true });
      
      addActivityLog('content', `Admin added announcement: ${announcement.text.substring(0, 30)}...`);
    }
  };

  const handleUpdateAnnouncement = (id: string) => {
    const announcement = announcements.find(a => a.id === id);
    const updated = announcements.map(a => 
      a.id === id ? { ...a, ...newAnnouncement } : a
    );
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
    setEditingAnnouncement(null);
    setNewAnnouncement({ active: true });
    
    if (announcement) {
      addActivityLog('content', 'Admin updated announcement');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (await showConfirm('Delete this announcement?')) {
      const announcement = announcements.find(a => a.id === id);
      const updated = announcements.filter(a => a.id !== id);
      localStorage.setItem('aps_announcements', JSON.stringify(updated));
      setAnnouncements(updated);
      
      if (announcement) {
        addActivityLog('content', `Admin deleted announcement: ${announcement.text.substring(0, 30)}...`);
      }
    }
  };

  const handleToggleAnnouncementActive = (id: string) => {
    const announcement = announcements.find(a => a.id === id);
    const updated = announcements.map(a => 
      a.id === id ? { ...a, active: !a.active } : a
    );
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
    
    if (announcement) {
      const status = !announcement.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made announcement ${status}`);
    }
  };

  const handleFormUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingForm(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const newForm: AdmissionForm = {
        formUrl: reader.result as string,
        formName: file.name,
        hasForm: true,
        uploadedAt: new Date().toISOString()
      };
      localStorage.setItem('aps_admission_form', JSON.stringify(newForm));
      setAdmissionForm(newForm);
      setUploadingForm(false);
      
      addActivityLog('content', `Admin uploaded admission form: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveForm = async () => {
    if (await showConfirm('Remove admission form?')) {
      const emptyForm: AdmissionForm = {
        formUrl: '',
        formName: 'Admission Form.pdf',
        hasForm: false,
        uploadedAt: ''
      };
      localStorage.setItem('aps_admission_form', JSON.stringify(emptyForm));
      setAdmissionForm(emptyForm);
      
      addActivityLog('content', 'Admin removed admission form');
    }
  };

  const handleAddProgram = () => {
    if (newProgram.title && newProgram.date && newProgram.venue) {
      const program: UpcomingProgram = {
        id: `prog-${Date.now()}`,
        title: newProgram.title,
        date: newProgram.date,
        venue: newProgram.venue,
        fullContent: newProgram.fullContent || 'No details available',
        active: newProgram.active !== false
      };
      const updated = [...upcomingPrograms, program];
      localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
      setUpcomingPrograms(updated);
      setNewProgram({ active: true });
      setShowAddProgram(false);
      
      addActivityLog('content', `Admin added program: ${program.title}`);
    }
  };

  const handleUpdateProgram = (id: string) => {
    const program = upcomingPrograms.find(p => p.id === id);
    const updated = upcomingPrograms.map(p => 
      p.id === id ? { ...p, ...newProgram } : p
    );
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
    setEditingProgram(null);
    setNewProgram({ active: true });
    
    if (program) {
      addActivityLog('content', `Admin updated program: ${program.title}`);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (await showConfirm('Delete this program?')) {
      const program = upcomingPrograms.find(p => p.id === id);
      const updated = upcomingPrograms.filter(p => p.id !== id);
      localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
      setUpcomingPrograms(updated);
      
      if (program) {
        addActivityLog('content', `Admin deleted program: ${program.title}`);
      }
    }
  };

  const handleToggleProgramActive = (id: string) => {
    const program = upcomingPrograms.find(p => p.id === id);
    const updated = upcomingPrograms.map(p => 
      p.id === id ? { ...p, active: !p.active } : p
    );
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
    
    if (program) {
      const status = !program.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made program "${program.title}" ${status}`);
    }
  };

  const handleAddDepartment = () => {
    if (newDepartment.name) {
      const dept: DepartmentOption = {
        id: `dept-${Date.now()}`,
        name: newDepartment.name,
        active: newDepartment.active !== false
      };
      const updated = [...departmentOptions, dept];
      localStorage.setItem('aps_department_options', JSON.stringify(updated));
      setDepartmentOptions(updated);
      setNewDepartment({ active: true });
      
      addActivityLog('content', `Admin added department: ${dept.name}`);
    }
  };

  const handleUpdateDepartment = (id: string) => {
    const dept = departmentOptions.find(d => d.id === id);
    const updated = departmentOptions.map(d => 
      d.id === id ? { ...d, ...newDepartment } : d
    );
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
    setEditingDepartment(null);
    setNewDepartment({ active: true });
    
    if (dept) {
      addActivityLog('content', `Admin updated department: ${dept.name}`);
    }
  };

  const handleDeleteDepartment = async (id: string) => {
    const ok = await showConfirm('Delete this department option?', {
      title: 'Delete Department',
      variant: 'destructive',
      confirmText: 'Delete',
    });
    if (ok) {
      const dept = departmentOptions.find(d => d.id === id);
      const updated = departmentOptions.filter(d => d.id !== id);
      localStorage.setItem('aps_department_options', JSON.stringify(updated));
      setDepartmentOptions(updated);
      
      if (dept) {
        addActivityLog('content', `Admin deleted department: ${dept.name}`);
      }
    }
  };

  const handleToggleDepartmentActive = (id: string) => {
    const dept = departmentOptions.find(d => d.id === id);
    const updated = departmentOptions.map(d => 
      d.id === id ? { ...d, active: !d.active } : d
    );
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
    
    if (dept) {
      const status = !dept.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made department "${dept.name}" ${status}`);
    }
  };

  const handleAddCategory = () => {
    if (newCategory.name) {
      const cat: GalleryCategory = {
        id: `cat-${Date.now()}`,
        name: newCategory.name,
        active: newCategory.active !== false
      };
      const updated = [...galleryCategories, cat];
      localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
      setGalleryCategories(updated);
      setNewCategory({ active: true });
      
      addActivityLog('content', `Admin added gallery category: ${cat.name}`);
    }
  };

  const handleUpdateCategory = (id: string) => {
    const cat = galleryCategories.find(c => c.id === id);
    const updated = galleryCategories.map(c => 
      c.id === id ? { ...c, ...newCategory } : c
    );
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
    setEditingCategory(null);
    setNewCategory({ active: true });
    
    if (cat) {
      addActivityLog('content', `Admin updated gallery category: ${cat.name}`);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (await showConfirm('Delete this category?')) {
      const cat = galleryCategories.find(c => c.id === id);
      const updated = galleryCategories.filter(c => c.id !== id);
      localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
      setGalleryCategories(updated);
      
      if (cat) {
        addActivityLog('content', `Admin deleted gallery category: ${cat.name}`);
      }
    }
  };

  const handleToggleCategoryActive = (id: string) => {
    const cat = galleryCategories.find(c => c.id === id);
    const updated = galleryCategories.map(c => 
      c.id === id ? { ...c, active: !c.active } : c
    );
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
    
    if (cat) {
      const status = !cat.active ? 'visible' : 'hidden';
      addActivityLog('content', `Admin made category "${cat.name}" ${status}`);
    }
  };

  // ========== SETTINGS FUNCTIONS ==========
const handleSaveSettings = (newSettings?: SystemSettings) => {
  const toSave = newSettings || systemSettings;
  setSystemSettings(toSave);
  localStorage.setItem('aps_system_settings', JSON.stringify(toSave));
  window.dispatchEvent(new StorageEvent('storage', { key: 'aps_system_settings', newValue: JSON.stringify(toSave), storageArea: localStorage, url: window.location.href }));
  setEditingSettings(false);
  
  try {
    const { primaryColor, secondaryColor } = toSave;
    const root = document.documentElement;
    
    if (primaryColor) {
      const primaryHsl = hexToHsl(primaryColor);
      if (primaryHsl) {
        root.style.setProperty('--primary', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
        root.style.setProperty('--ring', `${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%`);
      }
    }
    
    if (secondaryColor) {
      const secondaryHsl = hexToHsl(secondaryColor);
      if (secondaryHsl) {
        root.style.setProperty('--secondary', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
        root.style.setProperty('--accent', `${secondaryHsl.h} ${secondaryHsl.s}% ${secondaryHsl.l}%`);
      }
    }
    
  } catch (error) {
    console.error('Error applying theme:', error);
  }
  
  const newNotif: Notification = {
    id: `notif-${Date.now()}`,
    type: 'content',
    title: '⚙️ Settings Updated',
    message: 'System settings have been updated',
    createdAt: new Date().toISOString(),
    read: false,
    viewed: false
  };
  const updatedNotifs = [newNotif, ...notifications];
  localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
  setNotifications(updatedNotifs);
  
  addActivityLog('content', 'Admin updated system settings');
};

const handleResetSettings = () => {
  setSystemSettings(defaultSystemSettings);
  localStorage.setItem('aps_system_settings', JSON.stringify(defaultSystemSettings));
  addActivityLog('content', 'Admin reset system settings to defaults');
};

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setSystemSettings({ ...systemSettings, logo: reader.result as string });
      setUploadingLogo(false);
      
      addActivityLog('content', 'Admin uploaded new logo');
    };
    reader.readAsDataURL(file);
  };

  // ========== ADMISSION EXTENSION FUNCTION ==========
  const handleExtendAdmissions = (days: number) => {
    const currentEndDate = new Date(admissionSettings.endDate);
    const newEndDate = new Date(currentEndDate);
    newEndDate.setDate(currentEndDate.getDate() + days);
    
    const formattedDate = newEndDate.toISOString().split('T')[0];
    
    setAdmissionSettings({
      ...admissionSettings,
      endDate: formattedDate,
      extended: true,
      admissionsOpen: true
    });
    
    localStorage.setItem('aps_admissions', JSON.stringify({
      ...admissionSettings,
      endDate: formattedDate,
      extended: true,
      admissionsOpen: true
    }));
    
    showAlert(`✅ Admissions extended by ${days} days until ${newEndDate.toLocaleDateString()}`);
    
    addActivityLog('content', `Admin extended admissions by ${days} days`);
  };

  // ========== ORIGINAL FUNCTIONS ==========
  const handleGoHome = () => {
    navigate('/');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPostImage(reader.result as string);
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddImageUrl = () => {
    if (!imageUrl.trim()) return;
    setPostImage(imageUrl);
    setImageUrl('');
  };

  // ===== FIXED: Video Upload for Posts =====
  const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Video validation
    if (!file.type.startsWith('video/')) {
      setVideoError('Please select a valid video file');
      return;
    }

    // Max size check (50MB)
    if (file.size > 50 * 1024 * 1024) {
      setVideoError('Video size should be less than 50MB');
      return;
    }

    setUploadingVideo(true);
    setVideoError('');
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPostVideo(reader.result as string);
      setUploadingVideo(false);
    };
    reader.onerror = () => {
      setVideoError('Error uploading video. Please try again.');
      setUploadingVideo(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddVideoUrl = () => {
    if (!videoUrl.trim()) return;
    
    // YouTube URL validation
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    if (!youtubeRegex.test(videoUrl)) {
      setVideoError('Please enter a valid YouTube URL');
      return;
    }
    
    setPostVideo(videoUrl);
    setVideoUrl('');
    setVideoError('');
  };

  // Clear video function
  const handleClearVideo = () => {
    setPostVideo('');
    setVideoUrl('');
    setVideoError('');
    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };

const handleCreatePost = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!currentUser) return;
  if (!postContent.trim()) {
    setPostError('Post content is required');
    focusFirstInvalidField(['create-post-content']);
    return;
  }
  setPostError(null);

  const canCreatePost = currentUser.role === 'admin' || 
                        currentUser.role === 'super_admin' || 
                        currentUser.role === 'principal' || 
                        currentUser.role === 'head_of_department' || 
                        currentUser.role === 'teacher';
  
  if (!canCreatePost) {
    showAlert('Only Admin, Teachers, and HOD can create posts');
    return;
  }

  try {
    await authService.createPost(currentUser.id,currentUser.name,currentUser.role,postContent,postImage||undefined,postVideo||undefined);
  } catch (error) {
    showAlert((error as Error).message || 'Unable to create post');
    return;
  }

  // Reset all states
  setPostContent('');
  setPostError(null);
  setPostImage('');
  setPostVideo('');
  setImageUrl('');
  setVideoUrl('');
  setVideoError('');
  
  // Clear file inputs
  if (fileInputRef.current) fileInputRef.current.value = '';
  if (videoInputRef.current) videoInputRef.current.value = '';
  
  void loadData();
  addActivityLog('post', `${currentUser.name} created a new post`);
};

  // ===== ENHANCED MESSAGE HANDLERS =====
  const handleReadMessage = (msg: ContactMessage) => {
    const updated = contactMessages.map(m => 
      m.id === msg.id ? { ...m, read: true } : m
    );
    localStorage.setItem('aps_contact_messages', JSON.stringify(updated));
    setContactMessages(updated);
    
    const unread = updated.filter(m => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    
    setSelectedMessage({ ...msg, read: true });
    
    const updatedViewed = [...viewedMessages, msg.id];
    setViewedMessages(updatedViewed);
    localStorage.setItem('aps_viewed_messages', JSON.stringify(updatedViewed));
    
    const updatedNotifs = notifications.map(n => 
      n.data?.messageId === msg.id ? { ...n, read: true, viewed: true } : n
    );
    localStorage.setItem('aps_admin_notifications', JSON.stringify(updatedNotifs));
    setNotifications(updatedNotifs);
  };

  const handleArchiveMessage = (msgId: string) => {
    const msg = contactMessages.find(m => m.id === msgId);
    const updated = contactMessages.map(m => 
      m.id === msgId ? { ...m, archived: true, read: true } : m
    );
    localStorage.setItem('aps_contact_messages', JSON.stringify(updated));
    setContactMessages(updated);
    
    const unread = updated.filter(m => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    
    if (selectedMessage?.id === msgId) {
      setSelectedMessage(null);
    }
    
    if (msg) {
      addActivityLog('user', `Admin archived message from ${msg.name}`);
    }
  };

  const handleUnarchiveMessage = (msgId: string) => {
    const msg = contactMessages.find(m => m.id === msgId);
    const updated = contactMessages.map(m => 
      m.id === msgId ? { ...m, archived: false } : m
    );
    localStorage.setItem('aps_contact_messages', JSON.stringify(updated));
    setContactMessages(updated);
    
    const unread = updated.filter(m => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    
    if (msg) {
      addActivityLog('user', `Admin unarchived message from ${msg.name}`);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!await showConfirm('Are you sure you want to permanently delete this message?')) return;
    const msg = contactMessages.find(m => m.id === msgId);
    const updated = contactMessages.filter(m => m.id !== msgId);
    localStorage.setItem('aps_contact_messages', JSON.stringify(updated));
    setContactMessages(updated);
    
    const unread = updated.filter(m => !m.read && !m.archived).length;
    setUnreadMessages(unread);
    
    if (selectedMessage?.id === msgId) {
      setSelectedMessage(null);
    }
    
    if (msg) {
      addActivityLog('user', `Admin deleted message from ${msg.name}`);
    }
  };

  const handleMarkAllRead = () => {
    const updated = contactMessages.map(m => ({ ...m, read: true }));
    localStorage.setItem('aps_contact_messages', JSON.stringify(updated));
    setContactMessages(updated);
    setUnreadMessages(0);
    addActivityLog('user', 'Admin marked all messages as read');
  };

  // ===== REPLY TO EMAIL FUNCTION =====
  const handleReplyToEmail = (email: string) => {
    window.location.href = `mailto:${email}`;
    addActivityLog('user', `Admin clicked reply to ${email}`);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    await loadAllData();
    setRefreshing(false);
  };

  const handleVote = async (pollId: string, optionId: string) => {
    if (!currentUser) return;
    
    if (userVotes[pollId]) {
      alert('You have already voted in this poll! Use "Remove Vote" to change your vote.');
      return;
    }
    
    try { await authService.voteOnPoll(pollId, optionId, currentUser.id); await loadData(); }
    catch (error) { showAlert((error as Error).message || 'Unable to submit vote'); }
  };

  const handleRemoveVote = async (pollId: string) => {
    if (!currentUser || !userVotes[pollId]) return;
    if (await showConfirm('Are you sure you want to remove your vote?')) {
      try { await authService.removeVote(pollId); await loadData(); }
      catch (error) { showAlert((error as Error).message || 'Unable to remove vote'); }
    }
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      const updated = pollOptions.filter((_, i) => i !== index);
      setPollOptions(updated);
    }
  };

  const handlePollOptionChange = (index: number, value: string) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleCreatePoll = async () => {
    if (!currentIsAdmin || !currentUser) {
      showAlert('You must be admin to create polls');
      return;
    }
    if (!newPollQuestion.trim()) {
      showAlert('Please enter a poll question');
      return;
    }
    const validOptions = pollOptions.map(option => option.trim()).filter(Boolean);
    if (validOptions.length < 2) {
      showAlert('Please add at least 2 options');
      return;
    }
    setCreatingPoll(true);
    try {
      await authService.createPoll(newPollQuestion.trim(), validOptions, currentUser.id, currentUser.name);
      setNewPollQuestion('');
      setPollOptions(['', '']);
      setShowPollCreator(false);
      await loadData();
      addActivityLog('post', `${currentUser.name} created a new poll: ${newPollQuestion.trim()}`);
      showAlert('✅ Poll created successfully!');
    } catch (error) {
      showAlert((error as Error).message || 'Unable to create poll');
    } finally {
      setCreatingPoll(false);
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    if (!currentIsAdmin) return;
    if (await showConfirm('Are you sure you want to delete this poll?')) {
      const poll = polls.find(p => p.id === pollId);
      try {
        await authService.deletePoll(pollId);
        await loadData();
        if (poll) addActivityLog('post', `Admin deleted poll: ${poll.question}`);
      } catch (error) {
        showAlert((error as Error).message || 'Unable to delete poll');
      }
    }
  };

  const handleTogglePoll = async (pollId: string) => {
    if (!currentIsAdmin) return;
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    try {
      await authService.setPollStatus(pollId, !poll.active);
      await loadData();
      const status = !poll.active ? 'activated' : 'deactivated';
      addActivityLog('post', `Admin ${status} poll: ${poll.question}`);
    } catch (error) {
      showAlert((error as Error).message || 'Unable to update poll');
    }
  };

  const getTotalVotes = (poll: Poll) => {
    return poll.options.reduce((acc, opt) => acc + opt.votes.length, 0);
  };

  const getVotePercentage = (poll: Poll, optionId: string) => {
    const total = getTotalVotes(poll);
    if (total === 0) return 0;
    const option = poll.options.find(o => o.id === optionId);
    return Math.round(((option?.votes.length || 0) / total) * 100);
  };

  const getNewPostsCount = () => {
    const lastView = parseInt(lastViewedAlumni);
    return posts.filter(post => new Date(post.createdAt).getTime() > lastView).length;
  };

  const canCreatePost = currentUser ? (
    currentUser.role === 'admin' || 
    currentUser.role === 'super_admin' || 
    currentUser.role === 'principal' || 
    currentUser.role === 'head_of_department' || 
    currentUser.role === 'teacher'
  ) : false;

  const canInteractWithPosts = currentUser?.status === 'approved';

  const activeDepartments = departmentOptions.filter(d => d.active).map(d => d.name);
  
  const activeCategories = galleryCategories.filter(c => c.active).map(c => c.name);

  const filteredMessages = contactMessages.filter(msg => {
    if (messageFilter === 'unread') return !msg.read && !msg.archived;
    if (messageFilter === 'read') return msg.read && !msg.archived;
    if (messageFilter === 'archived') return msg.archived;
    return !msg.archived;
  }).filter(msg => 
    searchQuery === '' || 
    msg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = users.filter(user => {
    if (userFilter === 'pending') return user.status === 'pending';
    if (userFilter === 'approved') return user.status === 'approved';
    if (userFilter === 'rejected') return user.status === 'rejected';
    return true;
  }).filter(user => {
    if (userRoleFilter === 'all') return true;
    return user.role === userRoleFilter;
  }).filter(user => 
    userSearchQuery === '' ||
    user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  const archivedCount = contactMessages.filter(m => m.archived).length;
  const totalMessages = contactMessages.length;
  const activePolls = polls.filter(p => p.active).length;
  const newPostsCount = getNewPostsCount();

  // Toggle section expansion for content tab
  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      if (prev[section] === section) {
        return {};
      }
      return { [section]: section };
    });
  };

  // Toggle admin section with auto-close other sections
  const toggleAdminSection = (section: string) => {
    setExpandedAdminSections(prev => {
      if (prev[section] === section) {
        return {};
      }
      return { [section]: section };
    });
  };

// Handle quick action button clicks - closes other panels
const handleQuickActionClick = (action: string) => {
  if (openQuickAction === action) {
    setOpenQuickAction(null); // Close if already open
    scrollToTop(); // 2nd click -> scroll to top
  } else {
    setOpenQuickAction(action); // Open new, closes others automatically
    setExpandedAdminSections({}); // Also close any expanded admin sections
     // AGAR ACTIVITY LOG OPEN HO RAHA HAI TO lastViewed UPDATE KARO
    if (action === 'activityLog') {
      const now = Date.now().toString();
      localStorage.setItem('aps_last_viewed_activity', now);
      setLastViewedActivity(now);
      setUnviewedActivityCount(0); // Count zero karo
    }
    // 1st click -> scroll to bottom where panel opens
    setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    }, 100);
  }
};

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
          <p className="text-sm text-gray-400 mt-2">If this takes too long, check console (F12)</p>
        </div>
      </div>
    );
  }
  
  const admissionStatus = getAdmissionStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header with Animations */}
      <DashboardHeader
        currentUser={currentUser}
        isAdmin={currentIsAdmin}
        onRefreshAll={handleRefreshAll}
        isRefreshingAll={isRefreshingAll}
        notifications={notifications}
        unreadCount={unreadCount}
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        onMarkAllAsRead={handleMarkAllAsRead}
        onNotificationClick={handleNotificationClick}
        onLogout={handleLogout}
        onGoHome={handleGoHome}
      />

      {/* Main Content */}
      <main className="container mx-auto px-3 py-4 md:py-6 max-w-7xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Mobile Tabs Dropdown with Animation */}
          <div className="md:hidden mb-4 relative">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`w-full flex items-center justify-between p-3 bg-card text-card-foreground rounded-lg shadow-sm border border-border/70 transition-all ${animations.fadeIn}`}
            >
              <span className="font-medium text-sm flex items-center gap-2">
                {activeTab === 'alumni' && <Users className="h-4 w-4" />}
                {activeTab === 'polls' && <BarChart3 className="h-4 w-4" />}
                {activeTab === 'admin' && <Shield className="h-4 w-4" />}
                {activeTab === 'content' && <LayoutDashboard className="h-4 w-4" />}
                <span className="capitalize">{activeTab.replace('-', ' ')}</span>
              </span>
              <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isMobileMenuOpen && (
              <div className={`absolute left-0 right-0 z-30 mt-1.5 w-full bg-card text-card-foreground rounded-xl shadow-2xl border border-border/80 max-h-96 overflow-y-auto ${animations.slideIn}`}>
                <div className="p-2 space-y-1">
                  <button
                    onClick={() => { setActiveTab('alumni'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-4 py-3 rounded-md text-sm flex items-center gap-3 relative transition-all hover:scale-[1.02] ${
                      activeTab === 'alumni' ? 'bg-primary text-white' : 'hover:bg-muted'
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    <span>Alumni</span>
                    {newPostsCount > 0 && (
                      <span className="ml-auto bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {newPostsCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => { setActiveTab('polls'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-4 py-3 rounded-md text-sm flex items-center gap-3 transition-all hover:scale-[1.02] ${
                      activeTab === 'polls' ? 'bg-primary text-white' : 'hover:bg-gray-50'
                    }`}
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>Polls</span>
                    {activePolls > 0 && (
                      <span className="ml-auto bg-green-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {activePolls}
                      </span>
                    )}
                  </button>
                  {currentIsAdmin && (
                    <>
                      <div className="border-t my-2"></div>
                      <button
                        onClick={() => { setActiveTab('admin'); setIsMobileMenuOpen(false); }}
                        className={`w-full text-left px-4 py-3 rounded-md text-sm flex items-center gap-3 transition-all hover:scale-[1.02] ${
                          activeTab === 'admin' ? 'bg-primary text-white' : 'hover:bg-gray-50'
                        }`}
                      >
                        <Shield className="h-4 w-4" />
                        <span>Admin Dashboard</span>
                        {pendingApprovals.length > 0 && (
                          <span className="ml-auto bg-yellow-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {pendingApprovals.length}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => { setActiveTab('content'); setIsMobileMenuOpen(false); }}
                        className={`w-full text-left px-4 py-3 rounded-md text-sm flex items-center gap-3 transition-all hover:scale-[1.02] ${
                          activeTab === 'content' ? 'bg-primary text-white' : 'hover:bg-gray-50'
                        }`}
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Content Management</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Tabs with Animation */}
          <TabsList className="hidden md:flex mb-6 flex-wrap gap-2 bg-transparent h-auto p-0">
            {[
              { value: 'alumni', icon: Users, label: 'Alumni', badge: newPostsCount, badgeColor: 'blue' },
              { value: 'polls', icon: BarChart3, label: 'Polls', badge: activePolls, badgeColor: 'green' },
              ...(currentIsAdmin ? [
                { value: 'admin', icon: Shield, label: 'Admin', badge: pendingApprovals.length, badgeColor: 'yellow' },
                { value: 'content', icon: LayoutDashboard, label: 'Content', badge: 0 }
              ] : [])
            ].map((tab, index) => (
              <TabsTrigger 
                key={tab.value} 
                value={tab.value} 
                className={`gap-2 px-4 py-2 relative data-[state=active]:bg-primary data-[state=active]:text-white transition-all transform hover:scale-105 active:scale-95 ${animations.fadeIn}`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.badge > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-${tab.badgeColor}-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center`}>
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

{/* ALUMNI FEED TAB */}
<TabsContent value="alumni">
  <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${animations.fadeIn}`}>
    {/* Create Post - Left Column */}
    {canCreatePost && (
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-lg p-5 sticky top-20 transform hover:scale-[1.01] transition-all">
          <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
            <PenTool className="h-5 w-5" />
            Create Post
          </h3>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div>
              <FieldLabel htmlFor="create-post-content" required error={postError || undefined}>
                Post Content
              </FieldLabel>
              <Textarea
                id="create-post-content"
                placeholder="Share something with the community..."
                value={postContent}
                onChange={(e) => {
                  setPostContent(e.target.value);
                  if (postError) setPostError(null);
                }}
                rows={4}
                aria-required="true"
                aria-invalid={!!postError}
                aria-describedby={postError ? "create-post-error" : undefined}
                className={cn(
                  "resize-none text-sm transition-all focus:scale-[1.01]",
                  postError && "border-destructive focus-visible:ring-destructive"
                )}
              />
              <FieldError id="create-post-error" error={postError} />
            </div>
            
            {/* ===== IMAGE UPLOAD SECTION ===== */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-500 flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                Add Image:
              </p>
              
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs transition-all transform hover:scale-105 active:scale-95"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage || postImage !== ''}
              >
                <Upload className={`h-3 w-3 mr-1 ${uploadingImage ? 'animate-spin' : ''}`} />
                {uploadingImage ? 'Uploading...' : 'Upload Image'}
              </Button>
              {imageError && (
                <p className="text-red-500 text-xs mt-1">{imageError}</p>
              )}
              
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-xs text-gray-400">OR</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              
              <div className="flex gap-2">
                <Input
                  placeholder="Image URL..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="text-sm flex-1 transition-all focus:scale-[1.01]"
                />
                <Button 
                  type="button" 
                  size="sm" 
                  variant="secondary"
                  onClick={handleAddImageUrl}
                  disabled={!imageUrl.trim()}
                  className="text-xs transition-all transform hover:scale-105 active:scale-95"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Image Preview */}
            {postImage && (
              <div className={`relative transform hover:scale-[1.02] transition-all ${animations.scaleIn}`}>
                <img 
                  src={postImage} 
                  alt="Preview" 
                  className="w-full h-32 object-cover rounded-lg border shadow-md"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 h-7 w-7 p-0 rounded-full transform hover:scale-110 active:scale-95 transition-all"
                  onClick={() => { 
                    setPostImage(''); 
                    setImageUrl('');
                    setImageError(''); // Clear image error
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* ===== VIDEO UPLOAD SECTION - FIXED ===== */}
<div>
  
  
  {/* Hidden file input */}
  <input
    type="file"
    accept="video/*"
    ref={videoInputRef}
    onChange={handleVideoUpload}
    className="hidden"
  />
  
  
  
  {/* Video error message */}
  {videoError && (
    <div className="bg-red-50 text-red-600 p-2 rounded-lg mb-2 text-xs flex items-center gap-1">
      <AlertCircle className="h-3 w-3" />
      {videoError}
    </div>
  )}
  
  {/* OR divider */}
  <div className="flex items-center gap-2 my-2">
    <div className="flex-1 h-px bg-gray-200"></div>
    <span className="text-xs text-gray-400">OR</span>
    <div className="flex-1 h-px bg-gray-200"></div>
  </div>
  <p className="text-xs font-medium text-gray-500 mb-3 flex items-center gap-1">
    <Video className="h-3 w-3 text-purple-600" />
    Add Video (YouTube)
  </p>
  
  {/* YouTube URL input */}
  <div className="flex gap-2">
    <Input
      placeholder="YouTube URL..."
      value={videoUrl}
      onChange={(e) => {
        setVideoUrl(e.target.value);
        setVideoError('');
      }}
      disabled={postVideo !== ''}
      className="text-sm flex-1 transition-all focus:scale-[1.01]"
    />
    <Button 
      type="button" 
      size="sm" 
      variant="secondary"
      onClick={handleAddVideoUrl}
      disabled={!videoUrl.trim() || postVideo !== ''}
      className="text-xs transition-all transform hover:scale-105 active:scale-95"
    >
      Add
    </Button>
  </div>
  
  {/* Video Preview */}
  {postVideo && (
    <div className={`relative mt-3 transform hover:scale-[1.02] transition-all ${animations.scaleIn} border rounded-lg overflow-hidden`}>
      {postVideo.includes('youtube') || postVideo.includes('youtu.be') ? (
        <div className="relative pb-[56.25%] h-0">
          <iframe
            src={postVideo.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
            className="absolute top-0 left-0 w-full h-full"
            allowFullScreen
            title="Video preview"
          />
        </div>
      ) : (
        <video 
          src={postVideo} 
          className="w-full h-32 object-cover"
          controls
        />
      )}
      <Button
        type="button"
        variant="destructive"
        size="sm"
        className="absolute top-2 right-2 h-7 w-7 p-0 rounded-full transform hover:scale-110 active:scale-95 transition-all"
        onClick={handleClearVideo}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )}
</div>

            <Button 
              type="submit" 
              className="w-full transition-all transform hover:scale-105 active:scale-95 hover:shadow-lg"
              disabled={!postContent.trim()}
            >
              Publish Post
            </Button>
          </form>
        </div>
      </div>
    )}

    {/* Posts Feed - Right Column */}
    <div className={canCreatePost ? "lg:col-span-2" : "lg:col-span-3"}>
      <div className="bg-white rounded-xl shadow-lg p-5">
        <h2 className="text-lg font-bold text-primary mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Community Feed
          </span>
          <span className="text-sm font-normal text-gray-500">{posts.length} posts</span>
        </h2>
        
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No posts yet. Be the first to share!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, index) => (
              <div key={post.id} className={`${animations.fadeIn}`} style={{ animationDelay: `${index * 100}ms` }}>
                {/* ✅ YAHAN PostCard COMPONENT USE KARO - LIKE, COMMENT, IMAGE, VIDEO */}
                <PostCard post={post} onUpdate={loadData} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
</TabsContent>

          {/* POLLS TAB */}
          <TabsContent value="polls">
            <div className="max-w-2xl mx-auto">
              <div className={`bg-white rounded-xl shadow-lg p-5 ${animations.fadeIn}`}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Active Polls
                  </h2>
                  {Object.keys(userVotes).length > 0 && (
                    <span className="text-sm text-gray-500 bg-blue-50 px-3 py-1 rounded-full">
                      You voted in {Object.keys(userVotes).length} poll(s)
                    </span>
                  )}
                </div>
                
                {polls.filter(p => p.active).length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No active polls at the moment.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {polls.filter(p => p.active).map((poll, index) => {
                      const hasVoted = userVotes[poll.id];
                      const userVotedOption = hasVoted 
                        ? poll.options.find(opt => opt.id === userVotes[poll.id])
                        : null;
                      
                      return (
                        <div 
                          key={poll.id} 
                          className={`border rounded-lg p-4 transform hover:scale-[1.01] transition-all hover:shadow-md ${animations.fadeIn}`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                            <h3 className="font-semibold text-primary">{poll.question}</h3>
                            {hasVoted && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRemoveVote(poll.id)}
                                className="text-red-500 border-red-200 hover:bg-red-50 text-xs transform hover:scale-105 active:scale-95 transition-all"
                              >
                                <MinusCircle className="h-3 w-3 mr-1" />
                                Remove Vote
                              </Button>
                            )}
                          </div>
                          
                          {hasVoted && userVotedOption && (
                            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 transform hover:scale-[1.01] transition-all">
                              <p className="text-sm text-blue-800">
                                <span className="font-medium">You voted for:</span> {userVotedOption.text}
                              </p>
                            </div>
                          )}
                          
                          <div className="space-y-3">
                            {poll.options.map(option => {
                              const isVoted = userVotes[poll.id] === option.id;
                              const percentage = getVotePercentage(poll, option.id);
                              const totalVotes = getTotalVotes(poll);
                              
                              return (
                                <div key={option.id} className="relative">
                                  <button
                                    onClick={() => handleVote(poll.id, option.id)}
                                    disabled={Boolean(hasVoted)}
                                    className={`w-full text-left p-3 rounded-lg border-2 transition-all transform hover:scale-[1.02] active:scale-98 ${
                                      isVoted 
                                        ? 'border-primary bg-primary/5 shadow-md' 
                                        : hasVoted
                                        ? 'border-gray-200 opacity-60 cursor-not-allowed'
                                        : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50 hover:shadow-md'
                                    }`}
                                  >
                                    <div className="flex justify-between items-center relative z-10">
                                      <span className="font-medium text-sm">{option.text}</span>
                                      <span className="text-xs text-gray-500">
                                        {option.votes.length} vote{option.votes.length !== 1 ? 's' : ''} 
                                        {totalVotes > 0 && ` (${percentage}%)`}
                                        {isVoted && <CheckCircle className="h-4 w-4 text-primary inline ml-2" />}
                                      </span>
                                    </div>
                                    {totalVotes > 0 && (
                                      <div 
                                        className="absolute left-0 top-0 h-full bg-primary/10 rounded-lg transition-all duration-500"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          
                          <div className="mt-4 pt-3 border-t text-xs text-gray-500 flex flex-col sm:flex-row justify-between gap-1">
                            <span>Total votes: {getTotalVotes(poll)}</span>
                            <span>Created by: {poll.createdBy}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ADMIN DASHBOARD TAB */}
          {currentIsAdmin && (
            <TabsContent value="admin">
              <div className="space-y-6">
                <AdminOverviewSection
                  usersCount={users.length}
                  pendingCount={pendingApprovals.length}
                  unreadMessagesCount={unreadMessages}
                  postsAndPollsCount={posts.length + polls.length}
                  openQuickAction={openQuickAction}
                  handleQuickActionClick={handleQuickActionClick}
                  setOpenQuickAction={setOpenQuickAction}
                  unviewedActivityCount={unviewedActivityCount}
                  activityLog={activityLog}
                  exportUsersToCSV={exportUsersToCSV}
                  exportMessagesToTXT={exportMessagesToTXT}
                  exportActivityLogToTXT={exportActivityLogToTXT}
                  exportAllWebsiteData={exportAllWebsiteData}
                  onGoToContent={() => {
                    setActiveTab('content');
                    scrollToTop();
                  }}
                  onGoToSettings={() => {
                    setActiveTab('content');
                    setContentMainView('settings');
                    scrollToTop();
                  }}
                />

                {/* Poll Creator Panel */}
                {openQuickAction === 'pollCreator' && (
                  <AdminPollCreatorPanel
                    newPollQuestion={newPollQuestion}
                    setNewPollQuestion={setNewPollQuestion}
                    pollOptions={pollOptions}
                    handleAddPollOption={handleAddPollOption}
                    handleRemovePollOption={handleRemovePollOption}
                    handlePollOptionChange={handlePollOptionChange}
                    handleCreatePoll={handleCreatePoll}
                    creatingPoll={creatingPoll}
                    onClose={() => setOpenQuickAction(null)}
                  />
                )}

                {/* Polls Manager Panel */}
                {openQuickAction === 'pollsManager' && (
                  <AdminPollsManagerPanel
                    polls={polls}
                    getTotalVotes={getTotalVotes}
                    handleTogglePoll={handleTogglePoll}
                    handleDeletePoll={handleDeletePoll}
                    handleRefreshPolls={() => {
                      const refreshedPolls = JSON.parse(localStorage.getItem('aps_polls') || '[]');
                      setPolls(refreshedPolls);
                      showAlert('Polls refreshed!');
                    }}
                    refreshing={refreshing}
                    onClose={() => setOpenQuickAction(null)}
                  />
                )}

                {/* Messages Panel */}
                {openQuickAction === 'messages' && (
                  <AdminMessagesSection
                    filteredMessages={filteredMessages}
                    selectedMessage={selectedMessage}
                    messageFilter={messageFilter}
                    setMessageFilter={setMessageFilter}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    unreadMessages={unreadMessages}
                    refreshing={refreshing}
                    handleRefresh={handleRefresh}
                    handleMarkAllRead={handleMarkAllRead}
                    handleReadMessage={handleReadMessage}
                    handleArchiveMessage={handleArchiveMessage}
                    handleUnarchiveMessage={handleUnarchiveMessage}
                    handleDeleteMessage={handleDeleteMessage}
                    onClose={() => setOpenQuickAction(null)}
                  />
                )}

                {/* Users Panel */}
                {openQuickAction === 'users' && (
                  <AdminUsersSection
                    users={users}
                    filteredUsers={filteredUsers}
                    userFilter={userFilter}
                    setUserFilter={setUserFilter}
                    userRoleFilter={userRoleFilter}
                    setUserRoleFilter={(role) => setUserRoleFilter(role as any)}
                    userSearchQuery={userSearchQuery}
                    setUserSearchQuery={setUserSearchQuery}
                    refreshing={refreshing}
                    onRefresh={refreshAdminUsers}
                    onApproveUser={handleApproveUser}
                    onRejectUser={handleRejectUser}
                    onUpdateUserRole={handleUpdateUserRole}
                    onDeleteUser={handleDeleteUser}
                    onClose={() => setOpenQuickAction(null)}
                  />
                )}
              </div>
            </TabsContent>
          )}

          {/* CONTENT MANAGEMENT TAB - SPLIT LAYOUT WITH VIDEOS */}
          {currentIsAdmin && (
            <TabsContent value="content">
              <div className="flex gap-6">
                {/* LEFT SIDEBAR - FIXED MENU */}
                <div className="w-64 shrink-0">
                  <div className="bg-white rounded-xl shadow-lg p-4 sticky top-20">
                    <h3 className="font-bold text-primary mb-4 flex items-center gap-2">
                      <LayoutDashboard className="h-5 w-5" />
                      Content Manager
                    </h3>
                    
                    {/* Main Navigation */}
                    <div className="space-y-1">
                      <button
                        onClick={() => setContentMainView('home')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'home' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Home className="h-4 w-4" />
                        <span className="text-sm font-medium">Home</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('fee')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'fee' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <DollarSign className="h-4 w-4" />
                        <span className="text-sm font-medium">Fee Structure</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('teachers')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'teachers' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4" />
                        <span className="text-sm font-medium">Teachers</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('gallery')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'gallery' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <ImageLucide className="h-4 w-4" />
                        <span className="text-sm font-medium">Gallery</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('news')}
                                                className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'news' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Newspaper className="h-4 w-4" />
                        <span className="text-sm font-medium">News</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('programs')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'programs' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm font-medium">Programs</span>
                      </button>

                      <button
                        onClick={() => setContentMainView('admissions')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'admissions' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <UserPlus className="h-4 w-4" />
                        <span className="text-sm font-medium">Admissions</span>
                      </button>
                      <button
                        onClick={() => setContentMainView('settings')}
                        className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-all ${
                          contentMainView === 'settings' ? 'bg-primary text-white' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Settings className="h-4 w-4" />
                        <span className="text-sm font-medium">Settings</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT CONTENT AREA */}
                <div className="flex-1 min-w-0">
                  {contentMainView === 'home' && (
                    <ContentHomeSection
                      sliders={sliders}
                      announcements={announcements}
                      showAddSlider={showAddSlider}
                      setShowAddSlider={setShowAddSlider}
                      newSlider={newSlider}
                      setNewSlider={setNewSlider}
                      editingSlider={editingSlider}
                      setEditingSlider={setEditingSlider}
                      newAnnouncement={newAnnouncement}
                      setNewAnnouncement={setNewAnnouncement}
                      editingAnnouncement={editingAnnouncement}
                      setEditingAnnouncement={setEditingAnnouncement}
                      onAddSlider={handleAddSlider}
                      onUpdateSlider={handleUpdateSlider}
                      onToggleSliderActive={handleToggleSliderActive}
                      onDeleteSlider={handleDeleteSlider}
                      onAddAnnouncement={handleAddAnnouncement}
                      onUpdateAnnouncement={handleUpdateAnnouncement}
                      onToggleAnnouncementActive={handleToggleAnnouncementActive}
                      onDeleteAnnouncement={handleDeleteAnnouncement}
                    />
                  )}

                  {contentMainView === 'fee' && (
                    <ContentFeeSection
                      feeStructure={feeStructure}
                      editingFee={editingFee}
                      setEditingFee={setEditingFee}
                      newFeeEntry={newFeeEntry}
                      setNewFeeEntry={setNewFeeEntry}
                      onAddFeeEntry={handleAddFeeEntry}
                      onUpdateFeeEntry={handleUpdateFeeEntry}
                      onDeleteFeeEntry={handleDeleteFeeEntry}
                    />
                  )}

                  {contentMainView === 'teachers' && (
                    <ContentTeachersSection
                      teachers={teachers}
                      activeDepartments={activeDepartments}
                      showAddTeacher={showAddTeacher}
                      setShowAddTeacher={setShowAddTeacher}
                      newTeacher={newTeacher}
                      setNewTeacher={setNewTeacher}
                      editingTeacher={editingTeacher}
                      setEditingTeacher={setEditingTeacher}
                      onAddTeacher={handleAddTeacher}
                      onUpdateTeacher={handleUpdateTeacher}
                      onToggleTeacherActive={handleToggleTeacherActive}
                      onDeleteTeacher={handleDeleteTeacher}
                    />
                  )}

                  {contentMainView === 'gallery' && (
                    <ContentGallerySection
                      gallery={gallery}
                      galleryVideos={galleryVideos}
                      activeCategories={activeCategories}
                      showAddGallery={showAddGallery}
                      setShowAddGallery={setShowAddGallery}
                      newGalleryImage={newGalleryImage}
                      setNewGalleryImage={setNewGalleryImage}
                      showAddVideo={showAddVideo}
                      setShowAddVideo={setShowAddVideo}
                      newGalleryVideo={newGalleryVideo}
                      setNewGalleryVideo={setNewGalleryVideo}
                      onAddGalleryImage={handleAddGalleryImage}
                      onDeleteGalleryImage={handleDeleteGalleryImage}
                      onToggleGalleryActive={handleToggleGalleryActive}
                      onAddGalleryVideo={handleAddGalleryVideo}
                      onDeleteGalleryVideo={handleDeleteGalleryVideo}
                      onToggleVideoActive={handleToggleVideoActive}
                      onOpenImageLightbox={openLightbox}
                      onOpenVideoLightbox={openVideoLightbox}
                    />
                  )}

                  {contentMainView === 'news' && (
                    <ContentNewsSection
                      news={news}
                      showAddNews={showAddNews}
                      setShowAddNews={setShowAddNews}
                      newNewsItem={newNewsItem}
                      setNewNewsItem={setNewNewsItem}
                      editingNews={editingNews}
                      setEditingNews={setEditingNews}
                      onAddNews={handleAddNews}
                      onUpdateNews={handleUpdateNews}
                      onDeleteNews={handleDeleteNews}
                    />
                  )}

                  {contentMainView === 'programs' && (
                    <ContentProgramsSection
                      upcomingPrograms={upcomingPrograms}
                      showAddProgram={showAddProgram}
                      setShowAddProgram={setShowAddProgram}
                      newProgram={newProgram}
                      setNewProgram={setNewProgram}
                      editingProgram={editingProgram}
                      setEditingProgram={setEditingProgram}
                      onAddProgram={handleAddProgram}
                      onUpdateProgram={handleUpdateProgram}
                      onToggleProgramActive={handleToggleProgramActive}
                      onDeleteProgram={handleDeleteProgram}
                    />
                  )}

                  {contentMainView === 'admissions' && (
                    <ContentAdmissionsSection
                      admissionSettings={admissionSettings}
                      setAdmissionSettings={setAdmissionSettings}
                      editingAdmission={editingAdmission}
                      setEditingAdmission={setEditingAdmission}
                      admissionForm={admissionForm}
                      setAdmissionForm={setAdmissionForm}
                      admissionStatus={admissionStatus}
                      isAdmissionsExpired={isAdmissionsExpired}
                      onExtendAdmissions={handleExtendAdmissions}
                      onSaveAdmissions={handleSaveAdmissions}
                      onRemoveForm={handleRemoveForm}
                    />
                  )}

                  {contentMainView === 'settings' && (
                    <ContentSettingsSection
                      systemSettings={systemSettings}
                      setSystemSettings={setSystemSettings}
                      onSaveSettings={handleSaveSettings}
                      onResetSettings={handleResetSettings}
                    />
                  )}
                </div>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </main>

      {/* Lightbox Modals */}
      <ImageLightboxModal
        isOpen={lightboxOpen}
        imageUrl={lightboxImage}
        onClose={closeLightbox}
      />
      <VideoLightboxModal
        isOpen={videoLightboxOpen}
        videoUrl={videoLightboxUrl}
        onClose={closeVideoLightbox}
        videoRef={videoRef}
      />
    </div>
  );
}