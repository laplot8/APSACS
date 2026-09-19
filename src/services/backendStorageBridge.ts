import { api, authStorage } from '@/lib/api';

const SYNC_KEYS = new Set([
  'aps_home_sliders','aps_announcements','aps_fee_structure','aps_upcoming_programs','aps_gallery','aps_gallery_categories',
  'aps_department_options','aps_news','aps_teachers','aps_gallery_videos','aps_home_content','aps_admissions','aps_admission_form','aps_system_settings','aps_all_users','aps_contact_messages','aps_admin_notifications'
]);

let installed=false;
let hydrating=false;
const writeCache=(key:string,value:unknown)=>{
  const oldValue=localStorage.getItem(key);
  const newValue=JSON.stringify(value);
  hydrating=true;
  try{localStorage.setItem(key,newValue);}finally{hydrating=false;}
  window.dispatchEvent(new StorageEvent('storage',{key,oldValue,newValue,storageArea:localStorage,url:window.location.href}));
};

async function hydratePublicContent(){
  if(authStorage.getAccess()){
    const adminContent:[string,string][]=[
      ['aps_home_sliders','/sliders/admin/all'],['aps_announcements','/announcements/admin/all'],['aps_fee_structure','/fee-structure/admin/all'],['aps_upcoming_programs','/programs/admin/all'],
      ['aps_gallery','/gallery/admin/all'],['aps_gallery_videos','/gallery/videos/admin/all'],['aps_gallery_categories','/categories/admin/all'],['aps_department_options','/departments/admin/all'],['aps_news','/news/admin/all'],['aps_teachers','/teachers/admin/all?limit=500']
    ];
    const commonContent:[string,string][]=[
      ['aps_home_content','/home-content'],['aps_admissions','/admissions'],['aps_system_settings','/settings'],['aps_admission_form','/sync/aps_admission_form']
    ];
    await Promise.all([
      ...adminContent.map(async([key,path])=>{try{const value=await api<any>(path,{},false);if(value!=null)writeCache(key,value);}catch{/* user may not be an administrator */}}),
      ...commonContent.map(async([key,path])=>{try{const value=await api<any>(path,{},false);if(value!=null)writeCache(key,value);}catch{/* preserve local cache */}})
    ]);
    try{const users=await api<any[]>('/users?limit=500',{},false);if(users!=null)writeCache('aps_all_users',users);}catch{/* admin only */}
    try{const messages=await api<any[]>('/messages',{},false);if(messages!=null)writeCache('aps_contact_messages',messages);}catch{/* admin only */}
    try{const notifications=await api<any[]>('/notifications',{},false);if(notifications!=null)writeCache('aps_admin_notifications',notifications);}catch{/* authenticated users */}
  } else {
    try {
      const bootstrap = await api<Record<string, any>>('/home-content/bootstrap', {}, false);
      if (bootstrap && typeof bootstrap === 'object') {
        Object.entries(bootstrap).forEach(([key, val]) => {
          if (val != null) writeCache(key, val);
        });
        return;
      }
    } catch {
      /* fallback to individual requests if bootstrap endpoint unavailable */
    }

    const publicContent:[string,string][]=[
      ['aps_home_content','/home-content'],['aps_home_sliders','/sliders'],['aps_announcements','/announcements'],['aps_fee_structure','/fee-structure'],['aps_upcoming_programs','/programs'],
      ['aps_gallery','/gallery'],['aps_gallery_videos','/gallery/videos'],['aps_gallery_categories','/categories'],['aps_department_options','/departments'],['aps_news','/news'],
      ['aps_admissions','/admissions'],['aps_system_settings','/settings'],['aps_teachers','/teachers?limit=200'],['aps_admission_form','/sync/aps_admission_form']
    ];
    await Promise.all(publicContent.map(async([key,path])=>{try{const value=await api<any>(path,{},false);if(value!=null)writeCache(key,value);}catch{/* preserve existing local cache */}}));
  }
}

export function installBackendStorageBridge(){
  if(installed||typeof window==='undefined')return; installed=true;
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key:string,value:string){
    original.call(this,key,value);
    if(this===window.localStorage&&!hydrating&&SYNC_KEYS.has(key)&&authStorage.getAccess()){
      let parsed:any; try{parsed=JSON.parse(value);}catch{return;}
      void api(`/sync/${encodeURIComponent(key)}`,{method:'PUT',body:JSON.stringify({value:parsed})}).catch(error=>{
        console.error(`Server sync failed for ${key}:`,error);
        window.dispatchEvent(new CustomEvent('aps:sync-error',{detail:{key,message:(error as Error).message}}));
      });
    }
  };
  void hydratePublicContent();
  window.addEventListener('focus',()=>void hydratePublicContent());
}
