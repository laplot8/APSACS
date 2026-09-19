// src/types/admin.types.ts

// User Roles
export type UserRole = 
  | 'super_admin'      // Full access - Can approve/ reject admins
  | 'admin'            // Can manage content but can't approve new admins
  | 'principal'        // Can see everything, limited editing
  | 'head_of_department' // Can manage department content
  | 'teacher'          // Can post in alumni feed, view students
  | 'student'          // Limited access
  | 'alumni';          // Can post in alumni feed

export interface User {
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
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: 'users' | 'content' | 'settings' | 'posts' | 'gallery' | 'news';
  action: 'create' | 'read' | 'update' | 'delete' | 'approve';
}

// Content Types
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
  announcements: Announcement[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  important: boolean;
}

export interface FeeStructure {
  id: string;
  class: string;
  admissionFee: number;
  tuitionFee: number;
  annualCharges: number;
  transportFee?: number;
  hostelFee?: number;
  total: number;
}

export interface Teacher {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualifications: string[];
  experience: number;
  photo: string;
  bio: string;
  email: string;
  joinDate: string;
  status: 'active' | 'inactive';
}

export interface GalleryImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  date: string;
  uploadedBy: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  summary: string;
  imageUrl?: string;
  date: string;
  category: 'academic' | 'sports' | 'cultural' | 'achievement' | 'general';
  important: boolean;
  views: number;
}

export interface AdmissionSettings {
  admissionsOpen: boolean;
  academicYear: string;
  startDate: string;
  endDate: string;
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