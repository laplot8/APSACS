export interface LoginInput { email: string; password: string; }
export interface RegisterInput { name: string; email: string; password: string; dateOfBirth?: string; batch?: string; role?: string; securityQuestion?: string; securityAnswer?: string; }
export interface AuthResponse {
  user: { id:string; name:string; email:string; role:string; status:string; batch?:string|null; profilePicture?:string|null; };
  accessToken: string;
  refreshToken: string;
}
