import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Upload, 
  X, 
  CheckCircle2, 
  Loader2, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  AlertCircle 
} from 'lucide-react';
import { api, API_URL } from '@/lib/api';
import { useDialog } from '@/contexts/DialogContext';
import { RequiredStar, FieldError } from '@/components/common/FormValidation';

export interface MediaUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
  accept?: 'image' | 'video' | 'document' | 'all';
  folder?: string;
  maxSizeMB?: number;
  aspectRatio?: 'video' | 'square' | 'avatar' | 'banner' | 'auto';
  className?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  error?: string | null;
  id?: string;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  value,
  onChange,
  onRemove,
  accept = 'image',
  folder = 'general',
  maxSizeMB = accept === 'video' ? 50 : 10,
  aspectRatio = 'auto',
  className = '',
  label,
  placeholder,
  required = false,
  error,
  id,
}) => {
  const { alert: showAlert } = useDialog();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(value || null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Sync with value prop changes
  React.useEffect(() => {
    setPreviewUrl(value || null);
  }, [value]);

  const mimeTypes = {
    image: 'image/jpeg,image/png,image/webp,image/gif',
    video: 'video/mp4,video/webm,video/ogg',
    document: 'application/pdf',
    all: 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/ogg,application/pdf',
  };

  const validateFile = (file: File): boolean => {
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      showAlert(`File size (${(file.size / 1024 / 1024).toFixed(1)}MB) exceeds the maximum limit of ${maxSizeMB}MB.`, {
        title: 'File Too Large',
        type: 'warning',
      });
      return false;
    }

    if (accept === 'image' && !file.type.startsWith('image/')) {
      showAlert('Please select a valid image file (JPG, PNG, WebP, GIF).', { title: 'Invalid File', type: 'error' });
      return false;
    }

    if (accept === 'video' && !file.type.startsWith('video/')) {
      showAlert('Please select a valid video file (MP4, WebM, OGG).', { title: 'Invalid File', type: 'error' });
      return false;
    }

    if (accept === 'document' && file.type !== 'application/pdf') {
      showAlert('Please select a valid PDF document.', { title: 'Invalid File', type: 'error' });
      return false;
    }

    return true;
  };

  const uploadFile = async (file: File) => {
    if (!validateFile(file)) return;

    setIsUploading(true);
    setUploadProgress(10);

    // Create temporary local preview
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    try {
      const isVideo = file.type.startsWith('video/');
      const isDoc = file.type === 'application/pdf';
      const resourceType = isVideo ? 'video' : isDoc ? 'raw' : 'image';

      // 1. Try requesting backend signed parameters for Cloudinary direct upload
      let signed: { configured: boolean; data?: { signature: string; timestamp: number; apiKey: string; cloudName: string; folder: string } } | null = null;
      try {
        signed = await api<{ configured: boolean; data?: any }>('/media/sign-upload', {
          method: 'POST',
          body: JSON.stringify({ folder }),
        }, false);
      } catch {
        // Backend sign endpoint might be unavailable or Cloudinary unconfigured
      }

      setUploadProgress(35);

      if (signed && signed.configured && signed.data) {
        // Direct Cloudinary upload
        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', signed.data.apiKey);
        formData.append('timestamp', String(signed.data.timestamp));
        formData.append('signature', signed.data.signature);
        formData.append('folder', signed.data.folder);

        const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signed.data.cloudName}/${resourceType}/upload`;
        
        const response = await fetch(cloudinaryUrl, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Cloudinary upload failed with status ${response.status}`);
        }

        const data = await response.json();
        setUploadProgress(100);
        setPreviewUrl(data.secure_url);
        onChange(data.secure_url);
        return;
      }

      // 2. Fallback: Upload to backend /media/upload endpoint
      setUploadProgress(50);
      const backendFormData = new FormData();
      backendFormData.append('file', file);
      backendFormData.append('folder', folder);

      const res = await api<{ url: string; publicId: string }>('/media/upload', {
        method: 'POST',
        body: backendFormData,
      }, false);

      setUploadProgress(100);
      const finalUrl = res.url.startsWith('http') ? res.url : `${API_URL.replace(/\/api\/v1$/, '')}${res.url}`;
      setPreviewUrl(finalUrl);
      onChange(finalUrl);
    } catch (err) {
      console.warn('Media upload to server/Cloudinary failed, using local data URL fallback:', err);
      // 3. Fallback: Convert to base64 Data URL so local development / offline editing is preserved!
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPreviewUrl(dataUrl);
        onChange(dataUrl);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    onChange('');
    if (onRemove) onRemove();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'video': return 'aspect-video';
      case 'square': return 'aspect-square';
      case 'avatar': return 'w-24 h-24 rounded-full';
      case 'banner': return 'aspect-[21/9] sm:aspect-[16/7]';
      default: return 'min-h-[140px]';
    }
  };

  const isVideoUrl = previewUrl?.match(/\.(mp4|webm|ogg)($|\?)/i) || previewUrl?.includes('/video/upload/');
  const isPdfUrl = previewUrl?.match(/\.pdf($|\?)/i) || previewUrl?.startsWith('data:application/pdf');

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-foreground flex items-center justify-between">
          <span className="flex items-center">
            {label}
            {required && <RequiredStar />}
          </span>
          <span className="text-[11px] text-muted-foreground font-normal">
            Max {maxSizeMB}MB {accept !== 'all' ? `(${accept})` : ''}
          </span>
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={mimeTypes[accept]}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            uploadFile(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {previewUrl ? (
        <div className={`relative group rounded-xl overflow-hidden border border-border/80 bg-muted/30 ${getAspectClass()}`}>
          {isVideoUrl ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-black/80 text-white p-4">
              <Video className="h-8 w-8 mb-2 text-primary animate-pulse" />
              <p className="text-xs font-mono text-center truncate max-w-[200px]">
                {previewUrl.split('/').pop()}
              </p>
              <span className="text-[10px] text-muted-foreground mt-1">Video Ready</span>
            </div>
          ) : isPdfUrl ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-muted p-4">
              <FileText className="h-10 w-10 mb-2 text-primary" />
              <p className="text-xs font-medium text-center truncate max-w-[200px]">
                {previewUrl.split('/').pop() || 'Document.pdf'}
              </p>
              <span className="text-[10px] text-muted-foreground mt-1">PDF Document</span>
            </div>
          ) : (
            <img
              src={previewUrl}
              alt="Media Preview"
              className="w-full h-full object-cover object-center"
              onError={() => {
                // If remote image fails to load
                setPreviewUrl(null);
              }}
            />
          )}

          {/* Action Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="h-8 text-xs font-medium"
            >
              Change
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={handleRemove}
              disabled={isUploading}
              className="h-8 text-xs font-medium"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Remove
            </Button>
          </div>

          {isUploading && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
              <span className="text-xs font-medium">Uploading ({uploadProgress}%)</span>
              <div className="w-32 bg-muted rounded-full h-1 mt-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          id={id}
          role="button"
          tabIndex={0}
          aria-label={label || 'Upload file'}
          aria-invalid={!!error}
          aria-describedby={error && id ? `${id}-error` : undefined}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            error
              ? 'border-destructive bg-destructive/5'
              : isDragOver 
                ? 'border-primary bg-primary/5' 
                : 'border-border/70 hover:border-primary/60 hover:bg-muted/30'
          }`}
        >
          <div className="p-3 rounded-full bg-muted/80 text-muted-foreground mb-3">
            {accept === 'video' ? (
              <Video className="h-5 w-5 text-primary" />
            ) : accept === 'document' ? (
              <FileText className="h-5 w-5 text-primary" />
            ) : (
              <Upload className="h-5 w-5 text-primary" />
            )}
          </div>
          <p className="text-xs font-semibold text-foreground mb-0.5">
            {placeholder || 'Click to upload or drag & drop'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {accept === 'image' && 'PNG, JPG, WebP up to 10MB'}
            {accept === 'video' && 'MP4, WebM up to 50MB'}
            {accept === 'document' && 'PDF documents up to 10MB'}
            {accept === 'all' && 'Images, videos, and PDFs'}
          </p>
        </div>
      )}
      {error && <FieldError error={error} id={id ? `${id}-error` : undefined} />}
    </div>
  );
};
