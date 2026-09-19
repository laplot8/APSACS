import crypto from 'crypto';
import { prisma } from '../config/database';
import { hashPassword, comparePassword } from '../utils/bcrypt.util';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, tokenExpiry, TokenPayload } from '../utils/jwt.util';
import { RegisterInput, LoginInput, AuthResponse } from '../types/auth.types';
import { ERROR_MESSAGES, ROLES, USER_STATUS } from '../utils/constants.util';

const sha256=(value:string)=>crypto.createHash('sha256').update(value).digest('hex');
const publicUser=(u:any)=>({id:u.id,name:u.name,email:u.email,role:u.role,status:u.status,batch:u.batch,profilePicture:u.profilePicture});

export class AuthService {
  private async createTokenPair(user:any):Promise<AuthResponse>{
    const sessionId=crypto.randomUUID();
    const payload:TokenPayload={userId:user.id,email:user.email,role:user.role};
    const accessToken=generateAccessToken(payload);
    const refreshToken=generateRefreshToken({...payload,sessionId});
    await prisma.refreshSession.create({data:{id:sessionId,userId:user.id,tokenHash:sha256(refreshToken),expiresAt:tokenExpiry(refreshToken)}});
    return {user:publicUser(user),accessToken,refreshToken};
  }

  async register(data:RegisterInput):Promise<{user:ReturnType<typeof publicUser>}>{
    const email=data.email.trim().toLowerCase();
    if(await prisma.user.findUnique({where:{email}})) throw new Error(ERROR_MESSAGES.EMAIL_EXISTS);
    const requestedRole=String(data.role??'').toUpperCase();
    const role=requestedRole===ROLES.ALUMNI||data.batch?ROLES.ALUMNI:ROLES.STUDENT;
    const user=await prisma.user.create({data:{name:data.name.trim(),email,password:await hashPassword(data.password),role,status:USER_STATUS.PENDING,dateOfBirth:data.dateOfBirth?new Date(data.dateOfBirth):null,batch:data.batch?.trim()||null,securityQuestion:data.securityQuestion?.trim()||null,securityAnswer:data.securityAnswer?await hashPassword(data.securityAnswer.trim().toLowerCase()):null}});
    const admins=await prisma.user.findMany({where:{role:{in:[ROLES.ADMIN,ROLES.SUPER_ADMIN]},status:USER_STATUS.APPROVED},select:{id:true}});
    if(admins.length) await prisma.notification.createMany({data:admins.map(a=>({type:'APPROVAL',title:'New User Registration',message:`${user.name} (${user.email}) is waiting for approval`,userId:a.id,data:{userId:user.id}}))});
    return {user:publicUser(user)};
  }

  async googleSignIn(credential:string){
    const clientId=process.env.GOOGLE_CLIENT_ID?.trim();
    if(!clientId) throw new Error('Google Sign In is not configured');
    const response=await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if(!response.ok) throw new Error('Invalid Google credential');
    const profile:any=await response.json();
    if(profile.aud!==clientId||profile.email_verified!=='true'||!profile.email) throw new Error('Google credential could not be verified');
    const email=String(profile.email).toLowerCase();
    let user=await prisma.user.findUnique({where:{email}});
    if(!user){
      user=await prisma.user.create({data:{name:profile.name||email.split('@')[0],email,password:await hashPassword(crypto.randomBytes(32).toString('hex')),role:ROLES.ALUMNI,status:USER_STATUS.PENDING,profilePicture:profile.picture||null}});
      const admins=await prisma.user.findMany({where:{role:{in:[ROLES.ADMIN,ROLES.SUPER_ADMIN]},status:USER_STATUS.APPROVED},select:{id:true}});
      if(admins.length) await prisma.notification.createMany({data:admins.map(a=>({type:'APPROVAL',title:'New Google Registration',message:`${user!.name} (${user!.email}) is waiting for approval`,userId:a.id,data:{userId:user!.id}}))});
    }
    if(user.status===USER_STATUS.PENDING) return {pending:true,user:publicUser(user)};
    if(user.status===USER_STATUS.REJECTED) throw new Error(user.rejectionReason||ERROR_MESSAGES.ACCOUNT_REJECTED);
    return this.createTokenPair(user);
  }

  async login(data:LoginInput):Promise<AuthResponse>{
    const user=await prisma.user.findUnique({where:{email:data.email.trim().toLowerCase()}});
    if(!user||!(await comparePassword(data.password,user.password))) throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
    if(user.status===USER_STATUS.PENDING) throw new Error(ERROR_MESSAGES.PENDING_APPROVAL);
    if(user.status===USER_STATUS.REJECTED) throw new Error(user.rejectionReason||ERROR_MESSAGES.ACCOUNT_REJECTED);
    return this.createTokenPair(user);
  }

