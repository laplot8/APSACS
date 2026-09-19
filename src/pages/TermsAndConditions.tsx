import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileCheck, Shield, Scale, BookOpen, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const TermsAndConditions: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className={`min-h-screen bg-gradient-to-b from-gray-50 via-background to-gray-50/50 py-8 md:py-14 px-4 transition-all duration-700 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`}>
      <div className="container mx-auto max-w-4xl">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-primary via-primary/95 to-primary text-white rounded-2xl p-6 md:p-10 shadow-xl mb-8 relative overflow-hidden">
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-md">
              <Scale className="h-3.5 w-3.5" /> Institutional Rules & Terms
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
              Terms & Conditions
            </h1>
            <p className="text-white/90 text-sm md:text-base max-w-2xl leading-relaxed">
              Welcome to the official web portal of Army Public School & College (Garrison Academy Kharian). By accessing or using our portal services, you agree to comply with the following institutional terms and policies.
            </p>
            <p className="text-xs text-white/70">
              Last updated: September 2026 • APSACS Secretariat Guidelines
            </p>
          </div>
        </div>

        {/* Terms Content */}
        <div className="bg-card text-card-foreground rounded-2xl shadow-sm border border-border/80 p-6 md:p-10 space-y-8">
          {/* Section 1 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <FileCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">1. Acceptance of Terms</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              By using this website, student portal, online admission forms, or community features provided by APS&C Garrison Academy Kharian, you signify your agreement to these Terms & Conditions. If you do not agree with any part of these terms, please refrain from using the portal services.
            </p>
          </section>

          <hr className="border-border/60" />

          {/* Section 2 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Shield className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">2. User Accounts & Security</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              Students, parents, and faculty members who receive account login credentials for the portal must adhere to proper digital conduct:
            </p>
            <ul className="space-y-2 pl-12 text-sm md:text-base text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>You are responsible for maintaining the confidentiality of your portal credentials (email and password).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Unauthorized account sharing or attempting to bypass portal authorization security is strictly prohibited.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Users must immediately notify the administration if they suspect unauthorized access to their account.</span>
              </li>
            </ul>
          </section>

          <hr className="border-border/60" />

          {/* Section 3 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">3. Academic & Admission Rules</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              All online admission applications, document uploads, and fee structures displayed on the website are subject to official verification by the School Administration:
            </p>
            <ul className="space-y-2 pl-12 text-sm md:text-base text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Submitting false, forged, or misleading documents during registration will result in immediate disqualification or cancellation of admission.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Fee schedules and admission deadlines posted on the website are binding as per official school circulars.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Attendance, examination rules, and student discipline are governed by the official APSACS Code of Conduct.</span>
              </li>
            </ul>
          </section>

          <hr className="border-border/60" />

          {/* Section 4 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Scale className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">4. Intellectual Property & Brand Assets</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              All website content, including the school logo/crest, official insignia, academic curriculum notes, photographs, event videos, and software interface designs, are the intellectual property of APS&C Garrison Academy Kharian. Reproducing, republishing, or redistributing school assets for unauthorized commercial purposes without prior written consent is strictly prohibited.
            </p>
          </section>

          <hr className="border-border/60" />

          {/* Section 5 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">5. Service Availability & Modifications</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              The administration reserves the right to update, modify, or temporarily suspend web portal services for scheduled maintenance, security upgrades, or policy updates without prior individual notice.
            </p>
          </section>

          <hr className="border-border/60" />

          {/* Contact Footer Note */}
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs md:text-sm text-muted-foreground flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span>Have questions about institutional policies or portal terms?</span>
            <Link
              to="/contact"
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors shrink-0"
            >
              Contact Administration
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
