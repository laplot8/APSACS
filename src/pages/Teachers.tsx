// src/pages/Teachers.tsx - WITH ANIMATIONS (no rotations)
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { User, Star } from "lucide-react";

const departmentOptions = [
  "Science",
  "Arts",
  "Commerce",
  "Computer Science",
  "Mathematics",
  "Languages",
  "Islamiat",
  "Physical Education",
  "Other"
];

const defaultTeachers = [
  { 
    id: 't1',
    name: "Mr. Ali Khan", 
    designation: "Senior Mathematics Teacher",
    experience: 15,
    achievement: "Best Teacher Award 2024", 
    department: "Science",
    photo: "",
    email: "ali.khan@aps.edu.pk",
    qualification: "M.Sc Mathematics",
    active: true
  },
  { 
    id: 't2',
    name: "Ms. Sara Ahmed", 
    designation: "Science Coordinator",
    experience: 12,
    achievement: "Science Coordinator", 
    department: "Science",
    photo: "",
    email: "sara.ahmed@aps.edu.pk",
    qualification: "M.Phil Chemistry",
    active: true
  },
  { 
    id: 't3',
    name: "Mr. Ahmed Raza", 
    designation: "English Dept Head",
    experience: 10,
    achievement: "English Dept Head", 
    department: "Arts",
    photo: "",
    email: "ahmed.raza@aps.edu.pk",
    qualification: "MA English",
    active: true
  },
  { 
    id: 't4',
    name: "Ms. Fatima Noor", 
    designation: "Arts Incharge",
    experience: 8,
    achievement: "Arts Incharge", 
    department: "Arts",
    photo: "",
    email: "fatima.noor@aps.edu.pk",
    qualification: "MA Islamiat",
    active: true
  },
  { 
    id: 't5',
    name: "Mr. Usman Tariq", 
    designation: "Commerce Coordinator",
    experience: 7,
    achievement: "Commerce Coordinator", 
    department: "Commerce",
    photo: "",
    email: "usman.tariq@aps.edu.pk",
    qualification: "M.Com",
    active: true
  },
  { 
    id: 't6',
    name: "Mr. Zeeshan Malik", 
    designation: "IT Department Head",
    experience: 5,
    achievement: "IT Department Head", 
    department: "Computer Science",
    photo: "",
    email: "zeeshan.malik@aps.edu.pk",
    qualification: "BS Computer Science",
    active: true
  },
];

