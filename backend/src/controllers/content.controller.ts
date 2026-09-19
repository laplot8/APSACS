import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { toSlug } from '../utils/slug.util';
import { AuthRequest } from '../middlewares/auth.middleware';

const num = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const bool = (value: unknown, fallback = true) => typeof value === 'boolean' ? value : fallback;

const asyncHandler = (fn: (req: any, res: Response, next: NextFunction) => Promise<void>) =>
  (req: any, res: Response, next: NextFunction) => void fn(req, res, next).catch(next);

export const contentController = {
  getPublicBootstrap: asyncHandler(async (_req, res) => {
    const [
      homeRecord,
      sliders,
      announcements,
      fees,
      programs,
      news,
      settings,
      admissionSettings,
      categories,
      departments
    ] = await Promise.all([
      prisma.homeContent.findUnique({ where: { id: 'default' } }),
      prisma.homeSlider.findMany({ where: { active: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
      prisma.announcement.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } }),
      prisma.feeStructure.findMany({ where: { active: true }, orderBy: { category: 'asc' } }),
      prisma.upcomingProgram.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } }),
      prisma.newsItem.findMany({ where: { active: true }, orderBy: { date: 'desc' }, take: 10 }),
      prisma.systemSetting.findUnique({ where: { id: 'default' } }),
      prisma.admissionSetting.findUnique({ where: { id: 'default' } }),
      prisma.galleryCategory.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
      prisma.department.findMany({ where: { active: true }, orderBy: { name: 'asc' } })
    ]);

    res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    res.json({
      success: true,
      data: {
        aps_home_content: homeRecord?.content ?? null,
        aps_home_sliders: sliders,
        aps_announcements: announcements,
        aps_fee_structure: fees,
        aps_upcoming_programs: programs,
        aps_news: news,
        aps_system_settings: settings,
        aps_admissions: admissionSettings,
        aps_gallery_categories: categories,
        aps_department_options: departments
      }
    });
  }),
  getHomeContent: asyncHandler(async (_req, res) => {
    const record = await prisma.homeContent.findUnique({ where: { id: 'default' } });
    res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
    res.json({ success: true, data: record?.content ?? null });
  }),
  updateHomeContent: asyncHandler(async (req, res) => {
    const data = await prisma.homeContent.upsert({ where: { id: 'default' }, update: { content: req.body }, create: { id: 'default', content: req.body } });
    res.json({ success: true, data: data.content });
  }),
  listSliders: asyncHandler(async (_req, res) => {
    const data = await prisma.homeSlider.findMany({ where:{active:true}, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
    res.json({ success: true, data });
  }),
  listAllSliders: asyncHandler(async (_req,res)=>{const data=await prisma.homeSlider.findMany({orderBy:[{order:'asc'},{createdAt:'asc'}]});res.json({success:true,data});}),
  createSlider: asyncHandler(async (req, res) => {
    const data = await prisma.homeSlider.create({ data: {
      title: req.body.title, subtitle: req.body.subtitle ?? '', cta: req.body.cta ?? '', ctaLink: req.body.ctaLink ?? '/',
      image: req.body.image ?? '', active: bool(req.body.active), order: num(req.body.order),
    }});
    res.status(201).json({ success: true, data });
  }),
  updateSlider: asyncHandler(async (req, res) => {
    const data = await prisma.homeSlider.update({ where: { id: req.params.id }, data: {
      ...(req.body.title !== undefined && { title: req.body.title }), ...(req.body.subtitle !== undefined && { subtitle: req.body.subtitle }),
      ...(req.body.cta !== undefined && { cta: req.body.cta }), ...(req.body.ctaLink !== undefined && { ctaLink: req.body.ctaLink }),
      ...(req.body.image !== undefined && { image: req.body.image }), ...(req.body.active !== undefined && { active: req.body.active }),
      ...(req.body.order !== undefined && { order: num(req.body.order) }),
    }});
    res.json({ success: true, data });
  }),
  deleteSlider: asyncHandler(async (req, res) => { await prisma.homeSlider.delete({ where: { id: req.params.id } }); res.json({ success: true }); }),

  listAnnouncements: asyncHandler(async (_req, res) => {
    const data = await prisma.announcement.findMany({ where:{active:true}, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data });
  }),
  listAllAnnouncements: asyncHandler(async (_req,res)=>{const data=await prisma.announcement.findMany({orderBy:{createdAt:'desc'}});res.json({success:true,data});}),
  createAnnouncement: asyncHandler(async (req, res) => {
    const data = await prisma.announcement.create({ data: { text: req.body.text, active: bool(req.body.active) } });
    res.status(201).json({ success: true, data });
  }),
  updateAnnouncement: asyncHandler(async (req, res) => {
    const data = await prisma.announcement.update({ where: { id: req.params.id }, data: {
      ...(req.body.text !== undefined && { text: req.body.text }), ...(req.body.active !== undefined && { active: req.body.active }),
    }});
    res.json({ success: true, data });
  }),
  deleteAnnouncement: asyncHandler(async (req, res) => { await prisma.announcement.delete({ where: { id: req.params.id } }); res.json({ success: true }); }),

  listFees: asyncHandler(async (_req, res) => {
    const data = await prisma.feeStructure.findMany({ where: { active: true }, orderBy: { category: 'asc' } });
    res.json({ success: true, data });
  }),
  listAllFees: asyncHandler(async (_req,res)=>{const data=await prisma.feeStructure.findMany({orderBy:{category:'asc'}});res.json({success:true,data});}),
  createFee: asyncHandler(async (req, res) => {
    const data = await prisma.feeStructure.create({ data: {
      category: req.body.category ?? req.body.class ?? req.body.className,
      admissionFee: num(req.body.admissionFee), tuitionFee: num(req.body.tuitionFee), annualCharges: num(req.body.annualCharges),
      transportFee: req.body.transportFee == null ? null : num(req.body.transportFee), hostelFee: req.body.hostelFee == null ? null : num(req.body.hostelFee),
      total: num(req.body.total), active: bool(req.body.active),
    }});
    res.status(201).json({ success: true, data });
  }),
  updateFee: asyncHandler(async (req, res) => {
    const data = await prisma.feeStructure.update({ where: { id: req.params.id }, data: {
      ...(req.body.category !== undefined && { category: req.body.category }), ...(req.body.class !== undefined && { category: req.body.class }),
      ...(req.body.admissionFee !== undefined && { admissionFee: num(req.body.admissionFee) }),
      ...(req.body.tuitionFee !== undefined && { tuitionFee: num(req.body.tuitionFee) }),
      ...(req.body.annualCharges !== undefined && { annualCharges: num(req.body.annualCharges) }),
      ...(req.body.transportFee !== undefined && { transportFee: req.body.transportFee == null ? null : num(req.body.transportFee) }),
      ...(req.body.hostelFee !== undefined && { hostelFee: req.body.hostelFee == null ? null : num(req.body.hostelFee) }),
      ...(req.body.total !== undefined && { total: num(req.body.total) }), ...(req.body.active !== undefined && { active: req.body.active }),
    }});
    res.json({ success: true, data });
  }),
  deleteFee: asyncHandler(async (req, res) => { await prisma.feeStructure.delete({ where: { id: req.params.id } }); res.json({ success: true }); }),

  listPrograms: asyncHandler(async (_req, res) => {
    const data = await prisma.upcomingProgram.findMany({ where:{active:true}, orderBy: { createdAt: 'desc' } }); res.json({ success: true, data });
  }),
  listAllPrograms: asyncHandler(async (_req,res)=>{const data=await prisma.upcomingProgram.findMany({orderBy:{createdAt:'desc'}});res.json({success:true,data});}),
  createProgram: asyncHandler(async (req, res) => {
    const data = await prisma.upcomingProgram.create({ data: { title: req.body.title, date: req.body.date, venue: req.body.venue, fullContent: req.body.fullContent, active: bool(req.body.active) } });
    res.status(201).json({ success: true, data });
  }),
  updateProgram: asyncHandler(async (req, res) => {
    const data = await prisma.upcomingProgram.update({ where: { id: req.params.id }, data: {
      ...(req.body.title !== undefined && { title: req.body.title }), ...(req.body.date !== undefined && { date: req.body.date }),
      ...(req.body.venue !== undefined && { venue: req.body.venue }), ...(req.body.fullContent !== undefined && { fullContent: req.body.fullContent }),
      ...(req.body.active !== undefined && { active: req.body.active }),
    }}); res.json({ success: true, data });
  }),
  deleteProgram: asyncHandler(async (req, res) => { await prisma.upcomingProgram.delete({ where: { id: req.params.id } }); res.json({ success: true }); }),

  listGallery: asyncHandler(async (req, res) => {
    const where: any = {};
    if (req.query.category) where.category = String(req.query.category);
    where.active = true;
    const data = await prisma.galleryItem.findMany({ where, orderBy: { createdAt: 'desc' } }); res.json({ success: true, data });
  }),
  listAllGallery: asyncHandler(async (_req,res)=>{const data=await prisma.galleryItem.findMany({orderBy:{createdAt:'desc'}});res.json({success:true,data});}),
  createGallery: asyncHandler(async (req, res) => {
    const data = await prisma.galleryItem.create({ data: {
      title: req.body.title, description: req.body.description ?? '', imageUrl: req.body.imageUrl, category: req.body.category,
      date: req.body.date ?? new Date().toISOString().slice(0, 10), uploadedBy: req.body.uploadedBy ?? req.user?.email ?? 'admin', active: bool(req.body.active),
    }}); res.status(201).json({ success: true, data });
  }),
  updateGallery: asyncHandler(async (req, res) => {
    const allowed = ['title','description','imageUrl','category','date','uploadedBy','active'];
    const dataInput: Record<string, unknown> = {}; for (const k of allowed) if (req.body[k] !== undefined) dataInput[k] = req.body[k];
    const data = await prisma.galleryItem.update({ where: { id: req.params.id }, data: dataInput }); res.json({ success: true, data });
  }),
  deleteGallery: asyncHandler(async (req, res) => { await prisma.galleryItem.delete({ where: { id: req.params.id } }); res.json({ success: true }); }),
  listGalleryVideos: asyncHandler(async (_req, res) => { const data = await prisma.galleryVideo.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } }); res.json({ success: true, data }); }),
  listAllGalleryVideos: asyncHandler(async (_req,res)=>{const data=await prisma.galleryVideo.findMany({orderBy:{createdAt:'desc'}});res.json({success:true,data});}),
  createGalleryVideo: asyncHandler(async (req, res) => { const data = await prisma.galleryVideo.create({ data: { title: req.body.title, description: req.body.description, videoUrl: req.body.videoUrl, thumbnail: req.body.thumbnail, category: req.body.category, date: req.body.date, active: bool(req.body.active) } }); res.status(201).json({ success: true, data }); }),
  updateGalleryVideo: asyncHandler(async (req, res) => { const allowed=['title','description','videoUrl','thumbnail','category','date','active']; const input:Record<string,unknown>={}; for(const k of allowed) if(req.body[k]!==undefined) input[k]=req.body[k]; const data=await prisma.galleryVideo.update({where:{id:req.params.id},data:input}); res.json({success:true,data}); }),
  deleteGalleryVideo: asyncHandler(async (req, res) => { await prisma.galleryVideo.delete({ where:{id:req.params.id} }); res.json({success:true}); }),

  listNews: asyncHandler(async (req, res) => {
    const data = await prisma.newsItem.findMany({ where:{active:true}, orderBy: { date: 'desc' } }); res.json({ success: true, data });
  }),
  listAllNews: asyncHandler(async (_req,res)=>{const data=await prisma.newsItem.findMany({orderBy:{date:'desc'}});res.json({success:true,data});}),
  getNews: asyncHandler(async (req, res) => {
    const data = await prisma.newsItem.findFirst({ where: { OR: [{ id: req.params.idOrSlug }, { slug: req.params.idOrSlug }] } });
    if (!data) { res.status(404).json({ success:false, message:'News item not found' }); return; }
    await prisma.newsItem.update({ where:{id:data.id}, data:{views:{increment:1}} });
    res.json({ success:true, data });
  }),
  createNews: asyncHandler(async (req, res) => {
    const base = toSlug(req.body.slug ?? req.body.title); let slug = base; let suffix = 2;
    while (await prisma.newsItem.findUnique({ where: { slug } })) slug = `${base}-${suffix++}`;
    const data = await prisma.newsItem.create({ data: {
      title:req.body.title, slug, content:req.body.content, summary:req.body.summary ?? '', imageUrl:req.body.imageUrl,
      date:req.body.date ? new Date(req.body.date) : new Date(), category:req.body.category ?? 'general', important:bool(req.body.important,false),
      active:bool(req.body.active), seoTitle:req.body.seoTitle, seoDescription:req.body.seoDescription, socialImage:req.body.socialImage,
      canonicalOverride:req.body.canonicalOverride, noindex:bool(req.body.noindex,false),
    }}); res.status(201).json({success:true,data});
  }),
  updateNews: asyncHandler(async (req, res) => {
    const input:any={}; const direct=['title','content','summary','imageUrl','category','important','active','seoTitle','seoDescription','socialImage','canonicalOverride','noindex'];
    for(const k of direct) if(req.body[k]!==undefined) input[k]=req.body[k];
    if(req.body.date!==undefined) input.date=new Date(req.body.date);
    if(req.body.slug!==undefined) input.slug=toSlug(req.body.slug);
    const data=await prisma.newsItem.update({where:{id:req.params.id},data:input}); res.json({success:true,data});
  }),
  deleteNews: asyncHandler(async (req, res) => { await prisma.newsItem.delete({where:{id:req.params.id}}); res.json({success:true}); }),

  getAdmissionSettings: asyncHandler(async (_req, res) => { const data=await prisma.admissionSetting.findUnique({where:{id:'default'}}); res.json({success:true,data}); }),
  updateAdmissionSettings: asyncHandler(async (req, res) => {
    const body=req.body; const data=await prisma.admissionSetting.upsert({ where:{id:'default'}, update:{
      ...(body.admissionsOpen!==undefined&&{admissionsOpen:body.admissionsOpen}), ...(body.academicYear!==undefined&&{academicYear:body.academicYear}),
      ...(body.startDate!==undefined&&{startDate:new Date(body.startDate)}), ...(body.endDate!==undefined&&{endDate:new Date(body.endDate)}),
      ...(body.originalEndDate!==undefined&&{originalEndDate:body.originalEndDate?new Date(body.originalEndDate):null}), ...(body.extended!==undefined&&{extended:!!body.extended}),
      ...(body.classes!==undefined&&{classes:body.classes}), ...(body.contactInfo!==undefined&&{contactInfo:body.contactInfo}),
      ...(body.instructions!==undefined&&{instructions:body.instructions}), ...(body.formUrl!==undefined&&{formUrl:body.formUrl}),
      ...(body.formName!==undefined&&{formName:body.formName}), ...(body.formUploadedAt!==undefined&&{formUploadedAt:body.formUploadedAt?new Date(body.formUploadedAt):null}),
    }, create:{ id:'default', admissionsOpen:body.admissionsOpen??false, academicYear:body.academicYear??'', startDate:new Date(body.startDate??Date.now()), endDate:new Date(body.endDate??Date.now()), classes:body.classes??[], contactInfo:body.contactInfo??{}, instructions:body.instructions??[], originalEndDate:body.originalEndDate?new Date(body.originalEndDate):null, extended:!!body.extended, formUrl:body.formUrl, formName:body.formName } }); res.json({success:true,data});
  }),
  createAdmissionApplication: asyncHandler(async (req, res) => {
    const data=await prisma.admissionApplication.create({data:{applicantName:req.body.applicantName??req.body.name, fatherName:req.body.fatherName, email:req.body.email, phone:req.body.phone, classApplied:req.body.classApplied??req.body.class, dateOfBirth:req.body.dateOfBirth?new Date(req.body.dateOfBirth):null, address:req.body.address, notes:req.body.notes}}); res.status(201).json({success:true,data});
  }),
  listAdmissionApplications: asyncHandler(async (req, res) => { const where=req.query.status?{status:String(req.query.status).toUpperCase()}:{}; const data=await prisma.admissionApplication.findMany({where,orderBy:{createdAt:'desc'}}); res.json({success:true,data}); }),
  updateAdmissionApplication: asyncHandler(async (req, res) => { const data=await prisma.admissionApplication.update({where:{id:req.params.id},data:{...(req.body.status!==undefined&&{status:String(req.body.status).toUpperCase()}),...(req.body.notes!==undefined&&{notes:req.body.notes})}}); res.json({success:true,data}); }),

  listDepartments: asyncHandler(async (_req, res) => { const data=await prisma.department.findMany({where:{active:true},orderBy:{name:'asc'}}); res.json({success:true,data}); }),
  listAllDepartments: asyncHandler(async (_req,res)=>{const data=await prisma.department.findMany({orderBy:{name:'asc'}});res.json({success:true,data});}),
  createDepartment: asyncHandler(async (req,res)=>{const data=await prisma.department.create({data:{name:req.body.name,active:bool(req.body.active)}});res.status(201).json({success:true,data});}),
  updateDepartment: asyncHandler(async (req,res)=>{const data=await prisma.department.update({where:{id:req.params.id},data:{...(req.body.name!==undefined&&{name:req.body.name}),...(req.body.active!==undefined&&{active:req.body.active})}});res.json({success:true,data});}),
  deleteDepartment: asyncHandler(async(req,res)=>{await prisma.department.delete({where:{id:req.params.id}});res.json({success:true});}),

  listCategories: asyncHandler(async (_req,res)=>{const data=await prisma.galleryCategory.findMany({where:{active:true},orderBy:{name:'asc'}});res.json({success:true,data});}),
  listAllCategories: asyncHandler(async (_req,res)=>{const data=await prisma.galleryCategory.findMany({orderBy:{name:'asc'}});res.json({success:true,data});}),
  createCategory: asyncHandler(async(req,res)=>{const data=await prisma.galleryCategory.create({data:{name:req.body.name,active:bool(req.body.active)}});res.status(201).json({success:true,data});}),
  updateCategory: asyncHandler(async(req,res)=>{const data=await prisma.galleryCategory.update({where:{id:req.params.id},data:{...(req.body.name!==undefined&&{name:req.body.name}),...(req.body.active!==undefined&&{active:req.body.active})}});res.json({success:true,data});}),
  deleteCategory: asyncHandler(async(req,res)=>{await prisma.galleryCategory.delete({where:{id:req.params.id}});res.json({success:true});}),

  getSettings: asyncHandler(async(_req,res)=>{const data=await prisma.systemSetting.findUnique({where:{id:'default'}});res.json({success:true,data});}),
  updateSettings: asyncHandler(async(req,res)=>{const b=req.body;const data=await prisma.systemSetting.upsert({where:{id:'default'},update:b,create:{id:'default',siteName:b.siteName??'APS Community',siteDescription:b.siteDescription??'',logo:b.logo,favicon:b.favicon,contactEmail:b.contactEmail??'',contactPhone:b.contactPhone??'',address:b.address??'',primaryColor:b.primaryColor??'#2563eb',secondaryColor:b.secondaryColor??'#4f46e5',socialMedia:b.socialMedia??{},features:b.features??{},maintenance:b.maintenance??{enabled:false,message:''}}});res.json({success:true,data});}),

  createMessage: asyncHandler(async(req,res)=>{const data=await prisma.contactMessage.create({data:{name:req.body.name,email:req.body.email,phone:req.body.phone,subject:req.body.subject,message:req.body.message}});res.status(201).json({success:true,message:'Message received successfully',data:{id:data.id,createdAt:data.createdAt}});}),
  listMessages: asyncHandler(async(req,res)=>{const where:any={};if(req.query.archived!==undefined) where.archived=req.query.archived==='true';const data=await prisma.contactMessage.findMany({where,orderBy:{createdAt:'desc'}});res.json({success:true,data});}),
  updateMessage: asyncHandler(async(req,res)=>{const data=await prisma.contactMessage.update({where:{id:req.params.id},data:{...(req.body.read!==undefined&&{read:req.body.read}),...(req.body.archived!==undefined&&{archived:req.body.archived})}});res.json({success:true,data});}),
  deleteMessage: asyncHandler(async(req,res)=>{await prisma.contactMessage.delete({where:{id:req.params.id}});res.json({success:true});}),
};
