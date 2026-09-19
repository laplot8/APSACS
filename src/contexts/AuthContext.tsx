import { createContext,useContext,useEffect,useState,ReactNode } from 'react';
import { api,ApiError,authStorage } from '@/lib/api';
export type UserRole='super_admin'|'admin'|'principal'|'head_of_department'|'teacher'|'student'|'alumni';
export interface User{id:string;email:string;name:string;role:UserRole;status:'pending'|'approved'|'rejected';batch?:string;profilePicture?:string;department?:string;designation?:string;createdAt?:string;updatedAt?:string;}
interface AuthContextType{user:User|null;isAdmin:boolean;isLoading:boolean;login:(email:string,password:string,rememberMe?:boolean)=>Promise<{success:boolean;message?:string;status?:string}>;signup:(name:string,email:string,password:string,dateOfBirth:string,securityQuestion:string,securityAnswer:string,batch?:string,role?:UserRole)=>Promise<{success:boolean;message:string}>;googleSignIn:()=>Promise<{success:boolean;message?:string}>;logout:()=>void;error:string|null;}
const AuthContext=createContext<AuthContextType|undefined>(undefined);
const normalizeUser=(u:any):User=>({...u,role:String(u.role).toLowerCase() as UserRole,status:String(u.status).toLowerCase() as User['status']});

export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null); const [error,setError]=useState<string|null>(null); const [isLoading,setIsLoading]=useState(true);
 useEffect(()=>{
  let cancelled=false;
  const hydrate=async()=>{
   const saved=authStorage.getUser();
   if(!saved||(!authStorage.getAccess()&&!authStorage.getRefresh())){if(!cancelled)setIsLoading(false);return;}
   try{const fresh=normalizeUser(await api<any>(`/users/${saved.id}`));if(!cancelled){setUser(fresh);authStorage.updateUser(fresh);}}
   catch{authStorage.clear();if(!cancelled)setUser(null);}
   finally{if(!cancelled)setIsLoading(false);}
  };
  void hydrate();
  return()=>{cancelled=true};
 },[]);
 const login=async(email:string,password:string,rememberMe=false)=>{setError(null);try{const data=await api<any>('/auth/login',{method:'POST',body:JSON.stringify({email,password})},false);const normalized=normalizeUser(data.user);authStorage.save({...data,user:normalized},rememberMe);if(rememberMe){authStorage.setRememberedEmail(email);}else{authStorage.clearRememberedEmail();}setUser(normalized);return{success:true};}catch(e){const err=e as ApiError;return{success:false,message:err.message,status:err.payload?.status};}};
 const signup=async(name:string,email:string,password:string,dateOfBirth:string,securityQuestion:string,securityAnswer:string,batch?:string,role:UserRole='student')=>{setError(null);try{await api('/auth/register',{method:'POST',body:JSON.stringify({name,email,password,dateOfBirth,securityQuestion,securityAnswer,batch,role})},false);return{success:true,message:'Registration successful! Your account is pending approval. You can sign in after administration approves it.'};}catch(e){return{success:false,message:(e as Error).message};}};
 const googleSignIn=async()=>({success:false,message:'Google Sign In is not enabled for this portal.'});
 const logout=()=>{const refreshToken=authStorage.getRefresh();if(refreshToken)void api('/auth/logout',{method:'POST',body:JSON.stringify({refreshToken})},false).catch(()=>undefined);authStorage.clear();setUser(null);};
 return <AuthContext.Provider value={{user,isAdmin:user?.role==='admin'||user?.role==='super_admin',isLoading,login,signup,googleSignIn,logout,error}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const context=useContext(AuthContext);if(!context)throw new Error('useAuth must be used within an AuthProvider');return context;}
