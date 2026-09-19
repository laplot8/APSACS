import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2, Edit, Save, X, Newspaper } from 'lucide-react';
import { NewsItem } from '../types/dashboard.types';
import { MediaUploader } from '@/components/media/MediaUploader';
import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { cn } from '@/lib/utils';

interface ContentNewsSectionProps {
  news: NewsItem[];
  showAddNews: boolean;
  setShowAddNews: (show: boolean) => void;
  newNewsItem: Partial<NewsItem>;
  setNewNewsItem: React.Dispatch<React.SetStateAction<Partial<NewsItem>>>;
  editingNews: string | null;
  setEditingNews: (id: string | null) => void;
  onAddNews: () => void;
  onUpdateNews: (id: string) => void;
  onDeleteNews: (id: string) => void;
}

export const ContentNewsSection: React.FC<ContentNewsSectionProps> = ({
  news,
  showAddNews,
  setShowAddNews,
  newNewsItem,
  setNewNewsItem,
  editingNews,
  setEditingNews,
  onAddNews,
  onUpdateNews,
  onDeleteNews,
}) => {
  const [newsErrors, setNewsErrors] = useState<{ title?: string; content?: string; category?: string }>({});

  const handleAddNewsSubmit = () => {
    const errors: { title?: string; content?: string; category?: string } = {};
    const trimmedTitle = newNewsItem.title?.trim() || '';
    const trimmedContent = newNewsItem.content?.trim() || '';

    if (!trimmedTitle) {
      errors.title = 'Headline / title is required';
    } else if (trimmedTitle.length < 5) {
      errors.title = 'Headline must be at least 5 characters';
    }

    if (!trimmedContent) {
      errors.content = 'Article content is required';
    } else if (trimmedContent.length < 20) {
      errors.content = 'Article content must be at least 20 characters';
    }

    if (!newNewsItem.category?.trim() && !newNewsItem.category) {
      // Default fallback if unset
      setNewNewsItem(prev => ({ ...prev, category: 'general' }));
    }

    if (Object.keys(errors).length > 0) {
      setNewsErrors(errors);
      focusFirstInvalidField(['news-title', 'news-content', 'news-category'], errors);
      return;
    }

    setNewsErrors({});
    onAddNews();
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <Newspaper className="h-5 w-5" />
          News & Announcements Management
        </h3>
        <Button
          size="sm"
          onClick={() => {
            setNewsErrors({});
            setShowAddNews(true);
          }}
          className="transition-transform hover:scale-105 active:scale-95 bg-primary text-primary-foreground font-semibold"
        >
          <PlusCircle className="h-4 w-4 mr-1" />
          Add News Article
        </Button>
      </div>

      {/* Add News Form */}
      {showAddNews && (
        <div className="border border-border/80 rounded-xl p-5 bg-muted/20 space-y-4">
          <h4 className="font-medium text-sm text-foreground">Add News Article</h4>
          <div className="space-y-4">
            <div>
              <FieldLabel htmlFor="news-title" required error={newsErrors.title}>
                Headline / Title
              </FieldLabel>
              <Input
                id="news-title"
                placeholder="e.g. APSACS Students Secure Top Positions in Federal Board"
                value={newNewsItem.title || ''}
                onChange={(e) => {
                  setNewNewsItem({ ...newNewsItem, title: e.target.value });
                  if (newsErrors.title) setNewsErrors((prev) => ({ ...prev, title: undefined }));
                }}
                aria-required="true"
                aria-invalid={!!newsErrors.title}
                aria-describedby={newsErrors.title ? "news-title-error" : undefined}
                className={cn("text-sm", newsErrors.title && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="news-title-error" error={newsErrors.title} />
            </div>

            <div>
              <FieldLabel htmlFor="news-content" required error={newsErrors.content}>
                Article Content
              </FieldLabel>
              <Textarea
                id="news-content"
                placeholder="Provide detailed information about this news article (minimum 20 characters)..."
                value={newNewsItem.content || ''}
                onChange={(e) => {
                  setNewNewsItem({ ...newNewsItem, content: e.target.value });
                  if (newsErrors.content) setNewsErrors((prev) => ({ ...prev, content: undefined }));
                }}
                rows={4}
                aria-required="true"
                aria-invalid={!!newsErrors.content}
                aria-describedby={newsErrors.content ? "news-content-error" : undefined}
                className={cn("text-sm", newsErrors.content && "border-destructive focus-visible:ring-destructive")}
              />
              <FieldError id="news-content-error" error={newsErrors.content} />
            </div>

            <div>
              <FieldLabel htmlFor="news-summary" optional>
                Short Summary
              </FieldLabel>
              <Input
                id="news-summary"
                placeholder="Brief summary for preview cards (optional, generated automatically if left empty)"
                value={newNewsItem.summary || ''}
                onChange={(e) => setNewNewsItem({ ...newNewsItem, summary: e.target.value })}
                className="text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="news-category" required error={newsErrors.category}>
                  Category
                </FieldLabel>
                <select
                  id="news-category"
                  value={newNewsItem.category || 'general'}
                  onChange={(e) => {
                    setNewNewsItem({ ...newNewsItem, category: e.target.value });
                    if (newsErrors.category) setNewsErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background text-foreground"
                >
                  <option value="academic">Academic</option>
                  <option value="sports">Sports</option>
                  <option value="cultural">Cultural</option>
                  <option value="achievement">Achievement</option>
                  <option value="general">General</option>
                </select>
                <FieldError id="news-category-error" error={newsErrors.category} />
              </div>

              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newNewsItem.important || false}
                    onChange={(e) => setNewNewsItem({ ...newNewsItem, important: e.target.checked })}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span className="font-medium">Mark as Important (featured banner)</span>
                </label>
              </div>
            </div>

            <MediaUploader
              label="Article Image (Optional)"
              value={newNewsItem.imageUrl || ''}
              onChange={(url) => setNewNewsItem({ ...newNewsItem, imageUrl: url })}
              folder="news"
              aspectRatio="banner"
            />

            <div className="flex gap-2 pt-2">
              <Button onClick={handleAddNewsSubmit} className="flex-1 bg-primary text-primary-foreground font-semibold">
                <PlusCircle className="h-4 w-4 mr-1" />
                Publish News
              </Button>
              <Button variant="outline" onClick={() => {
                setNewsErrors({});
                setShowAddNews(false);
              }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* News List */}
      <div className="space-y-4">
        {news.filter((n) => n.active).map((item) => (
          <div
            key={item.id}
            className="border border-border/60 rounded-xl p-4 transition-all hover:shadow-md bg-card"
          >
            {editingNews === item.id ? (
              <div className="space-y-3">
                <Input
                  value={newNewsItem.title !== undefined ? newNewsItem.title : item.title}
                  onChange={(e) => setNewNewsItem({ ...newNewsItem, title: e.target.value })}
                  className="text-sm"
                />
                <Textarea
                  value={newNewsItem.content !== undefined ? newNewsItem.content : item.content}
                  onChange={(e) => setNewNewsItem({ ...newNewsItem, content: e.target.value })}
                  rows={3}
                  className="text-sm"
                />
                <MediaUploader
                  label="Change Article Image"
                  value={newNewsItem.imageUrl !== undefined ? newNewsItem.imageUrl : item.imageUrl}
                  onChange={(url) => setNewNewsItem({ ...newNewsItem, imageUrl: url })}
                  folder="news"
                  aspectRatio="banner"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => onUpdateNews(item.id)} className="font-semibold">
                    <Save className="h-4 w-4 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingNews(null)}>
                    <X className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full sm:w-28 h-20 object-cover rounded-md border border-border/50 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        item.active ? 'bg-green-500' : 'bg-muted-foreground'
                      }`}
                    />
                    <h4 className="font-semibold text-sm text-foreground">{item.title}</h4>
                    {item.important && (
                      <span className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                        Important
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.summary || item.content}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                    <span className="bg-muted px-2 py-0.5 rounded text-[11px] uppercase font-medium">
                      {item.category}
                    </span>
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingNews(item.id);
                      setNewNewsItem(item);
                    }}
                    className="h-8 w-8 p-0"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDeleteNews(item.id)}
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
