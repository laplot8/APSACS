import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth.middleware';

const asyncHandler = (fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>) =>
  (req: AuthRequest, res: Response, next: NextFunction) => void fn(req, res, next).catch(next);

const postInclude = {
  author: { select: { id:true, name:true, role:true, profilePicture:true } },
  likes: { select: { userId:true } },
  comments: { include: { author: { select: { id:true, name:true, role:true } } }, orderBy: { createdAt:'asc' as const } },
};

const serializePost = (post: any) => ({
  ...post,
  userId: post.authorId,
  userName: post.author?.name ?? '',
  userRole: String(post.author?.role ?? 'STUDENT').toLowerCase(),
  likes: post.likes?.map((like:any)=>like.userId) ?? [],
  comments: post.comments?.map((comment:any)=>({ ...comment, userId:comment.authorId, userName:comment.author?.name ?? '' })) ?? [],
});

export const communityController = {
  listPosts: asyncHandler(async (_req,res)=>{
    const posts=await prisma.post.findMany({include:postInclude,orderBy:{createdAt:'desc'}});
    res.json({success:true,data:posts.map(serializePost)});
  }),
  createPost: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const post=await prisma.post.create({data:{content:req.body.content,image:req.body.image,videoUrl:req.body.videoUrl,authorId:req.user.id},include:postInclude});
    res.status(201).json({success:true,data:serializePost(post)});
  }),
  updatePost: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const existing=await prisma.post.findUnique({where:{id:req.params.id}});
    if(!existing){res.status(404).json({success:false,message:'Post not found'});return;}
    const elevated=['SUPER_ADMIN','ADMIN'].includes(req.user.role);
    if(existing.authorId!==req.user.id&&!elevated){res.status(403).json({success:false,message:'Forbidden'});return;}
    const post=await prisma.post.update({where:{id:req.params.id},data:{...(req.body.content!==undefined&&{content:req.body.content}),...(req.body.image!==undefined&&{image:req.body.image}),...(req.body.videoUrl!==undefined&&{videoUrl:req.body.videoUrl})},include:postInclude});
    res.json({success:true,data:serializePost(post)});
  }),
  deletePost: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const existing=await prisma.post.findUnique({where:{id:req.params.id}});
    if(!existing){res.status(404).json({success:false,message:'Post not found'});return;}
    if(existing.authorId!==req.user.id&&!['SUPER_ADMIN','ADMIN'].includes(req.user.role)){res.status(403).json({success:false,message:'Forbidden'});return;}
    await prisma.post.delete({where:{id:req.params.id}});res.json({success:true});
  }),
  toggleLike: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const where={postId_userId:{postId:req.params.id,userId:req.user.id}};
    const existing=await prisma.postLike.findUnique({where});
    if(existing) await prisma.postLike.delete({where}); else await prisma.postLike.create({data:{postId:req.params.id,userId:req.user.id}});
    const likes=await prisma.postLike.findMany({where:{postId:req.params.id},select:{userId:true}});
    res.json({success:true,data:{liked:!existing,likes:likes.map(x=>x.userId)}});
  }),
  addComment: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const comment=await prisma.comment.create({data:{content:req.body.content,postId:req.params.id,authorId:req.user.id},include:{author:{select:{name:true}}}});
    res.status(201).json({success:true,data:{...comment,userId:comment.authorId,userName:comment.author.name}});
  }),
  deleteComment: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const existing=await prisma.comment.findUnique({where:{id:req.params.commentId}});
    if(!existing){res.status(404).json({success:false,message:'Comment not found'});return;}
    if(existing.authorId!==req.user.id&&!['SUPER_ADMIN','ADMIN'].includes(req.user.role)){res.status(403).json({success:false,message:'Forbidden'});return;}
    await prisma.comment.delete({where:{id:existing.id}});res.json({success:true});
  }),

  listPolls: asyncHandler(async(_req,res)=>{
    const polls=await prisma.poll.findMany({include:{options:{include:{votes:{select:{userId:true}}},orderBy:{order:'asc'}}},orderBy:{createdAt:'desc'}});
    res.json({success:true,data:polls.map((p:any)=>({...p,createdBy:p.createdById,options:p.options.map((o:any)=>({...o,votes:o.votes.map((v:any)=>v.userId)}))}))});
  }),
  createPoll: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    if(!Array.isArray(req.body.options)||req.body.options.length<2){res.status(400).json({success:false,message:'At least two poll options are required'});return;}
    const creator=await prisma.user.findUnique({where:{id:req.user.id},select:{name:true}});
    const poll=await prisma.poll.create({data:{question:req.body.question,createdById:req.user.id,createdByName:creator?.name ?? req.user.email,active:req.body.active!==false,expiresAt:req.body.expiresAt?new Date(req.body.expiresAt):null,options:{create:req.body.options.map((option:any,index:number)=>({text:typeof option==='string'?option:option.text,order:index}))}},include:{options:true}});
    res.status(201).json({success:true,data:poll});
  }),
  votePoll: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    const poll=await prisma.poll.findUnique({where:{id:req.params.id}});
    if(!poll||!poll.active||(poll.expiresAt&&poll.expiresAt<new Date())){res.status(400).json({success:false,message:'Poll is not available'});return;}
    const option=await prisma.pollOption.findFirst({where:{id:req.body.optionId,pollId:poll.id}});
    if(!option){res.status(400).json({success:false,message:'Invalid poll option'});return;}
    const vote=await prisma.pollVote.upsert({where:{pollId_userId:{pollId:poll.id,userId:req.user.id}},update:{optionId:option.id},create:{pollId:poll.id,optionId:option.id,userId:req.user.id}});
    res.json({success:true,data:vote});
  }),
  removeVote: asyncHandler(async(req,res)=>{
    if(!req.user){res.status(401).json({success:false,message:'Unauthorized'});return;}
    await prisma.pollVote.deleteMany({where:{pollId:req.params.id,userId:req.user.id}});
    res.json({success:true});
  }),
  setPollStatus: asyncHandler(async(req,res)=>{
    if(typeof req.body.active !== 'boolean'){res.status(400).json({success:false,message:'active must be a boolean'});return;}
    const data=await prisma.poll.update({where:{id:req.params.id},data:{active:req.body.active}});
    res.json({success:true,data});
  }),
  deletePoll: asyncHandler(async(req,res)=>{await prisma.poll.delete({where:{id:req.params.id}});res.json({success:true});}),
};
