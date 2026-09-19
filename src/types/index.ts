export interface User {
  id: string;
  name: string;
  email: string;
  password: string;  // real project mein hash karna chahiye
  role: 'user' | 'admin';
  batch?: string;     // alumni ke liye
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  image?: string;
  likes: string[];     // user ids who liked
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[];     // user ids who voted
}