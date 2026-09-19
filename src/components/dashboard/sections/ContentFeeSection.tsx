import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2, Edit, Save, X, DollarSign } from 'lucide-react';
import { FeeStructure } from '../types/dashboard.types';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';

interface ContentFeeSectionProps {
  feeStructure: FeeStructure[];
  editingFee: string | null;
  setEditingFee: (id: string | null) => void;
  newFeeEntry: Partial<FeeStructure>;
  setNewFeeEntry: React.Dispatch<React.SetStateAction<Partial<FeeStructure>>>;
  onAddFeeEntry: () => void;
  onUpdateFeeEntry: (id: string) => void;
  onDeleteFeeEntry: (id: string) => void;
}

export const ContentFeeSection: React.FC<ContentFeeSectionProps> = ({
  feeStructure,
  editingFee,
  setEditingFee,
  newFeeEntry,
  setNewFeeEntry,
  onAddFeeEntry,
  onUpdateFeeEntry,
  onDeleteFeeEntry,
}) => {
  const [feeErrors, setFeeErrors] = useState<{
    class?: string;
    admissionFee?: string;
    tuitionFee?: string;
  }>({});

  const handleAddSubmit = () => {
    const errors: { class?: string; admissionFee?: string; tuitionFee?: string } = {};
    const classNameVal = (newFeeEntry.class || newFeeEntry.category || '').trim();
    if (!classNameVal) {
      errors.class = 'Class name is required';
    }
    if (newFeeEntry.admissionFee === undefined || newFeeEntry.admissionFee === null || isNaN(newFeeEntry.admissionFee)) {
      errors.admissionFee = 'Admission fee is required';
    } else if (newFeeEntry.admissionFee < 0) {
      errors.admissionFee = 'Must be 0 or greater';
    }

    if (newFeeEntry.tuitionFee === undefined || newFeeEntry.tuitionFee === null || isNaN(newFeeEntry.tuitionFee)) {
      errors.tuitionFee = 'Tuition fee is required';
    } else if (newFeeEntry.tuitionFee < 0) {
      errors.tuitionFee = 'Must be 0 or greater';
    }

    if (Object.keys(errors).length > 0) {
      setFeeErrors(errors);
      focusFirstInvalidField(['fee-class', 'fee-admission', 'fee-tuition'], errors);
      return;
    }

    setFeeErrors({});
    onAddFeeEntry();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Fee Structure Management
        </h3>
      </div>

      {/* Add Form */}
      <div className="bg-muted/30 p-4 sm:p-5 rounded-xl border border-border/60">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <PlusCircle className="h-3.5 w-3.5 text-primary" /> Add New Class Fee
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <FieldLabel htmlFor="fee-class" required error={feeErrors.class}>
              Class / Category
            </FieldLabel>
            <Input
              id="fee-class"
              placeholder="e.g. Class 1 or Senior"
              value={newFeeEntry.class || newFeeEntry.category || ''}
              onChange={(e) => {
                setNewFeeEntry({ ...newFeeEntry, class: e.target.value, category: e.target.value });
                if (feeErrors.class) setFeeErrors((prev) => ({ ...prev, class: undefined }));
              }}
              aria-required="true"
              aria-invalid={!!feeErrors.class}
              aria-describedby={feeErrors.class ? "fee-class-error" : undefined}
              className={cn("text-sm h-10", feeErrors.class && "border-destructive focus-visible:ring-destructive")}
            />
            <FieldError id="fee-class-error" error={feeErrors.class} />
          </div>

          <div>
            <FieldLabel htmlFor="fee-admission" required error={feeErrors.admissionFee}>
              Admission Fee (Rs)
            </FieldLabel>
            <Input
              id="fee-admission"
              type="number"
              min="0"
              placeholder="e.g. 5000"
              value={newFeeEntry.admissionFee !== undefined ? newFeeEntry.admissionFee : ''}
              onChange={(e) => {
                const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                setNewFeeEntry({ ...newFeeEntry, admissionFee: val });
                if (feeErrors.admissionFee) setFeeErrors((prev) => ({ ...prev, admissionFee: undefined }));
              }}
              aria-required="true"
              aria-invalid={!!feeErrors.admissionFee}
              aria-describedby={feeErrors.admissionFee ? "fee-admission-error" : undefined}
              className={cn("text-sm h-10", feeErrors.admissionFee && "border-destructive focus-visible:ring-destructive")}
            />
            <FieldError id="fee-admission-error" error={feeErrors.admissionFee} />
          </div>

          <div>
            <FieldLabel htmlFor="fee-tuition" required error={feeErrors.tuitionFee}>
              Tuition Fee (Rs)
            </FieldLabel>
            <Input
              id="fee-tuition"
              type="number"
              min="0"
              placeholder="e.g. 8000"
              value={newFeeEntry.tuitionFee !== undefined ? newFeeEntry.tuitionFee : ''}
              onChange={(e) => {
                const val = e.target.value === '' ? undefined : parseInt(e.target.value, 10);
                setNewFeeEntry({ ...newFeeEntry, tuitionFee: val });
                if (feeErrors.tuitionFee) setFeeErrors((prev) => ({ ...prev, tuitionFee: undefined }));
              }}
              aria-required="true"
              aria-invalid={!!feeErrors.tuitionFee}
              aria-describedby={feeErrors.tuitionFee ? "fee-tuition-error" : undefined}
              className={cn("text-sm h-10", feeErrors.tuitionFee && "border-destructive focus-visible:ring-destructive")}
            />
            <FieldError id="fee-tuition-error" error={feeErrors.tuitionFee} />
          </div>

          <div>
            <FieldLabel htmlFor="fee-annual" optional>
              Annual Charges (Rs)
            </FieldLabel>
            <Input
              id="fee-annual"
              type="number"
              min="0"
              placeholder="e.g. 3000"
              value={newFeeEntry.annualCharges !== undefined ? newFeeEntry.annualCharges : ''}
              onChange={(e) => {
                const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0;
                setNewFeeEntry({ ...newFeeEntry, annualCharges: val });
              }}
              className="text-sm h-10"
            />
          </div>

          <div>
            <Button onClick={handleAddSubmit} className="w-full text-sm bg-primary text-primary-foreground font-semibold h-10 shadow-sm transition-all whitespace-nowrap">
              <PlusCircle className="h-4 w-4 mr-1.5" />
              Add Entry
            </Button>
          </div>
        </div>
      </div>

      {/* List / Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-muted/60 text-muted-foreground font-semibold uppercase tracking-wider text-[11px] border-b border-border/60">
            <tr>
              <th className="p-3">Class</th>
              <th className="p-3">Admission Fee</th>
              <th className="p-3">Tuition Fee</th>
              <th className="p-3">Annual Charges</th>
              <th className="p-3">Total</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {feeStructure.map((fee) => (
              <tr key={fee.id} className="hover:bg-muted/20 transition-colors">
                {editingFee === fee.id ? (
                  <>
                    <td className="p-2">
                      <Input
                        value={newFeeEntry.class !== undefined ? newFeeEntry.class : (fee.class || fee.category)}
                        onChange={(e) => setNewFeeEntry({ ...newFeeEntry, class: e.target.value })}
                        className="text-xs h-8"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        value={newFeeEntry.admissionFee !== undefined ? newFeeEntry.admissionFee : fee.admissionFee}
                        onChange={(e) => setNewFeeEntry({ ...newFeeEntry, admissionFee: parseInt(e.target.value) || 0 })}
                        className="text-xs h-8"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        value={newFeeEntry.tuitionFee !== undefined ? newFeeEntry.tuitionFee : fee.tuitionFee}
                        onChange={(e) => setNewFeeEntry({ ...newFeeEntry, tuitionFee: parseInt(e.target.value) || 0 })}
                        className="text-xs h-8"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        value={newFeeEntry.annualCharges !== undefined ? newFeeEntry.annualCharges : fee.annualCharges}
                        onChange={(e) => setNewFeeEntry({ ...newFeeEntry, annualCharges: parseInt(e.target.value) || 0 })}
                        className="text-xs h-8"
                      />
                    </td>
                    <td className="p-2 font-semibold">
                      Rs. {((newFeeEntry.admissionFee ?? fee.admissionFee) + (newFeeEntry.tuitionFee ?? fee.tuitionFee) + (newFeeEntry.annualCharges ?? fee.annualCharges)).toLocaleString()}
                    </td>
                    <td className="p-2 text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" onClick={() => onUpdateFeeEntry(fee.id)} className="h-8 px-2.5">
                          <Save className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingFee(null)} className="h-8 px-2">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-3 font-medium text-foreground">{fee.class || fee.category}</td>
                    <td className="p-3 text-muted-foreground">Rs. {fee.admissionFee.toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">Rs. {fee.tuitionFee.toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">Rs. {fee.annualCharges.toLocaleString()}</td>
                    <td className="p-3 font-bold text-foreground">Rs. {fee.total.toLocaleString()}</td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingFee(fee.id);
                            setNewFeeEntry({ ...fee, class: fee.class || fee.category });
                          }}
                          className="h-8 w-8 p-0"
                          title="Edit"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onDeleteFeeEntry(fee.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
