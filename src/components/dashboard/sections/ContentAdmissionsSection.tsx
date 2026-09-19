import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus, Edit, Save, Trash2, Eye, FileText } from 'lucide-react';
import { AdmissionSettings, AdmissionForm } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';
import { openPdfPreview } from '@/lib/pdfUtils';

interface ContentAdmissionsSectionProps {
  admissionSettings: AdmissionSettings;
  setAdmissionSettings: React.Dispatch<React.SetStateAction<AdmissionSettings>>;
  editingAdmission: boolean;
  setEditingAdmission: (editing: boolean) => void;
  admissionForm: AdmissionForm;
  setAdmissionForm: React.Dispatch<React.SetStateAction<AdmissionForm>>;
  admissionStatus: { status: string; text: string; color: string };
  isAdmissionsExpired: () => boolean;
  onExtendAdmissions: (days: number) => void;
  onSaveAdmissions: () => void;
  onRemoveForm: () => void;
}

export const ContentAdmissionsSection: React.FC<ContentAdmissionsSectionProps> = ({
  admissionSettings,
  setAdmissionSettings,
  editingAdmission,
  setEditingAdmission,
  admissionForm,
  setAdmissionForm,
  admissionStatus,
  isAdmissionsExpired,
  onExtendAdmissions,
  onSaveAdmissions,
  onRemoveForm,
}) => {
  const [admissionErrors, setAdmissionErrors] = useState<{ academicYear?: string; startDate?: string; endDate?: string }>({});

  const handleSave = () => {
    const errors: { academicYear?: string; startDate?: string; endDate?: string } = {};
    if (!admissionSettings.academicYear?.trim()) {
      errors.academicYear = 'Academic year is required';
    }
    if (!admissionSettings.startDate) {
      errors.startDate = 'Start date is required';
    }
    if (!admissionSettings.endDate) {
      errors.endDate = 'End date is required';
    } else if (admissionSettings.startDate && new Date(admissionSettings.endDate) < new Date(admissionSettings.startDate)) {
      errors.endDate = 'End date cannot be earlier than start date';
    }

    if (Object.keys(errors).length > 0) {
      setAdmissionErrors(errors);
      focusFirstInvalidField(['admissions-academic-year', 'admissions-start-date', 'admissions-end-date'], errors);
      return;
    }

    setAdmissionErrors({});
    onSaveAdmissions();
  };

  const expired = isAdmissionsExpired();
  const daysRemaining = Math.ceil(
    (new Date(admissionSettings.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Admissions Management & Settings
        </h3>
      </div>

      {/* Admission Status Box */}
      <div className="border border-border/70 rounded-xl p-5 bg-muted/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${admissionStatus.color}`}
            >
              {admissionStatus.text}
            </span>
            {admissionSettings.extended && (
              <span className="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 text-xs px-2.5 py-0.5 rounded-full font-medium">
                Extended
              </span>
            )}
          </div>
          <div className="text-sm text-foreground">
            Academic Session: <strong>{admissionSettings.academicYear}</strong>
          </div>
        </div>

        {admissionSettings.admissionsOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-card p-3 rounded-lg border border-border/60">
              <span className="text-xs text-muted-foreground">Start Date</span>
              <p className="font-semibold text-sm text-foreground">
                {new Date(admissionSettings.startDate).toLocaleDateString()}
              </p>
            </div>
            <div className="bg-card p-3 rounded-lg border border-border/60">
              <span className="text-xs text-muted-foreground">End Date</span>
              <p className="font-semibold text-sm text-foreground">
                {new Date(admissionSettings.endDate).toLocaleDateString()}
              </p>
            </div>
            <div className="bg-card p-3 rounded-lg border border-border/60">
              <span className="text-xs text-muted-foreground">Status</span>
              <p className={`font-semibold text-sm ${expired ? 'text-destructive' : 'text-green-600'}`}>
                {expired ? 'Expired' : `${daysRemaining} days remaining`}
              </p>
            </div>
          </div>
        )}

        {/* Quick Extend Actions */}
        {admissionSettings.admissionsOpen && (
          <div className="pt-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Extend Admissions Deadline:
            </p>
            <div className="flex flex-wrap gap-2">
              {[7, 14, 30].map((days) => (
                <Button
                  key={days}
                  variant="outline"
                  size="sm"
                  onClick={() => onExtendAdmissions(days)}
                  className="text-xs"
                >
                  +{days} days
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Edit Button */}
        <div className="pt-2">
          <Button
            onClick={() => {
              setAdmissionErrors({});
              setEditingAdmission(true);
            }}
            size="sm"
            className="bg-primary text-primary-foreground font-semibold"
          >
            <Edit className="h-4 w-4 mr-1.5" />
            Edit Settings
          </Button>
        </div>
      </div>

      {/* Edit Form Modal/Panel */}
      {editingAdmission && (
        <div className="border border-border/80 rounded-xl p-5 bg-muted/30 space-y-4">
          <h4 className="text-sm font-semibold text-foreground">Update Admissions Settings</h4>
          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={admissionSettings.admissionsOpen}
                onChange={(e) =>
                  setAdmissionSettings({ ...admissionSettings, admissionsOpen: e.target.checked })
                }
                className="rounded text-primary focus:ring-primary h-4 w-4"
              />
              <span className="font-medium">Admissions Currently Open</span>
            </label>
            <div className="w-full sm:w-auto">
              <FieldLabel htmlFor="admissions-academic-year" required error={admissionErrors.academicYear}>
                Academic Year
              </FieldLabel>
              <Input
                id="admissions-academic-year"
                placeholder="e.g. 2025-2026"
                value={admissionSettings.academicYear}
                onChange={(e) => {
                  setAdmissionSettings({ ...admissionSettings, academicYear: e.target.value });
                  if (admissionErrors.academicYear) setAdmissionErrors((prev) => ({ ...prev, academicYear: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!admissionErrors.academicYear}
                aria-describedby={admissionErrors.academicYear ? "admissions-year-error" : undefined}
                className={cn("w-full sm:w-48 text-sm", admissionErrors.academicYear && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="admissions-year-error" error={admissionErrors.academicYear} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="admissions-start-date" required error={admissionErrors.startDate}>
                Start Date
              </FieldLabel>
              <Input
                id="admissions-start-date"
                type="date"
                value={admissionSettings.startDate}
                onChange={(e) => {
                  setAdmissionSettings({ ...admissionSettings, startDate: e.target.value });
                  if (admissionErrors.startDate) setAdmissionErrors((prev) => ({ ...prev, startDate: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!admissionErrors.startDate}
                aria-describedby={admissionErrors.startDate ? "admissions-start-error" : undefined}
                className={cn("text-sm", admissionErrors.startDate && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="admissions-start-error" error={admissionErrors.startDate} />
            </div>
            <div>
              <FieldLabel htmlFor="admissions-end-date" required error={admissionErrors.endDate}>
                End Date
              </FieldLabel>
              <Input
                id="admissions-end-date"
                type="date"
                value={admissionSettings.endDate}
                onChange={(e) => {
                  setAdmissionSettings({ ...admissionSettings, endDate: e.target.value });
                  if (admissionErrors.endDate) setAdmissionErrors((prev) => ({ ...prev, endDate: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!admissionErrors.endDate}
                aria-describedby={admissionErrors.endDate ? "admissions-end-error" : undefined}
                className={cn("text-sm", admissionErrors.endDate && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="admissions-end-error" error={admissionErrors.endDate} />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="bg-primary text-primary-foreground font-semibold">
              <Save className="h-4 w-4 mr-1" />
              Save Changes
            </Button>
            <Button variant="outline" onClick={() => {
              setAdmissionErrors({});
              setEditingAdmission(false);
            }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Admission Form Upload */}
      <div className="border border-border/70 rounded-xl p-5 bg-card space-y-4">
        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          Downloadable Admission Application Form
        </h4>

        {admissionForm.hasForm && admissionForm.formUrl ? (
          <div className="p-4 rounded-lg bg-muted/30 border border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm text-foreground">{admissionForm.formName}</p>
              <p className="text-xs text-muted-foreground">
                Uploaded: {admissionForm.uploadedAt ? new Date(admissionForm.uploadedAt).toLocaleString() : 'Active'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openPdfPreview(admissionForm.formUrl, admissionForm.formName)}
                className="text-xs"
              >
                <Eye className="h-3.5 w-3.5 mr-1" /> Preview
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={onRemoveForm}
                className="text-xs"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No downloadable admission form uploaded yet. Parents will be instructed to visit the school office.
          </p>
        )}

        <div className="pt-2">
          <MediaUploader
            label="Upload New Admission Application Form (PDF)"
            value={admissionForm.formUrl}
            onChange={(url) => {
              if (url) {
                const updatedForm: AdmissionForm = {
                  formUrl: url,
                  formName: 'Admission Form 2025-26.pdf',
                  hasForm: true,
                  uploadedAt: new Date().toISOString(),
                };
                setAdmissionForm(updatedForm);
                localStorage.setItem('aps_admission_form', JSON.stringify(updatedForm));
                window.dispatchEvent(new StorageEvent('storage', { key: 'aps_admission_form', newValue: JSON.stringify(updatedForm), storageArea: localStorage, url: window.location.href }));
              }
            }}
            accept="document"
            folder="admissions"
            maxSizeMB={10}
            placeholder="Click to upload or drag & drop admission form PDF"
          />
        </div>
      </div>
    </div>
  );
};
