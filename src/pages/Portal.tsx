// src/pages/Portal.tsx - WITH ANIMATIONS
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Construction, CheckCircle, Phone, Mail, Clock, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";

const features = [
  "Check Attendance Online",
  "View Exam Results",
  "Download Study Material",
  "Submit Fee Online",
  "Communicate with Teachers",
  "Access Digital Library",
];

const Portal = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [rotateTool, setRotateTool] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    // Construction tool rotation animation
    const interval = setInterval(() => {
      setRotateTool(prev => !prev);
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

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
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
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
        
        @keyframes wiggle {
          0%, 100% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(-5deg);
          }
          75% {
            transform: rotate(5deg);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        
        @keyframes constructionShake {
          0% { transform: rotate(0deg); }
          20% { transform: rotate(5deg); }
          40% { transform: rotate(-5deg); }
          60% { transform: rotate(3deg); }
          80% { transform: rotate(-3deg); }
          100% { transform: rotate(0deg); }
        }
        
        .animate-header {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-construction {
          animation: bounce 2s ease-in-out infinite;
        }
        
        .animate-construction-icon {
          transition: all 0.3s ease;
        }
        
        .animate-construction-icon.rotate {
          animation: constructionShake 0.5s ease-in-out;
        }
        
        .animate-feature-item {
          animation: fadeInLeft 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-feature-item:hover {
          transform: translateX(5px);
        }
        
        .animate-feature-item:hover svg {
          transform: scale(1.2);
        }
        
        .animate-feature-item svg {
          transition: all 0.3s ease;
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
        
        .animate-contact-item {
          animation: fadeInRight 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-contact-item:hover {
          transform: translateX(5px);
        }
        
        .animate-contact-item:hover svg {
          transform: scale(1.2);
        }
        
        .animate-contact-item svg {
          transition: all 0.3s ease;
        }
        
        .animate-button {
          transition: all 0.3s ease;
        }
        
        .animate-button:hover {
          transform: scale(1.05);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-button:active {
          transform: scale(0.95);
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
        
        .animate-wiggle {
          animation: wiggle 3s ease-in-out infinite;
        }
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            Student Portal
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Digital campus management and student resources
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 md:py-20 bg-background">
        <div className="container max-w-2xl text-center">
          {/* Under Construction Card */}
          <div className="bg-secondary/15 rounded-2xl p-8 sm:p-10 mb-10 border-2 border-secondary/50 shadow-md">
            <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center mx-auto mb-4 text-secondary">
              <Construction className="h-9 w-9" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary mb-2">
              🚧 Under Construction 🚧
            </h2>
            <p className="text-base sm:text-lg text-foreground/80 font-medium">Coming Soon!</p>
          </div>

          {/* Description */}
          <p className="text-foreground/90 font-medium mb-6 text-base sm:text-lg">
            Our Online Student Portal is currently under development. Soon you will be able to:
          </p>

          {/* Features List */}
          <div className="text-left max-w-md mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
            {features.map((f, index) => (
              <div 
                key={f} 
                className="flex items-center gap-2.5 p-3 rounded-xl bg-card border border-border/60 shadow-xs"
              >
                <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-foreground">
                  {f}
                </span>
              </div>
            ))}
          </div>

          {/* Contact Card */}
          <Card className="mb-8 border border-border/70 shadow-sm text-left">
            <CardContent className="p-6">
              <p className="font-bold text-base text-primary mb-2">
                For now, please contact the school office for:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside pl-1">
                <li>Attendance records</li>
                <li>Result cards</li>
                <li>Fee submission</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="flex flex-col items-center justify-center space-y-3 mb-10">
            <a 
              href="tel:0539240263"
              className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors py-1 px-3 rounded-md hover:bg-muted"
            >
              <Phone className="h-4 w-4 text-primary shrink-0" /> 
              <span>0539240263</span>
            </a>
            <a 
              href="mailto:info@aps.edu.pk"
              className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors py-1 px-3 rounded-md hover:bg-muted"
            >
              <Mail className="h-4 w-4 text-primary shrink-0" /> 
              <span>info@aps.edu.pk</span>
            </a>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-4 w-4 text-primary shrink-0" /> 
              <span>Mon–Fri, 8:00 AM – 2:00 PM</span>
            </div>
          </div>

          {/* Back Button */}
          <Link to="/">
            <Button 
              size="lg" 
              className="min-h-[46px] px-8 bg-primary text-primary-foreground font-semibold shadow-md hover:bg-primary/90 transition-all group"
            >
              <ArrowLeft className="h-4 w-4 mr-2 transition-transform duration-200 group-hover:-translate-x-1" />
              Back to Home
            </Button>
          </Link>

          {/* Fun Fact */}
          <p className="text-xs text-muted-foreground mt-8">
            ⚡ We're working hard to bring you the best portal experience!
          </p>
        </div>
      </section>
    </div>
  );
};

export default Portal;