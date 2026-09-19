import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ERROR_MESSAGES } from '../utils/constants.util';

const fail=(res:Response,error:any,status=400)=>res.status(status).json({success:false,message:error?.message||'Request failed'});
export class AuthController{
  register=async(req:Request,res:Response)=>{try{const data=await authService.register(req.body);res.status(201).json({success:true,message:'Registration successful. Your account is pending approval.',data});}catch(e:any){fail(res,e,e.message===ERROR_MESSAGES.EMAIL_EXISTS?409:400);}};
  google=async(req:Request,res:Response)=>{try{const data=await authService.googleSignIn(req.body.credential);res.json({success:true,data});}catch(e){fail(res,e,401);}};
  login=async(req:Request,res:Response)=>{try{const data=await authService.login(req.body);res.json({success:true,message:'Login successful',data});}catch(e:any){fail(res,e,e.message===ERROR_MESSAGES.PENDING_APPROVAL||e.message?.includes('rejected')?403:401);}};
  refreshToken=async(req:Request,res:Response)=>{try{const data=await authService.refreshToken(req.body.refreshToken);res.json({success:true,data});}catch(e){fail(res,e,401);}};
  logout=async(req:Request,res:Response)=>{await authService.logout(req.body.refreshToken);res.json({success:true});};
  logoutAll=async(req:AuthRequest,res:Response)=>{if(!req.user){res.status(401).json({success:false});return;}await authService.logoutAll(req.user.id);res.json({success:true});};
  forgotPassword=async(req:Request,res:Response)=>{try{const data=await authService.verifyForgotPassword(req.body.email,req.body.dateOfBirth);res.json({success:true,data});}catch(e){fail(res,e,404);}};
  verifySecurity=async(req:Request,res:Response)=>{try{const data=await authService.verifySecurityAnswer(req.body.challengeToken,req.body.answer,req.body.dateOfBirth);res.json({success:true,data});}catch(e){fail(res,e,400);}};
  resetPassword=async(req:Request,res:Response)=>{try{await authService.resetPassword(req.body.resetToken,req.body.newPassword);res.json({success:true,message:'Password reset successful'});}catch(e){fail(res,e,400);}};
}
export const authController=new AuthController();
