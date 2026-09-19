import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/bcrypt.util';
const prisma=new PrismaClient();

async function main(){
  const adminEmail=process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword=process.env.SEED_ADMIN_PASSWORD;
  if(adminEmail&&adminPassword){
    await prisma.user.upsert({where:{email:adminEmail},update:{role:'SUPER_ADMIN',status:'APPROVED'},create:{name:process.env.SEED_ADMIN_NAME||'System Administrator',email:adminEmail,password:await hashPassword(adminPassword),role:'SUPER_ADMIN',status:'APPROVED'}});
  }
  const departments=['Science','Arts','Commerce','Computer Science','Mathematics','Languages','Islamiat','Physical Education','Other'];
  for(const name of departments) await prisma.department.upsert({where:{name},update:{active:true},create:{name,active:true}});
  const categories=['Events','Sports','Classrooms','Campus','Other'];
  for(const name of categories) await prisma.galleryCategory.upsert({where:{name},update:{active:true},create:{name,active:true}});
  await prisma.systemSetting.upsert({where:{id:'default'},update:{},create:{id:'default',siteName:'APS&C Garrison Academy Kharian',siteDescription:'APS&C Garrison Academy Kharian',logo:'/assets/apsacs-logo.jpg',favicon:'/favicon.ico',contactEmail:'info@aps.edu.pk',contactPhone:'+92 53 9240263',address:'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',primaryColor:'#2563eb',secondaryColor:'#4f46e5',socialMedia:{},features:{enableAlumniFeed:true,enablePolls:true,enableGallery:true,enableNews:true,enableContactForm:true},maintenance:{enabled:false,message:'Site under maintenance'}}});
  const sliders=[
    {title:'Welcome to APS School & College',subtitle:'Shaping minds, building character, and preparing students for a bright future.',cta:'Explore More',ctaLink:'/about',image:'/slider-1.jpg',order:1},
    {title:'Excellence in Education',subtitle:'Providing quality education under the APSACS system since 1978.',cta:'Learn More',ctaLink:'/about',image:'/slider-2.jpg',order:2},
    {title:'Admissions Open 2025-26',subtitle:'Join our family of scholars and achievers. Apply today!',cta:'Apply Now',ctaLink:'/admissions',image:'/slider-3.jpg',order:3},
  ];
  if(await prisma.homeSlider.count()===0) await prisma.homeSlider.createMany({data:sliders});
  const anns=['Sports Gala 2025 scheduled for March 10 at APS Sports Ground','Parent-Teacher Meeting on March 15 — All parents are invited','Summer Vacations from June 1 to August 15','Annual Result Day on June 30 at the Auditorium'];
  if(await prisma.announcement.count()===0) await prisma.announcement.createMany({data:anns.map(text=>({text,active:true}))});
  if(await prisma.feeStructure.count()===0) await prisma.feeStructure.createMany({data:[{category:'Play Group',admissionFee:5000,tuitionFee:3000,annualCharges:2000,total:10000},{category:'Nursery',admissionFee:5000,tuitionFee:3200,annualCharges:2000,total:10200},{category:'Kindergarten',admissionFee:6000,tuitionFee:3500,annualCharges:2500,total:12000}]});
  await prisma.admissionSetting.upsert({where:{id:'default'},update:{},create:{id:'default',admissionsOpen:true,academicYear:'2025-2026',startDate:new Date('2024-03-01'),endDate:new Date('2024-04-30'),classes:[{name:'Play Group',seats:50,fee:10000,requirements:['Birth Certificate','B-Form']}],contactInfo:{phone:'+92 53 9240263',email:'info@aps.edu.pk',address:'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan'},instructions:['Fill the form carefully','Upload required documents','Pay fee using the available school process']}});
  if(await prisma.upcomingProgram.count()===0) await prisma.upcomingProgram.createMany({data:[{title:'Science Exhibition',date:'April 5, 2025',venue:'Science Lab',fullContent:'The annual Science Exhibition will showcase innovative projects by students from classes 6-10.',active:true},{title:'Annual Sports Week',date:'April 10-15, 2025',venue:'Sports Ground',fullContent:'Sports Week will feature competitions in cricket, football, athletics, badminton, and table tennis.',active:true},{title:'Prize Distribution Ceremony',date:'April 20, 2025',venue:'Main Hall',fullContent:'Annual Prize Distribution Ceremony to honor academic achievers, sports champions, and extracurricular winners.',active:true}]});
  console.info('Seed completed');
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
