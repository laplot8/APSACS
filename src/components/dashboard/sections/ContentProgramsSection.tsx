import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2, Edit, Save, X, Eye, EyeOff, Calendar } from 'lucide-react';
import { UpcomingProgram } from '../types/dashboard.types';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';

interface ContentProgramsSectionProps {
  upcomingPrograms: UpcomingProgram[];
  showAddProgram: boolean;
  setShowAddProgram: (show: boolean) => void;
  newProgram: Partial<UpcomingProgram>;
  setNewProgram: React.Dispatch<React.SetStateAction<Partial<UpcomingProgram>>>;
  editingProgram: string | null;
  setEditingProgram: (id: string | null) => void;
  onAddProgram: () => void;
  onUpdateProgram: (id: string) => void;
  onToggleProgramActive: (id: string) => void;
  onDeleteProgram: (id: string) => void;
}

export const ContentProgramsSection: React.FC<ContentProgramsSectionProps> = ({
  upcomingPrograms,
  showAddProgram,
  setShowAddProgram,
  newProgram,
  setNewProgram,
  editingProgram,
  setEditingProgram,
  onAddProgram,
  onUpdateProgram,
  onToggleProgramActive,
  onDeleteProgram,
}) => {
  const [programErrors, setProgramErrors] = useState<{ title?: string; date?: string; venue?: string }>({});

  const handleAddProgramSubmit = () => {
    const errors: { title?: string; date?: string; venue?: string } = {};
    if (!newProgram.title?.trim()) {
      errors.title = 'Program title is required';
    }
    if (!newProgram.date?.trim()) {
      errors.date = 'Program date is required';
    }
    if (!newProgram.venue?.trim()) {
      errors.venue = 'Venue / location is required';
    }

    if (Object.keys(errors).length > 0) {
      setProgramErrors(errors);
      focusFirstInvalidField(['program-title', 'program-date', 'program-venue'], errors);
      return;
    }

    setProgramErrors({});
    onAddProgram();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Upcoming Programs & Academic Calendar
        </h3>
        <Button
          size="sm"
          onClick={() => {
            setProgramErrors({});
            setShowAddProgram(true);
          }}
          className="transition-transform hover:scale-105 active:scale-95 bg-primary text-primary-foreground font-semibold"
        >
          <PlusCircle className="h-4 w-4 mr-1" />
          Add Program
        </Button>
      </div>

      {/* Add Program Form */}
      {showAddProgram && (
        <div className="border border-border/80 rounded-xl p-5 bg-muted/20 space-y-4">
          <h4 className="font-medium text-sm text-foreground">Add New Program</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="program-title" required error={programErrors.title}>
                Program Title
              </FieldLabel>
              <Input
                id="program-title"
                placeholder="e.g. Annual Science Exhibition 2025"
                value={newProgram.title || ''}
                onChange={(e) => {
                  setNewProgram({ ...newProgram, title: e.target.value });
                  if (programErrors.title) setProgramErrors((prev) => ({ ...prev, title: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!programErrors.title}
                aria-describedby={programErrors.title ? "program-title-error" : undefined}
                className={cn("text-sm", programErrors.title && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="program-title-error" error={programErrors.title} />
            </div>

            <div>
              <FieldLabel htmlFor="program-date" required error={programErrors.date}>
                Date
              </FieldLabel>
              <Input
                id="program-date"
                placeholder="e.g. April 15, 2025"
                value={newProgram.date || ''}
                onChange={(e) => {
                  setNewProgram({ ...newProgram, date: e.target.value });
                  if (programErrors.date) setProgramErrors((prev) => ({ ...prev, date: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!programErrors.date}
                aria-describedby={programErrors.date ? "program-date-error" : undefined}
                className={cn("text-sm", programErrors.date && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="program-date-error" error={programErrors.date} />
            </div>

            <div className="md:col-span-2">
              <FieldLabel htmlFor="program-venue" required error={programErrors.venue}>
                Venue / Location
              </FieldLabel>
              <Input
                id="program-venue"
                placeholder="e.g. Main Campus Auditorium, Sector A"
                value={newProgram.venue || ''}
                onChange={(e) => {
                  setNewProgram({ ...newProgram, venue: e.target.value });
                  if (programErrors.venue) setProgramErrors((prev) => ({ ...prev, venue: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!programErrors.venue}
                aria-describedby={programErrors.venue ? "program-venue-error" : undefined}
                className={cn("text-sm", programErrors.venue && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="program-venue-error" error={programErrors.venue} />
            </div>

            <div className="md:col-span-2">
              <FieldLabel htmlFor="program-desc" optional>
                Program Description & Objectives
              </FieldLabel>
              <Textarea
                id="program-desc"
                placeholder="Full description of the upcoming program or calendar entry..."
                value={newProgram.fullContent || ''}
                onChange={(e) => setNewProgram({ ...newProgram, fullContent: e.target.value })}
                rows={3}
                className="text-sm"
              />
            </div>

            <div className="md:col-span-2 flex gap-2 pt-2">
              <Button onClick={handleAddProgramSubmit} className="flex-1 bg-primary text-primary-foreground font-semibold">
                <PlusCircle className="h-4 w-4 mr-1" />
                Add Program
              </Button>
              <Button variant="outline" onClick={() => {
                setProgramErrors({});
                setShowAddProgram(false);
              }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Programs List */}
      <div className="space-y-4">
        {upcomingPrograms.map((program) => (
          <div
            key={program.id}
            className="border border-border/60 rounded-xl p-4 transition-all hover:shadow-md bg-card"
          >
            {editingProgram === program.id ? (
              <div className="space-y-3">
                <Input
                  value={newProgram.title !== undefined ? newProgram.title : program.title}
                  onChange={(e) => setNewProgram({ ...newProgram, title: e.target.value })}
                  className="text-sm"
                />
                <Input
                  value={newProgram.date !== undefined ? newProgram.date : program.date}
                  onChange={(e) => setNewProgram({ ...newProgram, date: e.target.value })}
                  className="text-sm"
                />
                <Input
                  value={newProgram.venue !== undefined ? newProgram.venue : program.venue}
                  onChange={(e) => setNewProgram({ ...newProgram, venue: e.target.value })}
                  className="text-sm"
                />
                <Textarea
                  value={newProgram.fullContent !== undefined ? newProgram.fullContent : program.fullContent}
                  onChange={(e) => setNewProgram({ ...newProgram, fullContent: e.target.value })}
                  rows={2}
                  className="text-sm"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => onUpdateProgram(program.id)} className="font-semibold">
                    <Save className="h-4 w-4 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingProgram(null)}>
                    <X className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        program.active ? 'bg-green-500' : 'bg-muted-foreground'
                      }`}
                    />
                    <h4 className="font-semibold text-sm text-foreground">{program.title}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    <strong>Date:</strong> {program.date} | <strong>Venue:</strong> {program.venue}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{program.fullContent}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onToggleProgramActive(program.id)}
                    className="h-8 w-8 p-0"
                    title={program.active ? "Deactivate" : "Activate"}
                  >
                    {program.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingProgram(program.id);
                      setNewProgram(program);
                    }}
                    className="h-8 w-8 p-0"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDeleteProgram(program.id)}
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
