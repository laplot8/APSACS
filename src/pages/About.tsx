// src/pages/About.tsx - WITH ANIMATIONS (rotations removed)
import { Card, CardContent } from "@/components/ui/card";
import { User, Star, Award, BookOpen, Heart } from "lucide-react";
import directorPhoto from "@/assets/director-photo.jpg";
import { useEffect, useState } from "react";

const values = [
  { icon: Star, name: "Excellence", desc: "Striving for the highest standards in academics and character." },
  { icon: Award, name: "Integrity", desc: "Upholding honesty and strong moral principles." },
  { icon: BookOpen, name: "Discipline", desc: "Fostering self-control and respect for rules." },
  { icon: Heart, name: "Respect", desc: "Valuing every individual and embracing diversity." },
];

const About = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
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
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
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
        
        .animate-image {
          animation: scaleIn 0.8s ease-out;
          transition: all 0.5s ease;
        }
        
        .animate-image:hover {
          transform: scale(1.05);
          border-color: hsl(var(--primary));
        }
        
        .animate-value {
          animation: scaleIn 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-value:hover {
          transform: translateY(-5px) scale(1.05);
          background: rgba(255, 255, 255, 0.15);
        }
        
        .animate-icon {
          transition: all 0.3s ease;
        }
        
        .animate-icon:hover {
          transform: scale(1.2);
          color: hsl(var(--secondary));
        }
        
        .float-animation {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>

      {/* Page Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            About APS School & College
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Learn about our history, vision, and values
          </p>
        </div>
      </section>

      {/* History */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container max-w-3xl">
          <div className="border-l-4 border-secondary pl-5 sm:pl-7 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">
              Our History
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Four decades of academic distinction</p>
          </div>
          <div className="space-y-4 text-foreground/90 leading-relaxed text-base sm:text-lg">
            <p>
              The Army Public School & College System (APSACS) was established in 1978 under the patronage of the Pakistan Army to provide quality education to the children of armed forces personnel and civilians. Over the decades, the system has grown into one of the largest and most respected educational networks in Pakistan.
            </p>
            <p>
              APS School & College, Rawalpindi Sectt Branch, has been serving the community for over four decades. Our institution has produced thousands of graduates who have excelled in various fields including medicine, engineering, armed forces, civil services, and business.
            </p>
            <p>
              With a focus on holistic development, our school combines academic rigor with co-curricular activities, sports, and character building to prepare students for the challenges of the modern world.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 md:py-20 bg-muted/50 border-y border-border/40">
        <div className="container grid md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl">
          <Card className="flex flex-col h-full border-t-4 border-t-secondary shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6 sm:p-8 flex flex-col flex-1">
              <h3 className="text-xl sm:text-2xl font-bold text-primary mb-4 flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                Our Vision
              </h3>
              <p className="text-foreground/85 leading-relaxed flex-1">
                To be the leading educational institution in Pakistan, recognized for academic excellence, innovative teaching methods, and the development of well-rounded individuals who contribute positively to society.
              </p>
            </CardContent>
          </Card>
          <Card className="flex flex-col h-full border-t-4 border-t-secondary shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6 sm:p-8 flex flex-col flex-1">
              <h3 className="text-xl sm:text-2xl font-bold text-primary mb-4 flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                Our Mission
              </h3>
              <p className="text-foreground/85 leading-relaxed flex-1">
                To provide quality education that nurtures intellectual curiosity, builds strong character, and equips students with the skills and values necessary to become responsible citizens and future leaders of Pakistan.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Director's Message */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container max-w-4xl">
          <div className="bg-card border border-border/60 rounded-2xl p-6 sm:p-10 shadow-sm grid md:grid-cols-[220px_1fr] gap-8 items-center">
            <div className="flex flex-col items-center text-center">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-secondary shadow-md shrink-0">
                <img 
                  src={directorPhoto} 
                  alt="Brig (R) Mazhar Iqbal - Director APSACS" 
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-lg text-primary mt-4">
                Brig (R) Mazhar Iqbal
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                Director APSACS
              </p>
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4">
                Director's Message
              </h2>
              <blockquote className="border-l-2 border-secondary pl-4 italic text-foreground/90 leading-relaxed mb-4 text-sm sm:text-base bg-secondary/5 py-2 rounded-r-md">
                "Education is the most powerful weapon which you can use to change the world. At APSACS, we are not merely teaching subjects; we are shaping the minds and souls of the next generation."
              </blockquote>
              <p className="text-foreground/85 leading-relaxed text-sm sm:text-base">
                "Our commitment to excellence extends beyond academics. We strive to instill in our students the values of patriotism, discipline, and service to humanity. I am proud of the legacy we have built and excited about the future that lies ahead."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 md:py-20 bg-primary text-primary-foreground">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3">
              Our Core Values
            </h2>
            <p className="text-primary-foreground/80 text-sm sm:text-base">
              The foundational pillars that guide our education and culture.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {values.map((v, index) => (
              <div 
                key={v.name} 
                className="text-center bg-primary-foreground/10 hover:bg-primary-foreground/15 border border-primary-foreground/10 rounded-xl p-6 transition-all duration-300 flex flex-col items-center justify-between group"
              >
                <div className="w-14 h-14 rounded-full bg-primary-foreground/15 flex items-center justify-center mx-auto mb-4 transition-transform duration-300 group-hover:scale-110">
                  <v.icon className="h-7 w-7 text-secondary group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="font-bold text-lg mb-2">
                  {v.name}
                </h3>
                <p className="text-sm opacity-85 leading-relaxed">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;