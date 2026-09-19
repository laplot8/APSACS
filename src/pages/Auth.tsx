// src/pages/Auth.tsx - Polished, Modern, Responsive Authentication Page
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { api, authStorage } from '@/lib/api';
import apsacsLogo from "@/assets/apsacs-logo.jpg";
import { 
  LogIn, UserPlus, Eye, EyeOff, Shield, AlertCircle, 
  CheckCircle, Clock, XCircle, KeyRound, Mail, Lock, ArrowLeft, Home,
  HelpCircle, Calendar, User, ShieldCheck
} from 'lucide-react';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { 
  validateEmail, 
  validatePassword, 
  validateConfirmPassword, 
  validateRequired, 
  validateSelect 
} from '@/lib/validation';

const SECURITY_QUESTIONS = [
  "What is your mother's maiden name?",
  "What was your first pet's name?",
  "What city were you born in?",
  "What is your favorite color?",
  "What was the name of your first school?"
];

// Scroll to top helper
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "smooth"
  });
};

// Password strength checker function
const checkPasswordStrength = (password: string) => {
  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8
    },
    {
      label: "Contains uppercase letter",
      met: /[A-Z]/.test(password)
    },
    {
      label: "Contains lowercase letter",
      met: /[a-z]/.test(password)
    },
    {
      label: "Contains number",
      met: /[0-9]/.test(password)
    },
    {
      label: "Contains special character",
      met: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    }
  ];

  const metCount = requirements.filter(r => r.met).length;
  
  let strength = "Weak";
  let color = "bg-red-500";
  let textColor = "text-red-600 dark:text-red-400";
  
  if (metCount >= 4) {
    strength = "Good";
    color = "bg-yellow-500";
    textColor = "text-yellow-600 dark:text-yellow-400";
  }
  if (metCount === 5) {
    strength = "Strong";
    color = "bg-green-600";
    textColor = "text-green-600 dark:text-green-400";
  }
  if (password.length === 0) {
    strength = "";
    color = "bg-muted";
    textColor = "text-muted-foreground";
  }

  return { requirements, metCount, strength, color, textColor };
};

