export type UserRole = 'super_admin' | 'admin' | 'principal' | 'head_of_department' | 'teacher' | 'student' | 'alumni';

export interface HomeSlider {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaLink: string;
  image: string;
  active: boolean;
  order: number;
}

export interface Announcement {
  id: string;
  text: string;
  active: boolean;
}

export interface FeeStructure {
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

export interface AdmissionForm {
  formUrl: string;
  formName: string;
  hasForm: boolean;
  uploadedAt: string;
}

export interface UpcomingProgram {
  id: string;
  title: string;
  date: string;
  venue: string;
  fullContent: string;
  active: boolean;
}

export interface Teacher {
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

export interface DepartmentOption {
  id: string;
  name: string;
  active: boolean;
}

export interface GalleryCategory {
  id: string;
  name: string;
  active: boolean;
}

export interface GalleryImage {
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

export interface GalleryVideo {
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

export interface NewsItem {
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

export interface AdmissionSettings {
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

export interface SystemSettings {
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

export interface AppUser {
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

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
  archived: boolean;
}

export interface DashboardNotification {
  id: string;
  type: 'message' | 'approval' | 'content' | 'poll' | 'post';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  viewed: boolean;
  data?: any;
}

export interface HomePageContent {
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

export interface ActivityLogEntry {
  id: string;
  type: 'user' | 'content' | 'post';
  action: string;
  timestamp: string;
}

export type ContentMainView =
  | 'home'
  | 'fee'
  | 'teachers'
  | 'gallery'
  | 'news'
  | 'programs'
  | 'admissions'
  | 'settings';