const Teachers = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [teachers, setTeachers] = useState(() => {
    const saved = localStorage.getItem('aps_teachers');
    return saved ? JSON.parse(saved) : defaultTeachers;
  });

  const [departments, setDepartments] = useState(() => {
    // Group teachers by department
    const deptMap: Record<string, string[]> = {};
    teachers.filter((t: any) => t.active !== false).forEach((t: any) => {
      const dept = t.department || 'General';
      if (!deptMap[dept]) {
        deptMap[dept] = [];
      }
      deptMap[dept].push(t.name);
    });

    return Object.entries(deptMap).map(([name, teacherList]) => ({
      name: `${name} Department`,
      teachers: teacherList.join(', ')
    }));
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('aps_teachers');
      if (saved) {
        const teacherData = JSON.parse(saved);
        setTeachers(teacherData);

        // Update departments
        const deptMap: Record<string, string[]> = {};
        teacherData.filter((t: any) => t.active !== false).forEach((t: any) => {
          const dept = t.department || 'General';
          if (!deptMap[dept]) {
            deptMap[dept] = [];
          }
          deptMap[dept].push(t.name);
        });

        setDepartments(Object.entries(deptMap).map(([name, teacherList]) => ({
          name: `${name} Department`,
          teachers: teacherList.join(', ')
        })));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Filter active teachers
  const activeTeachers = teachers.filter((t: any) => t.active !== false);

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
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        
        .animate-header {
          animation: fadeInUp 0.8s ease-out;
        }
        
        .animate-section {
          animation: fadeInUp 0.8s ease-out;
          animation-fill-mode: both;
        }
        
        .animate-teacher-card {
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-teacher-card:hover {
          transform: translateY(-8px) scale(1.03);
          box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.2);
        }
        
        .animate-teacher-card:hover .teacher-image {
          transform: scale(1.1);
          border-color: hsl(var(--secondary));
        }
        
        .animate-teacher-card:hover .teacher-name {
          color: hsl(var(--secondary));
        }
        
        .animate-teacher-card:hover .teacher-icon {
          transform: scale(1.2);
          color: hsl(var(--secondary));
        }
        
        .teacher-image {
          transition: all 0.5s ease;
        }
        
        .teacher-name {
          transition: all 0.3s ease;
        }
        
        .teacher-icon {
          transition: all 0.3s ease;
        }
        
        .animate-department-card {
          animation: fadeInLeft 0.5s ease-out;
          animation-fill-mode: both;
          transition: all 0.3s ease;
        }
        
        .animate-department-card:hover {
          transform: translateX(5px);
          box-shadow: 0 5px 20px -5px rgba(0, 0, 0, 0.2);
        }
        
        .animate-department-card:hover .department-name {
          color: hsl(var(--secondary));
        }
        
        .department-name {
          transition: all 0.3s ease;
        }
        
        .animate-star {
          transition: all 0.3s ease;
        }
        
        .animate-teacher-card:hover .animate-star {
          transform: scale(1.2);
          color: hsl(var(--secondary));
        }
        
        .float-animation {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>

      {/* Header */}
      <section className="bg-primary text-primary-foreground py-14 md:py-20 animate-header relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient opacity-15 pointer-events-none"></div>
        <div className="container text-center relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            Our Best Teachers
          </h1>
          <p className="mt-3 text-base sm:text-lg text-primary-foreground/85 max-w-xl mx-auto">
            Excellence in Education through Passionate Mentorship
          </p>
        </div>
      </section>

      {/* Teachers Grid */}
      <section className="py-14 md:py-18 bg-background">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">
              Distinguished Faculty
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Meet our qualified, dedicated educators committed to student growth
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {activeTeachers.map((t: any, index: number) => (
              <Card 
                key={t.id} 
                className="flex flex-col h-full text-center border border-border/70 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <CardContent className="pt-8 pb-6 px-6 flex flex-col flex-1 items-center">
                  <div className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-secondary overflow-hidden bg-primary/10 flex items-center justify-center shrink-0 shadow-sm transition-all duration-300 group-hover:border-primary group-hover:shadow-md">
                    {t.photo ? (
                      <img 
                        src={t.photo} 
                        alt={t.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <User className="h-12 w-12 text-primary/70 transition-colors duration-300 group-hover:text-primary" />
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-foreground transition-colors duration-300 group-hover:text-primary">
                    {t.name}
                  </h3>
                  <p className="text-primary font-medium text-sm mt-0.5">
                    {t.designation || t.department}
                  </p>
                  <p className="text-muted-foreground text-xs mt-1 font-normal">
                    {t.experience} {t.experience === 1 ? 'year' : 'years'} experience
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t.qualification}
                  </p>
                  
                  {t.achievement && (
                    <div className="mt-auto pt-5 w-full">
                      <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/15 text-secondary border border-secondary/20 text-xs font-semibold">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span>{t.achievement}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section className="py-14 md:py-18 bg-muted/40 border-t border-border/40">
        <div className="container max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">
              Academic Departments
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Faculty distribution across core academic disciplines
            </p>
          </div>
          <div className="space-y-4">
            {departments.map((d, index) => (
              <Card 
                key={index} 
                className="border border-border/70 border-l-4 border-l-primary shadow-xs hover:shadow-sm transition-all duration-200"
              >
                <CardContent className="p-5 sm:p-6">
                  <h3 className="font-bold text-base sm:text-lg text-primary mb-1">
                    {d.name}
                  </h3>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    <span className="font-medium text-foreground">Faculty: </span>{d.teachers}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Teachers;