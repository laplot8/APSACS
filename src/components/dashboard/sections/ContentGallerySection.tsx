import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  PlusCircle, 
  Trash2, 
  Eye, 
  EyeOff, 
  Image as ImageIcon, 
  Video, 
  ZoomIn, 
  Play, 
  Film 
} from 'lucide-react';
import { GalleryImage, GalleryVideo } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';

interface ContentGallerySectionProps {
  gallery: GalleryImage[];
  galleryVideos: GalleryVideo[];
  activeCategories: string[];
  showAddGallery: boolean;
  setShowAddGallery: (show: boolean) => void;
  newGalleryImage: Partial<GalleryImage>;
  setNewGalleryImage: React.Dispatch<React.SetStateAction<Partial<GalleryImage>>>;
  showAddVideo: boolean;
  setShowAddVideo: (show: boolean) => void;
  newGalleryVideo: Partial<GalleryVideo>;
  setNewGalleryVideo: React.Dispatch<React.SetStateAction<Partial<GalleryVideo>>>;
  onAddGalleryImage: () => void;
  onDeleteGalleryImage: (id: string) => void;
  onToggleGalleryActive: (id: string) => void;
  onAddGalleryVideo: () => void;
  onDeleteGalleryVideo: (id: string) => void;
  onToggleVideoActive: (id: string) => void;
  onOpenImageLightbox: (url: string) => void;
  onOpenVideoLightbox: (url: string) => void;
}

