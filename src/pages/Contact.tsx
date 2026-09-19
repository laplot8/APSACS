import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Smartphone, Mail, Globe, Clock, Send, CheckCircle, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useDialog } from "@/contexts/DialogContext";
import { FieldLabel, FieldError, focusFirstInvalidField } from "@/components/common/FormValidation";
import { validateRequired, validateEmail } from "@/lib/validation";

const Contact = () => {
  const { alert: showAlert } = useDialog();
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // DYNAMIC CONTACT INFO
  const [contactInfo, setContactInfo] = useState({
    phone: '0539240263',
    mobile: '0539240263',
    email: 'info@aps.edu.pk',
    address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
    siteName: 'APS School & College'
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Load settings from localStorage
  useEffect(() => {
    const loadSettings = () => {
      const savedSettings = localStorage.getItem('aps_system_settings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          setContactInfo({
            phone: settings.contactPhone || '0539240263',
            mobile: '0539240263', // Keep default if not in settings
            email: settings.contactEmail || 'info@aps.edu.pk',
            address: settings.address || 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan',
            siteName: settings.siteName || 'APS School & College'
          });
        } catch (e) {
          console.error('Error loading settings:', e);
        }
      }
    };

    // Initial load
    loadSettings();

    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'aps_system_settings') {
        loadSettings();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateRequired(formData.name, 'Your name');
    const emailErr = validateEmail(formData.email);
    const messageErr = validateRequired(formData.message, 'Your message');

    if (nameErr || emailErr || messageErr) {
      const formErrors = { name: nameErr, email: emailErr, message: messageErr };
      setErrors(formErrors);
      focusFirstInvalidField(['contact-name', 'contact-email', 'contact-message'], formErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const saved = await api<{id:string;createdAt:string}>('/messages',{method:'POST',body:JSON.stringify(formData)},false);
      const messages=JSON.parse(localStorage.getItem('aps_contact_messages')||'[]');
      messages.unshift({...formData,id:saved.id,createdAt:saved.createdAt,read:false,archived:false});
      localStorage.setItem('aps_contact_messages',JSON.stringify(messages));
      setSubmitted(true);
      setFormData({name:'',email:'',message:''});
      setTimeout(()=>setSubmitted(false),5000);
    } catch (error) {
      console.error('Contact submission failed:',error);
      showAlert((error as Error).message || 'Unable to send your message. Please try again.', {
        title: 'Error',
        type: 'error'
      });
    } finally { setSubmitting(false); }
  };

  return (
    <div className={`transition-all duration-700 ease-out ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes slideInFromBottom {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
        
        .animate-header {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-card {
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-contact-item {
          animation: fadeInLeft 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-contact-item:hover {
          transform: translateX(5px);
          color: hsl(var(--primary));
        }
        
        .animate-contact-item:hover svg {
          transform: scale(1.2);
        }
        
        .animate-icon {
          transition: all 0.3s ease;
        }
        
        .animate-icon:hover {
          transform: scale(1.2);
        }
        
        .animate-form-field {
          animation: fadeInRight 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-form-field:hover {
          transform: translateX(3px);
        }
        
        .animate-form-field input, 
        .animate-form-field textarea {
          transition: all 0.3s ease;
        }
        
        .animate-form-field input:hover,
        .animate-form-field textarea:hover {
          border-color: hsl(var(--primary));
          box-shadow: 0 0 0 2px hsl(var(--primary) / 0.2);
        }
        
        .animate-form-field input:focus,
        .animate-form-field textarea:focus {
          transform: scale(1.02);
        }
        
        .animate-button {
          transition: all 0.3s ease;
        }
        
        .animate-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-button:active {
          transform: translateY(0);
        }
        
        .animate-success {
          animation: scaleIn 0.5s ease-out;
        }
        
        .map-container {
          transition: all 0.3s ease;
        }
        
        .map-container:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            Contact Us
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            We'd love to hear from you — get in touch with our administration
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="py-12 md:py-18 bg-background">
        <div className="container max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* Left Column: Contact Details & Map */}
            <div className="lg:col-span-6 space-y-6">
              <Card className="border border-border/70 shadow-sm overflow-hidden">
                <CardContent className="p-6 sm:p-8">
                  <div className="border-l-4 border-primary pl-4 mb-6">
                    <h2 className="text-2xl font-bold text-primary">
                      Get In Touch
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                      Reach out directly via phone, email, or campus visit
                    </p>
                  </div>
                  
                  <div className="space-y-4 text-foreground">
                    {/* DYNAMIC ADDRESS */}
                    <div className="flex items-start gap-3.5 p-3 rounded-lg bg-muted/30 border border-border/40">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" /> 
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Campus Address</p>
                        <span className="text-sm sm:text-base leading-snug">{contactInfo.address}</span>
                      </div>
                    </div>
                    
                    {/* DYNAMIC PHONE */}
                    <a 
                      href={`tel:${contactInfo.phone.replace(/[^0-9+]/g, '')}`}
                      className="flex items-center gap-3.5 p-3 rounded-lg bg-muted/30 border border-border/40 hover:border-primary/60 hover:bg-primary/5 transition-all text-foreground hover:text-primary group"
                    >
                      <Phone className="h-5 w-5 text-primary shrink-0 transition-transform group-hover:scale-110" /> 
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Telephone</p>
                        <span className="text-sm sm:text-base font-medium">{contactInfo.phone}</span>
                      </div>
                    </a>
                    
                    {/* DYNAMIC MOBILE */}
                    <a 
                      href={`tel:${contactInfo.mobile.replace(/[^0-9+]/g, '')}`}
                      className="flex items-center gap-3.5 p-3 rounded-lg bg-muted/30 border border-border/40 hover:border-primary/60 hover:bg-primary/5 transition-all text-foreground hover:text-primary group"
                    >
                      <Smartphone className="h-5 w-5 text-primary shrink-0 transition-transform group-hover:scale-110" /> 
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Mobile / Helpline</p>
                        <span className="text-sm sm:text-base font-medium">{contactInfo.mobile}</span>
                      </div>
                    </a>
                    
                    {/* DYNAMIC EMAIL */}
                    <a 
                      href={`mailto:${contactInfo.email}`}
                      className="flex items-center gap-3.5 p-3 rounded-lg bg-muted/30 border border-border/40 hover:border-primary/60 hover:bg-primary/5 transition-all text-foreground hover:text-primary group"
                    >
                      <Mail className="h-5 w-5 text-primary shrink-0 transition-transform group-hover:scale-110" /> 
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Email Support</p>
                        <span className="text-sm sm:text-base font-medium">{contactInfo.email}</span>
                      </div>
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Map */}
              <div className="rounded-2xl overflow-hidden border border-border/70 shadow-sm bg-card">
                <div className="p-4 bg-muted/40 border-b border-border/50 flex items-center justify-between">
                  <h3 className="font-bold text-sm sm:text-base text-primary flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-secondary" />
                    Campus Location Map
                  </h3>
                  <span className="text-xs text-muted-foreground">Kharian Campus</span>
                </div>
                <div className="h-[280px] w-full">
                  <iframe
                    title="APS School Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3353.8612717120473!2d73.8870625!3d32.79593750000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391fa1a84b06ee73%3A0xb778b46716848759!2sAPS%26C%20Garrison%20Academy%20Kharian%20Cantt%20Campus!5e0!3m2!1sen!2s!4v1771594504993!5m2!1sen!2s"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-6">
              <Card className="border border-border/70 shadow-md">
                <CardContent className="p-6 sm:p-8">
                  <div className="border-l-4 border-secondary pl-4 mb-6">
                    <h2 className="text-2xl font-bold text-primary">
                      Send us a Message
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                      Fill out the form below and we will respond promptly
                    </p>
                  </div>

                  {submitted ? (
                    <div className="text-center py-10 animate-success">
                      <div className="w-16 h-16 bg-green-100 dark:bg-green-950/40 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                      </div>
                      <h3 className="text-xl font-bold text-green-600 dark:text-green-400 mb-2">Message Sent Successfully!</h3>
                      <p className="text-muted-foreground text-sm sm:text-base">
                        Thank you for contacting us. We'll get back to you soon.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                      <div>
                        <FieldLabel htmlFor="contact-name" required>
                          Your Name
                        </FieldLabel>
                        <Input 
                          id="contact-name"
                          placeholder="John Doe"
                          required
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({...formData, name: e.target.value});
                            if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                          }}
                          aria-required="true"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "contact-name-error" : undefined}
                          className={`h-11 transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                            errors.name ? 'border-destructive focus-visible:ring-destructive' : ''
                          }`}
                        />
                        <FieldError id="contact-name-error" error={errors.name} />
                      </div>

                      <div>
                        <FieldLabel htmlFor="contact-email" required>
                          Your Email
                        </FieldLabel>
                        <Input 
                          id="contact-email"
                          placeholder="john@example.com"
                          type="email" 
                          required
                          value={formData.email}
                          onChange={(e) => {
                            setFormData({...formData, email: e.target.value});
                            if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                          }}
                          aria-required="true"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "contact-email-error" : undefined}
                          className={`h-11 transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary ${
                            errors.email ? 'border-destructive focus-visible:ring-destructive' : ''
                          }`}
                        />
                        <FieldError id="contact-email-error" error={errors.email} />
                      </div>

                      <div>
                        <FieldLabel htmlFor="contact-message" required>
                          Your Message
                        </FieldLabel>
                        <Textarea 
                          id="contact-message"
                          placeholder="How can we help you?"
                          rows={6} 
                          required
                          value={formData.message}
                          onChange={(e) => {
                            setFormData({...formData, message: e.target.value});
                            if (errors.message) setErrors(prev => ({ ...prev, message: null }));
                          }}
                          aria-required="true"
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? "contact-message-error" : undefined}
                          className={`transition-colors border-border/80 focus-visible:ring-2 focus-visible:ring-primary leading-relaxed ${
                            errors.message ? 'border-destructive focus-visible:ring-destructive' : ''
                          }`}
                        />
                        <FieldError id="contact-message-error" error={errors.message} />
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full h-11 bg-primary text-primary-foreground font-semibold shadow-md hover:bg-primary/90 transition-all duration-200"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" /> Send Message
                          </>
                        )}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground mt-3">
                        Your message will be sent directly to our admin team.
                      </p>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;