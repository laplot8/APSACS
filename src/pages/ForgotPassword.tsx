// src/pages/ForgotPassword.tsx - Polished, Modern, Responsive Password Recovery
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import apsacsLogo from "@/assets/apsacs-logo.jpg";
import { 
  KeyRound, ArrowLeft, CheckCircle, Lock, Shield, Eye, EyeOff, AlertCircle, Home 
} from 'lucide-react';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateEmail, validatePassword, validateConfirmPassword, validateRequired } from '@/lib/validation';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Animation state
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const emailErr = validateEmail(email);
    const dobErr = validateRequired(dateOfBirth, 'Date of birth');
    if (emailErr || dobErr) {
      const errs = { email: emailErr, dateOfBirth: dobErr };
      setFieldErrors(errs);
      focusFirstInvalidField(['fp-email', 'fp-dob'], errs);
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try { 
      const data = await api<{securityQuestion:string;challengeToken:string}>(
        '/auth/forgot-password',
        { method: 'POST', body: JSON.stringify({ email, dateOfBirth }) },
        false
      ); 
      setSecurityQuestion(data.securityQuestion); 
      setChallengeToken(data.challengeToken); 
      setStep(2); 
    } catch (err) { 
      const msg = (err as Error).message;
      setError(msg);
      if (/email/i.test(msg) || /user/i.test(msg)) {
        setFieldErrors({ email: msg });
        focusFirstInvalidField(['fp-email'], { email: msg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const answerErr = validateRequired(securityAnswer, 'Security answer');
    if (answerErr) {
      setFieldErrors({ securityAnswer: answerErr });
      focusFirstInvalidField(['fp-security-answer'], { securityAnswer: answerErr });
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try { 
      const data = await api<{resetToken:string}>(
        '/auth/verify-security',
        { method: 'POST', body: JSON.stringify({ challengeToken, answer: securityAnswer }) },
        false
      ); 
      setResetToken(data.resetToken); 
      setStep(3); 
    } catch(err){
      const msg = (err as Error).message;
      setError(msg);
      setFieldErrors({ securityAnswer: msg });
      focusFirstInvalidField(['fp-security-answer'], { securityAnswer: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError('');
    const passErr = validatePassword(newPassword).error;
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword);
    if (passErr || confirmErr) {
      const errs = { newPassword: passErr, confirmPassword: confirmErr };
      setFieldErrors(errs);
      focusFirstInvalidField(['fp-new-password', 'fp-confirm-password'], errs);
      return;
    }
    setFieldErrors({});
    setIsLoading(true);
    try { 
      await api(
        '/auth/reset-password',
        { method: 'POST', body: JSON.stringify({ resetToken, newPassword }) },
        false
      ); 
      setSuccess(true); 
      setTimeout(() => navigate('/auth'), 2000); 
    } catch(err){
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const passwordsMatch = newPassword === confirmPassword;

  return (
    <div className={`min-h-screen bg-muted/40 flex flex-col items-center justify-center py-10 px-4 sm:px-6 transition-all duration-500 ease-out ${
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
    }`}>
      {/* Intentional School Branding Header */}
      <div className="w-full max-w-md mb-6 flex flex-col items-center text-center">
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

      <Card className="w-full max-w-md bg-card border border-border/80 shadow-xl rounded-2xl overflow-hidden">
        <CardHeader className="text-center pb-2 pt-6">
          <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 shadow-inner">
            <KeyRound className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Reset Password
          </CardTitle>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className={`h-2 rounded-full transition-all duration-300 ${step >= 1 ? 'w-6 bg-primary' : 'w-2 bg-muted'}`} />
            <span className={`h-2 rounded-full transition-all duration-300 ${step >= 2 ? 'w-6 bg-primary' : 'w-2 bg-muted'}`} />
            <span className={`h-2 rounded-full transition-all duration-300 ${step >= 3 ? 'w-6 bg-primary' : 'w-2 bg-muted'}`} />
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            Step {step} of 3
          </p>
        </CardHeader>

        <CardContent className="pt-4 pb-6 px-5 sm:px-6">
          {error && (
            <div className="bg-destructive/10 text-destructive p-3.5 rounded-xl mb-4 text-xs sm:text-sm flex items-start gap-2.5 border border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-destructive" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 bg-green-500/10 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Password Reset Successful!</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Your password has been securely updated. Redirecting to sign in...
              </p>
            </div>
          ) : (
            <>
              {step === 1 && (
                <form onSubmit={handleStep1} className="space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="fp-email" required>
                      Email Address
                    </FieldLabel>
                    <Input
                      id="fp-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: null }));
                      }}
                      placeholder="your@email.com"
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "fp-email-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        fieldErrors.email ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="fp-email-error" error={fieldErrors.email} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="fp-dob" required>
                      Date of Birth
                    </FieldLabel>
                    <Input
                      id="fp-dob"
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => {
                        setDateOfBirth(e.target.value);
                        if (fieldErrors.dateOfBirth) setFieldErrors(prev => ({ ...prev, dateOfBirth: null }));
                      }}
                      max={new Date().toISOString().split('T')[0]}
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.dateOfBirth)}
                      aria-describedby={fieldErrors.dateOfBirth ? "fp-dob-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        fieldErrors.dateOfBirth ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="fp-dob-error" error={fieldErrors.dateOfBirth} />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-lg shadow-sm hover:bg-primary/90 transition-all"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        <span>Searching...</span>
                      </div>
                    ) : (
                      'Continue'
                    )}
                  </Button>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={handleStep2} className="space-y-4" noValidate>
                  <div className="bg-muted/60 p-4 rounded-xl border border-border/70">
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-primary mb-1">
                      Security Question
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {securityQuestion}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="fp-security-answer" required>
                      Your Answer
                    </FieldLabel>
                    <Input
                      id="fp-security-answer"
                      type="text"
                      required
                      value={securityAnswer}
                      onChange={(e) => {
                        setSecurityAnswer(e.target.value);
                        if (fieldErrors.securityAnswer) setFieldErrors(prev => ({ ...prev, securityAnswer: null }));
                      }}
                      placeholder="Enter your answer"
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.securityAnswer)}
                      aria-describedby={fieldErrors.securityAnswer ? "fp-security-answer-error" : undefined}
                      className={`h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                        fieldErrors.securityAnswer ? 'border-destructive focus-visible:ring-destructive' : ''
                      }`}
                    />
                    <FieldError id="fp-security-answer-error" error={fieldErrors.securityAnswer} />
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setStep(1)} 
                      className="flex-1 h-11 rounded-lg font-medium border-border/80"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-lg shadow-sm hover:bg-primary/90"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                          <span>Verifying...</span>
                        </div>
                      ) : (
                        'Continue'
                      )}
                    </Button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <form onSubmit={handleStep3} className="space-y-4" noValidate>
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 bg-green-500/10 p-2.5 rounded-lg border border-green-500/20 text-xs">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span className="font-semibold">Identity verified! Set a new strong password.</span>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="fp-new-password" required>
                      New Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id="fp-new-password"
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (fieldErrors.newPassword) setFieldErrors(prev => ({ ...prev, newPassword: null }));
                        }}
                        placeholder="••••••••"
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.newPassword)}
                        aria-describedby={fieldErrors.newPassword ? "fp-new-password-error" : undefined}
                        className={`pr-10 h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                          fieldErrors.newPassword ? 'border-destructive focus-visible:ring-destructive' : ''
                        }`}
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
                    <FieldError id="fp-new-password-error" error={fieldErrors.newPassword} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="fp-confirm-password" required>
                      Confirm Password
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id="fp-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: null }));
                        }}
                        placeholder="••••••••"
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={fieldErrors.confirmPassword ? "fp-confirm-password-error" : undefined}
                        className={`pr-10 h-11 rounded-lg border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                          fieldErrors.confirmPassword ? 'border-destructive focus-visible:ring-destructive' : ''
                        }`}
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
                    <FieldError id="fp-confirm-password-error" error={fieldErrors.confirmPassword} />
                    {confirmPassword && (
                      <div className="flex items-center gap-1.5 mt-1 text-xs">
                        {passwordsMatch ? (
                          <span className="text-green-600 dark:text-green-400 font-medium">Passwords match</span>
                        ) : (
                          <span className="text-destructive font-medium">Passwords do not match</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setStep(2)} 
                      className="flex-1 h-11 rounded-lg font-medium border-border/80"
                    >
                      <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-lg shadow-sm hover:bg-primary/90"
                      disabled={isLoading}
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
            </>
          )}

          <div className="mt-6 pt-4 border-t border-border/50 text-center flex items-center justify-center gap-4 text-xs sm:text-sm">
            <span className="text-muted-foreground">Remember your password?</span>
            <Link 
              to="/auth" 
              className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
            >
              Sign In
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}