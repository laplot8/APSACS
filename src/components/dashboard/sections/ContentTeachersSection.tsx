import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2, Edit, Save, X, Eye, EyeOff, GraduationCap, User } from 'lucide-react';
import { Teacher } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateEmail } from '@/lib/validation';
import { cn } from '@/lib/utils';

interface ContentTeachersSectionProps {
  teachers: Teacher[];
  activeDepartments: string[];
  showAddTeacher: boolean;
  setShowAddTeacher: (show: boolean) => void;
  newTeacher: Partial<Teacher>;
  setNewTeacher: React.Dispatch<React.SetStateAction<Partial<Teacher>>>;
  editingTeacher: string | null;
  setEditingTeacher: (id: string | null) => void;
  onAddTeacher: () => void;
  onUpdateTeacher: (id: string) => void;
  onToggleTeacherActive: (id: string) => void;
  onDeleteTeacher: (id: string) => void;
}

export const ContentTeachersSection: React.FC<ContentTeachersSectionProps> = ({
  teachers,
  activeDepartments,
  showAddTeacher,
  setShowAddTeacher,
  newTeacher,
  setNewTeacher,
  editingTeacher,
  setEditingTeacher,
  onAddTeacher,
  onUpdateTeacher,
  onToggleTeacherActive,
  onDeleteTeacher,
}) => {
  const [teacherErrors, setTeacherErrors] = useState<{
    name?: string;
    email?: string;
    designation?: string;
    department?: string;
  }>({});

  const handleAddSubmit = () => {
    const errors: {
      name?: string;
      email?: string;
      designation?: string;
      department?: string;
    } = {};

    if (!newTeacher.name?.trim()) {
      errors.name = 'Full name is required';
    }
    const emailErr = validateEmail(newTeacher.email);
    if (emailErr) {
      errors.email = emailErr;
    }
    if (!newTeacher.designation?.trim()) {
      errors.designation = 'Designation is required';
    }
    if (!newTeacher.department?.trim()) {
      errors.department = 'Please select a department';
    }

    if (Object.keys(errors).length > 0) {
      setTeacherErrors(errors);
      focusFirstInvalidField(['teacher-name', 'teacher-email', 'teacher-designation', 'teacher-department'], errors);
      return;
    }

    setTeacherErrors({});
    onAddTeacher();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Faculty & Teachers Management
        </h3>
        <Button
          size="sm"
          onClick={() => {
            setTeacherErrors({});
            setShowAddTeacher(true);
          }}
          className="transition-transform hover:scale-105 active:scale-95 bg-primary text-primary-foreground font-semibold"
        >
          <PlusCircle className="h-4 w-4 mr-1" />
          Add Teacher
        </Button>
      </div>

      {/* Add Teacher Form */}
      {showAddTeacher && (
        <div className="border border-border/80 rounded-xl p-5 bg-muted/20 space-y-4">
          <h4 className="font-medium text-sm text-foreground">Add New Faculty Member</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="teacher-name" required error={teacherErrors.name}>
                Full Name
              </FieldLabel>
              <Input
                id="teacher-name"
                placeholder="e.g. Dr. Ayesha Khan"
                value={newTeacher.name || ''}
                onChange={(e) => {
                  setNewTeacher({ ...newTeacher, name: e.target.value });
                  if (teacherErrors.name) setTeacherErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!teacherErrors.name}
                aria-describedby={teacherErrors.name ? "teacher-name-error" : undefined}
                className={cn("text-sm", teacherErrors.name && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="teacher-name-error" error={teacherErrors.name} />
            </div>

            <div>
              <FieldLabel htmlFor="teacher-email" required error={teacherErrors.email}>
                Email Address
              </FieldLabel>
              <Input
                id="teacher-email"
                type="email"
                placeholder="e.g. ayesha.khan@apsacs.edu.pk"
                value={newTeacher.email || ''}
                onChange={(e) => {
                  setNewTeacher({ ...newTeacher, email: e.target.value });
                  if (teacherErrors.email) setTeacherErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!teacherErrors.email}
                aria-describedby={teacherErrors.email ? "teacher-email-error" : undefined}
                className={cn("text-sm", teacherErrors.email && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="teacher-email-error" error={teacherErrors.email} />
            </div>

            <div>
              <FieldLabel htmlFor="teacher-designation" required error={teacherErrors.designation}>
                Designation
              </FieldLabel>
              <Input
                id="teacher-designation"
                placeholder="e.g. Senior Lecturer / Head of Section"
                value={newTeacher.designation || ''}
                onChange={(e) => {
                  setNewTeacher({ ...newTeacher, designation: e.target.value });
                  if (teacherErrors.designation) setTeacherErrors((prev) => ({ ...prev, designation: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!teacherErrors.designation}
                aria-describedby={teacherErrors.designation ? "teacher-designation-error" : undefined}
                className={cn("text-sm", teacherErrors.designation && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="teacher-designation-error" error={teacherErrors.designation} />
            </div>

            <div>
              <FieldLabel htmlFor="teacher-department" required error={teacherErrors.department}>
                Department
              </FieldLabel>
              <select
                id="teacher-department"
                value={newTeacher.department || ''}
                onChange={(e) => {
                  setNewTeacher({ ...newTeacher, department: e.target.value });
                  if (teacherErrors.department) setTeacherErrors((prev) => ({ ...prev, department: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!teacherErrors.department}
                aria-describedby={teacherErrors.department ? "teacher-department-error" : undefined}
                className={cn(
                  "w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground transition-colors",
                  teacherErrors.department && "border-destructive focus:ring-destructive focus:border-destructive"
                )}
              >
                <option value="">Select Department</option>
                {activeDepartments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <FieldError id="teacher-department-error" error={teacherErrors.department} />
            </div>

            <div>
              <FieldLabel htmlFor="teacher-qualification" optional>
                Qualification
              </FieldLabel>
              <Input
                id="teacher-qualification"
                placeholder="e.g. M.Phil in Mathematics"
                value={newTeacher.qualification || ''}
                onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })}
                className="text-sm"
              />
            </div>

            <div>
              <FieldLabel htmlFor="teacher-experience" optional>
                Experience (years)
              </FieldLabel>
              <Input
                id="teacher-experience"
                type="number"
                min="0"
                placeholder="e.g. 5"
                value={newTeacher.experience !== undefined ? newTeacher.experience : ''}
                onChange={(e) => setNewTeacher({ ...newTeacher, experience: parseInt(e.target.value, 10) || 0 })}
                className="text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <FieldLabel htmlFor="teacher-achievement" optional>
                Key Achievements / Awards
              </FieldLabel>
              <Input
                id="teacher-achievement"
                placeholder="e.g. Best Teacher Award 2024, Published 3 research papers"
                value={newTeacher.achievement || ''}
                onChange={(e) => setNewTeacher({ ...newTeacher, achievement: e.target.value })}
                className="text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <MediaUploader
                label="Teacher Profile Photo"
                value={newTeacher.photo || ''}
                onChange={(url) => setNewTeacher({ ...newTeacher, photo: url })}
                folder="teachers"
                aspectRatio="avatar"
              />
            </div>

            <div className="md:col-span-2 flex gap-2 pt-2">
              <Button onClick={handleAddSubmit} className="flex-1 bg-primary text-primary-foreground font-semibold">
                <PlusCircle className="h-4 w-4 mr-1" />
                Save Teacher
              </Button>
              <Button variant="outline" onClick={() => {
                setTeacherErrors({});
                setShowAddTeacher(false);
              }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.filter((t) => t.active).map((teacher) => (
          <div
            key={teacher.id}
            className="border border-border/60 rounded-xl p-4 transition-all hover:shadow-md bg-card"
          >
            {editingTeacher === teacher.id ? (
              <div className="space-y-3">
                <Input
                  value={newTeacher.name !== undefined ? newTeacher.name : teacher.name}
                  onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                  placeholder="Full Name"
                  className="text-sm"
                />
                <Input
                  value={newTeacher.designation !== undefined ? newTeacher.designation : teacher.designation}
                  onChange={(e) => setNewTeacher({ ...newTeacher, designation: e.target.value })}
                  placeholder="Designation"
                  className="text-sm"
                />
                <select
                  value={newTeacher.department !== undefined ? newTeacher.department : teacher.department}
                  onChange={(e) => setNewTeacher({ ...newTeacher, department: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background"
                >
                  {activeDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                <MediaUploader
                  label="Update Photo"
                  value={newTeacher.photo !== undefined ? newTeacher.photo : teacher.photo}
                  onChange={(url) => setNewTeacher({ ...newTeacher, photo: url })}
                  folder="teachers"
                  aspectRatio="avatar"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => onUpdateTeacher(teacher.id)} className="font-semibold">
                    <Save className="h-4 w-4 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingTeacher(null)}>
                    <X className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden shrink-0 border-2 border-primary/40">
                  {teacher.photo ? (
                    <img
                      src={teacher.photo}
                      alt={teacher.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-sm text-foreground">{teacher.name}</h4>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        teacher.active ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {teacher.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-primary font-medium truncate">{teacher.designation}</p>
                  <p className="text-xs text-muted-foreground truncate">{teacher.department}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {teacher.experience}y experience • {teacher.qualification}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onToggleTeacherActive(teacher.id)}
                    className="h-8 w-8 p-0"
                    title={teacher.active ? "Deactivate" : "Activate"}
                  >
                    {teacher.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingTeacher(teacher.id);
                      setNewTeacher(teacher);
                    }}
                    className="h-8 w-8 p-0"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDeleteTeacher(teacher.id)}
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
