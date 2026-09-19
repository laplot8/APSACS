import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Settings, Save, RotateCcw } from 'lucide-react';
import { SystemSettings } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateEmail } from '@/lib/validation';
import { cn } from '@/lib/utils';

interface ContentSettingsSectionProps {
  systemSettings: SystemSettings;
  setSystemSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  onSaveSettings: () => void;
  onResetSettings: () => void;
}

export const ContentSettingsSection: React.FC<ContentSettingsSectionProps> = ({
  systemSettings,
  setSystemSettings,
  onSaveSettings,
  onResetSettings,
}) => {
  const [settingsErrors, setSettingsErrors] = useState<{
    siteName?: string;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
  }>({});

  const handleSaveSettings = () => {
    const errors: {
      siteName?: string;
      contactEmail?: string;
      contactPhone?: string;
      address?: string;
    } = {};

    if (!systemSettings.siteName?.trim()) {
      errors.siteName = 'Institution / website name is required';
    }
    const emailErr = validateEmail(systemSettings.contactEmail);
    if (emailErr) {
      errors.contactEmail = emailErr;
    }
    if (!systemSettings.contactPhone?.trim()) {
      errors.contactPhone = 'Official contact phone is required';
    }
    if (!systemSettings.address?.trim()) {
      errors.address = 'Physical campus address is required';
    }

    if (Object.keys(errors).length > 0) {
      setSettingsErrors(errors);
      focusFirstInvalidField(['settings-sitename', 'settings-email', 'settings-phone', 'settings-address'], errors);
      return;
    }

    setSettingsErrors({});
    onSaveSettings();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Institution & System Settings
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSettingsErrors({});
            onResetSettings();
          }}
          className="text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1" />
          Reset to Defaults
        </Button>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Institution Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="settings-sitename" required error={settingsErrors.siteName}>
                School / Website Name
              </FieldLabel>
              <Input
                id="settings-sitename"
                value={systemSettings.siteName}
                onChange={(e) => {
                  setSystemSettings({ ...systemSettings, siteName: e.target.value });
                  if (settingsErrors.siteName) setSettingsErrors((prev) => ({ ...prev, siteName: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!settingsErrors.siteName}
                aria-describedby={settingsErrors.siteName ? "settings-sitename-error" : undefined}
                className={cn("text-sm", settingsErrors.siteName && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="settings-sitename-error" error={settingsErrors.siteName} />
            </div>
            <div>
              <FieldLabel htmlFor="settings-sitedesc" optional>
                Short Description
              </FieldLabel>
              <Input
                id="settings-sitedesc"
                value={systemSettings.siteDescription}
                onChange={(e) =>
                  setSystemSettings({ ...systemSettings, siteDescription: e.target.value })
                }
                className="text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Contact Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="settings-email" required error={settingsErrors.contactEmail}>
                Official Email
              </FieldLabel>
              <Input
                id="settings-email"
                type="email"
                value={systemSettings.contactEmail}
                onChange={(e) => {
                  setSystemSettings({ ...systemSettings, contactEmail: e.target.value });
                  if (settingsErrors.contactEmail) setSettingsErrors((prev) => ({ ...prev, contactEmail: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!settingsErrors.contactEmail}
                aria-describedby={settingsErrors.contactEmail ? "settings-email-error" : undefined}
                className={cn("text-sm", settingsErrors.contactEmail && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="settings-email-error" error={settingsErrors.contactEmail} />
            </div>
            <div>
              <FieldLabel htmlFor="settings-phone" required error={settingsErrors.contactPhone}>
                Phone Number
              </FieldLabel>
              <Input
                id="settings-phone"
                value={systemSettings.contactPhone}
                onChange={(e) => {
                  setSystemSettings({ ...systemSettings, contactPhone: e.target.value });
                  if (settingsErrors.contactPhone) setSettingsErrors((prev) => ({ ...prev, contactPhone: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!settingsErrors.contactPhone}
                aria-describedby={settingsErrors.contactPhone ? "settings-phone-error" : undefined}
                className={cn("text-sm", settingsErrors.contactPhone && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="settings-phone-error" error={settingsErrors.contactPhone} />
            </div>
            <div className="md:col-span-2">
              <FieldLabel htmlFor="settings-address" required error={settingsErrors.address}>
                Physical Address
              </FieldLabel>
              <Textarea
                id="settings-address"
                rows={2}
                value={systemSettings.address}
                onChange={(e) => {
                  setSystemSettings({ ...systemSettings, address: e.target.value });
                  if (settingsErrors.address) setSettingsErrors((prev) => ({ ...prev, address: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!settingsErrors.address}
                aria-describedby={settingsErrors.address ? "settings-address-error" : undefined}
                className={cn("text-sm", settingsErrors.address && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="settings-address-error" error={settingsErrors.address} />
            </div>
          </div>
        </div>

        {/* Theme Colors */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Dynamic Brand Colors</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Primary Accent Color</label>
              <div className="flex items-center gap-3">
                <Input
                  type="color"
                  value={systemSettings.primaryColor}
                  onChange={(e) =>
                    setSystemSettings({ ...systemSettings, primaryColor: e.target.value })
                  }
                  className="w-14 h-10 p-1 cursor-pointer"
                />
                <span className="font-mono text-xs">{systemSettings.primaryColor}</span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Secondary Brand Color</label>
              <div className="flex items-center gap-3">
                <Input
                  type="color"
                  value={systemSettings.secondaryColor}
                  onChange={(e) =>
                    setSystemSettings({ ...systemSettings, secondaryColor: e.target.value })
                  }
                  className="w-14 h-10 p-1 cursor-pointer"
                />
                <span className="font-mono text-xs">{systemSettings.secondaryColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Branding Images */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Branding Assets</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MediaUploader
              label="School Official Crest / Logo"
              value={systemSettings.logo}
              onChange={(url) => setSystemSettings({ ...systemSettings, logo: url })}
              folder="branding"
              aspectRatio="square"
            />
            <MediaUploader
              label="Browser Favicon Icon"
              value={systemSettings.favicon}
              onChange={(url) => setSystemSettings({ ...systemSettings, favicon: url })}
              folder="branding"
              aspectRatio="square"
            />
          </div>
        </div>

        {/* Feature Toggles */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Enabled Modules</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2 p-3 rounded-lg border border-border/60 bg-muted/20 cursor-pointer">
              <input
                type="checkbox"
                checked={systemSettings.features.enableGallery}
                onChange={(e) =>
                  setSystemSettings({
                    ...systemSettings,
                    features: { ...systemSettings.features, enableGallery: e.target.checked },
                  })
                }
                className="rounded"
              />
              <span className="text-sm font-medium text-foreground">Enable Gallery Module</span>
            </label>
            <label className="flex items-center gap-2 p-3 rounded-lg border border-border/60 bg-muted/20 cursor-pointer">
              <input
                type="checkbox"
                checked={systemSettings.features.enableNews}
                onChange={(e) =>
                  setSystemSettings({
                    ...systemSettings,
                    features: { ...systemSettings.features, enableNews: e.target.checked },
                  })
                }
                className="rounded"
              />
              <span className="text-sm font-medium text-foreground">Enable News & Updates</span>
            </label>
          </div>
        </div>

        {/* Maintenance Mode */}
        <div className="space-y-3 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
          <h4 className="text-sm font-semibold text-destructive">Maintenance Mode</h4>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={systemSettings.maintenance.enabled}
              onChange={(e) =>
                setSystemSettings({
                  ...systemSettings,
                  maintenance: { ...systemSettings.maintenance, enabled: e.target.checked },
                })
              }
              className="rounded"
            />
            <span className="text-sm font-medium text-foreground">
              Put Website into Maintenance Mode (admins only)
            </span>
          </label>
          {systemSettings.maintenance.enabled && (
            <div className="pt-2">
              <Input
                placeholder="Custom maintenance message displayed to visitors"
                value={systemSettings.maintenance.message}
                onChange={(e) =>
                  setSystemSettings({
                    ...systemSettings,
                    maintenance: { ...systemSettings.maintenance, message: e.target.value },
                  })
                }
                className="text-sm"
              />
            </div>
          )}
        </div>

        {/* Save Settings Action */}
        <div className="pt-2">
          <Button
            onClick={handleSaveSettings}
            className="w-full sm:w-auto px-8 min-h-[42px] bg-primary text-primary-foreground font-semibold"
          >
            <Save className="h-4 w-4 mr-2" />
            Save System Settings
          </Button>
        </div>
      </div>
    </div>
  );
};
