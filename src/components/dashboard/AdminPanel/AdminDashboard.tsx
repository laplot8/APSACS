import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, Settings, Image as ImageIcon, Newspaper, GraduationCap, DollarSign, Home,
  Shield, UserPlus, BookOpen, Trash2, Edit, Save, X,
  PlusCircle, RefreshCw, Filter, Calendar, Eye, EyeOff
} from 'lucide-react';
import { api } from '@/lib/api';
import { useDialog } from '@/contexts/DialogContext';
import {
  AppUser,
  UserRole,
  HomeSlider,
  Announcement,
  FeeStructure,
  Teacher,
  DepartmentOption,
  GalleryCategory,
  GalleryImage,
  GalleryVideo,
  NewsItem,
  UpcomingProgram,
  AdmissionSettings,
  AdmissionForm,
  SystemSettings,
  ContactMessage,
  ActivityLogEntry
} from '@/components/dashboard/types/dashboard.types';
import {
  AdminOverviewSection,
  AdminUsersSection,
  ContentHomeSection,
  ContentFeeSection,
  ContentTeachersSection,
  ContentGallerySection,
  ContentNewsSection,
  ContentProgramsSection,
  ContentAdmissionsSection,
  ContentSettingsSection,
  ImageLightboxModal,
  VideoLightboxModal
} from '@/components/dashboard';

// ==================== DEFAULT DATA ====================

const defaultSliders: HomeSlider[] = [
  { id: 'slide-1', title: 'Welcome to APS School & College', subtitle: 'Shaping minds, building character, and preparing students for a bright future.', cta: 'Explore More', ctaLink: '/about', image: '/slider-1.jpg', active: true, order: 1 },
  { id: 'slide-2', title: 'Excellence in Education', subtitle: 'Providing quality education under the APSACS system since 1978.', cta: 'Explore Our School', ctaLink: '/about', image: '/slider-2.jpg', active: true, order: 2 },
  { id: 'slide-3', title: 'Admissions Open 2025-26', subtitle: 'Join our family of scholars and achievers. Apply today!', cta: 'Apply Now', ctaLink: '/admissions', image: '/slider-3.jpg', active: true, order: 3 },
];

const defaultAnnouncements: Announcement[] = [
  { id: 'ann-1', text: 'Sports Gala 2025 scheduled for March 10 at APS Sports Ground', active: true },
  { id: 'ann-2', text: 'Parent-Teacher Meeting on March 15 — All parents are invited', active: true },
  { id: 'ann-3', text: 'Summer Vacations from June 1 to August 15', active: true },
  { id: 'ann-4', text: 'Annual Result Day on June 30 at the Auditorium', active: true },
];

const defaultFeeStructure: FeeStructure[] = [
  { id: 'fee-1', category: 'Play Group', admissionFee: 5000, tuitionFee: 3000, annualCharges: 2000, total: 10000 },
  { id: 'fee-2', category: 'Nursery', admissionFee: 5000, tuitionFee: 3200, annualCharges: 2000, total: 10200 },
  { id: 'fee-3', category: 'Kindergarten', admissionFee: 6000, tuitionFee: 3500, annualCharges: 2500, total: 12000 },
];

const defaultAdmissionForm: AdmissionForm = {
  formUrl: '',
  formName: 'Admission Form 2025-26.pdf',
  hasForm: false,
  uploadedAt: ''
};

const defaultUpcomingPrograms: UpcomingProgram[] = [
  { id: 'u1', title: 'Science Exhibition', date: 'April 5, 2025', venue: 'Science Lab', fullContent: 'The annual Science Exhibition will showcase innovative projects by students from classes 6-10. Topics include renewable energy, robotics, chemistry experiments, and environmental science.', active: true },
  { id: 'u2', title: 'Annual Sports Week', date: 'April 10-15, 2025', venue: 'Sports Ground', fullContent: 'Sports Week will feature competitions in cricket, football, athletics, badminton, and table tennis. Students from all houses will compete for the championship trophy.', active: true },
  { id: 'u3', title: 'Prize Distribution Ceremony', date: 'April 20, 2025', venue: 'Main Hall', fullContent: 'Annual Prize Distribution Ceremony to honor academic achievers, sports champions, and extracurricular winners. Chief Guest: Director APSACS.', active: true },
];

const defaultTeachers: Teacher[] = [
  { id: 't1', name: 'Mr. Ali Khan', designation: 'Senior Mathematics Teacher', department: 'Science', qualification: 'M.Sc Mathematics', experience: 15, achievement: 'Best Teacher Award 2024', photo: '', email: 'ali.khan@aps.edu.pk', active: true },
  { id: 't2', name: 'Ms. Sara Ahmed', designation: 'Science Coordinator', department: 'Science', qualification: 'M.Phil Chemistry', experience: 12, achievement: 'Science Coordinator', photo: '', email: 'sara.ahmed@aps.edu.pk', active: true },
  { id: 't3', name: 'Mr. Ahmed Raza', designation: 'English Dept Head', department: 'Arts', qualification: 'MA English', experience: 10, achievement: 'English Dept Head', photo: '', email: 'ahmed.raza@aps.edu.pk', active: true },
  { id: 't4', name: 'Ms. Fatima Noor', designation: 'Arts Incharge', department: 'Arts', qualification: 'MA Islamiat', experience: 8, achievement: 'Arts Incharge', photo: '', email: 'fatima.noor@aps.edu.pk', active: true },
  { id: 't5', name: 'Mr. Usman Tariq', designation: 'Commerce Coordinator', department: 'Commerce', qualification: 'M.Com', experience: 7, achievement: 'Commerce Coordinator', photo: '', email: 'usman.tariq@aps.edu.pk', active: true },
  { id: 't6', name: 'Mr. Zeeshan Malik', designation: 'IT Department Head', department: 'Computer Science', qualification: 'BS Computer Science', experience: 5, achievement: 'IT Department Head', photo: '', email: 'zeeshan.malik@aps.edu.pk', active: true },
];

const defaultDepartmentOptions: DepartmentOption[] = [
  { id: 'dept-1', name: 'Science', active: true },
  { id: 'dept-2', name: 'Arts', active: true },
  { id: 'dept-3', name: 'Commerce', active: true },
  { id: 'dept-4', name: 'Computer Science', active: true },
  { id: 'dept-5', name: 'Mathematics', active: true },
  { id: 'dept-6', name: 'Languages', active: true },
  { id: 'dept-7', name: 'Islamiat', active: true },
  { id: 'dept-8', name: 'Physical Education', active: true },
  { id: 'dept-9', name: 'Other', active: true },
];