// Inline Forgot Password Component
const ForgotPassword = ({ onBack }: { onBack: () => void }) => {
  const [step, setStep] = useState<'email' | 'security' | 'newPassword'>('email');
  const [email, setEmail] = useState('');
  const [user, setUser] = useState<any>(null);
  const [challengeToken, setChallengeToken] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { requirements, metCount, strength, color, textColor } = checkPasswordStrength(newPassword);
  const passwordsMatch = newPassword === confirmPassword;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      focusFirstInvalidField(['forgot-email'], { email: emailErr });
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await api<{securityQuestion:string;challengeToken:string}>('/auth/forgot-password',{method:'POST',body:JSON.stringify({email})},false);
      setUser({securityQuestion:data.securityQuestion}); 
      setChallengeToken(data.challengeToken); 
      setStep('security');
    } catch(err){
      const msg = (err as Error).message;
      setError(msg);
      setFieldErrors({ email: msg });
      focusFirstInvalidField(['forgot-email'], { email: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySecurity = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const answerErr = validateRequired(securityAnswer, 'Security answer');
    const dobErr = validateRequired(dateOfBirth, 'Date of birth');
    if (answerErr || dobErr) {
      const errs = { securityAnswer: answerErr, dateOfBirth: dobErr };
      setFieldErrors(errs);
      focusFirstInvalidField(['forgot-security-answer', 'forgot-dob'], errs);
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await api<{resetToken:string}>('/auth/verify-security',{method:'POST',body:JSON.stringify({challengeToken,answer:securityAnswer,dateOfBirth})},false);
      setResetToken(data.resetToken);
      setStep('newPassword');
    } catch(err){
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const passErr = validatePassword(newPassword).error;
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword);
    if (passErr || confirmErr) {
      const errs = { newPassword: passErr, confirmPassword: confirmErr };
      setFieldErrors(errs);
      focusFirstInvalidField(['forgot-new-password', 'forgot-confirm-password'], errs);
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try {
      await api('/auth/reset-password',{method:'POST',body:JSON.stringify({resetToken,newPassword})},false);
      setSuccess('Password reset successfully! Redirecting to login...');
      setCountdown(3);
      setTimeout(onBack, 3000);
    } catch(err){
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-2 border-b border-border/50">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </button>
        <Link 
          to="/" 
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
        >
          <Home className="h-3.5 w-3.5" /> Home
        </Link>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 border border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-destructive" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 text-green-700 dark:text-green-300 p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 border border-green-500/20 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-green-600 dark:text-green-400" />
          <div>
            <div className="font-semibold">{success}</div>
            {countdown > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                Redirecting in {countdown} seconds...
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'email' && (
        <form onSubmit={handleCheckEmail} className="space-y-4" noValidate>
          <div className="text-center py-2">
            <div className="w-11 h-11 mx-auto rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2.5 shadow-sm">
              <KeyRound className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg text-foreground tracking-tight">Account Lookup</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Enter your registered email address to locate your account
            </p>
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="forgot-email" required>
              Email Address
            </FieldLabel>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: null }));
                }}
                placeholder="your@email.com"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "forgot-email-error" : undefined}
                className={`pl-10 h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                  fieldErrors.email ? 'border-destructive focus-visible:ring-destructive' : ''
                }`}
                required
              />
            </div>
            <FieldError id="forgot-email-error" error={fieldErrors.email} />
          </div>

          <Button 
            type="submit" 
            className="w-full h-11 rounded-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all duration-200"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                <span>Searching...</span>
              </div>
            ) : (
              'Find Account'
            )}
          </Button>
        </form>
      )}

      {step === 'security' && user && (
        <form onSubmit={handleVerifySecurity} className="space-y-4" noValidate>
          <div className="text-center py-2">
            <div className="w-11 h-11 mx-auto rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2.5 shadow-sm">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg text-foreground tracking-tight">Verify Identity</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Answer the security question associated with your account
            </p>
          </div>

          <div className="bg-muted/60 p-3.5 rounded-xl border border-border/70">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-primary mb-1">Security Question</p>
            <p className="text-sm font-medium text-foreground">{user.securityQuestion}</p>
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="forgot-security-answer" required>
              Your Answer
            </FieldLabel>
            <Input
              id="forgot-security-answer"
              value={securityAnswer}
              onChange={(e) => {
                setSecurityAnswer(e.target.value);
                if (fieldErrors.securityAnswer) setFieldErrors(prev => ({ ...prev, securityAnswer: null }));
              }}
              placeholder="Enter your registered answer"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.securityAnswer)}
              aria-describedby={fieldErrors.securityAnswer ? "forgot-security-answer-error" : undefined}
              className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                fieldErrors.securityAnswer ? 'border-destructive focus-visible:ring-destructive' : ''
              }`}
              required
            />
            <FieldError id="forgot-security-answer-error" error={fieldErrors.securityAnswer} />
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="forgot-dob" required>
              Date of Birth
            </FieldLabel>
            <Input
              id="forgot-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => {
                setDateOfBirth(e.target.value);
                if (fieldErrors.dateOfBirth) setFieldErrors(prev => ({ ...prev, dateOfBirth: null }));
              }}
              max={new Date().toISOString().split('T')[0]}
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.dateOfBirth)}
              aria-describedby={fieldErrors.dateOfBirth ? "forgot-dob-error" : undefined}
              className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                fieldErrors.dateOfBirth ? 'border-destructive focus-visible:ring-destructive' : ''
              }`}
              required
            />
            <FieldError id="forgot-dob-error" error={fieldErrors.dateOfBirth} />
          </div>

          <div className="flex gap-2.5 pt-1">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setStep('email')} 
              className="flex-1 h-11 rounded-lg font-medium border-border/80"
            >
              Back
            </Button>
            <Button 
              type="submit" 
              className="flex-1 h-11 rounded-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  <span>Verifying...</span>
                </div>
              ) : (
                'Verify & Proceed'
              )}
            </Button>
          </div>
        </form>
      )}

      {step === 'newPassword' && (
        <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
          <div className="text-center py-2">
            <div className="w-11 h-11 mx-auto rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2.5 shadow-sm">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg text-foreground tracking-tight">Set New Password</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Choose a secure password for your account
            </p>
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="forgot-new-password" required>
              New Password
            </FieldLabel>
            <div className="relative">
              <Input
                id="forgot-new-password"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) setFieldErrors(prev => ({ ...prev, newPassword: null }));
                }}
                placeholder="••••••••"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.newPassword)}
                aria-describedby={fieldErrors.newPassword ? "forgot-new-password-error" : undefined}
                className={`pr-10 h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                  fieldErrors.newPassword ? 'border-destructive focus-visible:ring-destructive' :
                  newPassword && metCount >= 4 ? 'border-yellow-500' : 
                  newPassword && metCount === 5 ? 'border-green-500' :
                  newPassword ? 'border-red-500' : ''
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md transition-colors"
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError id="forgot-new-password-error" error={fieldErrors.newPassword} />

            {newPassword && (
              <div className="bg-muted/50 p-3 rounded-lg border border-border/60 space-y-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Strength:</span>
                  <span className={`font-semibold ${textColor}`}>{strength}</span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${color} transition-all duration-500 ease-out`}
                    style={{ width: `${(metCount / 5) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 gap-1 pt-1">
                  {requirements.map((req, index) => (
                    <div key={index} className="flex items-center gap-1.5 text-xs">
                      {req.met ? (
                        <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                      )}
                      <span className={req.met ? 'text-green-700 dark:text-green-400 font-medium' : 'text-muted-foreground'}>
                        {req.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="forgot-confirm-password" required>
              Confirm Password
            </FieldLabel>
            <div className="relative">
              <Input
                id="forgot-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: null }));
                }}
                placeholder="••••••••"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? "forgot-confirm-password-error" : undefined}
                className={`pr-10 h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                  fieldErrors.confirmPassword ? 'border-destructive focus-visible:ring-destructive' :
                  confirmPassword && !passwordsMatch ? 'border-red-500 border-2' : 
                  confirmPassword && passwordsMatch ? 'border-green-500 border-2' : ''
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md transition-colors"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError id="forgot-confirm-password-error" error={fieldErrors.confirmPassword} />
            
            {confirmPassword && (
              <div className="flex items-center gap-1.5 text-xs mt-1">
                {passwordsMatch ? (
                  <>
                    <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                    <span className="text-green-600 dark:text-green-400 font-medium">Passwords match</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5 text-red-500" />
                    <span className="text-red-600 dark:text-red-400 font-medium">Passwords do not match</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2.5 pt-1">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setStep('security')} 
              className="flex-1 h-11 rounded-lg font-medium border-border/80"
            >
              Back
            </Button>
            <Button 
              type="submit" 
              className="flex-1 h-11 rounded-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm" 
              disabled={isLoading || (newPassword && metCount < 3) || (confirmPassword && !passwordsMatch)}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  <span>Resetting...</span>
                </div>
              ) : (
                'Save Password'
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, signup } = useAuth();
  const [activeTab, setActiveTab] = useState('signin');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  // Sign In state with functional Remember Me
  const [rememberMe, setRememberMe] = useState(() => authStorage.remember());
  const [signInData, setSignInData] = useState(() => ({
    email: authStorage.remember() ? authStorage.getRememberedEmail() : '',
    password: ''
  }));
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInErrors, setSignInErrors] = useState<Record<string, string | null>>({});
  
  // Sign Up state
  const [signUpData, setSignUpData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    securityQuestion: SECURITY_QUESTIONS[0],
    securityAnswer: '',
    batch: ''
  });
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signUpErrors, setSignUpErrors] = useState<Record<string, string | null>>({});
  
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Animation state
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Scroll to top whenever success message appears
  useEffect(() => {
    if (successMessage) {
      scrollToTop();
    }
  }, [successMessage]);

  // Scroll to top when error appears
  useEffect(() => {
    if (error) {
      scrollToTop();
    }
  }, [error]);

  // Effect for countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const rawFrom = (location.state as any)?.from?.pathname;
  const from = (typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//') && !rawFrom.includes('\\'))
    ? rawFrom
    : '/dashboard';

  // Password strength for Sign Up
  const { requirements, metCount, strength, color, textColor } = checkPasswordStrength(signUpData.password);

  // Check if passwords match
  const passwordsMatch = signUpData.password === signUpData.confirmPassword;
  const showMatchError = signUpData.confirmPassword.length > 0 && !passwordsMatch;

  // Handle Sign In
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setCountdown(0);

    const emailErr = validateEmail(signInData.email);
    const passErr = validateRequired(signInData.password, 'Password');
    if (emailErr || passErr) {
      const errs = { email: emailErr, password: passErr };
      setSignInErrors(errs);
      focusFirstInvalidField(['signin-email', 'signin-password'], errs);
      return;
    }

    setSignInErrors({});
    setIsLoading(true);
    scrollToTop();

    try {
      const result = await login(signInData.email, signInData.password, rememberMe);
      
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        if (result.status === 'pending') {
          setError('⏳ Your account is pending approval. Please wait for admin to approve your account.');
        } else if (result.status === 'rejected') {
          setError(`❌ ${result.message || 'Please contact administration.'}`);
        } else {
          const msg = result.message || 'Invalid email or password. Please try again.';
          setError(msg);
          setSignInErrors({ password: msg });
        }
      }
    } catch (err: any) {
      const msg = err.message || 'Login failed. Please check your credentials.';
      setError(msg);
      setSignInErrors({ password: msg });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Sign Up
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setCountdown(0);

    const errs = {
      name: validateRequired(signUpData.name, 'Full name'),
      email: validateEmail(signUpData.email),
      dateOfBirth: validateRequired(signUpData.dateOfBirth, 'Date of birth'),
      securityQuestion: validateSelect(signUpData.securityQuestion, 'security question'),
      securityAnswer: validateRequired(signUpData.securityAnswer, 'Security answer'),
      password: validatePassword(signUpData.password).error,
      confirmPassword: validateConfirmPassword(signUpData.password, signUpData.confirmPassword)
    };

    if (Object.values(errs).some(Boolean)) {
      setSignUpErrors(errs);
      focusFirstInvalidField(
        ['signup-name', 'signup-email', 'signup-dob', 'signup-question', 'signup-answer', 'signup-password', 'signup-confirm-password'],
        errs
      );
      return;
    }

    setSignUpErrors({});
    setIsLoading(true);
    scrollToTop();

    try {
      const result = await signup(
        signUpData.name,
        signUpData.email,
        signUpData.password,
        signUpData.dateOfBirth,
        signUpData.securityQuestion,
        signUpData.securityAnswer,
        signUpData.batch || undefined
      );
      
      if (result.success) {
        setSuccessMessage(result.message);
        setSignUpErrors({});
        setSignUpData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          dateOfBirth: '',
          securityQuestion: SECURITY_QUESTIONS[0],
          securityAnswer: '',
          batch: ''
        });
        
        setTimeout(() => {
          setActiveTab('signin');
          setSuccessMessage('');
          scrollToTop();
        }, 10000);
      } else {
        const msg = result.message || 'Registration failed. Please try again.';
        setError(msg);
        if (/email/i.test(msg)) {
          setSignUpErrors(prev => ({ ...prev, email: msg }));
          focusFirstInvalidField(['signup-email'], { email: msg });
        }
      }
    } catch (err: any) {
      const msg = err.message || 'Registration failed. Please try again.';
      setError(msg);
      if (/email/i.test(msg)) {
        setSignUpErrors(prev => ({ ...prev, email: msg }));
        focusFirstInvalidField(['signup-email'], { email: msg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isAdminEmail = (email: string) => email.toLowerCase() === 'admin@aps.edu.pk';

  // Responsive Branding Header Component
  const SchoolBrandHeader = () => (
    <div className="w-full max-w-md sm:max-w-2xl mb-3 md:mb-4 flex flex-col items-center text-center">
      <Link 
        to="/" 
        className="group inline-flex items-center gap-3 px-4 py-2 rounded-full bg-card/90 hover:bg-card border border-border/70 shadow-sm hover:shadow transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        title="Back to APS&C Homepage"
      >
        <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden bg-white flex items-center justify-center border-2 border-primary shrink-0 shadow-sm">
          <img 
            src={apsacsLogo} 
            alt="APS&C Logo" 
            className="h-full w-full object-cover" 
            loading="eager"
          />
        </div>
        <div className="text-left">
          <div className="text-xs sm:text-sm font-bold text-primary leading-tight tracking-tight">
            <span className="sm:hidden">APS&C GAK</span>
            <span className="hidden sm:inline">APS&C Garrison Academy Kharian</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">Academic Portal & Community</p>
        </div>
      </Link>
    </div>
  );

  if (showForgotPassword) {
    return (
      <div className={`min-h-screen bg-muted/40 flex flex-col items-center justify-center py-3 sm:py-6 px-4 sm:px-6 transition-all duration-500 ease-out ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}>
        <SchoolBrandHeader />
        
        <Card className="w-full max-w-md bg-card border border-border/80 shadow-xl rounded-2xl overflow-hidden">
          <CardHeader className="text-center pb-2 pt-4 sm:pt-5">
            <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2 sm:mb-3 shadow-inner">
              <KeyRound className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
              Reset Password
            </CardTitle>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">
              Recover access to your academic account
            </p>
          </CardHeader>
          <CardContent className="pt-4 pb-6 px-5 sm:px-6">
            <ForgotPassword onBack={() => setShowForgotPassword(false)} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-muted/40 flex flex-col items-center justify-center py-3 sm:py-6 px-4 sm:px-6 transition-all duration-500 ease-out ${
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
    }`}>
      {/* Intentional School Branding Header */}
      <SchoolBrandHeader />

      <Card className={`w-full transition-all duration-300 ${
        activeTab === 'signup' ? 'max-w-md sm:max-w-2xl' : 'max-w-md'
      } bg-card border border-border/80 shadow-xl rounded-2xl overflow-hidden`}>
        <CardHeader className="text-center pb-2 pt-4 sm:pt-5">
          <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2 sm:mb-3 shadow-inner">
            {activeTab === 'signin' ? (
              <LogIn className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            ) : (
              <UserPlus className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            )}
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            {activeTab === 'signin' ? 'Welcome Back' : 'Create an Account'}
          </CardTitle>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            {activeTab === 'signin' 
              ? 'Sign in to access your portal and account' 
              : 'Join the Garrison Academy alumni and academic network'}
          </p>
        </CardHeader>

        <CardContent className="pt-3 pb-5 px-5 sm:px-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/70 rounded-xl mb-4 sm:mb-5 h-auto">
              <TabsTrigger 
                value="signin" 
                onClick={() => setActiveTab('signin')}
                className="py-2.5 text-xs sm:text-sm font-semibold rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
              >
                <LogIn className="h-3.5 w-3.5 mr-1.5" /> Sign In
              </TabsTrigger>
              <TabsTrigger 
                value="signup" 
                onClick={() => setActiveTab('signup')}
                className="py-2.5 text-xs sm:text-sm font-semibold rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
              >
                <UserPlus className="h-3.5 w-3.5 mr-1.5" /> Sign Up
              </TabsTrigger>
            </TabsList>

            {/* Error Message */}
            {error && (
              <div className="bg-destructive/10 text-destructive p-3.5 rounded-xl mb-4 text-xs sm:text-sm flex items-start gap-2.5 border border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-destructive" />
                <div className="flex-1">
                  <div className="font-medium">{error}</div>
                  {countdown > 0 && (
                    <div className="mt-1.5 text-xs text-muted-foreground font-medium">
                      Page will reload in {countdown} seconds...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div className="bg-green-500/10 text-green-700 dark:text-green-300 p-3.5 rounded-xl mb-4 text-xs sm:text-sm flex items-start gap-2.5 border border-green-500/20 animate-in fade-in slide-in-from-top-2 duration-300">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-green-600 dark:text-green-400" />
                <div className="font-semibold">{successMessage}</div>
              </div>
            )}

            {/* Approval Info */}
            {activeTab === 'signup' && !error && !successMessage && (
              <div className="bg-amber-500/10 text-amber-800 dark:text-amber-200 p-3 rounded-xl mb-4 text-xs flex items-center gap-2 border border-amber-500/20">
                <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>New registrations require administrative review. You will be notified once your account is approved.</span>
              </div>
            )}

            {/* SIGN IN TAB */}
            <TabsContent value="signin" className="mt-0">
              <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                <div>
                  <FieldLabel htmlFor="signin-email" required>
                    Email Address
                  </FieldLabel>
                  <Input
                    id="signin-email"
                    type="email"
                    required
                    value={signInData.email}
                    onChange={(e) => {
                      setSignInData({ ...signInData, email: e.target.value });
                      if (signInErrors.email) setSignInErrors(prev => ({ ...prev, email: null }));
                    }}
                    placeholder="your@email.com"
                    autoComplete="email"
                    aria-required="true"
                    aria-invalid={Boolean(signInErrors.email)}
                    aria-describedby={signInErrors.email ? "signin-email-error" : undefined}
                    className={`h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                      signInErrors.email ? 'border-destructive focus-visible:ring-destructive' : ''
                    }`}
                  />
                  <FieldError id="signin-email-error" error={signInErrors.email} />
                  {isAdminEmail(signInData.email) && (
                    <p className="text-xs text-primary mt-1.5 flex items-center gap-1 font-medium">
                      <Shield className="h-3.5 w-3.5" /> Administrator Login Detected
                    </p>
                  )}
                </div>

                <div>
                  <FieldLabel htmlFor="signin-password" required>
                    Password
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="signin-password"
                      type={showSignInPassword ? "text" : "password"}
                      required
                      value={signInData.password}
                      onChange={(e) => {
                        setSignInData({ ...signInData, password: e.target.value });
                        if (signInErrors.password) setSignInErrors(prev => ({ ...prev, password: null }));
                      }}
                      placeholder="••••••••"
                      aria-required="true"
                      aria-invalid={Boolean(signInErrors.password)}
                      aria-describedby={signInErrors.password ? "signin-password-error" : undefined}
                      className={`pr-10 h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        signInErrors.password ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md transition-colors"
                      aria-label={showSignInPassword ? "Hide password" : "Show password"}
                    >
                      {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <FieldError id="signin-password-error" error={signInErrors.password} />
                </div>

                <div className="flex justify-between items-center text-xs sm:text-sm pt-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="remember" 
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    />
                    <label 
                      htmlFor="remember" 
                      className="text-xs sm:text-sm font-medium leading-none cursor-pointer text-muted-foreground hover:text-foreground transition-colors select-none"
                    >
                      Remember me
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-primary hover:underline text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
                  >
                    Forgot password?
                  </button>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-lg shadow-sm hover:bg-primary/90 transition-all duration-200"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* SIGN UP TAB */}
            <TabsContent value="signup" className="mt-0">
              <form onSubmit={handleSignUp} className="space-y-4" noValidate>
                {/* 2-Column Responsive Grid on >= sm screens */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <FieldLabel htmlFor="signup-name" required>
                      Full Name
                    </FieldLabel>
                    <Input
                      id="signup-name"
                      name="name"
                      required
                      value={signUpData.name}
                      onChange={(e) => {
                        setSignUpData({ ...signUpData, name: e.target.value });
                        if (signUpErrors.name) setSignUpErrors(prev => ({ ...prev, name: null }));
                      }}
                      placeholder="e.g. Ahmad Khan"
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={Boolean(signUpErrors.name)}
                      aria-describedby={signUpErrors.name ? "signup-name-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        signUpErrors.name ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="signup-name-error" error={signUpErrors.name} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-email" required>
                      Email Address
                    </FieldLabel>
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      required
                      value={signUpData.email}
                      onChange={(e) => {
                        setSignUpData({ ...signUpData, email: e.target.value });
                        if (signUpErrors.email) setSignUpErrors(prev => ({ ...prev, email: null }));
                      }}
                      placeholder="your@email.com"
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={Boolean(signUpErrors.email)}
                      aria-describedby={signUpErrors.email ? "signup-email-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        signUpErrors.email ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="signup-email-error" error={signUpErrors.email} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-dob" required>
                      Date of Birth
                    </FieldLabel>
                    <Input
                      id="signup-dob"
                      name="dateOfBirth"
                      type="date"
                      required
                      value={signUpData.dateOfBirth}
                      onChange={(e) => {
                        setSignUpData({ ...signUpData, dateOfBirth: e.target.value });
                        if (signUpErrors.dateOfBirth) setSignUpErrors(prev => ({ ...prev, dateOfBirth: null }));
                      }}
                      autoComplete="bday"
                      max={new Date().toISOString().split('T')[0]}
                      aria-required="true"
                      aria-invalid={Boolean(signUpErrors.dateOfBirth)}
                      aria-describedby={signUpErrors.dateOfBirth ? "signup-dob-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        signUpErrors.dateOfBirth ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="signup-dob-error" error={signUpErrors.dateOfBirth} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-batch" optional>
                      Batch Year
                    </FieldLabel>
                    <Input
                      id="signup-batch"
                      name="batch"
                      value={signUpData.batch}
                      onChange={(e) => setSignUpData({ ...signUpData, batch: e.target.value })}
                      placeholder="e.g. 2020"
                      className="h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-question" required>
                      Security Question
                    </FieldLabel>
                    <select
                      id="signup-question"
                      name="securityQuestion"
                      value={signUpData.securityQuestion}
                      onChange={(e) => {
                        setSignUpData({ ...signUpData, securityQuestion: e.target.value });
                        if (signUpErrors.securityQuestion) setSignUpErrors(prev => ({ ...prev, securityQuestion: null }));
                      }}
                      aria-required="true"
                      aria-invalid={Boolean(signUpErrors.securityQuestion)}
                      aria-describedby={signUpErrors.securityQuestion ? "signup-question-error" : undefined}
                      className={`w-full h-11 rounded-lg border bg-background px-3 py-2 text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors text-foreground ${
                        signUpErrors.securityQuestion ? 'border-destructive focus-visible:ring-destructive' : 'border-border/80'
                      }`}
                    >
                      {SECURITY_QUESTIONS.map(q => (
                        <option key={q} value={q}>{q}</option>
                      ))}
                    </select>
                    <FieldError id="signup-question-error" error={signUpErrors.securityQuestion} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-answer" required>
                      Security Answer
                    </FieldLabel>
                    <Input
                      id="signup-answer"
                      name="securityAnswer"
                      required
                      value={signUpData.securityAnswer}
                      onChange={(e) => {
                        setSignUpData({ ...signUpData, securityAnswer: e.target.value });
                        if (signUpErrors.securityAnswer) setSignUpErrors(prev => ({ ...prev, securityAnswer: null }));
                      }}
                      placeholder="Answer to question"
                      autoComplete="off"
                      aria-required="true"
                      aria-invalid={Boolean(signUpErrors.securityAnswer)}
                      aria-describedby={signUpErrors.securityAnswer ? "signup-answer-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        signUpErrors.securityAnswer ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="signup-answer-error" error={signUpErrors.securityAnswer} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-password" required>
                      Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        name="password"
                        type={showSignUpPassword ? "text" : "password"}
                        required
                        value={signUpData.password}
                        onChange={(e) => {
                          setSignUpData({ ...signUpData, password: e.target.value });
                          if (signUpErrors.password) setSignUpErrors(prev => ({ ...prev, password: null }));
                        }}
                        placeholder="••••••••"
                        aria-required="true"
                        aria-invalid={Boolean(signUpErrors.password)}
                        aria-describedby={signUpErrors.password ? "signup-password-error" : undefined}
                        className={`pr-10 h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                          signUpErrors.password ? 'border-destructive focus-visible:ring-destructive' :
                          signUpData.password && metCount >= 4 ? 'border-yellow-500' : 
                          signUpData.password && metCount === 5 ? 'border-green-500' :
                          signUpData.password ? 'border-red-500' : ''
                        }`}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md transition-colors"
                        aria-label={showSignUpPassword ? "Hide password" : "Show password"}
                      >
                        {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <FieldError id="signup-password-error" error={signUpErrors.password} />
                  </div>

                  <div>
                    <FieldLabel htmlFor="signup-confirm-password" required>
                      Confirm Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={signUpData.confirmPassword}
                        onChange={(e) => {
                          setSignUpData({ ...signUpData, confirmPassword: e.target.value });
                          if (signUpErrors.confirmPassword) setSignUpErrors(prev => ({ ...prev, confirmPassword: null }));
                        }}
                        placeholder="••••••••"
                        aria-required="true"
                        aria-invalid={Boolean(signUpErrors.confirmPassword)}
                        aria-describedby={signUpErrors.confirmPassword ? "signup-confirm-password-error" : undefined}
                        className={`pr-10 h-11 rounded-lg transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                          signUpErrors.confirmPassword ? 'border-destructive focus-visible:ring-destructive' :
                          showMatchError ? 'border-destructive border-2' : 
                          signUpData.confirmPassword && passwordsMatch ? 'border-green-500 border-2' : ''
                        }`}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md transition-colors"
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <FieldError id="signup-confirm-password-error" error={signUpErrors.confirmPassword} />
                    
                    {signUpData.confirmPassword && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs">
                        {passwordsMatch ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                            <span className="text-green-600 dark:text-green-400 font-medium">Passwords match</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                            <span className="text-destructive font-medium">Passwords do not match</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Password Strength & Requirements Card (Spans full width on sm) */}
                  {signUpData.password && (
                    <div className="sm:col-span-2 bg-muted/50 rounded-xl p-3.5 border border-border/70 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground font-medium">Password strength:</span>
                        <span className={`font-semibold ${textColor}`}>{strength}</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${color} transition-all duration-500 ease-out`}
                          style={{ width: `${(metCount / 5) * 100}%` }}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {requirements.map((req, index) => (
                          <div 
                            key={index} 
                            className="flex items-center gap-1.5 text-xs"
                          >
                            {req.met ? (
                              <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400 shrink-0" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                            )}
                            <span className={req.met ? 'text-green-700 dark:text-green-400 font-medium' : 'text-muted-foreground'}>
                              {req.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Submit Button (Spans full width on sm) */}
                  <div className="sm:col-span-2 pt-1">
                    <Button 
                      type="submit" 
                      className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-lg shadow-sm hover:bg-primary/90 transition-all duration-200"
                      disabled={isLoading || (signUpData.password && metCount < 3) || (signUpData.confirmPassword && !passwordsMatch)}
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                          <span>Creating Account...</span>
                        </div>
                      ) : (
                        'Create Account'
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-4 border-t border-border/50 text-center flex justify-center">
            <Link 
              to="/" 
              className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
            >
              <Home className="h-3.5 w-3.5" /> Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}