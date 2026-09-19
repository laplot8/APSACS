// src/pages/Admissions.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileDown, Phone, Mail, Clock, Download, Eye } from "lucide-react";
import { useDialog } from "@/contexts/DialogContext";
import { openPdfPreview } from "@/lib/pdfUtils";

// Default fee structure
const defaultFees = [
  { id: 'fee-1', category: "Play Group", admissionFee: 5000, tuitionFee: 3000, annualCharges: 2000, total: 10000 },
  { id: 'fee-2', category: "Nursery", admissionFee: 5000, tuitionFee: 3200, annualCharges: 2000, total: 10200 },
  { id: 'fee-3', category: "Kindergarten", admissionFee: 6000, tuitionFee: 3500, annualCharges: 2500, total: 12000 },
];

const steps = [
  { num: "1", title: "Obtain Admission Form", desc: "Download from website or collect from the school office." },
  { num: "2", title: "Submit Required Documents", desc: "Birth Certificate, Previous Results, Passport Photos, B-Form." },
  { num: "3", title: "Entrance Test / Interview", desc: "Date and time will be communicated after form submission." },
  { num: "4", title: "Fee Submission", desc: "Submit fee at the school bank counter after selection confirmation." },
];

const Admissions = () => {
  const { alert: showAlert } = useDialog();
  const [isVisible, setIsVisible] = useState(false);
  
  const [feeStructure, setFeeStructure] = useState(() => {
    const saved = localStorage.getItem('aps_fee_structure');
    return saved ? JSON.parse(saved) : defaultFees;
  });

  const [admissionForm, setAdmissionForm] = useState(() => {
    const saved = localStorage.getItem('aps_admission_form');
    return saved ? JSON.parse(saved) : {
      formUrl: '',
      formName: 'Admission Form 2025-26.pdf',
      hasForm: false
    };
  });

  const [admissionSettings, setAdmissionSettings] = useState(() => {
    const saved = localStorage.getItem('aps_admissions');
    return saved ? JSON.parse(saved) : {
      admissionsOpen: true,
      academicYear: '2025-2026',
      contactInfo: {
        phone: '0539240263',
        email: 'info@aps.edu.pk',
        address: 'Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan'
      }
    };
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const savedFees = localStorage.getItem('aps_fee_structure');
      if (savedFees) setFeeStructure(JSON.parse(savedFees));
      
      const savedForm = localStorage.getItem('aps_admission_form');
      if (savedForm) setAdmissionForm(JSON.parse(savedForm));
      
      const savedAdmissions = localStorage.getItem('aps_admissions');
      if (savedAdmissions) setAdmissionSettings(JSON.parse(savedAdmissions));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleDownloadForm = () => {
    if (admissionForm.formUrl) {
      // If it's a data URL (uploaded file)
      if (admissionForm.formUrl.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = admissionForm.formUrl;
        link.download = admissionForm.formName || 'admission-form.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // If it's an external URL
        window.open(admissionForm.formUrl, '_blank');
      }
    } else {
      showAlert('Admission form not available yet. Please contact school office.', {
        title: 'Admissions Form',
        type: 'info'
      });
    }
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
          transform: translateY(-5px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        
        .animate-step {
          animation: fadeInLeft 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-step:hover {
          transform: translateX(5px);
        }
        
        .animate-step:hover .step-number {
          transform: scale(1.1);
          background-color: hsl(var(--secondary));
        }
        
        .step-number {
          transition: all 0.3s ease;
        }
        
        .animate-table {
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-table tr {
          transition: all 0.3s ease;
        }
        
        .animate-table tr:hover {
          background-color: hsl(var(--muted));
          transform: scale(1.01);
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
        
        .animate-contact-item {
          animation: fadeInRight 0.5s ease-out;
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
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            Admissions {admissionSettings.academicYear}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Join the APS family — Admissions are now {admissionSettings.admissionsOpen ? 'open' : 'closed'}
          </p>
        </div>
      </section>

      {/* Banner */}
      <section className="py-10">
        <div className="container max-w-4xl">
          <Card className="bg-secondary/15 border-secondary border-2 text-center shadow-md overflow-hidden">
            <CardContent className="py-8 px-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary text-secondary-foreground mb-3">
                {admissionSettings.admissionsOpen ? 'Admissions Open' : 'Admissions Closed'}
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-2">
                ADMISSIONS {admissionSettings.admissionsOpen ? 'OPEN' : 'CLOSED'} FOR SESSION {admissionSettings.academicYear}
              </h2>
              {admissionSettings.endDate && (
                <p className="text-base sm:text-lg text-foreground font-medium mt-2">
                  Last Date: <strong className="text-primary">{new Date(admissionSettings.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</strong>
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Steps */}
      <section className="py-14 md:py-18 bg-muted/40 border-y border-border/40">
        <div className="container max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">
              Admission Process
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Follow these simple steps to complete your admission application
            </p>
          </div>
          <div className="space-y-4">
            {steps.map((s, index) => (
              <div 
                key={s.num} 
                className="flex gap-4 sm:gap-5 items-start bg-card p-5 sm:p-6 rounded-xl border border-border/60 shadow-xs hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-base sm:text-lg shadow-sm">
                  {s.num}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-base sm:text-lg text-primary mb-1">
                    {s.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fee Structure */}
      <section className="py-14 md:py-18 bg-background">
        <div className="container max-w-3xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">
              Fee Structure
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Transparent, standardized tuition schedule for current session
            </p>
          </div>
          
          <div className="table-responsive-wrapper rounded-xl border border-border shadow-sm bg-card overflow-x-auto">
            <Table className="min-w-[560px]">
              <TableHeader>
                <TableRow className="bg-primary hover:bg-primary border-b border-primary">
                  <TableHead className="text-primary-foreground font-bold py-3.5 px-4 text-left">Category</TableHead>
                  <TableHead className="text-primary-foreground font-bold py-3.5 px-4 text-right">Admission</TableHead>
                  <TableHead className="text-primary-foreground font-bold py-3.5 px-4 text-right">Tuition</TableHead>
                  <TableHead className="text-primary-foreground font-bold py-3.5 px-4 text-right">Annual</TableHead>
                  <TableHead className="text-primary-foreground font-bold py-3.5 px-4 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feeStructure.map((fee: any, index) => (
                  <TableRow 
                    key={fee.id} 
                    className="hover:bg-muted/60 transition-colors border-b border-border/50"
                  >
                    <TableCell className="font-semibold text-foreground py-3.5 px-4">{fee.category}</TableCell>
                    <TableCell className="text-right py-3.5 px-4 text-muted-foreground">Rs. {fee.admissionFee?.toLocaleString()}</TableCell>
                    <TableCell className="text-right py-3.5 px-4 text-muted-foreground">Rs. {fee.tuitionFee?.toLocaleString()}</TableCell>
                    <TableCell className="text-right py-3.5 px-4 text-muted-foreground">Rs. {fee.annualCharges?.toLocaleString()}</TableCell>
                    <TableCell className="text-right py-3.5 px-4 font-bold text-primary">Rs. {fee.total?.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2.5 sm:hidden">
            Scroll horizontally to view all fee columns &rarr;
          </p>
        </div>
      </section>

      {/* Download */}
      <section className="py-14 md:py-18 bg-muted/40 border-y border-border/40">
        <div className="container max-w-2xl text-center">
          <Card className="bg-card border-border/80 shadow-sm p-6 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-3">
              Download Admission Form
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base mb-6 max-w-md mx-auto">
              Download the admission form and submit it at the school office.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {(admissionForm.hasForm || admissionForm.formUrl) && (
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-primary/40 text-primary hover:bg-primary/10 min-h-[46px] px-6 font-semibold shadow-xs transition-all duration-200"
                  onClick={() => openPdfPreview(admissionForm.formUrl, admissionForm.formName)}
                >
                  <Eye className="h-5 w-5 mr-2" /> 
                  Preview Form
                </Button>
              )}
              <Button 
                size="lg" 
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90 min-h-[46px] px-8 font-semibold shadow-md transition-all duration-200 hover:shadow-lg"
                onClick={handleDownloadForm}
                disabled={!admissionForm.hasForm && !admissionForm.formUrl}
              >
                <Download className="h-5 w-5 mr-2" /> 
                {admissionForm.hasForm || admissionForm.formUrl ? 'Download Form' : 'Form Coming Soon'}
              </Button>
            </div>
            {!admissionForm.hasForm && !admissionForm.formUrl && (
              <p className="text-xs text-muted-foreground mt-3">
                Form will be available soon. Please check back later.
              </p>
            )}
          </Card>
        </div>
      </section>

      {/* Contact */}
      <section className="py-14 md:py-18 bg-background">
        <div className="container max-w-xl text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-6">
            Admission Office
          </h2>
          <div className="flex flex-col items-center justify-center space-y-4 text-foreground">
            {/* Phone */}
            <a 
              href={`tel:${(admissionSettings.contactInfo?.phone || '0539240263').replace(/[^0-9+]/g, '')}`}
              className="flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-border/50 hover:border-primary hover:bg-primary/5 transition-all text-sm sm:text-base font-medium text-foreground hover:text-primary w-full max-w-sm"
              aria-label="Call Admissions Office"
            >
              <Phone className="h-4 w-4 text-primary shrink-0" /> 
              <span>{admissionSettings.contactInfo?.phone || '0539240263'}</span>
            </a>
            
            {/* Email */}
            <a 
              href={`mailto:${admissionSettings.contactInfo?.email || 'info@aps.edu.pk'}`}
              className="flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-border/50 hover:border-primary hover:bg-primary/5 transition-all text-sm sm:text-base font-medium text-foreground hover:text-primary w-full max-w-sm"
              aria-label="Email Admissions Office"
            >
              <Mail className="h-4 w-4 text-primary shrink-0" /> 
              <span>{admissionSettings.contactInfo?.email || 'info@aps.edu.pk'}</span>
            </a>
            
            {/* Timing */}
            <div className="flex items-center justify-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-muted-foreground">
              <Clock className="h-4 w-4 text-primary shrink-0" /> 
              <span>Monday – Friday, 8:00 AM – 2:00 PM</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Admissions;