  async refreshToken(raw:string):Promise<AuthResponse>{
    const payload=verifyRefreshToken(raw);
    if(!payload.sessionId) throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    const session=await prisma.refreshSession.findUnique({where:{id:payload.sessionId},include:{user:true}});
    const tokenHash=sha256(raw);
    if(!session||session.expiresAt<=new Date()||session.tokenHash!==tokenHash) throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    if(session.revokedAt){
      // A previously rotated token being reused is treated as possible token theft.
      await prisma.refreshSession.updateMany({where:{userId:session.userId,revokedAt:null},data:{revokedAt:new Date()}});
      throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    }
    const user=session.user;
    if(user.status!==USER_STATUS.APPROVED&&user.role!==ROLES.SUPER_ADMIN) throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    const rotation=await prisma.refreshSession.updateMany({where:{id:session.id,tokenHash,revokedAt:null},data:{revokedAt:new Date(),lastUsedAt:new Date()}});
    if(rotation.count!==1){
      await prisma.refreshSession.updateMany({where:{userId:user.id,revokedAt:null},data:{revokedAt:new Date()}});
      throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    }
    return this.createTokenPair(user);
  }

  async logout(raw?:string):Promise<void>{
    if(!raw) return;
    try{const payload=verifyRefreshToken(raw); if(payload.sessionId) await prisma.refreshSession.updateMany({where:{id:payload.sessionId,tokenHash:sha256(raw),revokedAt:null},data:{revokedAt:new Date()}});}catch{/* idempotent logout */}
  }

  async logoutAll(userId:string):Promise<void>{await prisma.refreshSession.updateMany({where:{userId,revokedAt:null},data:{revokedAt:new Date()}});}

  async verifyForgotPassword(email:string,dateOfBirth?:string){
    const user=await prisma.user.findFirst({where:{email:email.trim().toLowerCase(),...(dateOfBirth?{dateOfBirth:new Date(dateOfBirth)}:{})}});
    if(!user||!user.securityQuestion||!user.securityAnswer) throw new Error('No matching recoverable account found');
    await prisma.passwordResetChallenge.deleteMany({where:{userId:user.id,usedAt:null}});
    const challengeToken=crypto.randomBytes(32).toString('hex');
    await prisma.passwordResetChallenge.create({data:{userId:user.id,challengeHash:sha256(challengeToken),expiresAt:new Date(Date.now()+15*60*1000)}});
    return {securityQuestion:user.securityQuestion,challengeToken};
  }

  async verifySecurityAnswer(challengeToken:string,answer:string,dateOfBirth?:string){
    const challenge=await prisma.passwordResetChallenge.findUnique({where:{challengeHash:sha256(challengeToken)},include:{user:true}});
    if(!challenge||challenge.usedAt||challenge.expiresAt<=new Date()||challenge.attemptCount>=5) throw new Error('Password recovery session expired');
    if(dateOfBirth){const expected=challenge.user.dateOfBirth?.toISOString().slice(0,10);if(expected!==dateOfBirth){await prisma.passwordResetChallenge.update({where:{id:challenge.id},data:{attemptCount:{increment:1}}});throw new Error('Date of birth does not match our records');}}
    const valid=!!challenge.user.securityAnswer&&await comparePassword(answer.trim().toLowerCase(),challenge.user.securityAnswer);
    if(!valid){await prisma.passwordResetChallenge.update({where:{id:challenge.id},data:{attemptCount:{increment:1}}});throw new Error('Incorrect security answer');}
    const resetToken=crypto.randomBytes(32).toString('hex');
    await prisma.passwordResetChallenge.update({where:{id:challenge.id},data:{verifiedAt:new Date(),resetHash:sha256(resetToken)}});
    return {resetToken};
  }

  async resetPassword(resetToken:string,newPassword:string){
    const challenge=await prisma.passwordResetChallenge.findUnique({where:{resetHash:sha256(resetToken)}});
    if(!challenge||!challenge.verifiedAt||challenge.usedAt||challenge.expiresAt<=new Date()) throw new Error('Password recovery session expired');
    await prisma.$transaction([
      prisma.user.update({where:{id:challenge.userId},data:{password:await hashPassword(newPassword)}}),
      prisma.passwordResetChallenge.update({where:{id:challenge.id},data:{usedAt:new Date()}}),
      prisma.refreshSession.updateMany({where:{userId:challenge.userId,revokedAt:null},data:{revokedAt:new Date()}}),
    ]);
  }
}
export const authService=new AuthService();
