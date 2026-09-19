import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Eye, FileText, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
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
              <ShieldCheck className="h-3.5 w-3.5" /> Data Protection & Privacy
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-white/90 text-sm md:text-base max-w-2xl leading-relaxed">
              Army Public School & College (Garrison Academy Kharian) is committed to protecting the privacy, security, and personal data of our students, parents, faculty, and website visitors.
            </p>
            <p className="text-xs text-white/70">
              Last updated: September 2026 • Governed by APSACS Administrative Standards
            </p>
          </div>
        </div>

        {/* Policy Content */}
        <div className="bg-card text-card-foreground rounded-2xl shadow-sm border border-border/80 p-6 md:p-10 space-y-8">
          {/* Section 1 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">1. Information We Collect</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              We collect information to provide better educational services, admissions management, and institutional communication. Information collected includes:
            </p>
            <ul className="space-y-2 pl-12 text-sm md:text-base text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span><strong>Personal Identification:</strong> Student name, date of birth, guardian name, CNIC/B-Form numbers, and contact details provided during admission or portal sign-up.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span><strong>Academic & Administrative Records:</strong> Batch information, attendance data, fee status, roll numbers, and official communications.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span><strong>Technical & Usage Data:</strong> Browser type, device details, IP address, and cookie preferences stored locally to enhance browsing performance.</span>
              </li>
            </ul>
          </section>

          <hr className="border-border/60" />

          {/* Section 2 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">2. How We Use Your Information</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              Collected information is strictly used for official school and academic management purposes, including:
            </p>
            <ul className="space-y-2 pl-12 text-sm md:text-base text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Processing online admission requests and verification of submitted documentation.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Providing secure portal access for student results, announcements, and faculty interaction.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Sending important school alerts, parent-teacher meeting notifications, and fee schedules.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>Maintaining campus security, legal compliance, and operational efficiency under APSACS regulations.</span>
              </li>
            </ul>
          </section>

          <hr className="border-border/60" />

          {/* Section 3 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">3. Data Protection & Confidentiality</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              We employ strict technical, administrative, and physical security measures to safeguard your personal data. We enforce role-based access control ensuring that student records are accessible only by authorized administration staff and assigned teachers.
            </p>
            <div className="pl-12 p-4 rounded-xl bg-muted/40 border border-border/60 text-xs md:text-sm text-muted-foreground">
              <strong>Strict Commitment:</strong> APS&C Garrison Academy Kharian does NOT sell, rent, or trade student, parent, or staff personal data to any third-party commercial entities under any circumstances.
            </div>
          </section>

          <hr className="border-border/60" />

          {/* Section 4 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">4. Cookies & Local Storage</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              Our website uses essential cookies and local browser storage (`localStorage`) to remember user preferences (such as light/dark theme settings and session login status). You can manage or disable non-essential cookie preferences at any time using the Cookie Settings control in the site footer.
            </p>
          </section>

          <hr className="border-border/60" />

          {/* Section 5 */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">5. Your Rights & Contact Information</h2>
            </div>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed pl-12">
              Parents and guardians have the right to inspect, update, or correct their child's official profile information on record. For any privacy queries or data requests, please contact the campus administration:
            </p>
            <div className="pl-12 space-y-1 text-sm text-foreground">
              <p><strong>APS&C Garrison Academy Kharian</strong></p>
              <p className="text-muted-foreground">Quaid-e-Azam Avenue, Kharian Cantt, Gujrat, Punjab 50070, Pakistan</p>
              <p className="text-muted-foreground">Phone: <a href="tel:+92539240263" className="text-primary hover:underline">+92 53 9240263</a></p>
              <p className="text-muted-foreground">Official Email: <a href="mailto:info@aps.edu.pk" className="text-primary hover:underline">info@aps.edu.pk</a></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
