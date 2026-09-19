// src/components/posts/PostCard.tsx - COMPLETE FILE
import { useState } from 'react';
import { Post, authService } from '@/services/authService';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, MessageCircle, Trash2, Send, Play, Film } from 'lucide-react';  // ✅ Added Play and Film icons
import { formatDistanceToNow } from 'date-fns';
import { useDialog } from '@/contexts/DialogContext';

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

export const PostCard = ({ post, onUpdate }: PostCardProps) => {
  const { user, isAdmin } = useAuth();
  const { confirm } = useDialog();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');
  const [localPost, setLocalPost] = useState(post);

  const handleLike = async () => {
    if (!user) return;
    try { await authService.toggleLike(post.id, user.id); const updated=authService.getPosts().find(p=>p.id===post.id); if(updated)setLocalPost(updated); onUpdate(); } catch(error){ console.error(error); }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault(); if(!user||!comment.trim())return;
    try { await authService.addComment(post.id,user.id,user.name,comment); const updated=authService.getPosts().find(p=>p.id===post.id); if(updated)setLocalPost(updated); setComment(''); onUpdate(); } catch(error){console.error(error);}
  };

  const handleDeletePost = async () => {
    if (!user) return;
    const ok = await confirm('Are you sure you want to delete this post?');
    if (ok) {
      void authService.deletePost(post.id,user.id,isAdmin).then(onUpdate).catch(console.error);
    }
  };

  const handleDeleteComment = (commentId: string) => {
    if (!user) return;
    void authService.deleteComment(post.id,commentId,user.id,isAdmin).then(()=>{const updated=authService.getPosts().find(p=>p.id===post.id);if(updated)setLocalPost(updated);onUpdate();}).catch(console.error);
  };

  const isLiked = user ? localPost.likes.includes(user.id) : false;
  const canDelete = isAdmin || (user && user.id === localPost.userId);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="font-bold text-primary">{localPost.userName[0]}</span>
          </div>
          <div>
            <h3 className="font-semibold text-primary">{localPost.userName}</h3>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(localPost.createdAt))} ago
              {localPost.userRole === 'admin' && (
                <span className="ml-2 bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">Admin</span>
              )}
            </p>
          </div>
        </div>
        {canDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDeletePost}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Content */}
      <p className="text-foreground mb-4 whitespace-pre-wrap">{localPost.content}</p>
      
      {/* ✅ Image display */}
      {localPost.image && (
        <img 
          src={localPost.image} 
          alt="Post" 
          className="rounded-lg max-h-96 w-full object-cover mb-4"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}

      {/* ✅ NEW: Video display */}
      {localPost.videoUrl && (
        <div className="mb-4 rounded-lg overflow-hidden border bg-black">
          {localPost.videoUrl.includes('youtube') || localPost.videoUrl.includes('youtu.be') ? (
            <div className="relative pb-[56.25%] h-0">
              <iframe
                src={localPost.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                className="absolute top-0 left-0 w-full h-full"
                allowFullScreen
                title="Post video"
              />
            </div>
          ) : (
            <video 
              src={localPost.videoUrl} 
              className="w-full max-h-96"
              controls
              playsInline
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 border-t pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          className={isLiked ? 'text-red-500' : ''}
        >
          <Heart className={`h-5 w-5 mr-1 ${isLiked ? 'fill-current' : ''}`} />
          {localPost.likes.length}
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle className="h-5 w-5 mr-1" />
          {localPost.comments.length}
        </Button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-4 border-t pt-4">
          <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
            {localPost.comments.map((c) => (
              <div key={c.id} className="bg-muted p-3 rounded-lg flex justify-between items-start">
                <div>
                  <p className="font-semibold text-sm text-primary">{c.userName}</p>
                  <p className="text-sm mt-1">{c.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(c.createdAt))} ago
                  </p>
                </div>
                {(isAdmin || (user && user.id === c.userId)) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 text-red-500"
                    onClick={() => handleDeleteComment(c.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {user && (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <Input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1"
              />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};