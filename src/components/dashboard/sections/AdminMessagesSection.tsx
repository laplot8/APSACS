import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Mail, MailOpen, Inbox, Archive, Trash2, Reply, Search, 
  RefreshCw, CheckCheck, X, MailQuestion 
} from 'lucide-react';
import { ContactMessage } from '../types/dashboard.types';

interface AdminMessagesSectionProps {
  filteredMessages: ContactMessage[];
  selectedMessage: ContactMessage | null;
  messageFilter: 'all' | 'unread' | 'read' | 'archived';
  setMessageFilter: (filter: 'all' | 'unread' | 'read' | 'archived') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  unreadMessages: number;
  refreshing: boolean;
  handleRefresh: () => void;
  handleMarkAllRead: () => void;
  handleReadMessage: (msg: ContactMessage) => void;
  handleArchiveMessage: (id: string) => void;
  handleUnarchiveMessage: (id: string) => void;
  handleDeleteMessage: (id: string) => void;
  onClose: () => void;
}

export const AdminMessagesSection: React.FC<AdminMessagesSectionProps> = ({
  filteredMessages,
  selectedMessage,
  messageFilter,
  setMessageFilter,
  searchQuery,
  setSearchQuery,
  unreadMessages,
  refreshing,
  handleRefresh,
  handleMarkAllRead,
  handleReadMessage,
  handleArchiveMessage,
  handleUnarchiveMessage,
  handleDeleteMessage,
  onClose
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-5 animate-in zoom-in-95 duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Messages ({filteredMessages.length})
        </h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh} 
            disabled={refreshing} 
            className="transform hover:scale-105 active:scale-95 transition-all"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleMarkAllRead} 
            disabled={unreadMessages === 0} 
            className="transform hover:scale-105 active:scale-95 transition-all"
          >
            <CheckCheck className="h-4 w-4 mr-1" />
            Mark All Read
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose} 
            className="transform hover:scale-105 active:scale-95 transition-all"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Message Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['all', 'unread', 'read', 'archived'] as const).map((filter) => (
          <Button
            key={filter}
            variant={messageFilter === filter ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMessageFilter(filter)}
            className="capitalize text-xs transform hover:scale-105 active:scale-95 transition-all"
          >
            {filter === 'all' && <Inbox className="h-3 w-3 mr-1" />}
            {filter === 'unread' && <Mail className="h-3 w-3 mr-1" />}
            {filter === 'read' && <MailOpen className="h-3 w-3 mr-1" />}
            {filter === 'archived' && <Archive className="h-3 w-3 mr-1" />}
            {filter}
            {filter === 'unread' && unreadMessages > 0 && ` (${unreadMessages})`}
          </Button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search messages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 text-sm transition-all focus:scale-[1.01]"
        />
      </div>

      {/* Split Layout: Messages List (Left) and Selected Message (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column - Messages List */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {filteredMessages.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Inbox className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p>No messages found</p>
            </div>
          ) : (
            filteredMessages.map((msg, index) => (
              <div
                key={msg.id}
                id={`message-${msg.id}`}
                onClick={() => handleReadMessage(msg)}
                className={`p-4 border rounded-lg cursor-pointer transition-all transform hover:scale-[1.01] hover:shadow-md animate-in fade-in duration-300 ${
                  selectedMessage?.id === msg.id ? 'bg-blue-50 border-blue-500 shadow-md' : ''
                } ${!msg.read ? 'bg-blue-50/30' : ''}`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{msg.name}</p>
                      {!msg.read && (
                        <span className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                          NEW
                        </span>
                      )}
                      {msg.archived && (
                        <span className="bg-gray-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                          ARCHIVED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{msg.email}</p>
                    <p className="text-sm mt-1 line-clamp-2">{msg.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {!msg.archived ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); handleArchiveMessage(msg.id); }}
                        className="h-8 w-8 p-0 transform hover:scale-110 active:scale-95 transition-all"
                        title="Archive"
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); handleUnarchiveMessage(msg.id); }}
                        className="h-8 w-8 p-0 transform hover:scale-110 active:scale-95 transition-all"
                        title="Unarchive"
                      >
                        <Inbox className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id); }}
                      className="h-8 w-8 p-0 text-red-500 transform hover:scale-110 active:scale-95 transition-all"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column - Selected Message Details */}
        <div className="border rounded-lg p-4 bg-gray-50 min-h-[300px]">
          {selectedMessage ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-primary">{selectedMessage.name}</h4>
                  <p className="text-sm text-gray-600">{selectedMessage.email}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${selectedMessage.read ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {selectedMessage.read ? 'Read' : 'Unread'}
                </span>
              </div>
              
              <div className="bg-white p-4 rounded-lg border">
                <p className="text-sm whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>

              {/* Reply Button */}
              <a
                href={`mailto:${selectedMessage.email}?subject=Reply to your message`}
                className="block w-full"
              >
                <Button
                  className="w-full transform hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Reply className="h-4 w-4" />
                  Reply to {selectedMessage.email}
                </Button>
              </a>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MailQuestion className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Select a message to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
