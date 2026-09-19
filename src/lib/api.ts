function getNormalizedApiUrl(): string {
  const raw = (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:5000/api/v1').replace(/\/+$/, '');
  if (raw.endsWith('/api/v1')) {
    return raw;
  }
  return `${raw}/api/v1`;
}
const API_URL = getNormalizedApiUrl();
const ACCESS='aps_access_token'; const REFRESH='aps_refresh_token'; const USER='aps_auth_user'; const REMEMBER='aps_auth_remember'; const REMEMBERED_EMAIL='aps_remembered_email';

export type ApiEnvelope<T>={success:boolean;data:T;message?:string};
export class ApiError extends Error{status:number;payload:any;constructor(message:string,status:number,payload?:any){super(message);this.name='ApiError';this.status=status;this.payload=payload;}}
export const authStorage={
 getAccess:()=>authStorage.remember()?(localStorage.getItem(ACCESS)||sessionStorage.getItem(ACCESS)):sessionStorage.getItem(ACCESS),
 getRefresh:()=>authStorage.remember()?(localStorage.getItem(REFRESH)||sessionStorage.getItem(REFRESH)):sessionStorage.getItem(REFRESH),
 getUser:()=>{const raw=authStorage.remember()?(localStorage.getItem(USER)||sessionStorage.getItem(USER)):sessionStorage.getItem(USER);if(!raw)return null;try{return JSON.parse(raw)}catch{return null}},
 save(data:{user:any;accessToken:string;refreshToken:string},remember:boolean){
  const primary=remember?localStorage:sessionStorage;
  const secondary=remember?sessionStorage:localStorage;
  [ACCESS,REFRESH,USER].forEach(k=>secondary.removeItem(k));
  primary.setItem(ACCESS,data.accessToken);
  primary.setItem(REFRESH,data.refreshToken);
  primary.setItem(USER,JSON.stringify(data.user));
  localStorage.setItem(REMEMBER,String(remember));
 },
 updateUser(user:any){const target=authStorage.remember()?localStorage:sessionStorage;target.setItem(USER,JSON.stringify(user));},
 clear(){[localStorage,sessionStorage].forEach(s=>[ACCESS,REFRESH,USER].forEach(k=>s.removeItem(k)));localStorage.removeItem(REMEMBER);},
 remember:()=>localStorage.getItem(REMEMBER)==='true',
 getRememberedEmail:()=>localStorage.getItem(REMEMBERED_EMAIL)||'',
 setRememberedEmail:(email:string)=>localStorage.setItem(REMEMBERED_EMAIL,email),
 clearRememberedEmail:()=>localStorage.removeItem(REMEMBERED_EMAIL),
};
let refreshing:Promise<boolean>|null=null;
async function refreshAccess(){if(refreshing)return refreshing;refreshing=(async()=>{const refreshToken=authStorage.getRefresh();if(!refreshToken)return false;try{const r=await fetch(`${API_URL}/auth/refresh-token`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken})});if(!r.ok){authStorage.clear();return false;}const body=await r.json();authStorage.save(body.data,authStorage.remember());return true;}catch{return false;}finally{refreshing=null;}})();return refreshing;}
export async function api<T>(path:string,init:RequestInit={},retry=true):Promise<T>{
 const headers=new Headers(init.headers); if(!headers.has('Content-Type')&&!(init.body instanceof FormData))headers.set('Content-Type','application/json'); const token=authStorage.getAccess();if(token)headers.set('Authorization',`Bearer ${token}`);
 const cleanPath = path.startsWith('/') ? path : `/${path}`;
 let response:Response; try{response=await fetch(`${API_URL}${cleanPath}`,{...init,headers});}catch{throw new ApiError('Unable to reach the server. Please check your connection.',0);}
 if(response.status===401&&retry&&authStorage.getRefresh()&&await refreshAccess())return api<T>(cleanPath,init,false);
 const text=await response.text(); let payload:any={};try{payload=text?JSON.parse(text):{};}catch{payload={message:text};}
 if(!response.ok)throw new ApiError(payload.message||`Request failed (${response.status})`,response.status,payload);return payload.data as T;
}
export {API_URL};