const defaultGalleryCategories: GalleryCategory[] = [
  { id: 'cat-1', name: 'Events', active: true },
  { id: 'cat-2', name: 'Sports', active: true },
  { id: 'cat-3', name: 'Classrooms', active: true },
  { id: 'cat-4', name: 'Campus', active: true },
  { id: 'cat-5', name: 'Other', active: true },
];

const defaultGalleryImages: GalleryImage[] = [
  { id: '1', title: 'Sports Day 2025', description: 'Students participating in athletics', imageUrl: '/assets/sports-day.jpg', category: 'Sports', date: '2024-02-15', uploadedBy: 'admin', active: true },
  { id: '2', title: 'Science Exhibition', description: 'Students showcasing their projects', imageUrl: '/assets/science-exhibition.jpg', category: 'Events', date: '2024-01-20', uploadedBy: 'admin', active: true },
];

const defaultGalleryVideos: GalleryVideo[] = [
  { id: '1', title: 'Campus Tour & Welcome', description: 'Take a virtual tour of our campus and facilities', videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnail: '/assets/sports-day.jpg', category: 'Campus', date: '2024-02-15', uploadedBy: 'admin', active: true, type: 'video' },
  { id: '2', title: 'Sports Gala Highlights', description: 'Highlights of the annual sports tournament', videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnail: '/assets/science-exhibition.jpg', category: 'Sports', date: '2024-01-20', uploadedBy: 'admin', active: true, type: 'video' },
];

