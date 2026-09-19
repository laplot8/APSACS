import React, { RefObject } from 'react';
import { XCircle } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
}

interface VideoLightboxModalProps {
  isOpen: boolean;
  videoUrl: string;
  onClose: () => void;
  videoRef?: RefObject<HTMLVideoElement | null>;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  imageUrl,
  onClose
}) => {
  if (!isOpen || !imageUrl) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-50 p-2 rounded-full bg-black/40 hover:bg-black/70"
        aria-label="Close image preview"
      >
        <XCircle className="h-8 w-8 md:h-10 md:w-10" />
      </button>
      <img 
        src={imageUrl} 
        alt="Enlarged view" 
        className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

export const VideoLightboxModal: React.FC<VideoLightboxModalProps> = ({
  isOpen,
  videoUrl,
  onClose,
  videoRef
}) => {
  if (!isOpen || !videoUrl) return null;

  const isYouTube = videoUrl.includes('youtube') || videoUrl.includes('youtu.be');
  const embedUrl = isYouTube 
    ? videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
    : videoUrl;

  return (
    <div 
      className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-50 p-2 rounded-full bg-black/40 hover:bg-black/70"
        aria-label="Close video preview"
      >
        <XCircle className="h-8 w-8 md:h-10 md:w-10" />
      </button>
      
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {isYouTube ? (
          <div className="relative pb-[56.25%] h-0 rounded-xl overflow-hidden shadow-2xl bg-black">
            <iframe
              src={embedUrl}
              className="absolute top-0 left-0 w-full h-full rounded-xl"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Video Player"
            />
          </div>
        ) : (
          <div className="relative rounded-xl overflow-hidden shadow-2xl bg-black flex items-center justify-center">
            <video
              ref={videoRef as any}
              src={videoUrl}
              className="w-full max-h-[80vh] rounded-xl"
              controls
              autoPlay
              playsInline
            />
          </div>
        )}
      </div>
    </div>
  );
};
