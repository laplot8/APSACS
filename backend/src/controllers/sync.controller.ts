import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

const asyncHandler=(fn:(req:AuthRequest,res:Response,next:NextFunction)=>Promise<void>)=>(req:AuthRequest,res:Response,next:NextFunction)=>void fn(req,res,next).catch(next);
const asArray=(v:any)=>Array.isArray(v)?v:[];
export const syncController={
 sync:asyncHandler(async(req,res)=>{
  const key=req.params.key; const value=req.body?.value;
  switch(key){
   case 'aps_home_content': { await prisma.homeContent.upsert({where:{id:'default'},update:{content:value??{}},create:{id:'default',content:value??{}}}); break; }
   case 'aps_teachers': await prisma.$transaction([prisma.teacher.deleteMany(),prisma.teacher.createMany({data:asArray(value).filter((x:any)=>x?.name&&x?.email).map((x:any)=>({id:x.id,name:x.name,designation:x.designation??'Teacher',department:x.department??'General',qualification:x.qualification??'',experience:Number(x.experience)||0,achievement:x.achievement||null,email:String(x.email).toLowerCase(),photo:x.photo||null,active:x.active!==false}))})]); break;
   case 'aps_gallery_videos': await prisma.$transaction([prisma.galleryVideo.deleteMany(),prisma.galleryVideo.createMany({data:asArray(value).filter((x:any)=>x?.title&&x?.videoUrl).map((x:any)=>({id:x.id,title:x.title,description:x.description||null,videoUrl:x.videoUrl,thumbnail:x.thumbnail||null,category:x.category||null,date:x.date||null,active:x.active!==false}))})]); break;
   case 'aps_home_sliders': await prisma.$transaction([prisma.homeSlider.deleteMany(),prisma.homeSlider.createMany({data:asArray(value).map((x:any)=>({id:x.id,title:x.title,subtitle:x.subtitle??'',cta:x.cta??'',ctaLink:x.ctaLink??'/',image:x.image??'',active:x.active!==false,order:Number(x.order)||0}))})]); break;
   case 'aps_announcements': await prisma.$transaction([prisma.announcement.deleteMany(),prisma.announcement.createMany({data:asArray(value).map((x:any)=>({id:x.id,text:x.text,active:x.active!==false}))})]); break;
   case 'aps_fee_structure': await prisma.$transaction([prisma.feeStructure.deleteMany(),prisma.feeStructure.createMany({data:asArray(value).map((x:any)=>({id:x.id,category:x.category??x.class??'',admissionFee:Number(x.admissionFee)||0,tuitionFee:Number(x.tuitionFee)||0,annualCharges:Number(x.annualCharges)||0,transportFee:x.transportFee==null?null:Number(x.transportFee),hostelFee:x.hostelFee==null?null:Number(x.hostelFee),total:Number(x.total)||0,active:x.active!==false}))})]); break;
   case 'aps_upcoming_programs': await prisma.$transaction([prisma.upcomingProgram.deleteMany(),prisma.upcomingProgram.createMany({data:asArray(value).map((x:any)=>({id:x.id,title:x.title,date:x.date,venue:x.venue,fullContent:x.fullContent,active:x.active!==false}))})]); break;
   case 'aps_gallery': await prisma.$transaction([prisma.galleryItem.deleteMany(),prisma.galleryItem.createMany({data:asArray(value).map((x:any)=>({id:x.id,title:x.title,description:x.description??'',imageUrl:x.imageUrl,category:x.category,date:x.date,uploadedBy:x.uploadedBy??'',active:x.active!==false}))})]); break;
   case 'aps_gallery_categories': await prisma.$transaction([prisma.galleryCategory.deleteMany(),prisma.galleryCategory.createMany({data:asArray(value).map((x:any)=>({id:x.id,name:x.name,active:x.active!==false})),skipDuplicates:true})]); break;
   case 'aps_department_options': await prisma.$transaction([prisma.department.deleteMany(),prisma.department.createMany({data:asArray(value).map((x:any)=>({id:x.id,name:x.name,active:x.active!==false})),skipDuplicates:true})]); break;
   case 'aps_news': await prisma.$transaction([prisma.newsItem.deleteMany(),...asArray(value).map((x:any)=>prisma.newsItem.create({data:{id:x.id,title:x.title,slug:String(x.slug||x.title).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||x.id,content:x.content,summary:x.summary??'',imageUrl:x.imageUrl,date:x.date?new Date(x.date):new Date(),category:x.category??'general',important:!!x.important,views:Number(x.views)||0,likes:Number(x.likes)||0,comments:Number(x.comments)||0,active:x.active!==false}}))]); break;
   case 'aps_admissions': {const x=value||{};await prisma.admissionSetting.upsert({where:{id:'default'},update:{admissionsOpen:!!x.admissionsOpen,academicYear:x.academicYear??'',startDate:new Date(x.startDate||Date.now()),endDate:new Date(x.endDate||Date.now()),classes:x.classes??[],contactInfo:x.contactInfo??{},instructions:x.instructions??[]},create:{id:'default',admissionsOpen:!!x.admissionsOpen,academicYear:x.academicYear??'',startDate:new Date(x.startDate||Date.now()),endDate:new Date(x.endDate||Date.now()),classes:x.classes??[],contactInfo:x.contactInfo??{},instructions:x.instructions??[]}});break;}
   case 'aps_admission_form': {const x=value||{};await prisma.admissionSetting.upsert({where:{id:'default'},update:{formUrl:x.formUrl||null,formName:x.formName||null,formUploadedAt:x.uploadedAt?new Date(x.uploadedAt):null},create:{id:'default',admissionsOpen:false,academicYear:'',startDate:new Date(),endDate:new Date(),classes:[],contactInfo:{},instructions:[],formUrl:x.formUrl||null,formName:x.formName||null,formUploadedAt:x.uploadedAt?new Date(x.uploadedAt):null}});break;}
   case 'aps_system_settings': {const x=value||{};await prisma.systemSetting.upsert({where:{id:'default'},update:x,create:{id:'default',siteName:x.siteName??'',siteDescription:x.siteDescription??'',logo:x.logo,favicon:x.favicon,contactEmail:x.contactEmail??'',contactPhone:x.contactPhone??'',address:x.address??'',primaryColor:x.primaryColor??'#2563eb',secondaryColor:x.secondaryColor??'#4f46e5',socialMedia:x.socialMedia??{},features:x.features??{},maintenance:x.maintenance??{enabled:false,message:''}}});break;}
   case 'aps_contact_messages': {for(const x of asArray(value)){if(!x?.id)continue;await prisma.contactMessage.updateMany({where:{id:x.id},data:{read:!!x.read,archived:!!x.archived}});}break;}
   case 'aps_admin_notifications': {for(const x of asArray(value)){if(!x?.id)continue;await prisma.notification.upsert({where:{id:x.id},update:{read:!!x.read,viewed:!!x.viewed},create:{id:x.id,type:String(x.type||'CONTENT').toUpperCase(),title:x.title||'',message:x.message||'',read:!!x.read,viewed:!!x.viewed,data:x.data||undefined,userId:req.user?.id}});}break;}
   case 'aps_all_users': {
    for(const x of asArray(value)){
      if(!x?.id) continue;
      const existing=await prisma.user.findUnique({where:{id:x.id},select:{role:true}});
      if(!existing) continue;
      const actorIsSuper=req.user?.role==='SUPER_ADMIN';
      if(existing.role==='SUPER_ADMIN'&&!actorIsSuper) continue;
      const requestedRole=x.role!==undefined?String(x.role).toUpperCase():undefined;
      if(requestedRole==='SUPER_ADMIN'&&!actorIsSuper) continue;
      await prisma.user.update({where:{id:x.id},data:{
        ...(x.name!==undefined&&{name:String(x.name).trim()}),
        ...(requestedRole!==undefined&&{role:requestedRole}),
        ...(x.status!==undefined&&{status:String(x.status).toUpperCase()}),
        ...(x.rejectionReason!==undefined&&{rejectionReason:x.rejectionReason||null}),
        ...(x.department!==undefined&&{department:x.department||null}),
        ...(x.designation!==undefined&&{designation:x.designation||null}),
        ...(x.phone!==undefined&&{phone:x.phone||null}),
        ...(x.address!==undefined&&{address:x.address||null})
      }});
    }
    break;
   }
   default: res.status(400).json({success:false,message:'This storage key is not server-persisted'}); return;
  }
  res.json({success:true});
 })
};