const defaultNews: NewsItem[] = [
  { id: '1', title: 'Admissions Open 2025', content: 'Admissions for academic year 2025 are now open. Apply online before April 30, 2024.', summary: 'Apply now for Play Group to Class 9', date: '2024-03-01', category: 'academic', important: true, views: 150, likes: 25, comments: 10, active: true },
  { id: '2', title: 'Sports Gala 2024', content: 'Annual Sports Gala will be held from March 15-20. All students are encouraged to participate.', summary: 'March 15-20, 2024', date: '2024-02-28', category: 'sports', important: false, views: 89, likes: 15, comments: 5, active: true },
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
  siteName: 'APS Community',
  siteDescription: 'Army Public School Community Portal',
  logo: '/assets/apsacs-logo.jpg',
  favicon: '/assets/favicon.ico',
  primaryColor: '#2563eb',
  secondaryColor: '#4f46e5',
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

// ==================== MAIN COMPONENT ====================

interface AdminDashboardProps {
  user: any;
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const { showAlert, showConfirm } = useDialog();
  const [activeTab, setActiveTab] = useState('overview');

  // ========== DATA STATES ==========
  const [users, setUsers] = useState<AppUser[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<AppUser[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);

  // HOME SECTION
  const [sliders, setSliders] = useState<HomeSlider[]>([]);
  const [showAddSlider, setShowAddSlider] = useState(false);
  const [newSlider, setNewSlider] = useState<Partial<HomeSlider>>({ active: true, order: 1 });
  const [editingSlider, setEditingSlider] = useState<string | null>(null);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState<Partial<Announcement>>({ active: true });
  const [editingAnnouncement, setEditingAnnouncement] = useState<string | null>(null);

  // FEE SECTION
  const [feeStructure, setFeeStructure] = useState<FeeStructure[]>([]);
  const [editingFee, setEditingFee] = useState<string | null>(null);
  const [newFeeEntry, setNewFeeEntry] = useState<Partial<FeeStructure>>({});

  // ADMISSION FORM & SETTINGS
  const [admissionForm, setAdmissionForm] = useState<AdmissionForm>(defaultAdmissionForm);
  const [admissionSettings, setAdmissionSettings] = useState<AdmissionSettings>(defaultAdmissionSettings);
  const [editingAdmission, setEditingAdmission] = useState(false);

  // UPCOMING PROGRAMS
  const [upcomingPrograms, setUpcomingPrograms] = useState<UpcomingProgram[]>([]);
  const [showAddProgram, setShowAddProgram] = useState(false);
  const [newProgram, setNewProgram] = useState<Partial<UpcomingProgram>>({ active: true });
  const [editingProgram, setEditingProgram] = useState<string | null>(null);

  // TEACHERS & DEPARTMENTS
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [newTeacher, setNewTeacher] = useState<Partial<Teacher>>({ active: true });
  const [editingTeacher, setEditingTeacher] = useState<string | null>(null);
  const [departmentOptions, setDepartmentOptions] = useState<DepartmentOption[]>([]);
  const [editingDepartment, setEditingDepartment] = useState<string | null>(null);
  const [newDepartment, setNewDepartment] = useState<Partial<DepartmentOption>>({ active: true });

  // GALLERY & CATEGORIES
  const [galleryCategories, setGalleryCategories] = useState<GalleryCategory[]>([]);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState<Partial<GalleryCategory>>({ active: true });
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [showAddGallery, setShowAddGallery] = useState(false);
  const [newGalleryImage, setNewGalleryImage] = useState<Partial<GalleryImage>>({ active: true });
  const [galleryVideos, setGalleryVideos] = useState<GalleryVideo[]>([]);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [newGalleryVideo, setNewGalleryVideo] = useState<Partial<GalleryVideo>>({ active: true, type: 'video' });

  // NEWS SECTION
  const [news, setNews] = useState<NewsItem[]>([]);
  const [showAddNews, setShowAddNews] = useState(false);
  const [newNewsItem, setNewNewsItem] = useState<Partial<NewsItem>>({ active: true });
  const [editingNews, setEditingNews] = useState<string | null>(null);

  // SYSTEM SETTINGS
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(defaultSystemSettings);

  // QUICK ACTION STATE
  const [openQuickAction, setOpenQuickAction] = useState<string | null>(null);

  // LIGHTBOX MODAL STATES
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState('');
  const [videoLightboxOpen, setVideoLightboxOpen] = useState(false);
  const [lightboxVideoUrl, setLightboxVideoUrl] = useState('');

  // ========== LOAD DATA ==========
  useEffect(() => {
    loadAllData();
  }, []);

  const addActivityLog = (type: 'user' | 'content' | 'post', action: string) => {
    const newLog: ActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      action,
      timestamp: new Date().toISOString()
    };
    setActivityLog(prev => {
      const updated = [newLog, ...prev].slice(0, 500);
      localStorage.setItem('aps_activity_log', JSON.stringify(updated));
      return updated;
    });
  };

  const loadAllData = () => {
    setRefreshing(true);
    loadUsers();
    loadMessages();
    loadActivityLog();
    loadContentData();
    setTimeout(() => setRefreshing(false), 400);
  };

  const loadUsers = () => {
    const savedUsers = JSON.parse(localStorage.getItem('aps_all_users') || '[]');
    if (savedUsers.length === 0) {
      const defaultUsers: AppUser[] = [
        { id: '1', email: 'super@aps.edu.pk', name: 'Super Admin', role: 'super_admin', status: 'approved', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: '2', email: 'principal@aps.edu.pk', name: 'Dr. Sarah Khan', role: 'principal', designation: 'Principal', qualifications: ['PhD Education', 'M.Ed'], joiningDate: '2015-01-01', status: 'approved', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: '3', email: 'hod.science@aps.edu.pk', name: 'Prof. Ahmed Ali', role: 'head_of_department', department: 'Science', designation: 'HOD Science', qualifications: ['MSc Physics', 'B.Ed'], status: 'approved', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: '4', email: 'new.teacher@aps.edu.pk', name: 'New Teacher', role: 'teacher', status: 'pending', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      ];
      localStorage.setItem('aps_all_users', JSON.stringify(defaultUsers));
      setUsers(defaultUsers);
      setPendingApprovals(defaultUsers.filter(u => u.status === 'pending'));
    } else {
      setUsers(savedUsers);
      setPendingApprovals(savedUsers.filter((u: AppUser) => u.status === 'pending'));
    }
  };

  const loadMessages = () => {
    const msgs = JSON.parse(localStorage.getItem('aps_contact_messages') || '[]');
    setMessages(msgs);
  };

  const loadActivityLog = () => {
    const savedLogs = localStorage.getItem('aps_activity_log');
    if (savedLogs) {
      try {
        setActivityLog(JSON.parse(savedLogs));
      } catch {
        setActivityLog([]);
      }
    }
  };

  const loadContentData = () => {
    const savedSliders = localStorage.getItem('aps_home_sliders');
    setSliders(savedSliders ? JSON.parse(savedSliders) : defaultSliders);

    const savedAnnouncements = localStorage.getItem('aps_announcements');
    setAnnouncements(savedAnnouncements ? JSON.parse(savedAnnouncements) : defaultAnnouncements);

    const savedFee = localStorage.getItem('aps_fee_structure');
    setFeeStructure(savedFee ? JSON.parse(savedFee) : defaultFeeStructure);

    const savedForm = localStorage.getItem('aps_admission_form');
    setAdmissionForm(savedForm ? JSON.parse(savedForm) : defaultAdmissionForm);

    const savedPrograms = localStorage.getItem('aps_upcoming_programs');
    setUpcomingPrograms(savedPrograms ? JSON.parse(savedPrograms) : defaultUpcomingPrograms);

    const savedTeachers = localStorage.getItem('aps_teachers');
    setTeachers(savedTeachers ? JSON.parse(savedTeachers) : defaultTeachers);

    const savedDepts = localStorage.getItem('aps_department_options');
    setDepartmentOptions(savedDepts ? JSON.parse(savedDepts) : defaultDepartmentOptions);

    const savedCategories = localStorage.getItem('aps_gallery_categories');
    setGalleryCategories(savedCategories ? JSON.parse(savedCategories) : defaultGalleryCategories);

    const savedGallery = localStorage.getItem('aps_gallery');
    setGallery(savedGallery ? JSON.parse(savedGallery) : defaultGalleryImages);

    const savedGalleryVideos = localStorage.getItem('aps_gallery_videos');
    setGalleryVideos(savedGalleryVideos ? JSON.parse(savedGalleryVideos) : defaultGalleryVideos);

    const savedNews = localStorage.getItem('aps_news');
    setNews(savedNews ? JSON.parse(savedNews) : defaultNews);

    const savedAdmissionSettings = localStorage.getItem('aps_admission_settings');
    setAdmissionSettings(savedAdmissionSettings ? JSON.parse(savedAdmissionSettings) : defaultAdmissionSettings);

    const savedSettings = localStorage.getItem('aps_system_settings');
    setSystemSettings(savedSettings ? JSON.parse(savedSettings) : defaultSystemSettings);
  };

  // ========== USER MANAGEMENT HANDLERS ==========

  const handleApproveUser = async (userId: string) => {
    try {
      await api(`/users/${userId}/approve`, { method: 'POST' });
    } catch {
      // Local fallback
    }
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, status: 'approved' as const, updatedAt: new Date().toISOString() } : u
    );
    localStorage.setItem('aps_all_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    setPendingApprovals(updatedUsers.filter(u => u.status === 'pending'));
    addActivityLog('user', `Admin approved user ID ${userId}`);
    showAlert('User approved successfully', { title: 'Success', type: 'success' });
  };

  const handleRejectUser = async (userId: string, reason?: string) => {
    const rejectionReason = reason || 'Application rejected by administration';
    try {
      await api(`/users/${userId}/reject`, { method: 'POST', body: JSON.stringify({ reason: rejectionReason }) });
    } catch {
      // Local fallback
    }
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, status: 'rejected' as const, rejectionReason, updatedAt: new Date().toISOString() } : u
    );
    localStorage.setItem('aps_all_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    setPendingApprovals(updatedUsers.filter(u => u.status === 'pending'));
    addActivityLog('user', `Admin rejected user ID ${userId}: ${rejectionReason}`);
    showAlert('User rejected', { title: 'User Rejected', type: 'info' });
  };

  const handleUpdateUserRole = async (userId: string, role: UserRole) => {
    try {
      await api(`/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
    } catch {
      // Local fallback
    }
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, role, updatedAt: new Date().toISOString() } : u
    );
    localStorage.setItem('aps_all_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    addActivityLog('user', `Admin changed role of user ID ${userId} to ${role}`);
    showAlert('User role updated', { title: 'Role Updated', type: 'success' });
  };

  const handleDeleteUser = async (userId: string) => {
    const ok = await showConfirm('Are you sure you want to delete this user? This action cannot be undone.', {
      title: 'Delete User',
      variant: 'destructive',
      confirmText: 'Delete User'
    });
    if (!ok) return;

    try {
      await api(`/users/${userId}`, { method: 'DELETE' });
    } catch {
      // Local fallback
    }
    const updatedUsers = users.filter(u => u.id !== userId);
    localStorage.setItem('aps_all_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    setPendingApprovals(updatedUsers.filter(u => u.status === 'pending'));
    addActivityLog('user', `Admin deleted user ID ${userId}`);
    showAlert('User deleted successfully', { title: 'Deleted', type: 'success' });
  };

  const filteredUsers = users.filter(u => {
    if (userFilter === 'pending') return u.status === 'pending';
    if (userFilter === 'approved') return u.status === 'approved';
    if (userFilter === 'rejected') return u.status === 'rejected';
    return true;
  }).filter(u => {
    if (userRoleFilter === 'all') return true;
    return u.role === userRoleFilter;
  }).filter(u => 
    userSearchQuery === '' ||
    u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  // ========== HOME SECTION HANDLERS ==========

  const handleAddSlider = () => {
    if (!newSlider.title || !newSlider.image) {
      showAlert('Title and image are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const slider: HomeSlider = {
      id: `slide-${Date.now()}`,
      title: newSlider.title,
      subtitle: newSlider.subtitle || '',
      cta: newSlider.cta || 'Learn More',
      ctaLink: newSlider.ctaLink || '/about',
      image: newSlider.image,
      active: true,
      order: sliders.length + 1
    };
    const updated = [...sliders, slider];
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
    setNewSlider({ active: true, order: 1 });
    setShowAddSlider(false);
    addActivityLog('content', `Added new slider: ${slider.title}`);
    showAlert('Slider added successfully', { title: 'Success', type: 'success' });
  };

  const handleUpdateSlider = (id: string) => {
    const updated = sliders.map(s => s.id === id ? { ...s, ...newSlider } : s);
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
    setEditingSlider(null);
    setNewSlider({ active: true, order: 1 });
    addActivityLog('content', `Updated slider ID ${id}`);
    showAlert('Slider updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteSlider = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this slider?', {
      title: 'Delete Slider',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = sliders.filter(s => s.id !== id);
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
    addActivityLog('content', `Deleted slider ID ${id}`);
    showAlert('Slider deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleSliderActive = (id: string) => {
    const updated = sliders.map(s => s.id === id ? { ...s, active: !s.active } : s);
    localStorage.setItem('aps_home_sliders', JSON.stringify(updated));
    setSliders(updated);
  };

  const handleAddAnnouncement = () => {
    if (!newAnnouncement.text) {
      showAlert('Announcement text is required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      text: newAnnouncement.text,
      active: true
    };
    const updated = [...announcements, ann];
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
    setNewAnnouncement({ active: true });
    addActivityLog('content', `Added announcement: ${ann.text.substring(0, 30)}...`);
    showAlert('Announcement added', { title: 'Success', type: 'success' });
  };

  const handleUpdateAnnouncement = (id: string) => {
    const updated = announcements.map(a => a.id === id ? { ...a, text: newAnnouncement.text || a.text } : a);
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
    setEditingAnnouncement(null);
    setNewAnnouncement({ active: true });
    showAlert('Announcement updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteAnnouncement = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this announcement?', {
      title: 'Delete Announcement',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = announcements.filter(a => a.id !== id);
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
    showAlert('Announcement deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleAnnouncementActive = (id: string) => {
    const updated = announcements.map(a => a.id === id ? { ...a, active: !a.active } : a);
    localStorage.setItem('aps_announcements', JSON.stringify(updated));
    setAnnouncements(updated);
  };

  // ========== FEE SECTION HANDLERS ==========

  const handleAddFeeEntry = () => {
    if (!newFeeEntry.category || !newFeeEntry.admissionFee || !newFeeEntry.tuitionFee) {
      showAlert('Category, admission fee, and tuition fee are required', { title: 'Missing Fields', type: 'warning' });
      return;
    }
    const admissionFee = Number(newFeeEntry.admissionFee) || 0;
    const tuitionFee = Number(newFeeEntry.tuitionFee) || 0;
    const annualCharges = Number(newFeeEntry.annualCharges) || 0;
    const transportFee = Number(newFeeEntry.transportFee) || 0;
    const hostelFee = Number(newFeeEntry.hostelFee) || 0;
    const total = admissionFee + tuitionFee + annualCharges + transportFee + hostelFee;

    const entry: FeeStructure = {
      id: `fee-${Date.now()}`,
      category: newFeeEntry.category,
      admissionFee,
      tuitionFee,
      annualCharges,
      transportFee,
      hostelFee,
      total
    };
    const updated = [...feeStructure, entry];
    localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
    setFeeStructure(updated);
    setNewFeeEntry({});
    addActivityLog('content', `Added fee entry for: ${entry.category}`);
    showAlert('Fee entry added', { title: 'Success', type: 'success' });
  };

  const handleUpdateFeeEntry = (id: string) => {
    const updated = feeStructure.map(f => {
      if (f.id === id) {
        const admissionFee = Number(newFeeEntry.admissionFee ?? f.admissionFee);
        const tuitionFee = Number(newFeeEntry.tuitionFee ?? f.tuitionFee);
        const annualCharges = Number(newFeeEntry.annualCharges ?? f.annualCharges);
        const transportFee = Number(newFeeEntry.transportFee ?? f.transportFee ?? 0);
        const hostelFee = Number(newFeeEntry.hostelFee ?? f.hostelFee ?? 0);
        const total = admissionFee + tuitionFee + annualCharges + transportFee + hostelFee;
        return {
          ...f,
          ...newFeeEntry,
          admissionFee,
          tuitionFee,
          annualCharges,
          transportFee,
          hostelFee,
          total
        };
      }
      return f;
    });
    localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
    setFeeStructure(updated);
    setEditingFee(null);
    setNewFeeEntry({});
    showAlert('Fee structure updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteFeeEntry = async (id: string) => {
    const ok = await showConfirm('Delete this fee entry?', {
      title: 'Delete Fee Entry',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = feeStructure.filter(f => f.id !== id);
    localStorage.setItem('aps_fee_structure', JSON.stringify(updated));
    setFeeStructure(updated);
    showAlert('Fee entry deleted', { title: 'Deleted', type: 'success' });
  };

  // ========== ADMISSIONS SECTION HANDLERS ==========

  const isAdmissionsExpired = () => {
    if (!admissionSettings.endDate) return false;
    const end = new Date(admissionSettings.endDate).getTime();
    const today = new Date().setHours(0, 0, 0, 0);
    return end < today;
  };

  const getAdmissionStatus = () => {
    if (!admissionSettings.admissionsOpen) return { status: 'closed', text: 'Admissions Closed', color: 'text-red-600 bg-red-100' };
    if (isAdmissionsExpired()) return { status: 'expired', text: 'Admissions Expired', color: 'text-orange-600 bg-orange-100' };
    if (admissionSettings.extended) return { status: 'extended', text: 'Admissions Extended', color: 'text-green-600 bg-green-100' };
    return { status: 'open', text: 'Admissions Open', color: 'text-green-600 bg-green-100' };
  };

  const handleExtendAdmissions = (days: number) => {
    const baseDate = isAdmissionsExpired() || !admissionSettings.endDate
      ? new Date()
      : new Date(admissionSettings.endDate);
    const newEnd = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
    const formatted = newEnd.toISOString().split('T')[0];
    const updated: AdmissionSettings = {
      ...admissionSettings,
      admissionsOpen: true,
      endDate: formatted,
      extended: true,
      originalEndDate: admissionSettings.originalEndDate || admissionSettings.endDate
    };
    localStorage.setItem('aps_admission_settings', JSON.stringify(updated));
    setAdmissionSettings(updated);
    addActivityLog('content', `Extended admissions by ${days} days until ${formatted}`);
    showAlert(`Admissions extended until ${formatted}`, { title: 'Admissions Extended', type: 'success' });
  };

  const handleSaveAdmissions = () => {
    localStorage.setItem('aps_admission_settings', JSON.stringify(admissionSettings));
    if (admissionForm) {
      localStorage.setItem('aps_admission_form', JSON.stringify(admissionForm));
      window.dispatchEvent(new StorageEvent('storage', { key: 'aps_admission_form', newValue: JSON.stringify(admissionForm), storageArea: localStorage, url: window.location.href }));
    }
    addActivityLog('content', 'Updated admission settings');
    setEditingAdmission(false);
    showAlert('Admission settings saved successfully', { title: 'Saved', type: 'success' });
  };

  const handleRemoveForm = async () => {
    const ok = await showConfirm('Remove the admission form PDF?', {
      title: 'Remove Form',
      variant: 'destructive',
      confirmText: 'Remove'
    });
    if (!ok) return;

    const updated: AdmissionForm = {
      formUrl: '',
      formName: '',
      hasForm: false,
      uploadedAt: ''
    };
    localStorage.setItem('aps_admission_form', JSON.stringify(updated));
    setAdmissionForm(updated);
    addActivityLog('content', 'Removed admission form PDF');
    showAlert('Admission form removed', { title: 'Removed', type: 'info' });
  };

  // ========== UPCOMING PROGRAMS HANDLERS ==========

  const handleAddProgram = () => {
    if (!newProgram.title || !newProgram.date || !newProgram.venue) {
      showAlert('Title, date, and venue are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const program: UpcomingProgram = {
      id: `prog-${Date.now()}`,
      title: newProgram.title,
      date: newProgram.date,
      venue: newProgram.venue,
      fullContent: newProgram.fullContent || '',
      active: true
    };
    const updated = [...upcomingPrograms, program];
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
    setNewProgram({ active: true });
    setShowAddProgram(false);
    addActivityLog('content', `Added upcoming program: ${program.title}`);
    showAlert('Program added successfully', { title: 'Success', type: 'success' });
  };

  const handleUpdateProgram = (id: string) => {
    const updated = upcomingPrograms.map(p => p.id === id ? { ...p, ...newProgram } : p);
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
    setEditingProgram(null);
    setNewProgram({ active: true });
    showAlert('Program updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteProgram = async (id: string) => {
    const ok = await showConfirm('Delete this program?', {
      title: 'Delete Program',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = upcomingPrograms.filter(p => p.id !== id);
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
    showAlert('Program deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleProgramActive = (id: string) => {
    const updated = upcomingPrograms.map(p => p.id === id ? { ...p, active: !p.active } : p);
    localStorage.setItem('aps_upcoming_programs', JSON.stringify(updated));
    setUpcomingPrograms(updated);
  };

  // ========== TEACHERS HANDLERS ==========

  const handleAddTeacher = () => {
    if (!newTeacher.name || !newTeacher.designation || !newTeacher.department) {
      showAlert('Name, designation, and department are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const teacher: Teacher = {
      id: `t-${Date.now()}`,
      name: newTeacher.name,
      designation: newTeacher.designation,
      department: newTeacher.department,
      qualification: newTeacher.qualification || '',
      experience: Number(newTeacher.experience) || 0,
      achievement: newTeacher.achievement || '',
      photo: newTeacher.photo || '',
      email: newTeacher.email || '',
      active: true
    };
    const updated = [...teachers, teacher];
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
    setNewTeacher({ active: true });
    setShowAddTeacher(false);
    addActivityLog('content', `Added faculty member: ${teacher.name}`);
    showAlert('Faculty member added', { title: 'Success', type: 'success' });
  };

  const handleUpdateTeacher = (id: string) => {
    const updated = teachers.map(t => t.id === id ? { ...t, ...newTeacher } : t);
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
    setEditingTeacher(null);
    setNewTeacher({ active: true });
    showAlert('Faculty member updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteTeacher = async (id: string) => {
    const ok = await showConfirm('Delete this faculty member?', {
      title: 'Delete Faculty',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = teachers.filter(t => t.id !== id);
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
    showAlert('Faculty member deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleTeacherActive = (id: string) => {
    const updated = teachers.map(t => t.id === id ? { ...t, active: !t.active } : t);
    localStorage.setItem('aps_teachers', JSON.stringify(updated));
    setTeachers(updated);
  };

  // ========== DEPARTMENTS HANDLERS ==========

  const handleAddDepartment = () => {
    if (!newDepartment.name) {
      showAlert('Department name is required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const dept: DepartmentOption = {
      id: `dept-${Date.now()}`,
      name: newDepartment.name,
      active: true
    };
    const updated = [...departmentOptions, dept];
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
    setNewDepartment({ active: true });
    addActivityLog('content', `Added department: ${dept.name}`);
    showAlert('Department added', { title: 'Success', type: 'success' });
  };

  const handleUpdateDepartment = (id: string) => {
    const updated = departmentOptions.map(d => d.id === id ? { ...d, name: newDepartment.name || d.name } : d);
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
    setEditingDepartment(null);
    setNewDepartment({ active: true });
    showAlert('Department updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteDepartment = async (id: string) => {
    const ok = await showConfirm('Delete this department option?', {
      title: 'Delete Department',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = departmentOptions.filter(d => d.id !== id);
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
    showAlert('Department deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleDepartmentActive = (id: string) => {
    const updated = departmentOptions.map(d => d.id === id ? { ...d, active: !d.active } : d);
    localStorage.setItem('aps_department_options', JSON.stringify(updated));
    setDepartmentOptions(updated);
  };

  // ========== GALLERY CATEGORIES HANDLERS ==========

  const handleAddCategory = () => {
    if (!newCategory.name) {
      showAlert('Category name is required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const cat: GalleryCategory = {
      id: `cat-${Date.now()}`,
      name: newCategory.name,
      active: true
    };
    const updated = [...galleryCategories, cat];
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
    setNewCategory({ active: true });
    addActivityLog('content', `Added gallery category: ${cat.name}`);
    showAlert('Gallery category added', { title: 'Success', type: 'success' });
  };

  const handleUpdateCategory = (id: string) => {
    const updated = galleryCategories.map(c => c.id === id ? { ...c, name: newCategory.name || c.name } : c);
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
    setEditingCategory(null);
    setNewCategory({ active: true });
    showAlert('Gallery category updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteCategory = async (id: string) => {
    const ok = await showConfirm('Delete this gallery category?', {
      title: 'Delete Category',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = galleryCategories.filter(c => c.id !== id);
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
    showAlert('Category deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleCategoryActive = (id: string) => {
    const updated = galleryCategories.map(c => c.id === id ? { ...c, active: !c.active } : c);
    localStorage.setItem('aps_gallery_categories', JSON.stringify(updated));
    setGalleryCategories(updated);
  };

  // ========== GALLERY IMAGES & VIDEOS HANDLERS ==========

  const handleAddGalleryImage = () => {
    if (!newGalleryImage.title || !newGalleryImage.imageUrl) {
      showAlert('Title and image are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const image: GalleryImage = {
      id: `img-${Date.now()}`,
      title: newGalleryImage.title,
      description: newGalleryImage.description || '',
      imageUrl: newGalleryImage.imageUrl,
      category: newGalleryImage.category || 'Events',
      date: new Date().toISOString().split('T')[0],
      uploadedBy: user?.name || 'admin',
      active: true
    };
    const updated = [...gallery, image];
    localStorage.setItem('aps_gallery', JSON.stringify(updated));
    setGallery(updated);
    setNewGalleryImage({ active: true });
    setShowAddGallery(false);
    addActivityLog('content', `Added gallery image: ${image.title}`);
    showAlert('Gallery image added', { title: 'Success', type: 'success' });
  };

  const handleDeleteGalleryImage = async (id: string) => {
    const ok = await showConfirm('Delete this image?', {
      title: 'Delete Image',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = gallery.filter(g => g.id !== id);
    localStorage.setItem('aps_gallery', JSON.stringify(updated));
    setGallery(updated);
    showAlert('Image deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleGalleryActive = (id: string) => {
    const updated = gallery.map(g => g.id === id ? { ...g, active: !g.active } : g);
    localStorage.setItem('aps_gallery', JSON.stringify(updated));
    setGallery(updated);
  };

  const handleAddGalleryVideo = () => {
    if (!newGalleryVideo.title || !newGalleryVideo.videoUrl) {
      showAlert('Title and video URL are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const video: GalleryVideo = {
      id: `vid-${Date.now()}`,
      title: newGalleryVideo.title,
      description: newGalleryVideo.description || '',
      videoUrl: newGalleryVideo.videoUrl,
      thumbnail: newGalleryVideo.thumbnail || '',
      category: newGalleryVideo.category || 'Events',
      date: new Date().toISOString().split('T')[0],
      uploadedBy: user?.name || 'admin',
      active: true,
      type: 'video'
    };
    const updated = [...galleryVideos, video];
    localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
    setGalleryVideos(updated);
    setNewGalleryVideo({ active: true, type: 'video' });
    setShowAddVideo(false);
    addActivityLog('content', `Added gallery video: ${video.title}`);
    showAlert('Gallery video added', { title: 'Success', type: 'success' });
  };

  const handleDeleteGalleryVideo = async (id: string) => {
    const ok = await showConfirm('Delete this video?', {
      title: 'Delete Video',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = galleryVideos.filter(v => v.id !== id);
    localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
    setGalleryVideos(updated);
    showAlert('Video deleted', { title: 'Deleted', type: 'success' });
  };

  const handleToggleVideoActive = (id: string) => {
    const updated = galleryVideos.map(v => v.id === id ? { ...v, active: !v.active } : v);
    localStorage.setItem('aps_gallery_videos', JSON.stringify(updated));
    setGalleryVideos(updated);
  };

  // ========== NEWS SECTION HANDLERS ==========

  const handleAddNews = () => {
    if (!newNewsItem.title || !newNewsItem.content) {
      showAlert('Title and content are required', { title: 'Missing Information', type: 'warning' });
      return;
    }
    const item: NewsItem = {
      id: `news-${Date.now()}`,
      title: newNewsItem.title,
      content: newNewsItem.content,
      summary: newNewsItem.summary || newNewsItem.content.substring(0, 100),
      imageUrl: newNewsItem.imageUrl,
      date: new Date().toISOString().split('T')[0],
      category: newNewsItem.category || 'general',
      important: Boolean(newNewsItem.important),
      views: 0,
      likes: 0,
      comments: 0,
      active: true
    };
    const updated = [...news, item];
    localStorage.setItem('aps_news', JSON.stringify(updated));
    setNews(updated);
    setNewNewsItem({ active: true });
    setShowAddNews(false);
    addActivityLog('content', `Published news: ${item.title}`);
    showAlert('News article published', { title: 'Success', type: 'success' });
  };

  const handleUpdateNews = (id: string) => {
    const updated = news.map(n => n.id === id ? { ...n, ...newNewsItem } : n);
    localStorage.setItem('aps_news', JSON.stringify(updated));
    setNews(updated);
    setEditingNews(null);
    setNewNewsItem({ active: true });
    showAlert('News article updated', { title: 'Success', type: 'success' });
  };

  const handleDeleteNews = async (id: string) => {
    const ok = await showConfirm('Delete this news article?', {
      title: 'Delete News',
      variant: 'destructive',
      confirmText: 'Delete'
    });
    if (!ok) return;

    const updated = news.filter(n => n.id !== id);
    localStorage.setItem('aps_news', JSON.stringify(updated));
    setNews(updated);
    showAlert('News article deleted', { title: 'Deleted', type: 'success' });
  };

  // ========== SETTINGS SECTION HANDLERS ==========

  const handleSaveSettings = (newSettings?: SystemSettings) => {
    const toSave = newSettings || systemSettings;
    setSystemSettings(toSave);
    localStorage.setItem('aps_system_settings', JSON.stringify(toSave));
    window.dispatchEvent(new StorageEvent('storage', { key: 'aps_system_settings', newValue: JSON.stringify(toSave), storageArea: localStorage, url: window.location.href }));
    addActivityLog('content', 'Admin updated system settings');
    showAlert('System settings saved successfully', { title: 'Settings Saved', type: 'success' });
  };

  const handleResetSettings = async () => {
    const ok = await showConfirm('Reset all system settings to default values?', {
      title: 'Reset Settings',
      variant: 'destructive',
      confirmText: 'Reset'
    });
    if (!ok) return;

    localStorage.setItem('aps_system_settings', JSON.stringify(defaultSystemSettings));
    setSystemSettings(defaultSystemSettings);
    addActivityLog('content', 'Admin reset system settings to default values');
    showAlert('Settings reset to defaults', { title: 'Reset Complete', type: 'info' });
  };

  // ========== EXPORT HANDLERS ==========

  const exportUsersToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Role', 'Status', 'Department', 'Designation', 'Joined'];
    const rows = users.map(u => [
      u.id,
      `"${u.name.replace(/"/g, '""')}"`,
      `"${u.email}"`,
      u.role,
      u.status,
      `"${u.department || ''}"`,
      `"${u.designation || ''}"`,
      u.createdAt
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addActivityLog('user', 'Admin exported user directory to CSV');
    showAlert('User directory exported to CSV', { title: 'Export Complete', type: 'success' });
  };

  const exportMessagesToTXT = () => {
    const txtContent = messages.map(m => 
      `From: ${m.name} <${m.email}>\nDate: ${new Date(m.createdAt).toLocaleString()}\nStatus: ${m.read ? 'Read' : 'Unread'}\nMessage:\n${m.message}\n${'='.repeat(40)}\n`
    ).join('\n');
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `messages_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addActivityLog('user', 'Admin exported contact messages to TXT');
    showAlert('Messages exported to TXT', { title: 'Export Complete', type: 'success' });
  };

  const exportActivityLogToTXT = () => {
    const txtContent = activityLog.map(l => 
      `[${new Date(l.timestamp).toLocaleString()}] [${l.type.toUpperCase()}] ${l.action}`
    ).join('\n');
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity_log_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showAlert('Activity log exported', { title: 'Export Complete', type: 'success' });
  };

  const exportAllWebsiteData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      sliders,
      announcements,
      feeStructure,
      admissionSettings,
      upcomingPrograms,
      teachers,
      departmentOptions,
      galleryCategories,
      gallery,
      galleryVideos,
      news,
      systemSettings
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aps_content_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addActivityLog('content', 'Admin exported full website content backup');
    showAlert('Complete website content exported to JSON', { title: 'Backup Created', type: 'success' });
  };

  // ========== LIGHTBOX HANDLERS ==========

  const openLightbox = (url: string) => {
    setLightboxImageUrl(url);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const openVideoLightbox = (url: string) => {
    setLightboxVideoUrl(url);
    setVideoLightboxOpen(true);
  };

  const closeVideoLightbox = () => {
    setVideoLightboxOpen(false);
  };

  // Active options
  const activeDepartments = departmentOptions.filter(d => d.active).map(d => d.name);
  const activeCategories = galleryCategories.filter(c => c.active).map(c => c.name);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Admin Dashboard
          </h2>
          <p className="text-sm text-muted-foreground">
            Welcome back, {user?.name || 'Admin'} ({user?.role?.replace('_', ' ') || 'admin'})
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingApprovals.length > 0 && (
            <Button 
              variant="outline" 
              className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
              onClick={() => setActiveTab('users')}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {pendingApprovals.length} Pending
            </Button>
          )}
          <Button variant="outline" onClick={loadAllData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent">
          <TabsTrigger value="overview" className="px-4 py-2">
            <Home className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="relative px-4 py-2">
            <Users className="h-4 w-4 mr-2" />
            Users
            {pendingApprovals.length > 0 && (
              <span className="ml-2 inline-flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5">
                {pendingApprovals.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="home" className="px-4 py-2">
            <Home className="h-4 w-4 mr-2" />
            Home
          </TabsTrigger>
          <TabsTrigger value="admissions" className="px-4 py-2">
            <UserPlus className="h-4 w-4 mr-2" />
            Admissions
          </TabsTrigger>
          <TabsTrigger value="fee" className="px-4 py-2">
            <DollarSign className="h-4 w-4 mr-2" />
            Fee
          </TabsTrigger>
          <TabsTrigger value="news" className="px-4 py-2">
            <Newspaper className="h-4 w-4 mr-2" />
            News
          </TabsTrigger>
          <TabsTrigger value="programs" className="px-4 py-2">
            <Calendar className="h-4 w-4 mr-2" />
            Programs
          </TabsTrigger>
          <TabsTrigger value="teachers" className="px-4 py-2">
            <GraduationCap className="h-4 w-4 mr-2" />
            Teachers
          </TabsTrigger>
          <TabsTrigger value="departments" className="px-4 py-2">
            <BookOpen className="h-4 w-4 mr-2" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="gallery" className="px-4 py-2">
            <ImageIcon className="h-4 w-4 mr-2" />
            Gallery
          </TabsTrigger>
          <TabsTrigger value="categories" className="px-4 py-2">
            <Filter className="h-4 w-4 mr-2" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="settings" className="px-4 py-2">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* ========== OVERVIEW TAB ========== */}
        <TabsContent value="overview" className="space-y-6">
          <AdminOverviewSection
            usersCount={users.length}
            pendingCount={pendingApprovals.length}
            unreadMessagesCount={messages.filter(m => !m.read && !m.archived).length}
            postsAndPollsCount={0}
            openQuickAction={openQuickAction}
            handleQuickActionClick={(action) => setOpenQuickAction(openQuickAction === action ? null : action)}
            setOpenQuickAction={setOpenQuickAction}
            unviewedActivityCount={activityLog.length}
            activityLog={activityLog}
            exportUsersToCSV={exportUsersToCSV}
            exportMessagesToTXT={exportMessagesToTXT}
            exportActivityLogToTXT={exportActivityLogToTXT}
            exportAllWebsiteData={exportAllWebsiteData}
            onGoToContent={() => setActiveTab('home')}
            onGoToSettings={() => setActiveTab('settings')}
          />
        </TabsContent>

        {/* ========== USERS TAB ========== */}
        <TabsContent value="users" className="space-y-6">
          <AdminUsersSection
            users={users}
            filteredUsers={filteredUsers}
            userSearchQuery={userSearchQuery}
            setUserSearchQuery={setUserSearchQuery}
            userFilter={userFilter}
            setUserFilter={setUserFilter}
            userRoleFilter={userRoleFilter}
            setUserRoleFilter={setUserRoleFilter}
            refreshing={refreshing}
            onRefresh={loadAllData}
            onApproveUser={handleApproveUser}
            onRejectUser={handleRejectUser}
            onUpdateUserRole={handleUpdateUserRole}
            onDeleteUser={handleDeleteUser}
          />
        </TabsContent>

        {/* ========== HOME TAB ========== */}
        <TabsContent value="home" className="space-y-6">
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
        </TabsContent>

        {/* ========== ADMISSIONS TAB ========== */}
        <TabsContent value="admissions" className="space-y-6">
          <ContentAdmissionsSection
            admissionSettings={admissionSettings}
            setAdmissionSettings={setAdmissionSettings}
            editingAdmission={editingAdmission}
            setEditingAdmission={setEditingAdmission}
            admissionForm={admissionForm}
            setAdmissionForm={setAdmissionForm}
            admissionStatus={getAdmissionStatus()}
            isAdmissionsExpired={isAdmissionsExpired}
            onExtendAdmissions={handleExtendAdmissions}
            onSaveAdmissions={handleSaveAdmissions}
            onRemoveForm={handleRemoveForm}
          />
        </TabsContent>

        {/* ========== FEE TAB ========== */}
        <TabsContent value="fee" className="space-y-6">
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
        </TabsContent>

        {/* ========== NEWS TAB ========== */}
        <TabsContent value="news" className="space-y-6">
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
        </TabsContent>

        {/* ========== PROGRAMS TAB ========== */}
        <TabsContent value="programs" className="space-y-6">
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
        </TabsContent>

        {/* ========== TEACHERS TAB ========== */}
        <TabsContent value="teachers" className="space-y-6">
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
        </TabsContent>

        {/* ========== DEPARTMENTS TAB ========== */}
        <TabsContent value="departments" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Department Options
            </h3>

            {/* Add New Department */}
            <div className="flex gap-2 mb-6">
              <Input
                placeholder="New Department Name"
                value={newDepartment.name || ''}
                onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                className="flex-1"
              />
              <Button onClick={handleAddDepartment}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Department
              </Button>
            </div>

            {/* Departments List */}
            <div className="space-y-2">
              {departmentOptions.map(dept => (
                <div key={dept.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  {editingDepartment === dept.id ? (
                    <div className="flex gap-2 flex-1">
                      <Input
                        value={newDepartment.name || dept.name}
                        onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                        className="flex-1"
                      />
                      <Button size="sm" onClick={() => handleUpdateDepartment(dept.id)}>
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingDepartment(null)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${dept.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className="font-medium text-sm text-foreground">{dept.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleToggleDepartmentActive(dept.id)}>
                          {dept.active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {
                          setEditingDepartment(dept.id);
                          setNewDepartment(dept);
                        }}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteDepartment(dept.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* ========== GALLERY TAB ========== */}
        <TabsContent value="gallery" className="space-y-6">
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
        </TabsContent>

        {/* ========== CATEGORIES TAB ========== */}
        <TabsContent value="categories" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Gallery Categories
            </h3>

            {/* Add New Category */}
            <div className="flex gap-2 mb-6">
              <Input
                placeholder="New Category Name"
                value={newCategory.name || ''}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="flex-1"
              />
              <Button onClick={handleAddCategory}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </div>

            {/* Categories List */}
            <div className="space-y-2">
              {galleryCategories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  {editingCategory === cat.id ? (
                    <div className="flex gap-2 flex-1">
                      <Input
                        value={newCategory.name || cat.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        className="flex-1"
                      />
                      <Button size="sm" onClick={() => handleUpdateCategory(cat.id)}>
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingCategory(null)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${cat.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className="font-medium text-sm text-foreground">{cat.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleToggleCategoryActive(cat.id)}>
                          {cat.active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {
                          setEditingCategory(cat.id);
                          setNewCategory(cat);
                        }}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteCategory(cat.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* ========== SETTINGS TAB ========== */}
        <TabsContent value="settings" className="space-y-6">
          <ContentSettingsSection
            systemSettings={systemSettings}
            setSystemSettings={setSystemSettings}
            onSaveSettings={handleSaveSettings}
            onResetSettings={handleResetSettings}
          />
        </TabsContent>
      </Tabs>

      {/* Lightbox Modals */}
      <ImageLightboxModal
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        imageUrl={lightboxImageUrl}
      />
      <VideoLightboxModal
        isOpen={videoLightboxOpen}
        onClose={closeVideoLightbox}
        videoUrl={lightboxVideoUrl}
      />
    </div>
  );
}
export default AdminDashboard;