export const ContentGallerySection: React.FC<ContentGallerySectionProps> = ({
  gallery,
  galleryVideos,
  activeCategories,
  showAddGallery,
  setShowAddGallery,
  newGalleryImage,
  setNewGalleryImage,
  showAddVideo,
  setShowAddVideo,
  newGalleryVideo,
  setNewGalleryVideo,
  onAddGalleryImage,
  onDeleteGalleryImage,
  onToggleGalleryActive,
  onAddGalleryVideo,
  onDeleteGalleryVideo,
  onToggleVideoActive,
  onOpenImageLightbox,
  onOpenVideoLightbox,
}) => {
  const [imageErrors, setImageErrors] = useState<{ title?: string; category?: string; imageUrl?: string }>({});
  const [videoErrors, setVideoErrors] = useState<{ title?: string; category?: string; videoUrl?: string }>({});

  const handleAddImageSubmit = () => {
    const errors: { title?: string; category?: string; imageUrl?: string } = {};
    if (!newGalleryImage.title?.trim()) {
      errors.title = 'Photo title is required';
    }
    if (!newGalleryImage.category?.trim()) {
      errors.category = 'Please select a category';
    }
    if (!newGalleryImage.imageUrl?.trim()) {
      errors.imageUrl = 'Please upload a photo';
    }

    if (Object.keys(errors).length > 0) {
      setImageErrors(errors);
      focusFirstInvalidField(['gallery-image-title', 'gallery-image-category', 'gallery-image-upload'], errors);
      return;
    }

    setImageErrors({});
    onAddGalleryImage();
  };

  const handleAddVideoSubmit = () => {
    const errors: { title?: string; category?: string; videoUrl?: string } = {};
    if (!newGalleryVideo.title?.trim()) {
      errors.title = 'Video title is required';
    }
    if (!newGalleryVideo.category?.trim()) {
      errors.category = 'Please select a category';
    }
    if (!newGalleryVideo.videoUrl?.trim()) {
      errors.videoUrl = 'Please provide a video URL or upload a video file';
    }

    if (Object.keys(errors).length > 0) {
      setVideoErrors(errors);
      focusFirstInvalidField(['gallery-video-title', 'gallery-video-category', 'gallery-video-url'], errors);
      return;
    }

    setVideoErrors({});
    onAddGalleryVideo();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Gallery Management (Photos & Videos)
        </h3>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setImageErrors({});
              setShowAddGallery(true);
            }}
            className="transition-transform hover:scale-105 active:scale-95"
          >
            <ImageIcon className="h-4 w-4 mr-1" />
            Add Image
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setVideoErrors({});
              setShowAddVideo(true);
            }}
            className="transition-transform hover:scale-105 active:scale-95 bg-purple-600 hover:bg-purple-700 text-white font-semibold"
          >
            <Video className="h-4 w-4 mr-1" />
            Add Video
          </Button>
        </div>
      </div>

      {/* Add Image Form */}
      {showAddGallery && (
        <div className="border border-border/80 rounded-xl p-5 bg-muted/20 space-y-4">
          <h4 className="font-medium text-sm flex items-center gap-2 text-foreground">
            <ImageIcon className="h-4 w-4 text-primary" />
            Add New Gallery Photo
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="gallery-image-title" required error={imageErrors.title}>
                Photo Title
              </FieldLabel>
              <Input
                id="gallery-image-title"
                placeholder="e.g. Annual Sports Day Ceremony"
                value={newGalleryImage.title || ''}
                onChange={(e) => {
                  setNewGalleryImage({ ...newGalleryImage, title: e.target.value });
                  if (imageErrors.title) setImageErrors((prev) => ({ ...prev, title: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!imageErrors.title}
                aria-describedby={imageErrors.title ? "gallery-image-title-error" : undefined}
                className={cn("text-sm", imageErrors.title && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="gallery-image-title-error" error={imageErrors.title} />
            </div>

            <div>
              <FieldLabel htmlFor="gallery-image-category" required error={imageErrors.category}>
                Category
              </FieldLabel>
              <select
                id="gallery-image-category"
                value={newGalleryImage.category || ''}
                onChange={(e) => {
                  setNewGalleryImage({ ...newGalleryImage, category: e.target.value });
                  if (imageErrors.category) setImageErrors((prev) => ({ ...prev, category: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!imageErrors.category}
                aria-describedby={imageErrors.category ? "gallery-image-category-error" : undefined}
                className={cn(
                  "w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground transition-colors",
                  imageErrors.category && "border-destructive focus:ring-destructive focus:border-destructive"
                )}
              >
                <option value="">Select Category</option>
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <FieldError id="gallery-image-category-error" error={imageErrors.category} />
            </div>

            <div className="md:col-span-2">
              <FieldLabel htmlFor="gallery-image-description" optional>
                Description / Event details
              </FieldLabel>
              <Textarea
                id="gallery-image-description"
                placeholder="Describe the occasion, participants, or significance..."
                value={newGalleryImage.description || ''}
                onChange={(e) => setNewGalleryImage({ ...newGalleryImage, description: e.target.value })}
                rows={2}
                className="text-sm"
              />
            </div>

            <div className="md:col-span-2" id="gallery-image-upload">
              <MediaUploader
                id="gallery-image-upload"
                label="Gallery Photo Upload"
                required
                error={imageErrors.imageUrl}
                value={newGalleryImage.imageUrl || ''}
                onChange={(url) => {
                  setNewGalleryImage({ ...newGalleryImage, imageUrl: url });
                  if (imageErrors.imageUrl) setImageErrors((prev) => ({ ...prev, imageUrl: undefined }));
                }}
                folder="gallery/images"
                aspectRatio="banner"
              />
            </div>

            <div className="md:col-span-2 flex gap-2 pt-2">
              <Button onClick={handleAddImageSubmit} className="flex-1 bg-primary text-primary-foreground font-semibold">
                <PlusCircle className="h-4 w-4 mr-1" />
                Add to Gallery
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setImageErrors({});
                  setShowAddGallery(false);
                  setNewGalleryImage({ type: 'image' });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Video Form */}
      {showAddVideo && (
        <div className="border border-purple-200 dark:border-purple-900 rounded-xl p-5 bg-purple-50/50 dark:bg-purple-950/20 space-y-4">
          <h4 className="font-medium text-sm flex items-center gap-2 text-purple-700 dark:text-purple-300">
            <Video className="h-4 w-4" />
            Add New Gallery Video
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="gallery-video-title" required error={videoErrors.title}>
                Video Title
              </FieldLabel>
              <Input
                id="gallery-video-title"
                placeholder="e.g. Science Fair Highlights 2024"
                value={newGalleryVideo.title || ''}
                onChange={(e) => {
                  setNewGalleryVideo({ ...newGalleryVideo, title: e.target.value });
                  if (videoErrors.title) setVideoErrors((prev) => ({ ...prev, title: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!videoErrors.title}
                aria-describedby={videoErrors.title ? "gallery-video-title-error" : undefined}
                className={cn("text-sm", videoErrors.title && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="gallery-video-title-error" error={videoErrors.title} />
            </div>

            <div>
              <FieldLabel htmlFor="gallery-video-category" required error={videoErrors.category}>
                Category
              </FieldLabel>
              <select
                id="gallery-video-category"
                value={newGalleryVideo.category || ''}
                onChange={(e) => {
                  setNewGalleryVideo({ ...newGalleryVideo, category: e.target.value });
                  if (videoErrors.category) setVideoErrors((prev) => ({ ...prev, category: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!videoErrors.category}
                aria-describedby={videoErrors.category ? "gallery-video-category-error" : undefined}
                className={cn(
                  "w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground transition-colors",
                  videoErrors.category && "border-destructive focus:ring-destructive focus:border-destructive"
                )}
              >
                <option value="">Select Category</option>
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <FieldError id="gallery-video-category-error" error={videoErrors.category} />
            </div>

            <div className="md:col-span-2">
              <FieldLabel htmlFor="gallery-video-description" optional>
                Video Description
              </FieldLabel>
              <Textarea
                id="gallery-video-description"
                placeholder="Details about the video..."
                value={newGalleryVideo.description || ''}
                onChange={(e) => setNewGalleryVideo({ ...newGalleryVideo, description: e.target.value })}
                rows={2}
                className="text-sm"
              />
            </div>

            <div className="md:col-span-2" id="gallery-video-url">
              <FieldLabel htmlFor="gallery-video-url-input" required error={videoErrors.videoUrl}>
                YouTube / Embed URL or Direct Video
              </FieldLabel>
              <Input
                id="gallery-video-url-input"
                placeholder="e.g. https://www.youtube.com/embed/..."
                value={newGalleryVideo.videoUrl || ''}
                onChange={(e) => {
                  setNewGalleryVideo({ ...newGalleryVideo, videoUrl: e.target.value });
                  if (videoErrors.videoUrl) setVideoErrors((prev) => ({ ...prev, videoUrl: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!videoErrors.videoUrl}
                aria-describedby={videoErrors.videoUrl ? "gallery-video-url-error" : undefined}
                className={cn("text-sm", videoErrors.videoUrl && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="gallery-video-url-error" error={videoErrors.videoUrl} />
            </div>

            <div className="md:col-span-2">
              <MediaUploader
                label="Or Upload Direct Video File (Optional, max 50MB)"
                value={newGalleryVideo.videoUrl?.startsWith('http') && !newGalleryVideo.videoUrl.includes('youtube') ? newGalleryVideo.videoUrl : ''}
                onChange={(url) => {
                  setNewGalleryVideo({ ...newGalleryVideo, videoUrl: url });
                  if (videoErrors.videoUrl) setVideoErrors((prev) => ({ ...prev, videoUrl: undefined }));
                }}
                accept="video"
                folder="gallery/videos"
                maxSizeMB={50}
              />
            </div>

            <div className="md:col-span-2">
              <MediaUploader
                label="Custom Video Thumbnail (Optional)"
                value={newGalleryVideo.thumbnail || ''}
                onChange={(url) => setNewGalleryVideo({ ...newGalleryVideo, thumbnail: url })}
                folder="gallery/thumbnails"
                aspectRatio="banner"
              />
            </div>

            <div className="md:col-span-2 flex gap-2 pt-2">
              <Button onClick={handleAddVideoSubmit} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold">
                <PlusCircle className="h-4 w-4 mr-1" />
                Add Video
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setVideoErrors({});
                  setShowAddVideo(false);
                  setNewGalleryVideo({ type: 'video', active: true });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Images Grid */}
      <div>
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
          <ImageIcon className="h-4 w-4 text-primary" />
          Photos ({gallery.filter((g) => g.active).length})
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {gallery.filter((g) => g.active).map((image) => (
            <div
              key={image.id}
              className="relative group rounded-xl overflow-hidden border border-border/70 shadow-sm aspect-video bg-muted/30"
            >
              <img
                src={image.imageUrl}
                alt={image.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                onClick={() => onOpenImageLightbox(image.imageUrl)}
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => onOpenImageLightbox(image.imageUrl)}
                  title="View Full"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => onToggleGalleryActive(image.id)}
                  title={image.active ? "Hide" : "Show"}
                >
                  {image.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-8 w-8 p-0"
                  onClick={() => onDeleteGalleryImage(image.id)}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Videos Grid */}
      <div>
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
          <Video className="h-4 w-4 text-purple-600" />
          Videos ({galleryVideos.filter((v) => v.active).length})
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {galleryVideos.filter((v) => v.active).map((video) => (
            <div
              key={video.id}
              className="relative group rounded-xl overflow-hidden border border-border/70 shadow-sm aspect-video bg-black"
            >
              <div
                className="relative w-full h-full cursor-pointer"
                onClick={() => onOpenVideoLightbox(video.videoUrl)}
              >
                {video.thumbnail ? (
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900 text-muted-foreground">
                    <Film className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-red-600 rounded-full p-2.5 shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="h-5 w-5 text-white fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => onOpenVideoLightbox(video.videoUrl)}
                  title="Play"
                >
                  <Play className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => onToggleVideoActive(video.id)}
                  title={video.active ? "Hide" : "Show"}
                >
                  {video.active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-8 w-8 p-0"
                  onClick={() => onDeleteGalleryVideo(video.id)}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
