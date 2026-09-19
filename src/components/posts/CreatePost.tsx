// src/components/posts/PostCard.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreVertical,
  Edit,
  Trash2,
  ThumbsUp,
  Send
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useDialog } from '@/contexts/DialogContext';

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  createdAt: string;
}

interface Post {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  image?: string;
  likes: string[];
  comments: Comment[];
  createdAt: string;
}

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  const { alert: showAlert, confirm } = useDialog();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showOptions, setShowOptions] = useState(false);

  // Check if user can post (Admin, Teacher, HOD)
  const canPost = user?.role === 'admin' || 
                  user?.role === 'super_admin' || 
                  user?.role === 'principal' || 
                  user?.role === 'head_of_department' || 
                  user?.role === 'teacher';

  // Check if user can interact (Like, Comment - all approved users)
  const canInteract = user?.status === 'approved';

  // Check if user owns this post
  const isOwner = user?.id === post.userId;

  const handleLike = () => {
    if (!canInteract) {
      showAlert('You need to be approved to like posts', { title: 'Approval Required', type: 'warning' });
      return;
    }

    const posts = JSON.parse(localStorage.getItem('aps_posts') || '[]');
    const updatedPosts = posts.map((p: Post) => {
      if (p.id === post.id) {
        const likes = p.likes.includes(user!.id)
          ? p.likes.filter(id => id !== user!.id)
          : [...p.likes, user!.id];
        return { ...p, likes };
      }
      return p;
    });
    localStorage.setItem('aps_posts', JSON.stringify(updatedPosts));
    onUpdate();
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInteract || !newComment.trim()) {
      if (!canInteract) showAlert('You need to be approved to comment', { title: 'Approval Required', type: 'warning' });
      return;
    }

    const posts = JSON.parse(localStorage.getItem('aps_posts') || '[]');
    const updatedPosts = posts.map((p: Post) => {
      if (p.id === post.id) {
        const comment: Comment = {
          id: `comment-${Date.now()}`,
          userId: user!.id,
          userName: user!.name,
          userRole: user!.role,
          content: newComment,
          createdAt: new Date().toISOString()
        };
        return { ...p, comments: [...p.comments, comment] };
      }
      return p;
    });
    localStorage.setItem('aps_posts', JSON.stringify(updatedPosts));
    setNewComment('');
    onUpdate();
  };

  const handleDeleteComment = (commentId: string) => {
    if (!isOwner && user?.role !== 'admin' && user?.role !== 'super_admin') {
      showAlert('You can only delete your own comments', { title: 'Permission Denied', type: 'error' });
      return;
    }

    const posts = JSON.parse(localStorage.getItem('aps_posts') || '[]');
    const updatedPosts = posts.map((p: Post) => {
      if (p.id === post.id) {
        return {
          ...p,
          comments: p.comments.filter((c: Comment) => c.id !== commentId)
        };
      }
      return p;
    });
    localStorage.setItem('aps_posts', JSON.stringify(updatedPosts));
    onUpdate();
  };

  const handleDeletePost = async () => {
    if (!isOwner && user?.role !== 'admin' && user?.role !== 'super_admin') {
      showAlert('You can only delete your own posts', { title: 'Permission Denied', type: 'error' });
      return;
    }

    const ok = await confirm('Delete this post?');
    if (ok) {
      const posts = JSON.parse(localStorage.getItem('aps_posts') || '[]');
      const updatedPosts = posts.filter((p: Post) => p.id !== post.id);
      localStorage.setItem('aps_posts', JSON.stringify(updatedPosts));
      onUpdate();
    }
  };

  const userLiked = post.likes.includes(user?.id || '');

  // Get role badge color
  const getRoleColor = (role: string) => {
    switch(role) {
      case 'super_admin':
      case 'admin':
        return 'bg-red-100 text-red-700';
      case 'principal':
        return 'bg-purple-100 text-purple-700';
      case 'head_of_department':
        return 'bg-blue-100 text-blue-700';
      case 'teacher':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow mb-4">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {post.userName[0].toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold">{post.userName}</h4>
              <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleColor(post.userRole)}`}>
                {post.userRole.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        
        {/* Post Options */}
        {(isOwner || user?.role === 'admin' || user?.role === 'super_admin') && (
          <div className="relative">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {showOptions && (
              <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-lg border z-10">
                {isOwner && (
                  <button
                    onClick={() => {
                      setShowOptions(false);
                      // Handle edit
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Edit className="h-3 w-3" />
                    Edit
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowOptions(false);
                    handleDeletePost();
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      <div className="p-4">
        <p className="whitespace-pre-wrap mb-4">{post.content}</p>
        {post.image && (
          <img 
            src={post.image} 
            alt="Post" 
            className="w-full max-h-96 object-cover rounded-lg"
          />
        )}
      </div>

      {/* Post Stats */}
      <div className="px-4 py-2 border-t border-b flex gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Heart className="h-4 w-4" />
          {post.likes.length} likes
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle className="h-4 w-4" />
          {post.comments.length} comments
        </span>
      </div>

      {/* Post Actions */}
      {canInteract && (
        <div className="p-2 flex gap-2 border-b">
          <button
            onClick={handleLike}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              userLiked 
                ? 'text-red-600 bg-red-50' 
                : 'hover:bg-gray-100 text-muted-foreground'
            }`}
          >
            <ThumbsUp className={`h-4 w-4 ${userLiked ? 'fill-current' : ''}`} />
            Like
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex-1 py-2 rounded-lg hover:bg-gray-100 flex items-center justify-center gap-2 text-muted-foreground"
          >
            <MessageCircle className="h-4 w-4" />
            Comment
          </button>
          <button className="flex-1 py-2 rounded-lg hover:bg-gray-100 flex items-center justify-center gap-2 text-muted-foreground">
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      )}

      {/* Comments Section */}
      {showComments && (
        <div className="p-4 bg-gray-50">
          {/* Add Comment */}
          {canInteract && (
            <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
              <Input
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" size="sm" disabled={!newComment.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          )}

          {/* Comments List */}
          <div className="space-y-3">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                  {comment.userName[0].toUpperCase()}
                </div>
                <div className="flex-1 bg-white rounded-lg p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{comment.userName}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${getRoleColor(comment.userRole)}`}>
                        {comment.userRole.replace('_', ' ')}
                      </span>
                    </div>
                    {(user?.id === comment.userId || isOwner || user?.role === 'admin') && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm mt-1">{comment.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}