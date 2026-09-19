import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  PlusCircle, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  Eye, 
  EyeOff, 
  Image as ImageIcon, 
  Megaphone 
} from 'lucide-react';
import { HomeSlider, Announcement } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';

interface ContentHomeSectionProps {
  sliders: HomeSlider[];
  announcements: Announcement[];
  showAddSlider: boolean;
  setShowAddSlider: (show: boolean) => void;
  newSlider: Partial<HomeSlider>;
  setNewSlider: React.Dispatch<React.SetStateAction<Partial<HomeSlider>>>;
  editingSlider: string | null;
  setEditingSlider: (id: string | null) => void;
  newAnnouncement: Partial<Announcement>;
  setNewAnnouncement: React.Dispatch<React.SetStateAction<Partial<Announcement>>>;
  editingAnnouncement: string | null;
  setEditingAnnouncement: (id: string | null) => void;
  onAddSlider: () => void;
  onUpdateSlider: (id: string) => void;
  onToggleSliderActive: (id: string) => void;
  onDeleteSlider: (id: string) => void;
  onAddAnnouncement: () => void;
  onUpdateAnnouncement: (id: string) => void;
  onToggleAnnouncementActive: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const ContentHomeSection: React.FC<ContentHomeSectionProps> = ({
  sliders,
  announcements,
  showAddSlider,
  setShowAddSlider,
  newSlider,
  setNewSlider,
  editingSlider,
  setEditingSlider,
  newAnnouncement,
  setNewAnnouncement,
  editingAnnouncement,
  setEditingAnnouncement,
  onAddSlider,
  onUpdateSlider,
  onToggleSliderActive,
  onDeleteSlider,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onToggleAnnouncementActive,
  onDeleteAnnouncement,
}) => {
  const [sliderErrors, setSliderErrors] = useState<{ title?: string; subtitle?: string; image?: string }>({});
  const [announcementError, setAnnouncementError] = useState<string | null>(null);

  const handleAddSliderSubmit = () => {
    const errors: { title?: string; subtitle?: string; image?: string } = {};
    if (!newSlider.title?.trim()) {
      errors.title = 'Title is required';
    }
    if (!newSlider.subtitle?.trim()) {
      errors.subtitle = 'Subtitle is required';
    }
    if (!newSlider.image?.trim()) {
      errors.image = 'Banner image is required';
    }

    if (Object.keys(errors).length > 0) {
      setSliderErrors(errors);
      focusFirstInvalidField(['slider-title', 'slider-subtitle', 'slider-image'], errors);
      return;
    }
    setSliderErrors({});
    onAddSlider();
  };

  const handleAddAnnouncementSubmit = () => {
    if (!newAnnouncement.text?.trim()) {
      setAnnouncementError('Announcement text is required');
      focusFirstInvalidField(['announcement-text']);
      return;
    }
    setAnnouncementError(null);
    onAddAnnouncement();
  };

  return (
    <div className="space-y-6">
      {/* Sliders */}
      <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-primary flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Home Sliders
          </h3>
          <Button
            size="sm"
            onClick={() => {
              setSliderErrors({});
              setShowAddSlider(true);
            }}
            className="transition-transform hover:scale-105 active:scale-95 bg-primary text-primary-foreground"
          >
            <PlusCircle className="h-4 w-4 mr-1" />
            Add New
          </Button>
        </div>

        {/* Add Slider Form */}
        {showAddSlider && (
          <div className="border border-border/80 rounded-lg p-4 mb-4 bg-muted/20">
            <h4 className="font-medium mb-4 text-sm">Add New Slider</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="slider-title" required error={sliderErrors.title}>
                  Slider Title
                </FieldLabel>
                <Input
                  id="slider-title"
                  placeholder="e.g. Welcome to APSACS"
                  value={newSlider.title || ''}
                  onChange={(e) => {
                    setNewSlider({ ...newSlider, title: e.target.value });
                    if (sliderErrors.title) setSliderErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  aria-required="true"
                  aria-invalid={!!sliderErrors.title}
                  aria-describedby={sliderErrors.title ? "slider-title-error" : undefined}
                  className={cn("text-sm", sliderErrors.title && "border-destructive focus-visible:ring-destructive")}
                />
                <FieldError id="slider-title-error" error={sliderErrors.title} />
              </div>

              <div>
                <FieldLabel htmlFor="slider-subtitle" required error={sliderErrors.subtitle}>
                  Subtitle
                </FieldLabel>
                <Input
                  id="slider-subtitle"
                  placeholder="e.g. Inspiring Excellence in Education"
                  value={newSlider.subtitle || ''}
                  onChange={(e) => {
                    setNewSlider({ ...newSlider, subtitle: e.target.value });
                    if (sliderErrors.subtitle) setSliderErrors((prev) => ({ ...prev, subtitle: undefined }));
                  }}
                  aria-required="true"
                  aria-invalid={!!sliderErrors.subtitle}
                  aria-describedby={sliderErrors.subtitle ? "slider-subtitle-error" : undefined}
                  className={cn("text-sm", sliderErrors.subtitle && "border-destructive focus-visible:ring-destructive")}
                />
                <FieldError id="slider-subtitle-error" error={sliderErrors.subtitle} />
              </div>

              <div>
                <FieldLabel htmlFor="slider-cta" optional>
                  CTA Text
                </FieldLabel>
                <Input
                  id="slider-cta"
                  placeholder="e.g. Learn More"
                  value={newSlider.cta || ''}
                  onChange={(e) => setNewSlider({ ...newSlider, cta: e.target.value })}
                  className="text-sm"
                />
              </div>

              <div>
                <FieldLabel htmlFor="slider-cta-link" optional>
                  CTA Link
                </FieldLabel>
                <Input
                  id="slider-cta-link"
                  placeholder="e.g. /about"
                  value={newSlider.ctaLink || ''}
                  onChange={(e) => setNewSlider({ ...newSlider, ctaLink: e.target.value })}
                  className="text-sm"
                />
              </div>

              <div className="col-span-1 md:col-span-2" id="slider-image">
                <MediaUploader
                  id="slider-image"
                  label="Slider Banner Image"
                  required
                  error={sliderErrors.image}
                  value={newSlider.image || ''}
                  onChange={(url) => {
                    setNewSlider({ ...newSlider, image: url });
                    if (sliderErrors.image) setSliderErrors((prev) => ({ ...prev, image: undefined }));
                  }}
                  folder="sliders"
                  aspectRatio="banner"
                />
              </div>
              <div className="col-span-1 md:col-span-2 flex gap-2">
                <Button onClick={handleAddSliderSubmit} className="flex-1 bg-primary text-primary-foreground font-semibold">
                  <PlusCircle className="h-4 w-4 mr-1" />
                  Add Slider
                </Button>
                <Button variant="outline" onClick={() => {
                  setSliderErrors({});
                  setShowAddSlider(false);
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Sliders List */}
        <div className="space-y-3">
          {sliders.slice().sort((a, b) => a.order - b.order).map((slider, index) => (
            <div
              key={slider.id}
              className="border border-border/60 rounded-lg p-4 transition-all hover:shadow-md bg-card"
            >
              {editingSlider === slider.id ? (
                <div className="space-y-3">
                  <Input
                    value={newSlider.title !== undefined ? newSlider.title : slider.title}
                    onChange={(e) => setNewSlider({ ...newSlider, title: e.target.value })}
                    placeholder="Title"
                    className="text-sm"
                  />
                  <Input
                    value={newSlider.subtitle !== undefined ? newSlider.subtitle : slider.subtitle}
                    onChange={(e) => setNewSlider({ ...newSlider, subtitle: e.target.value })}
                    placeholder="Subtitle"
                    className="text-sm"
                  />
                  <Input
                    value={newSlider.cta !== undefined ? newSlider.cta : slider.cta}
                    onChange={(e) => setNewSlider({ ...newSlider, cta: e.target.value })}
                    placeholder="CTA Text"
                    className="text-sm"
                  />
                  <Input
                    value={newSlider.ctaLink !== undefined ? newSlider.ctaLink : slider.ctaLink}
                    onChange={(e) => setNewSlider({ ...newSlider, ctaLink: e.target.value })}
                    placeholder="CTA Link"
                    className="text-sm"
                  />
                  <MediaUploader
                    label="Change Slider Image"
                    value={newSlider.image !== undefined ? newSlider.image : slider.image}
                    onChange={(url) => setNewSlider({ ...newSlider, image: url })}
                    folder="sliders"
                    aspectRatio="banner"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => onUpdateSlider(slider.id)}>
                      <Save className="h-4 w-4 mr-1" /> Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingSlider(null)}>
                      <X className="h-4 w-4 mr-1" /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  {slider.image && (
                    <img
                      src={slider.image}
                      alt={slider.title}
                      className="w-full sm:w-28 h-16 object-cover rounded-md border border-border/50"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-sm text-foreground">{slider.title}</h4>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          slider.active ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {slider.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{slider.subtitle}</p>
                    <p className="text-xs mt-1 text-muted-foreground">CTA: {slider.cta} → {slider.ctaLink}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onToggleSliderActive(slider.id)}
                      className="h-8 w-8 p-0"
                      title={slider.active ? "Deactivate" : "Activate"}
                    >
                      {slider.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingSlider(slider.id);
                        setNewSlider(slider);
                      }}
                      className="h-8 w-8 p-0"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDeleteSlider(slider.id)}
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

      {/* Announcements */}
      <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70">
        <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
          <Megaphone className="h-5 w-5" />
          Announcements
        </h3>

        {/* Add Form */}
        <div className="mb-4 space-y-2">
          <FieldLabel htmlFor="announcement-text" required error={announcementError || undefined}>
            New Announcement
          </FieldLabel>
          <div className="flex flex-col sm:flex-row gap-2 items-start">
            <div className="flex-1 w-full">
              <Input
                id="announcement-text"
                placeholder="Enter announcement text..."
                value={newAnnouncement.text || ''}
                onChange={(e) => {
                  setNewAnnouncement({ ...newAnnouncement, text: e.target.value });
                  if (announcementError) setAnnouncementError(null);
                }}
                aria-required="true"
                aria-invalid={!!announcementError}
                aria-describedby={announcementError ? "announcement-text-error" : undefined}
                className={cn("text-sm", announcementError && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="announcement-text-error" error={announcementError} />
            </div>
            <Button onClick={handleAddAnnouncementSubmit} size="sm" className="bg-primary text-primary-foreground font-semibold h-10 shrink-0">
              <PlusCircle className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>
        </div>

        {/* List */}
        <div className="space-y-2">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className="flex items-center justify-between p-3 bg-muted/40 border border-border/40 rounded-lg"
            >
              {editingAnnouncement === ann.id ? (
                <div className="flex flex-col sm:flex-row gap-2 flex-1">
                  <Input
                    value={newAnnouncement.text !== undefined ? newAnnouncement.text : ann.text}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, text: e.target.value })}
                    className="flex-1 text-sm"
                  />
                  <div className="flex gap-1">
                    <Button size="sm" onClick={() => onUpdateAnnouncement(ann.id)}>
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingAnnouncement(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        ann.active ? 'bg-green-500' : 'bg-muted-foreground'
                      }`}
                    />
                    <span className="text-sm truncate text-foreground">{ann.text}</span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onToggleAnnouncementActive(ann.id)}
                      className="h-8 w-8 p-0"
                    >
                      {ann.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingAnnouncement(ann.id);
                        setNewAnnouncement(ann);
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDeleteAnnouncement(ann.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
